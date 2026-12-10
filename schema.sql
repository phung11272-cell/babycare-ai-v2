CREATE TABLE IF NOT EXISTS babycare_sync (
  key_hash TEXT PRIMARY KEY NOT NULL,
  data_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_babycare_sync_updated_at
ON babycare_sync(updated_at);
