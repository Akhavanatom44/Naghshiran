import { getRawDb } from "@/db";

/**
 * Full-database backup and restore.
 *
 * - The file is plain JSON: { format, version, createdAt, checksum, tables }.
 * - Every table is stored as { columns, rows } (rows are arrays), so the file
 *   stays small and restore can validate the column names.
 * - Never exported: the session signing secret and the temporary login
 *   attempt counters. A restore never touches the signing secret either.
 * - Restore runs as ONE D1 batch, which D1 executes as a single transaction:
 *   either everything is replaced or nothing changes.
 */
export const BACKUP_FORMAT = "naghshiran-backup";
export const BACKUP_VERSION = 1;
export const LAST_BACKUP_KEY = "last_backup_at";
const SECRET_KEY = "session_secret";
const NEVER_EXPORTED: Record<string, string[]> = {};
const ANALYTICS_LIMIT = 100_000;
const MAX_PARAMS = 90;

/** Parents first. Children are deleted in the reverse order. */
const TABLE_ORDER = [
  "users",
  "products",
  "orders",
  "order_items",
  "product_images",
  "messages",
  "app_settings",
  "admin_audit_log",
  "analytics_events",
  // Inserted last on purpose: its presence activates the stock triggers.
  "order_submissions",
] as const;
const TABLES: ReadonlySet<string> = new Set(TABLE_ORDER);

type Cell = string | number | null;
export type BackupFile = {
  format: typeof BACKUP_FORMAT;
  version: number;
  createdAt: string;
  checksum: string;
  tables: Record<string, { columns: string[]; rows: Cell[][] }>;
};

