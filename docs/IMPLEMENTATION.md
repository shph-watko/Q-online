# Q-Online Implementation

## Cloudflare resources currently connected

- Worker: `q-online`
- D1: `fortune_queue`
- R2: `fortune-queue-assets`
- Worker public URL: `https://q-online.hr-phonixcenter.workers.dev`

These resources already existed and were reused. The initial data in D1 was preserved.

## Run locally

1. Install Node.js 20+.
2. Run `npm install`.
3. Copy `.dev.vars.example` to `.dev.vars` and enter local-only values.
4. Run `npm run dev`.

## Deploy

Connect `shph-watko/Q-online` to Cloudflare Workers Builds, or use `npx wrangler deploy` after authenticating Wrangler. Keep the configured Worker name `q-online`.

The Worker must have these bindings:

- `DB`: D1 database `fortune_queue`
- `ASSETS`: R2 bucket `fortune-queue-assets`

The public website assets are stored in R2 under `site/` as ordinary uncompressed HTML/CSS/JavaScript objects with explicit content types. The Worker serves those assets and the API from one origin.

## Required credentials before production use

Do not put any credential in source control.

Set these through Cloudflare Dashboard > Workers & Pages > q-online > Settings > Variables and Secrets:

- `ADMIN_PASSWORD_HASH`: PBKDF2-SHA256 hash using 100,000 iterations (supported by Cloudflare Workers Web Crypto) in the format `pbkdf2$iterations$saltBase64Url$hashBase64Url`. Never set the plaintext passcode.
- `THUNDER_API_KEY`: Thunder API key from the merchant account.
- `THUNDER_PROMPTPAY_MSISDN`: PromptPay recipient configured for the merchant account.
- `PAYMENT_QR_TTL_MINUTES`: optional QR expiry in minutes (default 10).

The application checks the Worker secret `ADMIN_PASSWORD_HASH` first, then the legacy D1 `app_settings.admin_password_hash` value. Use the repository helper (`npm run admin:hash`) to generate a PBKDF2-SHA256 value using 100,000 iterations, which is the maximum supported by the current Cloudflare Workers Web Crypto runtime. Add the generated value as a Worker Secret named `ADMIN_PASSWORD_HASH`; it overrides the legacy D1 value. A legacy hash with a higher iteration count is rejected with a setup message rather than causing a Web Crypto exception.

The current connected deployment does not yet have the Thunder merchant credentials. QR creation will return a configuration error until both Thunder values have been supplied. Uploaded slips can be marked for manual review when the API key is absent.

## Current implemented API

Public:
- `GET /api/health`
- `GET /api/services`
- `GET /api/sessions`
- `POST /api/bookings`
- `POST /api/payments/:bookingNo/qr`
- `POST /api/payments/:bookingNo/slip`
- `GET /api/queue/:bookingNo?token=...`

Admin (requires the HttpOnly session cookie):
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

## Important scope notes

- The current queue screen refreshes by requesting current queue data; Durable Objects and WebSocket push are planned hardening, not part of this initial runtime.
- Queue completion and next-call are implemented through D1 updates and guarded status transitions. A dedicated Durable Object coordinator and concurrency/load testing are still recommended before handling very high concurrency.
- Turnstile, LINE OA, email, multi-staff permissions, refunds, advanced CMS, advanced promotions, and multi-provider dispatch are staged follow-up features.
- The owner should verify the recipient account and amount against the actual bank account before manually approving any slip.
- The upload endpoint stores slips in the private R2 prefix and never returns their object keys to customers.


## GitHub Actions deployment

A workflow is included at `.github/workflows/deploy.yml`. On pushes to `main`, it checks the Worker source, compresses the static site, uploads the compressed HTML/CSS/JS to the existing R2 bucket, and deploys Worker `q-online`.

Before automatic deployment can run, add these repository Actions secrets in GitHub:

- `CLOUDFLARE_API_TOKEN`: a Cloudflare API token with the account permissions required to deploy Workers and write objects to the target R2 bucket.
- `CLOUDFLARE_ACCOUNT_ID`: the Cloudflare account ID.

Until both secrets exist, the workflow records a notice and skips deployment rather than failing. The app's runtime secrets (`ADMIN_PASSWORD_HASH`, `THUNDER_API_KEY`, `THUNDER_PROMPTPAY_MSISDN`) remain Worker secrets and are not part of GitHub Actions.
