-- Hide payment records from the routine admin list while preserving all payment evidence.
ALTER TABLE payments ADD COLUMN deleted_at TEXT;
CREATE INDEX IF NOT EXISTS idx_payments_deleted_created
  ON payments(deleted_at, created_at DESC);
