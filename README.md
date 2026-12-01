# Q-Online

Modern online service booking, payment and queue management.

- GitHub: `shph-watko/Q-online`
- Cloudflare Worker: `q-online`
- Public URL: https://q-online.hr-phonixcenter.workers.dev
- Admin URL: https://q-online.hr-phonixcenter.workers.dev/dashboard
- D1: `fortune_queue`
- R2: `fortune-queue-assets`

## Stack
Lightweight responsive customer/admin frontend (HTML, CSS and JavaScript), Cloudflare Worker API, D1, R2 and Thunder Solution integration.

## Design
Minimal Modern UI using the supplied soft yellow, peach, light-blue, pale-gray and white palette. Fonts: IBM Plex Sans Thai and Inter. Icons: Lucide-style line icons. Admin dialogs are centered, responsive and medium/large. No TH Sarabun PSK, sticker emoji or SweetAlert2.

## Security
Never commit administrator passcodes, session credentials, Thunder API keys, or customer payment slips. Use Cloudflare Worker Secrets. See [implementation notes](docs/IMPLEMENTATION.md).

## Status
Initial storefront, admin dashboard, D1-backed booking/queue APIs and R2 static assets have been deployed. Payment automation remains disabled until merchant Thunder credentials are configured.


## GitHub deployment
The repository includes a GitHub Actions workflow for deploying Worker `q-online` and uploading the static files to R2 as ordinary uncompressed web assets. Add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as repository Actions secrets to enable push-to-main deployment.


## Admin sign-in
The dashboard accepts a normal passcode. Set the Cloudflare Worker Secret named `ADMIN_PASSWORD` to the chosen passcode. Do not use a PBKDF2 hash for this setting.
