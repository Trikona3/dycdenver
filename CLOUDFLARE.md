# Cloudflare deployment

The website, accounts, events and private submissions run on Cloudflare Workers
and D1. There is no Hostinger backend, mailer, image service or runtime proxy.
The old /hcgi/platform endpoint returns 410. Historical apps/pocketbase source
files are retained for reference and are not run or deployed.

- Worker: om-yoga-denver
- Custom domains: dycdenver.org and www.dycdenver.org
- Staging: https://om-yoga-denver.trikonamc.workers.dev
- D1: om-yoga-denver-submissions, bound as SUBMISSIONS
- R2 image storage: om-yoga-denver-images, bound as IMAGES
- Repository: Trikona3/dycdenver, production branch main
- Daily schedule: 15 9 * * *, extending the next three months of classes

Worker custom domains manage both website hostnames. Do not restore the old
Hostinger A/AAAA records or www CNAME. The krishnarjuna subdomain is unchanged.

## Database and migrations

Existing users and their password hashes were migrated to D1 with the events.
Static images remain in apps/web/public/images. Admin uploads are stored in the
dedicated om-yoga-denver-images R2 bucket, under events/ and classes/ folders.
The private bucket is bound as IMAGES in wrangler.jsonc; the Worker serves only
supported images through /images/uploads/<folder>/<generated-filename>.
Uploads require an administrator session and are limited to 5 MiB (shown as
5 MB) in both the browser and server. JPEG, PNG, WebP and GIF are accepted;
server MIME/signature checks reject unsupported content, including SVG.
Replaced/detached images remain stored to preserve historical/shared references.
For a new Cloudflare account, create this bucket before deploying:
`npx wrangler@4.176.0 r2 bucket create om-yoga-denver-images`.
Wrangler local development uses separate local R2 storage automatically.
Workers Builds tokens must have access to this bucket as well as the Worker/D1.
Private migration
backups are in ignored .cache/cloudflare-cutover; never commit them. The original
source database remains a backup and is no longer a live dependency.

Add numbered SQL migrations under migrations/. Wrangler's build hook runs
scripts/cloudflare-migrations.mjs before production deployment on Workers Builds.
It applies pending D1 migrations on main; failures stop deployment. Local and
preview builds skip production migrations. Cloudflare supplies the branch
variables described in its [Workers Builds configuration](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/).

Workers Builds uses repository root /, build command npm run build:cloudflare,
and deploy command npx wrangler@4.176.0 deploy. Set VITE_TURNSTILE_SITE_KEY as a
public build variable. The build API token needs D1 Edit as well as Worker deploy
permissions. The hook is wired in this repository; its next Git-triggered run
still needs verification with that build token. No admin database-update page
or public migration button is required.

Manual deployment: npm run deploy:cloudflare. This builds, applies pending remote
migrations, then deploys. To migrate only, use npm run db:migrate:remote. Back up
D1 before destructive schema/data changes. Migrations do not copy local test
records to production.

## Secrets and email

Runtime secrets live in Cloudflare: AUTH_SECRET and TURNSTILE_SECRET_KEY. Keep
the existing AUTH_SECRET; rotating it signs everyone out. The unused PocketBase
superuser secrets have been removed from the Worker.

Transactional email needs a Cloudflare Email Sending EMAIL binding and authorized
sender matching MAIL_FROM. This binding is not configured yet. Password-reset
and verification requests return an explicit unavailable response until it is
connected. Signup uses a chosen password and existing passwords remain valid.
Registrations are saved even when their confirmation email is unavailable.
No reset or test emails were sent during migration. Inbound mailbox hosting/MX
is a separate setup.

### Remaining email activation (CF-002)

The current Wrangler login cannot administer email or edit DNS: email and DNS
API reads returned HTTP 403 on 2026-12-30. No additional mail-provider credentials
are configured. Keep the current AUTH_SECRET and Turnstile secret unchanged.

