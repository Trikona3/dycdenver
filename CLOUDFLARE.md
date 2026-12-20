# Cloudflare deployment

The website runs on the `om-yoga-denver` Cloudflare Worker. Cloudflare Workers
Builds deploys `Trikona3/dycdenver`, branch `main`.

- Build: `VITE_TURNSTILE_SITE_KEY=<public-site-key> npm run build:cloudflare`
- Deploy: `npx wrangler@4.176.0 deploy`
- Repository root: `/`
- Staging address: `https://om-yoga-denver.trikonamc.workers.dev`
- Production routes: `dycdenver.org/*` and `www.dycdenver.org/*`

The existing proxied DNS origin records are retained deliberately. Worker routes
serve the website from Cloudflare while same-zone subrequests reach the existing
PocketBase backend at `/hcgi/platform`. Do not replace these records with a
Workers custom domain or cancel Hostinger until the remaining backend is migrated.

Existing events, user accounts, uploaded files and historical submissions remain
in PocketBase. New form submissions, including phone numbers, remarks and consent
details, are saved in the private `om-yoga-denver-submissions` D1 database. The admin
page combines new and historical registrations/questions. Only verified admin
sessions can read submissions or answer questions. Public writes to the legacy
submission endpoints are blocked at the Worker.

Runtime secrets are set in Cloudflare, never in Git:
`PB_SUPERUSER_EMAIL`, `PB_SUPERUSER_PASSWORD`, `TURNSTILE_SECRET_KEY`.
The Turnstile site key used by the build is public. Its widget must allow
`dycdenver.org` and `www.dycdenver.org`.

For local Node development, continue using the existing `npm run dev` setup.
To build or deploy the Worker locally:

```sh
npm run build:cloudflare
npx wrangler@4.176.0 dev --port 8787
npm run deploy:cloudflare
```

The local Cloudflare emulator uses a separate local D1 database. The standard
Node development server continues to use the local PocketBase instance.

Checks: `npm run typecheck`, `npm run lint`, `npm run test:security`,
`npm run test:privacy`, and
`node --test tests/cloudflare-rate-limit.test.mjs tests/cloudflare-submissions.test.mjs`.
