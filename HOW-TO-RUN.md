# How to run this project

See [CLOUDFLARE.md](CLOUDFLARE.md) for deployment, automatic SQL migrations,
secrets and the remaining email setup. The site runs on Cloudflare Workers and
D1; Hostinger and PocketBase are no longer runtime dependencies.

## Start locally

Install Node.js 24+ and Bun, then run:

    bun install
    npm run dev

Open http://localhost:3000. On Windows PowerShell use npm.cmd if needed. The
launcher builds the Worker, migrates local D1 and starts Wrangler. Local data is
separate from production. Keep .env, .dev.vars, .wrangler and migration backups
private. Configure Turnstile keys in apps/web/.env. No Hostinger credentials are
required. Manual production deployment: npm run deploy:cloudflare.

## Accounts and administration

Visitors can create an account at /signup without registering for an event.
They choose their password and sign in at /login. Members go to /account;
administrators go to /admin. The Users tab shows names, emails, roles,
verification status and creation dates. Public signup cannot grant admin access.

The dashboard shows ongoing classes and upcoming/past session registrations.
Signed-in registrations link to the authenticated account. Older guest bookings
match only after email verification. Private API access uses the authenticated
user, never a caller-supplied user ID or email.

Existing passwords were preserved. Outgoing email is not configured yet: reset
and verification requests report delivery unavailable. Do not rely on Forgot
password until Cloudflare Email Sending is connected. Signup and password login
work independently of email delivery.

## Events and recurring classes

Recommended event/class artwork: 1200 x 800 pixels (3:2 landscape). Public card,
introduction-slider, detail and popup image areas follow this ratio responsively.

Public Home and Events show a horizontal card slider. Use Show > Month or Week
and the date arrows to browse a period; Today returns to the current Denver
period. All upcoming / All past and the Archive tab retain full-list browsing.
When the current month has no upcoming programmes, the first view opens on the
next available month. Card arrows, left/right keys on the focused slider, and
horizontal swiping move through the cards. Events use gold labels/ticket icons;
classes use teal/green labels/graduation-cap icons.

In /admin, use Events > Edit (or Add event), or Recurring classes > Edit (or Add
recurring class). Under Image, choose a JPEG, PNG, WebP or GIF up to 5 MB. A
preview appears immediately; Save event / Save class uploads and attaches it.
Remove image detaches the picture when saved. Existing image URLs still work.
Single classes in Events use the same upload control. Only administrators may
upload. Files persist in Cloudflare R2, separate from site build assets.

Use Admin, Events, Add event for a one-off event or class session. Enter dates,
description and venue. Public dates display in Denver time. Events and calendar
share the same records; content edits do not require a code deployment.

Use Admin, Recurring classes, Add recurring class for an ongoing class. Choose
first date, weekdays, Denver start time, duration and weekly or alternate-week
repeat. Set an optional final date and holiday/break skips. Everything is free.

Saving schedules the next three calendar months. A daily scheduled handler
extends that window. Manage dates, Refresh next three months does the same
manually. Change or Skip date affects one session. Schedule edits preserve past
sessions, registrations and individual exceptions. Pausing hides future dates
and stops new registrations; reactivation retains saved skips and changes.

Make recurring converts an existing class while preserving its original session
ID, link and registrations. Existing bookings remain specific session bookings.
Administrators enter the actual repeat schedules and holiday choices.

Visitors can join an ongoing class or one session, with or without an account.
An optional HTTPS WhatsApp invitation appears after registration and in the
owner's dashboard; it is excluded from public class data. Registrations save
even when confirmation email is unavailable.

## Verification and privacy

Run npm run typecheck, npm run lint and npm run test:cloudflare. Integration
checks use isolated SQLite and mock mail; they do not change live records or
send email. Historical PocketBase tests/scripts are source references; the
Cloudflare test command is the supported backend suite.

Forms validate Turnstile server-side and enforce request limits. Keep
TURNSTILE_SECRET_KEY in Worker secrets and the public widget key in build
variables. Allow both production hostnames. Production rejects test secret keys;
local test keys provide no bot protection.

The privacy notice is at /privacy. Cookie choices persist, optional tracking
starts disabled and Global Privacy Control disables marketing. Update requests
save separate email/text choices and consent evidence in private D1 storage.
This records preferences; it does not connect bulk email or SMS delivery.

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
- Verify the hosting deployment uses HTTPS, correct production secrets, the protected D1 API access rules and the same consent gates. Audit any future analytics, ad tags, embeds and mailing/SMS integrations before enabling them. Keep the privacy notice aligned with real practices; other state laws may apply based on the operator and audience.
