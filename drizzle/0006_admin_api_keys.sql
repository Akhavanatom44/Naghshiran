-- Additive API key storage and primary manager account rename.
-- Existing users, orders, products and passwords are preserved.
CREATE TABLE IF NOT EXISTS admin_api_keys (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  created_by INTEGER NOT NULL,
  label TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  token_prefix TEXT NOT NULL,
  created_at INTEGER NOT NULL DEFAULT (CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)),
  last_used_at INTEGER,
  expires_at INTEGER,
  revoked_at INTEGER,
  FOREIGN KEY (created_by) REFERENCES users(id)
);
CREATE INDEX IF NOT EXISTS admin_api_keys_created_by_idx ON admin_api_keys(created_by, id);
UPDATE users
SET username = 'akhavan'
WHERE lower(username) = 'admin'
  AND is_admin = 1
  AND NOT EXISTS (SELECT 1 FROM users AS other WHERE lower(other.username) = 'akhavan' AND other.id <> users.id);
