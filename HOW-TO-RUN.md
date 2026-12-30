# How to run this project

This archive holds your website's code, its database and uploaded files (in
`apps/pocketbase/pb_data/`, if it uses PocketBase) and its secrets (in `.env`).

`.env` holds every secret of the site, including the keys to its database admin
account. Keep it private, and never commit it to a public repository.

## 1. Install the tools

- Node.js 24 or later: https://nodejs.org/
- Bun, which installs the dependencies the way the platform does, from `bun.lock`: https://bun.sh/
- PocketBase 0.42.3, if the project has an `apps/pocketbase` folder: download the build for your system from https://ganigeorgiev.com/pocketbase/pocketbase/releases?expr=tag%3D%22v0.42.3%22. Unzip it and put the `pocketbase` program on your `PATH`.

## 2. Install the dependencies

In the project folder, run:

```sh
bun install
```

## 3. Point the site at your computer

On the published site, addresses starting with `/hcgi/api` reach its API server and
`/hcgi/platform` reaches PocketBase. Nothing answers them on your computer, so search
the project for them (usually in `apps/web/src/lib/`) and replace:

- `/hcgi/api` with `http://localhost:3001`
- `/hcgi/platform` with `http://localhost:8090`

Leave full addresses built from `WEBSITE_DOMAIN`, such as
`https://${process.env.WEBSITE_DOMAIN}/hcgi/platform`: they point at the published site.

If the project has an `apps/api` folder, also set `CORS_ORIGIN` in `.env` to
`http://localhost:3000`, so the API server accepts requests from the site.

## 4. Start the site

```sh
npm.cmd run dev
```

On macOS or Linux you can load `.env` with your shell instead:

```sh
set -a; . ./.env; set +a
npm run dev
```

On Windows PowerShell use `npm.cmd` to avoid the blocked `npm.ps1` wrapper. The
development launcher loads the root `.env`, starts the bundled PocketBase executable
from `apps/pocketbase`, and loads the web app's `.env` for verification keys.
On macOS/Linux use `npm run dev`.

Then open http://localhost:3000.

## Add programmes and events manually

Visitors can create an account at `/signup` using their name, email and a password,
without registering for an event. The sign-in page and footer link to account
creation. Standalone signup uses `/api/signup`, spam verification and rate limits;
the server creates only regular member accounts under PocketBase's public rules.
Email ownership is not marked verified during signup. Visitors choose their own
password, so account creation does not depend on password-reset email delivery.
New signups are signed in and sent to `/account` when authentication succeeds;
otherwise they receive a link to sign in manually. After signing in, members go
to `/account` (My events); admin accounts go to `/admin`.
The member dashboard shows upcoming and past registered events and a sign-out
button. Registrations made while signed in are linked to the authenticated account
on the server. Older guest registrations match only after the account's email has
been verified. The private `/api/my-events` endpoint uses POST and never accepts a
caller-supplied user ID or email to select registrations.

Apply PocketBase migration `1798620000_registration_account.js` before deploying
the dashboard or recording account-linked registrations. It adds an optional
`accountId` field without changing existing collection access rules. Cloudflare
registrations keep the same field in the existing private D1 payloads; no new D1
table is required. The dashboard combines these with historical PocketBase records.
Run `npm run test:dashboard` to build the Worker and test account isolation,
event history, database matching, and account-linked registration. The integration
test mocks all external services and does not send any email or create live users.

Website administration is at `https://dycdenver.org/admin`; sign-in is at
`https://dycdenver.org/login`. Admin access is enabled for `omyoga@dycdenver.org`.
For the first sign-in, choose **Forgot your password?**, enter that email, and use
the emailed link to set your own password. Then sign in normally.

1. Open **Admin → Events → Add event**.
2. Choose **Class** for a programme, or **Event** for a gathering.
3. Enter the title, summary, description, start and end dates, and location.
   Date/time fields use the timezone of the device used to enter them; the public
   website and calendar display every saved date in Denver time.
4. Leave the image URL blank if no image is needed. Use **Online** or
   **In person — venue to be confirmed** when the venue is not yet known.
5. Choose **Save event**. Use the pencil beside a listing to edit it later.

Events and the calendar share the same records. The homepage automatically shows
the next three upcoming **Class** listings. Add one record per dated session;
recurring sessions are not generated automatically. The January 2027 programme
records represent the first sessions provided by the owner.

The calendar and homepage schedule become available on the published site when
the updated frontend is deployed. Adding or editing records in Admin afterward
does not require a code deployment.

## Sync calendar events between local and production

