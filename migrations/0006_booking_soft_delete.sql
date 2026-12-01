-- Soft-delete bookings from the admin list while preserving payment and audit history.
ALTER TABLE bookings ADD COLUMN deleted_at TEXT;
CREATE INDEX IF NOT EXISTS idx_bookings_deleted_created
  ON bookings(deleted_at, created_at DESC);
