# Q-Online

Modern online service booking, payment, and live queue management.

## Project

- GitHub: `shph-watko/Q-online`
- Cloudflare Worker: `q-online`
- Frontend: React + TypeScript + Vite
- API: Hono on Cloudflare Workers
- Database: Cloudflare D1
- Object storage: Cloudflare R2
- Queue realtime: Durable Objects + WebSocket
- Payment: Thunder Solution integration (credentials supplied via Cloudflare secrets)

## Security

Never commit admin passwords, session secrets, Thunder API keys, R2 credentials, or customer payment slips.

## Status

Initial project scaffold is being built. See `docs/IMPLEMENTATION.md` for the deployment checklist.