The database sync commands copy only records in PocketBase's `events` collection
(events, classes and announcements). They do not sync users, registrations,
questions, uploaded files, schema changes or the source-defined programme
descriptions. Syncing is manual and separate from the website deploy.

From the repository root, run one direction at a time:

```sh
npm run db:preview:local-to-production
npm run db:preview:production-to-local
npm run db:sync:local-to-production
npm run db:sync:production-to-local
```

In Windows PowerShell, use `npm.cmd` instead of `npm`. Each command displays the
proposed additions and field updates. The `preview` commands never write; the
`sync` commands require typing the exact direction-specific approval phrase
before writing. Sync never deletes records. Events are matched by type, title
and start date; changed matching fields are copied from the source while
preserving the target record ID and its registrations. If an event's title,
type or start date changed, the command treats it as a new event and leaves the
old target event untouched for review. Target-only events are reported and
never deleted. If a sync request fails after applying some records, rerun the
preview; completed changes will no longer be proposed.

Before writing, the command saves a snapshot of the target events to the ignored
`apps/pocketbase/sync-backups/` directory and rechecks that data has not changed
since preview. It reads `PB_SUPERUSER_EMAIL` and `PB_SUPERUSER_PASSWORD` from the
root `.env` for authorization; optional `PB_LOCAL_SUPERUSER_EMAIL`,
`PB_LOCAL_SUPERUSER_PASSWORD`, `PB_PRODUCTION_SUPERUSER_EMAIL` and
`PB_PRODUCTION_SUPERUSER_PASSWORD` variables can be used when the environments
have different credentials. No sync runs as part of the website deployment.

## Recurring classes

Use **Admin → Recurring classes → Add recurring class**. Choose the first date,
weekday(s), Denver start time, duration, and weekly or alternate-week repeat.
An optional final date ends the series. Add holiday/break dates with the skip-date
picker; these omissions remain saved when the calendar extends. Everything is free.

Saving schedules the next three calendar months. The Cloudflare daily scheduled
handler extends that window after deployment; **Manage dates → Refresh next three
months** does the same manually and is available during local development. Use
**Change** or **Skip date** for one session only. Schedule edits update ordinary
future sessions, retain individual exceptions, and preserve past sessions and their
registrations. Pause a class by clearing **Class is active**. Pausing hides its
future dates and stops new registrations; reactivating restores scheduled dates
while retaining manual skips and date changes.

Existing single class listings have **Make recurring** in the Events tab. Confirm
the repeat schedule in the form before saving. The original event ID, link and
registrations remain attached to that session. Existing bookings remain specific
session bookings; they are not silently converted to ongoing-class enrolments.
Actual repeat schedules and holiday choices are entered by the administrator.

Visitors can join the ongoing class or choose a single upcoming session. They can
register without an account. Signed-in registrations appear at `/account` as
**My classes** and **My session registrations**. An optional HTTPS WhatsApp group
invite is offered after registration and in the owner's dashboard; it is hidden
from public class/event data. Joining WhatsApp is optional. The administrator's
Registrations tab distinguishes whole-class and session registrations.

Before deploying this feature, apply
`apps/pocketbase/pb_migrations/1798621000_recurring_classes.js` with the existing
PocketBase migration workflow, and publish the updated registration-confirmation
hook. Deploy the Worker afterward so its cron trigger and routes match the schema.
The migration adds `class_series`, session metadata and optional class enrolment
fields, and makes the registration phone/event fields optional for class signups.
It preserves existing records. Local/production event-copy commands do not copy
class masters, exclusions or exception metadata; configure recurring classes in
the target environment rather than copying generated sessions with those commands.

Run `npm run test:classes` for scheduling/DST/validation tests and integration checks
against a fresh, isolated PocketBase test database. The integration test uses the
local PocketBase binary (or `POCKETBASE_TEST_BIN`), intercepts confirmation delivery,
and never writes to the live database or sends email. Also run `npm run typecheck`,
`npm run lint`, and the existing dashboard/security tests.

## Cloudflare Turnstile

Registration for details, event registration, and event question forms use a visible Cloudflare Turnstile check. Create a **Managed** Turnstile widget for your site hostname in the Cloudflare dashboard. Configure both keys in `apps/web/.env` before running the site (use the same values in your hosting environment when publishing):

```env
VITE_TURNSTILE_SITE_KEY=your-public-site-key
TURNSTILE_SECRET_KEY=your-secret-key
```

The public key is safe to expose to the browser; keep the secret key server-only. Restart the web server after changing the keys. Without working keys, forms stay disabled and the server rejects submissions.