To activate sending, an authorized account owner must onboard dycdenver.org in
Cloudflare Dashboard > Compute > Email Service > Email Sending, and verify the
generated bounce, SPF, DKIM and DMARC configuration. This is separate from the
root domain's incoming MX records. See the official
[sending setup](https://developers.cloudflare.com/email-service/get-started/send-emails/).
Check the account plan: Workers Free permits only verified destination addresses;
arbitrary member recipients require the appropriate paid plan. Do not change
the billing plan without the user's authorization.

After confirming the sender domain is active, add this top-level configuration
to wrangler.jsonc and redeploy the reviewed Worker:

```json
"send_email": [
  {
    "name": "EMAIL",
    "allowed_sender_addresses": ["info@dycdenver.org"]
  }
]
```

MAIL_FROM is already info@dycdenver.org. The sender allowlist follows Cloudflare's
[send binding configuration](https://developers.cloudflare.com/email-service/configuration/send-bindings/).
The binding has deliberately not been enabled before sender onboarding can be
verified. Validate delivery to a recipient selected by the user; do not trigger
password resets or verification messages for existing members as a setup test.

Incoming mail must stay with the existing Hostinger mailbox, as confirmed by
the user on 2026-12-30. Do not enable Cloudflare incoming forwarding or migrate
the mailbox. Cloudflare remains the DNS and website provider.

After the user applied mail records, Cloudflare public DNS confirms both
Hostinger MX records, the Hostinger SPF record and all three DKIM CNAMEs below.
The latest recheck confirms that Google public DNS now agrees on MX/SPF/DKIM.
Both resolvers now return exactly one TXT policy at _dmarc:
v=DMARC1; p=reject; sp=reject; adkim=s; aspf=s;. The duplicate-policy issue is
resolved. The active policy omits rua, so optional aggregate reporting is not
configured. Hostinger mail DNS is ready for a mailbox send/receive test.
The agent's DNS API access remains unavailable; this verification changed no
live records. Actual mailbox send/receive delivery has not been tested.

For standard Hostinger Mail, the provider documents these records:

| Type | Name | Priority | Target/value |
| --- | --- | --- | --- |
| MX | @ | 5 | mx1.hostinger.com |
| MX | @ | 10 | mx2.hostinger.com |
| TXT | @ | - | v=spf1 include:_spf.mail.hostinger.com ~all |
| CNAME | hostingermail-a._domainkey | - | hostingermail-a.dkim.mail.hostinger.com |
| CNAME | hostingermail-b._domainkey | - | hostingermail-b.dkim.mail.hostinger.com |
| CNAME | hostingermail-c._domainkey | - | hostingermail-c.dkim.mail.hostinger.com |

Source: [Hostinger Mail manual DNS setup](https://www.hostinger.com/support/8671319-set-up-a-domain-for-hostinger-email-manually/).
These are the standard Hostinger values now visible through Cloudflare public
DNS. Confirm the mailbox service in Hostinger hPanel > Emails > Mailboxes > Domain settings;
Hostinger-sold Titan mailboxes use different DNS values. Set mail CNAMEs to
DNS-only in Cloudflare. Replace/merge the existing SPF record rather than
adding a second SPF record. Retain the single strict DMARC policy above. Retain
the existing mailbox account and messages, website custom domains and
KrishnArjuna mapping. Once authorized DNS access is available, apply the
provider-confirmed values and verify DNS and mailbox delivery.

## Local development and checks

Use Node.js 24+ and install dependencies with bun install. Run npm run dev; it
builds the Worker, applies migrations to a separate local D1 database and starts
Wrangler at http://localhost:3000. It creates an ignored .dev.vars with a local
signing secret. Configure local Turnstile keys in apps/web/.env. PocketBase and
Hostinger credentials are not needed.

Run npm run typecheck, npm run lint and npm run test:cloudflare. The current
integration suite uses isolated SQLite and mock mail; it does not change live
records or send email. On Windows PowerShell use npm.cmd if npm.ps1 is blocked.
