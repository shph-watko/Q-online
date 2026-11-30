-- Safe performance indexes for the existing fortune_queue database.
CREATE INDEX IF NOT EXISTS idx_services_active_featured ON services(is_active, is_featured, created_at);
CREATE INDEX IF NOT EXISTS idx_sessions_open ON live_sessions(booking_open, status, starts_at);
CREATE INDEX IF NOT EXISTS idx_bookings_session_created ON bookings(live_session_id, created_at);
CREATE INDEX IF NOT EXISTS idx_bookings_customer_created ON bookings(customer_id, created_at);
CREATE UNIQUE INDEX IF NOT EXISTS idx_bookings_idempotency_key ON bookings(idempotency_key) WHERE idempotency_key IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_payments_status_created ON payments(status, created_at);
CREATE UNIQUE INDEX IF NOT EXISTS idx_payments_provider_reference ON payments(provider_reference) WHERE provider_reference IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_queue_session_status_sequence ON queue_tickets(live_session_id, status, queue_sequence);
CREATE UNIQUE INDEX IF NOT EXISTS idx_queue_one_active_per_session ON queue_tickets(live_session_id) WHERE status IN ('CALLED','IN_PROGRESS');
CREATE INDEX IF NOT EXISTS idx_customers_tiktok_username ON customers(tiktok_username);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at);