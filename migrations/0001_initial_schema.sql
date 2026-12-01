-- Baseline schema extracted from the already-provisioned fortune_queue database.\n-- Existing remote data is preserved; do not reapply this baseline to a populated database.\n\nCREATE TABLE admin_sessions (id TEXT PRIMARY KEY, token_hash TEXT NOT NULL UNIQUE, expires_at TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, last_seen_at TEXT);

CREATE TABLE IF NOT EXISTS app_settings (setting_key TEXT PRIMARY KEY, setting_value TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);

CREATE TABLE IF NOT EXISTS audit_logs (id TEXT PRIMARY KEY,actor TEXT NOT NULL,action TEXT NOT NULL,entity_type TEXT NOT NULL,entity_id TEXT,metadata_json TEXT,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);

CREATE TABLE IF NOT EXISTS auth_attempts (
  id TEXT PRIMARY KEY,
  ip_hash TEXT NOT NULL,
  succeeded INTEGER NOT NULL DEFAULT 0 CHECK(succeeded IN (0,1)),
  attempted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS bookings (id TEXT PRIMARY KEY,booking_no TEXT NOT NULL UNIQUE,live_session_id TEXT NOT NULL REFERENCES live_sessions(id),customer_id TEXT NOT NULL REFERENCES customers(id),service_id TEXT NOT NULL REFERENCES services(id),service_name_snapshot TEXT NOT NULL,price_satang INTEGER NOT NULL CHECK(price_satang>=0),question TEXT NOT NULL,allow_live_reading INTEGER NOT NULL DEFAULT 1 CHECK(allow_live_reading IN(0,1)),status TEXT NOT NULL DEFAULT 'PENDING_PAYMENT' CHECK(status IN('PENDING_PAYMENT','VERIFYING','PAID','CANCELLED','EXPIRED','COMPLETED')),created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,paid_at TEXT,completed_at TEXT, discount_satang INTEGER NOT NULL DEFAULT 0, promotion_code TEXT, updated_at TEXT, cancelled_at TEXT, public_token TEXT, idempotency_key TEXT, payment_status TEXT NOT NULL DEFAULT 'UNPAID', contact_line TEXT);

CREATE TABLE IF NOT EXISTS customers (id TEXT PRIMARY KEY,tiktok_username TEXT NOT NULL,display_name TEXT NOT NULL,phone TEXT,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, line_id TEXT);

CREATE TABLE IF NOT EXISTS faqs (
  id TEXT PRIMARY KEY,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK(is_active IN (0,1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS file_assets (
  id TEXT PRIMARY KEY,
  object_key TEXT NOT NULL UNIQUE,
  content_type TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  purpose TEXT NOT NULL,
  is_public INTEGER NOT NULL DEFAULT 0 CHECK(is_public IN (0,1)),
  booking_id TEXT REFERENCES bookings(id),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS live_sessions (id TEXT PRIMARY KEY,title TEXT NOT NULL,tiktok_handle TEXT NOT NULL,live_url TEXT,starts_at TEXT NOT NULL,booking_closes_at TEXT,max_queue INTEGER,status TEXT NOT NULL DEFAULT 'OPEN' CHECK(status IN('DRAFT','OPEN','LIVE','CLOSED','ENDED')),created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, queue_counter INTEGER NOT NULL DEFAULT 0, paused_at TEXT, overlay_token TEXT, announcement TEXT NOT NULL DEFAULT '', booking_open INTEGER NOT NULL DEFAULT 1 CHECK(booking_open IN (0,1)));

CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  customer_id TEXT REFERENCES customers(id),
  booking_id TEXT REFERENCES bookings(id),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  channel TEXT NOT NULL DEFAULT 'IN_APP',
  status TEXT NOT NULL DEFAULT 'PENDING',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  sent_at TEXT
);

CREATE TABLE IF NOT EXISTS payments (id TEXT PRIMARY KEY,booking_id TEXT NOT NULL REFERENCES bookings(id),amount_satang INTEGER NOT NULL CHECK(amount_satang>=0),provider TEXT NOT NULL DEFAULT 'THUNDER',provider_reference TEXT,qr_payload TEXT,status TEXT NOT NULL DEFAULT 'PENDING' CHECK(status IN('PENDING','VERIFYING','PAID','FAILED','DUPLICATE','REJECTED')),slip_object_key TEXT,verification_result_json TEXT,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,paid_at TEXT, uploaded_at TEXT, verified_at TEXT, rejection_reason TEXT, qr_image_object_key TEXT, expires_at TEXT, qr_expires_at TEXT, slip_hash TEXT, receiver_matched INTEGER, amount_matched INTEGER, duplicate_checked INTEGER NOT NULL DEFAULT 0);

CREATE TABLE IF NOT EXISTS promotions (id TEXT PRIMARY KEY, code TEXT NOT NULL UNIQUE, description TEXT NOT NULL DEFAULT '', discount_type TEXT NOT NULL CHECK (discount_type IN ('PERCENT','FIXED')), discount_value INTEGER NOT NULL CHECK (discount_value > 0), starts_at TEXT, ends_at TEXT, usage_limit INTEGER, uses INTEGER NOT NULL DEFAULT 0, is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0,1)), created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);

CREATE TABLE IF NOT EXISTS queue_events (id TEXT PRIMARY KEY,queue_ticket_id TEXT NOT NULL REFERENCES queue_tickets(id),event_type TEXT NOT NULL,actor TEXT NOT NULL DEFAULT 'operator',metadata_json TEXT,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);

CREATE TABLE IF NOT EXISTS queue_tickets (id TEXT PRIMARY KEY,booking_id TEXT NOT NULL UNIQUE REFERENCES bookings(id),live_session_id TEXT NOT NULL REFERENCES live_sessions(id),ticket_no TEXT NOT NULL,queue_sequence INTEGER NOT NULL,status TEXT NOT NULL DEFAULT 'WAITING' CHECK(status IN('WAITING','CALLED','IN_PROGRESS','COMPLETED','SKIPPED','NO_SHOW','CANCELLED')),called_at TEXT,started_at TEXT,completed_at TEXT,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, note TEXT, public_token TEXT, last_called_at TEXT, call_count INTEGER NOT NULL DEFAULT 0,UNIQUE(live_session_id,ticket_no),UNIQUE(live_session_id,queue_sequence));

CREATE TABLE IF NOT EXISTS reviews (
  id TEXT PRIMARY KEY,
  booking_id TEXT REFERENCES bookings(id),
  display_name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
  review_text TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK(status IN ('PENDING','APPROVED','REJECTED','HIDDEN')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  moderated_at TEXT
);

CREATE TABLE IF NOT EXISTS service_categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  icon TEXT NOT NULL DEFAULT 'book-open',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK(is_active IN (0,1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS services (id TEXT PRIMARY KEY,name TEXT NOT NULL,description TEXT NOT NULL DEFAULT '',price_satang INTEGER NOT NULL DEFAULT 0 CHECK(price_satang>=0),duration_minutes INTEGER NOT NULL DEFAULT 10,is_free INTEGER NOT NULL DEFAULT 0 CHECK(is_free IN(0,1)),is_active INTEGER NOT NULL DEFAULT 1 CHECK(is_active IN(0,1)),created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, slug TEXT, category_id TEXT REFERENCES service_categories(id), thumbnail_object_key TEXT, questions_limit INTEGER NOT NULL DEFAULT 1, tarot_cards INTEGER, is_featured INTEGER NOT NULL DEFAULT 0 CHECK(is_featured IN (0,1)));

CREATE TABLE IF NOT EXISTS site_content (
  content_key TEXT PRIMARY KEY,
  content_value TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS slip_verifications (
  id TEXT PRIMARY KEY,
  payment_id TEXT NOT NULL REFERENCES payments(id),
  provider_reference TEXT UNIQUE,
  is_duplicate INTEGER NOT NULL DEFAULT 0,
  amount_satang INTEGER,
  receiver_matched INTEGER,
  amount_matched INTEGER,
  response_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);