import { SELLER_SCHEMA } from "./seller-schema";
import { EXTRA_SCHEMA } from "./extra-schema";
import { CHECKOUT_SCHEMA } from "./checkout-schema";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { drizzle } from "drizzle-orm/d1";
import * as schema from "./schema";
import { CATALOG_PRODUCTS } from "@/data/catalog";
import bcrypt from "bcryptjs";
import { ADMIN_USERNAME, LEGACY_ADMIN_PASSWORD_HASH } from "@/lib/admin-credentials";
import { runtimeEnv } from "@/lib/runtime-env";

/**
 * Cloudflare D1 database access for OpenNext.
 *
 * The binding is resolved from the current Worker request. We deliberately do
 * not keep the Drizzle client in a process/global singleton.
 */

function createDatabase(database: D1Database) {
  return drizzle(database, { schema });
}

export type Database = ReturnType<typeof createDatabase>;

/**
 * NOTE: D1's `exec()` treats every *line* as a separate statement, so multi-line
 * CREATE TABLE statements fail there. Each statement below is therefore kept as
 * one string and executed through prepare().run() inside a batch.
 */
const NOW_MS = "(CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER))";

/** Bump when built-in catalog metadata needs a one-time D1 refresh. */
const CATALOG_DATA_VERSION = "nq-inventory-v2";
const CATALOG_VERSION_KEY = "catalog_data_version";

/**
 * Provision the reserved manager account only from a Cloudflare secret.
 * Existing installations using the old public password are rotated once the
 * secret is configured; no default manager password is embedded in the app.
 */
async function ensureInitialAdmin(database: D1Database) {
  // Rename the reserved manager account without changing its password or related records.
  await database.prepare(`UPDATE users SET username = ?
    WHERE lower(username) = 'admin' AND is_admin = 1
      AND NOT EXISTS (SELECT 1 FROM users AS other WHERE lower(other.username) = ? AND other.id <> users.id)`)
    .bind(ADMIN_USERNAME, ADMIN_USERNAME).run();

  const password = runtimeEnv("ADMIN_INITIAL_PASSWORD");
  if (!password) return;
  const bytes = new TextEncoder().encode(password).length;
  if (bytes < 12 || bytes > 72) {
    console.warn("[admin] ADMIN_INITIAL_PASSWORD must be 12–72 UTF-8 bytes; bootstrap skipped.");
    return;
  }

  // Apply the configured bootstrap password once, including to an existing
  // manager account. The marker prevents every later request from resetting it.
  const marker = await database.prepare("SELECT value FROM app_settings WHERE key = ?")
    .bind("admin_initial_password_applied").first<{ value: string }>();
  if (marker?.value === "v1") return;

  const existing = await database.prepare("SELECT id, is_admin FROM users WHERE username = ?")
    .bind(ADMIN_USERNAME).first<{ id: number; is_admin: number }>();
  const passwordHash = await bcrypt.hash(password, 12);
  if (!existing) {
    await database.prepare("INSERT INTO users (username, password_hash, full_name, is_admin, session_version) VALUES (?, ?, ?, 1, 1) ON CONFLICT(username) DO NOTHING")
      .bind(ADMIN_USERNAME, passwordHash, "مدیر نقشیران").run();
  } else if (existing.is_admin === 1) {
    await database.prepare("UPDATE users SET password_hash = ?, session_version = session_version + 1 WHERE id = ? AND is_admin = 1")
      .bind(passwordHash, existing.id).run();
  } else {
    console.error("[admin] Reserved manager username is already owned by a non-admin account; bootstrap skipped.");
    return;
  }
  await database.prepare("INSERT INTO app_settings (key, value) VALUES (?, 'v1') ON CONFLICT(key) DO UPDATE SET value = excluded.value")
    .bind("admin_initial_password_applied").run();
}

