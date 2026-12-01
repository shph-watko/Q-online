-- Keep QR expiry independent from the overall booking/payment deadline.
ALTER TABLE payments ADD COLUMN qr_expires_at TEXT;