The server validates each token with Cloudflare, checks the hostname, rejects token reuse in this process and limits submissions to five attempts per visitor IP every ten minutes. PocketBase rejects direct public writes to submission collections, so requests must go through the protected `/api/submit` route. Apply the included PocketBase migrations before deploying the updated web server. The server needs the existing `PB_SUPERUSER_EMAIL` and `PB_SUPERUSER_PASSWORD` environment settings to save verified submissions.

Cloudflare's test keys can be used explicitly for local development only; they do not provide bot protection. The production server rejects test secret keys. Documentation: https://developers.cloudflare.com/turnstile/get-started/ and https://developers.cloudflare.com/turnstile/troubleshooting/testing/.

## Privacy, cookies and registration

The privacy notice is at `/privacy`, with working links from the registration form and footer. Public privacy and event-update support goes to `info@dycdenver.org`, as confirmed by the owner. The bottom cookie banner offers equal accept/reject options, category settings and persistent footer controls. Optional tracking stays off until permission is given. Global Privacy Control disables marketing even if a legacy cookie granted it. Revocation removes known first-party tracking cookies and reloads to stop previously loaded tracking scripts. Essential Cloudflare verification remains available when optional cookies are rejected.

The compact registration form reuses the existing private `enquiries` collection. The phone field is optional unless text updates are selected. Separate email/text choices start checked, as requested by the owner, and remain visible so visitors can untick either before submitting; consent wording, version and server timestamp are saved with new requests. Older requests do not acquire marketing permission. Apply all PocketBase migrations before deploying. This change records update preferences; it does not connect a bulk-email or SMS sending service.

Run `npm run test:privacy` for cookie consent and script-gating regression checks, plus `npm run lint`, `npm run typecheck` and `npm run build`.

### Compliance review — December 17, 2026

Scope: this repository and local website behavior. This is an engineering review of privacy, consent, forms and accessibility controls, not a certification that the organization meets every US or Colorado law. No publication or live-hosting configuration change is included.

Implemented controls include privacy notice access, optional cookie choices, Global Privacy Control handling, independent update permissions, saved consent evidence, required phone for text updates, adults/parents guidance, visible field labels, focus styles, a reusable skip link, CAPTCHA validation, request limits and private submission access. No payments or donation checkout are implemented in the current site. No Google Analytics or Meta identifiers were configured in the local environment reviewed; optional vendor gates were tested with synthetic identifiers as well.

Owner/counsel verification remains necessary before claiming legal compliance:

- Confirm the operator's legal identity, nonprofit/religious status, audience and processing volumes. The Colorado Privacy Act has applicability rules and protections for sensitive data; its children's-data amendments require a separate review rather than assuming small size or nonprofit status is enough. Programme interests can reveal religious interests, so keep them optional and do not reuse them for unrelated profiling. See the [Colorado Attorney General's CPA guidance](https://coag.gov/resources/colorado-privacy-act/).
- Confirm whether child-directed services or knowledge of children using forms trigger COPPA or Colorado minors' protections. Adults/parents wording alone does not establish compliance or verifiable parental consent. Colorado's [SB24-041](https://leg.colorado.gov/bills/sb24-041) added minors' protections effective October 1, 2025, with applicability that does not depend on processing volume; evaluate its particular duties against the services offered. See also the [FTC COPPA guidance](https://www.ftc.gov/business-guidance/resources/complying-coppa-frequently-asked-questions).
- Before promotional email campaigns, configure a sender identity, valid postal address (a qualifying PO box can work without a physical centre), working unsubscribe and suppression process. Honor applicable opt-outs. See the [FTC CAN-SPAM guide](https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business).
- Before automated or promotional texting, confirm the applicable TCPA/FCC consent requirements and configure the SMS provider, opt-out suppression, STOP/HELP replies and required carrier registration. The site's saved permission is not a complete messaging compliance program. See [FCC consent and revocation guidance](https://docs.fcc.gov/public/attachments/FCC-24-24A1.pdf).
- Establish actual retention/deletion schedules, access reviews, backup handling, vendor agreements, identity verification, privacy-request/appeal handling and incident response. Review Colorado's reasonable-security, disposal and breach-notification duties against the records held. See [Colorado data-protection guidance](https://coag.gov/resources/data-protection-laws/).
- Conduct keyboard, screen-reader, contrast and device testing of the published deployment, including third-party verification. An automated/source check cannot certify accessibility. See [DOJ web-accessibility guidance](https://www.ada.gov/resources/web-guidance/).
- Verify the hosting deployment uses HTTPS, correct production secrets, the protected PocketBase collection rules and the same consent gates. Audit any future analytics, ad tags, embeds and mailing/SMS integrations before enabling them. Keep the privacy notice aligned with real practices; other state laws may apply based on the operator and audience.