const SCHEMA_STATEMENTS: string[] = [
  `CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, username TEXT NOT NULL, password_hash TEXT NOT NULL, full_name TEXT, phone TEXT, is_admin INTEGER DEFAULT 0 NOT NULL, created_at INTEGER DEFAULT ${NOW_MS} NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS products (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, code INTEGER NOT NULL, name TEXT NOT NULL, description TEXT DEFAULT '' NOT NULL, category TEXT DEFAULT 'سایر' NOT NULL, price INTEGER NOT NULL, image_url TEXT DEFAULT '' NOT NULL, is_active INTEGER DEFAULT 1 NOT NULL, stock INTEGER DEFAULT 0 NOT NULL, created_at INTEGER DEFAULT ${NOW_MS} NOT NULL, updated_at INTEGER DEFAULT ${NOW_MS} NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, user_id INTEGER NOT NULL, status TEXT DEFAULT 'pending' NOT NULL, total_amount INTEGER NOT NULL, full_name TEXT NOT NULL, phone TEXT NOT NULL, delivery_method TEXT NOT NULL, address TEXT, postal_code TEXT, customer_note TEXT, receipt_image TEXT NOT NULL, admin_note TEXT, telegram_status TEXT DEFAULT 'not_sent' NOT NULL, created_at INTEGER DEFAULT ${NOW_MS} NOT NULL, updated_at INTEGER DEFAULT ${NOW_MS} NOT NULL, FOREIGN KEY (user_id) REFERENCES users(id))`,
  `CREATE TABLE IF NOT EXISTS order_items (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, order_id INTEGER NOT NULL, product_id INTEGER, product_name TEXT NOT NULL, product_code INTEGER NOT NULL, unit_price INTEGER NOT NULL, quantity INTEGER NOT NULL, FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE, FOREIGN KEY (product_id) REFERENCES products(id))`,
  `CREATE UNIQUE INDEX IF NOT EXISTS users_username_unique ON users(username)`,
  `CREATE UNIQUE INDEX IF NOT EXISTS products_code_unique ON products(code)`,
  `CREATE TABLE IF NOT EXISTS app_settings (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS admin_api_keys (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, created_by INTEGER NOT NULL, label TEXT NOT NULL, token_hash TEXT NOT NULL UNIQUE, token_prefix TEXT NOT NULL, created_at INTEGER NOT NULL DEFAULT ${NOW_MS}, last_used_at INTEGER, expires_at INTEGER, revoked_at INTEGER, FOREIGN KEY (created_by) REFERENCES users(id))`,
  `CREATE INDEX IF NOT EXISTS admin_api_keys_created_by_idx ON admin_api_keys(created_by, id)`,
];

// Remembered per Worker isolate so the checks run once, not on every request.
const readyByDatabase = new WeakMap<D1Database, Promise<void>>();

/**
 * Older deployments may already have an `orders` table without the optional
 * customer-note column. D1/SQLite does not support `ADD COLUMN IF NOT EXISTS`,
 * so inspect the table before applying this additive change.
 */
async function ensureOptionalColumns(database: D1Database) {
  for (const [column, definition] of [
    ["customer_note", "TEXT"],
    ["postal_code", "TEXT"],
  ]) {
    const current = await database
      .prepare("PRAGMA table_info(orders)")
      .all<{ name: string }>();
    if (!current.results.some((row) => row.name === column)) {
      try {
        await database
          .prepare(`ALTER TABLE orders ADD COLUMN ${column} ${definition}`)
          .run();
      } catch (error) {
        // Another Worker isolate may have added the same column concurrently.
        const refreshed = await database
          .prepare("PRAGMA table_info(orders)")
          .all<{ name: string }>();
        if (!refreshed.results.some((row) => row.name === column)) throw error;
      }
    }
  }
  for (const [tableName, column, definition] of [
    ["products", "discount_percent", "INTEGER"],
    ["users", "session_version", "INTEGER NOT NULL DEFAULT 0"],
  ]) {
    const info = await database
      .prepare(`PRAGMA table_info(${tableName})`)
      .all<{ name: string }>();
    if (!info.results.some((row) => row.name === column)) {
      try {
        await database
          .prepare(
            `ALTER TABLE ${tableName} ADD COLUMN ${column} ${definition}`,
          )
          .run();
      } catch (error) {
        // Another isolate may have completed this additive migration first.
        const current = await database
          .prepare(`PRAGMA table_info(${tableName})`)
          .all<{ name: string }>();
        if (!current.results.some((row) => row.name === column)) throw error;
      }
    }
  }
}

