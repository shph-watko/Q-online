-- Soft-delete markers for rounds, services and customer directory entries.
ALTER TABLE live_sessions ADD COLUMN deleted_at TEXT;
ALTER TABLE services ADD COLUMN deleted_at TEXT;
ALTER TABLE customers ADD COLUMN deleted_at TEXT;
CREATE INDEX IF NOT EXISTS idx_live_sessions_deleted_starts
  ON live_sessions(deleted_at, starts_at);
CREATE INDEX IF NOT EXISTS idx_services_deleted_active
  ON services(deleted_at, is_active, created_at);
CREATE INDEX IF NOT EXISTS idx_customers_deleted_created
  ON customers(deleted_at, created_at DESC);
