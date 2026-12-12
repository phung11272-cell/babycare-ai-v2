-- Add one-time device pairing and per-IP attempt limiting.
CREATE TABLE IF NOT EXISTS babycare_pairing (
  code_hash TEXT PRIMARY KEY NOT NULL,
  sync_key TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_babycare_pairing_expiry
ON babycare_pairing(expires_at);

CREATE TABLE IF NOT EXISTS babycare_pair_attempts (
  ip TEXT PRIMARY KEY NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  window_start TEXT NOT NULL
);
