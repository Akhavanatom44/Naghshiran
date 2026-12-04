import { getRawDb } from "@/db";

/**
 * Append-only trail of sensitive staff actions (sign-in, backups, restores,
 * password and settings changes). Logging must never break the action itself.
 */
export async function logAdminEvent(
  actor: { id: number | null; username: string },
  action: string,
  detail = "",
  req?: Request,
) {
  try {
    const db = await getRawDb();
    const ip = (req?.headers.get("cf-connecting-ip") ?? "").slice(0, 64);
    await db
      .prepare(
        "INSERT INTO admin_audit_log (user_id, username, action, detail, ip) VALUES (?, ?, ?, ?, ?)",
      )
      .bind(actor.id, actor.username.slice(0, 64), action.slice(0, 64), detail.slice(0, 500), ip)
      .run();
    // Keep the log bounded.
    await db
      .prepare(
        "DELETE FROM admin_audit_log WHERE id < (SELECT COALESCE(MAX(id), 0) - 2000 FROM admin_audit_log)",
      )
      .run();
  } catch (error) {
    console.error("[audit] could not write event", error);
  }
}