async function sha256(text: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

async function columnsOf(db: D1Database, table: string) {
  const info = await db.prepare(`PRAGMA table_info(${table})`).all<{ name: string }>();
  return (info.results ?? []).map((row) => String(row.name));
}

export async function createBackup(): Promise<BackupFile> {
  const db = await getRawDb();
  const tables: BackupFile["tables"] = {};
  for (const table of TABLE_ORDER) {
    const hidden = NEVER_EXPORTED[table] ?? [];
    const columns = (await columnsOf(db, table)).filter((c) => !hidden.includes(c));
    if (!columns.length) continue;
    const where = table === "app_settings" ? ` WHERE key <> '${SECRET_KEY}'` : "";
    const tail = table === "analytics_events" ? ` ORDER BY id DESC LIMIT ${ANALYTICS_LIMIT}` : "";
    const data = await db
      .prepare(`SELECT ${columns.join(", ")} FROM ${table}${where}${tail}`)
      .all<Record<string, Cell>>();
    tables[table] = {
      columns,
      rows: (data.results ?? []).map((row) => columns.map((c) => row[c] ?? null)),
    };
  }
  const checksum = await sha256(JSON.stringify(tables));
  const file: BackupFile = {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    createdAt: new Date().toISOString(),
    checksum,
    tables,
  };
  await db
    .prepare(
      "INSERT INTO app_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    )
    .bind(LAST_BACKUP_KEY, file.createdAt)
    .run();
  return file;
}

export async function lastBackupAt(): Promise<string | null> {
  try {
    const db = await getRawDb();
    const row = await db
      .prepare("SELECT value FROM app_settings WHERE key = ?")
      .bind(LAST_BACKUP_KEY)
      .first<{ value: string }>();
    return row?.value ?? null;
  } catch {
    return null;
  }
}

export class RestoreError extends Error {}

/** Validates the structure completely before anything is deleted. */
export async function validateBackup(input: unknown): Promise<BackupFile> {
  const file = input as Partial<BackupFile> | null;
  if (!file || typeof file !== "object" || file.format !== BACKUP_FORMAT)
    throw new RestoreError("این فایل، پشتیبان نقشیران نیست");
  if (file.version !== BACKUP_VERSION)
    throw new RestoreError("نسخه‌ی فایل پشتیبان پشتیبانی نمی‌شود");
  if (!file.tables || typeof file.tables !== "object" || typeof file.checksum !== "string")
    throw new RestoreError("ساختار فایل پشتیبان ناقص است");
  if ((await sha256(JSON.stringify(file.tables))) !== file.checksum)
    throw new RestoreError("فایل پشتیبان آسیب دیده یا دستکاری شده است (کدِ بررسی نمی‌خواند)");

  const db = await getRawDb();
  for (const [table, content] of Object.entries(file.tables)) {
    if (!TABLES.has(table)) throw new RestoreError(`جدول ناشناخته در فایل: ${table}`);
    if (!content || !Array.isArray(content.columns) || !Array.isArray(content.rows))
      throw new RestoreError(`جدول ${table} ناقص است`);
    const live = new Set(await columnsOf(db, table));
    for (const column of content.columns) {
      if (typeof column !== "string" || !/^[a-z_][a-z0-9_]*$/.test(column) || !live.has(column))
        throw new RestoreError(`ستون نامعتبر در جدول ${table}`);
    }
    for (const row of content.rows) {
      if (!Array.isArray(row) || row.length !== content.columns.length)
        throw new RestoreError(`ردیف نامعتبر در جدول ${table}`);
      for (const cell of row)
        if (cell !== null && typeof cell !== "string" && typeof cell !== "number")
          throw new RestoreError(`مقدار نامعتبر در جدول ${table}`);
    }
  }
  const users = file.tables.users;
  const cols = users?.columns ?? [];
  const iAdmin = cols.indexOf("is_admin");
  const hasAdmin = !!users && iAdmin >= 0 && users.rows.some((row) => row[iAdmin] === 1);
  if (!hasAdmin) throw new RestoreError("فایل باید حداقل یک حساب مدیر (ادمین) داشته باشد");
  return file as BackupFile;
}

export async function tableCounts(): Promise<Record<string, number>> {
  const db = await getRawDb();
  const counts: Record<string, number> = {};
  for (const table of TABLE_ORDER) {
    try {
      const row = await db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).first<{ n: number }>();
      counts[table] = row?.n ?? 0;
    } catch {
      counts[table] = 0;
    }
  }
  return counts;
}

export async function restoreBackup(file: BackupFile) {
  const db = await getRawDb();
  const statements: D1PreparedStatement[] = [];
  // Children before parents; order_submissions first so stock triggers stay idle.
  const deleteOrder = ["order_submissions", ...[...TABLE_ORDER].reverse().filter((t) => t !== "order_submissions")];
  for (const table of deleteOrder) {
    if (!(table in file.tables)) continue; // tables missing from the file stay as they are
    if (table === "app_settings")
      statements.push(db.prepare(`DELETE FROM app_settings WHERE key <> '${SECRET_KEY}'`));
    else statements.push(db.prepare(`DELETE FROM ${table}`));
  }
  for (const table of TABLE_ORDER) {
    const content = file.tables[table];
    if (!content) continue;
    const iKey = content.columns.indexOf("key");
    const rows = content.rows.filter(
      (row) => !(table === "app_settings" && iKey >= 0 && row[iKey] === SECRET_KEY),
    );
    // Several rows per statement keeps the number of statements small.
    const perStatement = Math.max(1, Math.floor(MAX_PARAMS / content.columns.length));
    const head = `INSERT INTO ${table} (${content.columns.join(", ")}) VALUES `;
    const one = `(${content.columns.map(() => "?").join(", ")})`;
    for (let i = 0; i < rows.length; i += perStatement) {
      const chunk = rows.slice(i, i + perStatement);
      statements.push(
        db.prepare(head + chunk.map(() => one).join(", ")).bind(...chunk.flat()),
      );
    }
  }
  await db.batch(statements);
  return {
    tables: Object.keys(file.tables).length,
    rows: Object.values(file.tables).reduce((sum, t) => sum + t.rows.length, 0),
  };
}
