-- Permanent local anti-replay registry for submitted payment slips.
CREATE TABLE IF NOT EXISTS slip_fingerprints (
  slip_hash TEXT PRIMARY KEY,
  payment_id TEXT NOT NULL REFERENCES payments(id),
  provider_reference TEXT UNIQUE,
  result_status TEXT NOT NULL DEFAULT 'PROCESSING'
    CHECK(result_status IN ('PROCESSING','VERIFIED','REJECTED','DUPLICATE','ERROR')),
  response_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_slip_fingerprints_payment
  ON slip_fingerprints(payment_id, created_at);
