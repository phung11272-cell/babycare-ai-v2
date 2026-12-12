-- BabyCare AI 3.1 – schema đầy đủ cho đồng bộ và ghép nối thiết bị
CREATE TABLE IF NOT EXISTS babycare_sync (
  key_hash TEXT PRIMARY KEY NOT NULL,
  data_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_babycare_sync_updated_at
ON babycare_sync(updated_at);

-- Mã ghép nối chỉ sống 5 phút; chỉ lưu mã băm, không lưu mã 6 số dạng rõ.
CREATE TABLE IF NOT EXISTS babycare_pairing (
  code_hash TEXT PRIMARY KEY NOT NULL,
  sync_key TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_babycare_pairing_expiry
ON babycare_pairing(expires_at);

-- Giới hạn thử ghép nối theo địa chỉ IP trong cửa sổ 5 phút.
CREATE TABLE IF NOT EXISTS babycare_pair_attempts (
  ip TEXT PRIMARY KEY NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  window_start TEXT NOT NULL
);
