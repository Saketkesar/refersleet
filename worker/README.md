# Refersleet Votes Worker (Cloudflare Workers + D1)

Powers the shared **"Worked X days ago"** community verification signal with spam protection:
- One vote per visitor per referral per day (hashed IP + UA, raw IPs never stored)
- Honeypot field (`website`) to drop bots
- Optional Cloudflare Turnstile verification via `TURNSTILE_SECRET`
- Strict origin CORS allowlist

## Setup
```bash
cd worker
npx wrangler d1 create refersleet-votes
# Copy the returned database_id into wrangler.toml and uncomment [[d1_databases]]
npx wrangler d1 execute refersleet-votes --remote --file=./schema.sql
npx wrangler secret put VOTE_SALT
npx wrangler deploy
```

Then set `VITE_COMMUNITY_API_URL` in your GitHub Actions / website build environment to the deployed Worker URL.