async function runInBatches(
  database: D1Database,
  statements: D1PreparedStatement[],
) {
  // D1 accepts larger batches, but small chunks stay comfortably within its
  // statement and payload limits and make this one-time upgrade predictable.
  for (let index = 0; index < statements.length; index += 25) {
    await database.batch(statements.slice(index, index + 25));
  }
}

/**
 * Load the store inventory (src/data/catalog.json, exported from the shop's
 * accounting database) into D1 exactly once per catalog version.
 *
 * - First run: every product is inserted with its price and stock.
 * - Later runs of a newer catalog version only refresh name, description,
 *   category and built-in photo URLs; prices, stock and discounts that were
 *   edited in the admin panel are never overwritten.
 * - The old placeholder listings (codes 200-257) are archived (hidden), not
 *   deleted, so historical orders keep pointing at them.
 */
async function ensureCatalog(database: D1Database) {
  const version = await database
    .prepare("SELECT value FROM app_settings WHERE key = ?")
    .bind(CATALOG_VERSION_KEY)
    .first<{ value: string }>();
  if (version?.value === CATALOG_DATA_VERSION) return;

  await database
    .prepare("UPDATE products SET is_active = 0 WHERE code BETWEEN 200 AND 257")
    .run();

  const upsert = `INSERT INTO products (code, name, description, category, price, image_url, is_active, stock)
    VALUES (?, ?, ?, ?, ?, ?, 1, ?)
    ON CONFLICT(code) DO UPDATE SET
      name = excluded.name,
      description = excluded.description,
      category = excluded.category,
      image_url = CASE
        WHEN products.image_url = '' OR products.image_url GLOB '/images/catalog/*' OR products.image_url GLOB '/images/products/*'
          THEN excluded.image_url
        ELSE products.image_url
      END,
      updated_at = ${NOW_MS}`;
  await runInBatches(
    database,
    CATALOG_PRODUCTS.map((product) =>
      database
        .prepare(upsert)
        .bind(
          product.code,
          product.name,
          product.description,
          product.category,
          product.price,
          product.imageUrl,
          product.stock,
        ),
    ),
  );

  await database
    .prepare(
      "INSERT INTO app_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    )
    .bind(CATALOG_VERSION_KEY, CATALOG_DATA_VERSION)
    .run();
}

async function ensureSchema(database: D1Database) {
  // CREATE ... IF NOT EXISTS is safe to run repeatedly and also works on a
  // database that was created by `npm run db:push`.
  await database.batch(
    [...SCHEMA_STATEMENTS, ...CHECKOUT_SCHEMA, ...SELLER_SCHEMA, ...EXTRA_SCHEMA].map(
      (statement) => database.prepare(statement),
    ),
  );
  await ensureOptionalColumns(database);

  // Never promote a customer account merely because of its username.
  // A fresh manager is created only when ADMIN_INITIAL_PASSWORD is configured.
  await ensureInitialAdmin(database);
  // Invalidate manager sessions issued while the old public login exposed credentials.
  await database
    .prepare(
      "UPDATE users SET session_version=1 WHERE is_admin=1 AND session_version=0",
    )
    .run();

  // Also handles a fresh/empty database. On existing deployments this performs
  // the one-time 96xxx -> 200+ code migration and refreshes descriptions/images.
  await ensureCatalog(database);
}

/**
 * Resolve the D1-backed database from the current Cloudflare request.
 *
 * The database is initialized lazily when the new/empty D1 database has not
 * received its tables yet. This protects deployments where the D1 database ID
 * is changed without a manual migration step.
 */
export async function getDb(): Promise<Database> {
  const { env } = getCloudflareContext();

  if (!env.DB) {
    throw new Error(
      "D1 binding `DB` is missing from the active Cloudflare Worker environment. " +
        "Make sure wrangler.jsonc defines d1_naghshiran and the latest Worker deployment includes that binding.",
    );
  }

  let ready = readyByDatabase.get(env.DB);
  if (!ready) {
    ready = ensureSchema(env.DB).catch((error) => {
      readyByDatabase.delete(env.DB);
      throw error;
    });
    readyByDatabase.set(env.DB, ready);
  }
  await ready;
  return createDatabase(env.DB);
}

export async function getRawDb(): Promise<D1Database> {
  await getDb();
  return getCloudflareContext().env.DB;
}
