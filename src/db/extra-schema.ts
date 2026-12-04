/**
 * Idempotent tables for the admin tools ported from Rose Gallery (visit
 * analytics and the security audit trail). Applied lazily by getDb().
 */
const NOW_MS = "(CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER))";

export const EXTRA_SCHEMA = [
  `CREATE TABLE IF NOT EXISTS admin_audit_log (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, username TEXT NOT NULL DEFAULT '', action TEXT NOT NULL, detail TEXT NOT NULL DEFAULT '', ip TEXT NOT NULL DEFAULT '', created_at INTEGER NOT NULL DEFAULT ${NOW_MS})`,
  `CREATE INDEX IF NOT EXISTS admin_audit_created_idx ON admin_audit_log(created_at)`,
  `CREATE TABLE IF NOT EXISTS analytics_events (id INTEGER PRIMARY KEY AUTOINCREMENT, type TEXT NOT NULL, path TEXT NOT NULL DEFAULT '', product_code INTEGER, source TEXT NOT NULL DEFAULT 'direct', ref_host TEXT NOT NULL DEFAULT '', visitor TEXT NOT NULL DEFAULT '', device TEXT NOT NULL DEFAULT 'desktop', created_at INTEGER NOT NULL DEFAULT ${NOW_MS})`,
  `CREATE INDEX IF NOT EXISTS analytics_created_idx ON analytics_events(created_at)`,
  `CREATE INDEX IF NOT EXISTS analytics_type_idx ON analytics_events(type, created_at)`,
];
