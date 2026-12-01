# Q-Online Implementation

## Cloudflare resources

- Worker: `q-online`
- D1: `fortune_queue`
- R2: `fortune-queue-assets`
- Public URL: `https://q-online.hr-phonixcenter.workers.dev`
- Admin URL: `https://q-online.hr-phonixcenter.workers.dev/dashboard`

## Administrator passcode (plain passcode entry)

The administrator enters a normal passcode in the dashboard. The passcode is stored only as a Cloudflare Worker Secret, not in GitHub, frontend code, or D1.

Set this Worker Secret:

- Name: `ADMIN_PASSWORD`
- Value: the administrator's actual passcode (for this store, the owner-selected passcode).

In Cloudflare Dashboard open Workers & Pages > q-online > Settings > Variables and Secrets > Add > Secret. After saving, deploy/restart the Worker if prompted.

The Worker compares the submitted passcode with the secret using a constant-time comparison. The secret binding is not exposed to the browser. For backward compatibility only, the Worker still recognizes the previous PBKDF2 hash configuration when `ADMIN_PASSWORD` is absent; the direct `ADMIN_PASSWORD` secret takes precedence.

## Thunder payment configuration

Set these as Worker Secrets only after obtaining the real merchant credentials:

- `THUNDER_API_KEY`
- `THUNDER_PROMPTPAY_MSISDN`
- `PAYMENT_QR_TTL_MINUTES` (optional, defaults to 10 minutes)

QR generation and slip verification are implemented but cannot complete live payments until the merchant account credentials and receiving PromptPay identifier are configured and tested.

## Local development

1. Install Node.js 20+ and Git.
2. Run `npm install`.
3. Run `npm run dev`.
4. Never place production secrets in committed files.

## Deployment

The GitHub Actions workflow at `.github/workflows/deploy.yml` uploads uncompressed HTML/CSS/JavaScript assets to R2 and deploys Worker `q-online`.

Add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as GitHub Actions repository secrets to enable push-to-main deployment. The Cloudflare token needs permission to deploy Workers and write to the target R2 bucket.

## Current API

Public:
- `GET /api/health`
- `GET /api/services`
- `GET /api/sessions`
- `POST /api/bookings`
- `POST /api/payments/:bookingNo/qr`
- `POST /api/payments/:bookingNo/slip`
- `GET /api/queue/:bookingNo?token=...`

Admin (requires HttpOnly session cookie):
- `POST /api/admin/login`
- `GET /api/admin/me`
- `POST /api/admin/logout`
- `GET /api/admin/dashboard`
- `GET /api/admin/queue`
- `GET /api/admin/bookings`
- `GET/POST /api/admin/services`
- `PUT /api/admin/services/:id`
- `GET/POST /api/admin/sessions`
- `PATCH /api/admin/sessions/:id`
- `GET /api/admin/payments`
- `GET /api/admin/payments/:id/slip`
- `POST /api/admin/payments/:id/approve|reject`
- `GET /api/admin/customers`
- `POST /api/admin/queue/:id/call|start|complete|skip`

## Important production notes

- Current queue updates use refresh/polling. Durable Objects + WebSocket push remain a follow-up.
- Test payment verification against the actual merchant account before receiving customer payments.
- Queue operations should undergo concurrency/load testing before a high-volume launch.
- Private payment slips are stored in R2 and returned only through an authenticated admin route.
- Use a secure, unique administrator passcode and change it if it is ever shared.


## Service cover images

- Admin creates or edits a service and selects a JPG, PNG, or WebP cover image (maximum 5 MB).
- Worker validates MIME type and file signature, then stores the image in the existing private R2 bucket under a public service-image prefix.
- D1 `services.thumbnail_object_key` stores the R2 object key.
- Public image delivery uses `GET /api/media/services/:serviceId`; the object key itself is not exposed to customers.
- Customer service cards and the booking service selector show the selected service cover.
- Replacing a cover removes the previous service cover object after the new upload is stored.


## Ten-minute payment deadline

- Each paid booking receives a fixed expiry timestamp at the time it is created (10 minutes).
- Creating or refreshing a QR code does not extend the deadline.
- The booking tracking endpoint checks expiry and returns customer-facing Thai status labels without exposing internal payment status values.
- When the deadline is reached, the Worker marks the booking `EXPIRED`, marks the payment `FAILED` with a Thai expiry reason, and cancels any not-yet-started queue ticket.
- The customer can continue to check the booking later using the same booking number and private tracking token; the status is retained and shown as cancelled due to timeout.
- The tracking page displays a `MM:SS` countdown and calls the tracking API at zero.
- A Cloudflare Cron Trigger runs the expiry sweep every minute so bookings are also cancelled when the customer closes the page.


## Admin system settings

The `/dashboard` Settings area is divided into five working sections:

- 17.1 General store profile, contact channels, logo and favicon.
- 17.2 Queue numbering, limits, advance-booking window, expiry, estimated service time and queue flags.
- 17.3 Receiving account, PromptPay ID, QR expiry, verification switches, refund policy, fee and Thunder secret status.
- 17.4 Theme colors, font, service-card style, banner, page sections and dark-mode flag.
- 17.5 Admin passcode change, session duration, login lockout, active sessions, login history, secret guidance and private file access.

Settings are stored in D1 `app_settings`; uploaded logo, favicon and banner files are stored in R2. Worker Secrets are not readable by the application and must be managed in the Cloudflare dashboard. The new settings page is served as `/assets/settings.js`.


## Bank slip verification and duplicate prevention

Paid bookings use Thunder Solution API v2 `POST /verify/bank` with the uploaded image, expected amount, account matching and duplicate checking enabled. A booking is automatically paid and queued only when Thunder returns a successful verification, a non-duplicate transaction reference, the exact expected amount, and a matched registered recipient account (when recipient matching is enabled).

Important implementation details:

- `matchedAccount` is an account object, not a boolean. The Worker checks the returned object and its `bankNumber`.
- Uploads are limited to 4 MB and checked against PNG/JPEG file signatures.
- D1 `slip_fingerprints` stores a unique SHA-256 per uploaded image and a unique provider transaction reference, preventing the same image or bank transaction from being credited to another booking.
- Thunder's `isDuplicate` response is terminal for that upload: the payment is marked `DUPLICATE`, no queue ticket is created, and the customer can submit a different slip while the booking deadline remains open.
- Amount mismatch, invalid/unverifiable slips and unmatched registered recipient accounts are rejected without issuing a queue ticket.
- Network failures or Thunder quota/service failures are marked `FAILED`, never treated as paid, and the customer can retry the same image after the verification service becomes available.
- Customers can see the reason in tracking and upload a replacement slip from the tracking page. Admin payment records display the rejection reason.
- The D1 migration `0005_slip_fingerprints.sql` creates the persistent anti-replay registry.

- Thunder may return `SLIP_PENDING` for recent Bangkok Bank transfers (the provider documentation notes that slips from the last five minutes may not be ready). These are marked retryable rather than fake/duplicate; the same image can be resubmitted after waiting.
