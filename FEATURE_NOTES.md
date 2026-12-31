# Feature notes

## CF-001: Hostinger to Cloudflare domain and database cutover

Date: 2026-12-30 (America/Denver)

Status: Live migration and follow-up verification passed. Migration source is committed locally with CF-003; email activation and Git-triggered deployment verification remain pending.

### Scope and observed behavior

- Website hostnames: dycdenver.org and www.dycdenver.org, attached to the om-yoga-denver Cloudflare Worker.
- Database: om-yoga-denver-submissions on Cloudflare D1, bound as SUBMISSIONS.
- The source backup contains two users, six events and zero registrations. Live D1 has two users and six events; account IDs, email addresses, roles, verification flags and password hashes match the backup. No private values are included here.
- Migration 0001_cloudflare_backend.sql is recorded as applied in remote D1.
- Both website health endpoints return HTTP 200 and identify Cloudflare Workers. Home, events, calendar, login and signup routes also return HTTP 200.
- The old /hcgi/platform/api/health route returns HTTP 410.
- krishnarjuna.dycdenver.org remains attached to its separate Worker and returns HTTP 200.
- Required Worker secrets are present; old PocketBase credentials have been removed from the Worker. Private source backups remain outside published assets.

### Planned follow-up verification

After recording these notes, rerun the existing cutover and account-migration verification scripts and recheck live website routes and MX records. This is an inspection only; do not alter DNS, production data, secrets or deployments.

### Remaining work

- Configure transactional email: the deployed Worker has no EMAIL binding. Password-reset and verification emails are unavailable until the sender is configured.
- Configure incoming domain email: the public MX lookup returned no records. Choose the intended mailbox provider before changing mail DNS.
- Local migration review and commit are completed in CF-003. The earlier production deployment was made through Wrangler.
- Verify the next Git-triggered production deployment and its D1 migration permissions. The available session cannot inspect Workers Builds or DNS records through the Cloudflare API because those reads return authorization errors.
- Existing checks compare migrated password hashes; they do not establish a successful end-to-end login with a user's password or successful email delivery.

### Execution result

- Follow-up verification completed on 2026-12-30 (America/Denver).
- Existing cutover script passed for both website custom domains, health endpoints, the separate KrishnArjuna Worker mapping and required Worker secrets.
- Existing migrated-account check passed for all two accounts, including IDs, email addresses, roles, verification flags and password hashes. D1 still contains six events.
- Home, events, calendar, login, signup and KrishnArjuna returned HTTP 200. The old Hostinger backend health path returned HTTP 410.
- Public MX lookup succeeded and returned no MX records; email configuration remains pending.
- git diff --check passed in both project workspaces. This inspection made no DNS, production database, secret or deployment changes.

Related release entry: RELEASE_NOTES.md, CF-001.

## CF-002: Finish email configuration

Date: 2026-12-30 (America/Denver)

Status: Hostinger MX/SPF/DKIM and a single strict DMARC policy are verified through both public resolvers. Actual mailbox delivery is unverified. Outgoing application sender setup remains blocked by account permissions.

- Inspect existing mail settings and available Cloudflare permissions without exposing credentials.
- Configure the existing Cloudflare Email Sending integration for the established sender info@dycdenver.org if the account and domain are authorized. Do not rotate AUTH_SECRET or change account credentials.
- Identify the intended incoming mailbox provider or forwarding destination before adding mail DNS. Preserve the website and KrishnArjuna domain mappings.
- Validate available mail configuration without sending account resets or other unsolicited messages. Document any external permissions or provider decisions that block completion.

Execution result:

- Confirmed the existing Worker integration uses MAIL_FROM=info@dycdenver.org and an optional EMAIL binding. No alternate mail-provider credentials are configured in the current environment.
- Current Wrangler OAuth scopes cover Workers, routes and D1, but not email administration or DNS edits. The sending-subdomains, Email Routing settings, destination-address and DNS-record reads all returned HTTP 403 authentication errors.
- Sender-domain onboarding and authorization cannot be verified or completed with this login. The runtime binding was left absent, retaining the existing explicit unavailable response for account mail instead of claiming mail is operational.
- User confirmed that incoming info@dycdenver.org mail must stay with the existing Hostinger mailbox. Do not enable Cloudflare incoming forwarding or replace the mailbox.
- Added the exact remaining onboarding and sender-binding configuration to CLOUDFLARE.md. No email was sent, paid plan changed, mail DNS changed or secret rotated.

Related release entry: RELEASE_NOTES.md, CF-002.

### Planned Hostinger mailbox follow-up

- Recheck public MX, SPF and DKIM records and the current DNS API access.
- Confirm the applicable Hostinger Mail DNS settings from the existing public records and official provider documentation before preparing records for restoration.
- Restore only verified missing mail records if authorized DNS access is available. Keep the Cloudflare website and KrishnArjuna mappings unchanged.
- Record the result and any access blocker in both notes, then commit the documentation update locally.

Hostinger follow-up result:

- Rechecked public DNS: no MX records, no standard hostingermail-a/b/c DKIM CNAMEs, apex SPF v=spf1 -all, and existing strict DMARC policy.
- Cloudflare DNS record access still returns HTTP 403. No live mail records or mailbox settings were changed.
- Added the documented standard Hostinger Mail MX/SPF/DKIM values to CLOUDFLARE.md for review, with hPanel confirmation required before applying because a Hostinger-sold Titan mailbox uses different values. Existing public records do not identify the active mailbox product.
- Hostinger mailbox retention is decided. Remaining requirements are authorized DNS-edit access and confirmation of the mailbox's provider-specific records in hPanel. The outgoing Cloudflare sender onboarding remains a separate pending item.
- Hostinger mailbox decision, DNS findings and prepared repair instructions are recorded in this local documentation commit. No application code or production deployment changed in this follow-up.

### User-applied mail DNS verification

Planned: The user supplied a Cloudflare screenshot showing two Hostinger MX records, three DNS-only DKIM CNAMEs and an updated SPF record. Verify the complete public values, check whether DMARC remains present, and report DNS readiness separately from actual mailbox delivery. This verification will not change live DNS or send mail.

Result: Public Cloudflare DNS now returns the correct MX servers with priorities 5/10, one Hostinger SPF record and all three expected DKIM CNAMEs. Google DNS confirms SPF and DKIM but its MX lookup still returns the earlier empty response, indicating resolver propagation is incomplete. Both resolvers return NXDOMAIN for _dmarc.dycdenver.org; the previous strict DMARC record is no longer present. Advise restoring its exact prior value, v=DMARC1; p=reject; sp=reject; adkim=s; aspf=s;. Actual mailbox send/receive delivery has not been tested. No live DNS records or application code were changed by this verification. These findings supersede the earlier missing MX/SPF/DKIM snapshot.

### DMARC restoration recheck

Planned: Following the user's confirmation that DMARC was restored, recheck MX, SPF, DKIM and DMARC using Cloudflare and Google public DNS. Record whether resolver results agree. Do not send mail or change live DNS.

Result: Both Cloudflare and Google public DNS now agree on the correct Hostinger MX servers (priorities 5/10), one correct SPF record and all three DKIM CNAMEs. DMARC is present twice: a Cloudflare reporting policy with p=none and the restored strict policy with p=reject; sp=reject; adkim=s; aspf=s;. Advise consolidating these into one strict DMARC TXT record while retaining the existing Cloudflare rua reporting destination. Multiple DMARC policies must not coexist at _dmarc. No live DNS changes, mail sending or application changes were performed. Actual mailbox delivery remains unverified.

### Final DMARC consolidation check

Planned: After the user confirms consolidation, verify that exactly one strict DMARC policy remains with Cloudflare reporting and recheck the Hostinger MX/SPF/DKIM records through both public resolvers. Record DNS readiness without claiming a mailbox-delivery test.

Result: Cloudflare and Google public DNS both confirm correct MX priorities 5/10, exactly one Hostinger SPF record, all three expected DKIM CNAMEs and exactly one DMARC policy: v=DMARC1; p=reject; sp=reject; adkim=s; aspf=s;. Duplicate-policy issue resolved. The active DMARC policy has no rua field, so optional aggregate reporting is not configured. Hostinger mail DNS is ready for a real mailbox send/receive test; no mail was sent by this check. Outgoing website email setup remains separate and pending.

## CF-003: Commit the Cloudflare migration

Date: 2026-12-30 (America/Denver)

Status: Implemented and validated; included in this local source commit. Not pushed.

- Review the existing migration changes and tracked-file scope. Keep raw exports, private backups, credentials, local data and build artifacts out of Git.
- Run type checking, lint, the Cloudflare integration suite and a staged whitespace check; fix failures related to this migration.
- Update the feature and release notes with actual verification results, then commit the reviewed migration and documentation.
- A local commit does not establish a Git-triggered production deployment. Report its status separately.

Execution result:

- Reviewed the Cloudflare D1 storage, account integration, initial SQL migration, local development launcher, localized static images and deployment configuration.
- npm run typecheck passed; npm run lint passed with zero warnings or errors.
- npm run test:cloudflare passed, including the production build and all 33 tests. Account reset/verification and registration mail were exercised with an isolated database and mock delivery; no live accounts or mailboxes were modified.
- Localized images comprise 37 PNG assets used by the existing site. Private migration backups and local environment files remain ignored.
- Staged path, content and PNG-signature checks passed. Known environment secrets, Cloudflare tokens and source password hashes were excluded from staged content; staged whitespace checks passed.
- Committed the migration, the initial SQL schema, all localized assets, tests and project notes locally. No push or Git-triggered production deployment has been performed in this work.

Related release entry: RELEASE_NOTES.md, CF-003.

## CF-004: Admin events and classes visibility

Status: Fixed, validated and deployed to production. Source committed locally; not pushed.

Plan: Verify current DNS/site/email binding status, inspect live D1 record counts and admin/session/list requests, fix the cause of missing admin lists without recreating or deleting production records, and show request failures distinctly from empty results. Add regression coverage, run appropriate validation, update both notes and commit the fix. Keep credentials and private records out of outputs.

CF-004 diagnosis and validation:

- Live D1 still contains all six migrated items: three events and three standalone class sessions, plus the existing admin/member accounts. No recurring class masters exist; no schedules were invented.
- Reproduced the migration defect with the actual browser PocketBase SDK: its empty-body auth-refresh POST returned HTTP 400 Invalid JSON body. Cached pre-migration sessions could reach Admin while rejected list requests were silently shown as empty lists.
- Fixed the refresh endpoint to accept the SDK request, made protected route guards wait for initial refresh, and redirect rejected Admin sessions back to sign-in.
- Added explicit per-tab loading/error/retry behavior, fixed Users loading on tab selection, and clarified where single class sessions are managed. Class-loading errors no longer display as a missing recurring schedule.
- Regression test failed before the fix and passes afterward. Type checking, lint (zero warnings/errors), production build and all 37 tests pass. Tests cover a real SDK refresh, six migrated-style records including three classes, invalid sessions and error handling.
- Mail DNS remains correct and live public routes return HTTP 200. Outgoing website email still has no EMAIL binding and is separate from this Admin fix.
- Planned execution: commit reviewed source and notes, deploy the existing Worker with --keep-vars, verify live empty-body refresh behavior and client assets, and confirm D1 counts remain unchanged. Preserve database records, schema, secrets and domain mappings. Production user sign-in will require the existing password if an old session is cleared.

CF-004 production result:

- Source fix committed as 34d6a2c and deployed to om-yoga-denver with --keep-vars. Worker version: d3ebb695-ab2b-42b4-94ff-0e8cd155a696. No production schema migration was run by this manual deployment.
- Live Admin serves the new admin-main-Cvaf0gvM.js client and awaited session guard; the retry UI and single-class guidance are present in the published asset.
- Empty-body auth-refresh with an intentionally invalid non-user token now returns the correct HTTP 401 Please sign in again, rather than the reproduced HTTP 400 Invalid JSON body. Real SDK refresh with a valid local fixture account returns 200 in the passing integration suite.
- Public health, Admin shell, events and calendar return 200. Both website custom domains, KrishnArjuna mapping and required Worker secrets are retained.
- Post-deployment read-only D1 checks confirm all six items remain: three events and three standalone classes. No user/event/class records were recreated, deleted or edited.
- Existing sessions rejected after the migration must sign in again using their existing password. A production sign-in with the user's credentials was not automated; credential values were not requested or exposed.
- Feature/release notes updated with deployment evidence. Outgoing website email remains a separate pending setup; Hostinger mail DNS remains verified.

## CF-005: Recurrence on public class cards

Status: Deployed and verified on Home and Events. Source committed locally; not pushed.

Plan: Add a readable recurrence line using each saved recurring-class schedule, covering the existing weekly/every-other-week settings and configured weekdays. Show it on the shared cards used by Home and Events. Preserve each session date/time and one-off class behavior; do not infer recurrence from a class title or invent a monthly schedule. Keep private class links out of public data. Validate schedule formatting and public rendering, update the notes, commit and deploy the reviewed change to the existing Worker with current variables and data preserved.

CF-005 validation: Cards now show a repeat icon and labels such as Repeats every Saturday or Repeats every other Monday and Wednesday, derived from the saved class master. Public loaders attach only the formatted label, not private class links. One-off classes do not get a recurrence label. Existing date, time, location, layout and links remain intact. The scheduler currently exposes weekly/every-other-week choices; no monthly schedule was added or inferred. Type checking, lint (zero warnings/errors), production build, whitespace checks and all 38 tests passed, including a public-rendering/private-link regression. Ready for local commit and deployment with --keep-vars.

CF-005 production result: Source commit 7db77dd deployed with --keep-vars as Worker version 8f6becf3-c278-49aa-ac92-6301829fcabe. Live Home and Events both return 200 and visibly render Repeats every Saturday and Repeats every Sunday from the existing saved class schedules. No schedule, session, schema or mailbox data was changed. The build, type checking, lint and all 38 tests passed. Feature and release notes include the validated outcome.

## CF-006: Visible event and class card outlines

Status: Deployed; live stylesheet verified on Home and Events.

Plan: Strengthen the shared full-perimeter event/class card outline with a thin translucent white border and subtle neutral grey shadow, including hover/focus visibility. Retain the existing card dimensions and responsive grid. Apply to Home and Events via the shared card selector. Build, check the published CSS, update both notes, commit and deploy to the existing Worker with current data and variables preserved.

CF-006 validation: Shared event/class cards now have a 1px white border at 70% opacity and a soft neutral-grey shadow. Hover and keyboard focus brighten the whole outline to solid white and strengthen the shadow. The existing 1px border width, corner radius and responsive grid dimensions are retained. Production build and whitespace checks passed. This is a reversible CSS-only presentation change; no new tests or database changes were needed. Ready for local commit and deployment with --keep-vars.

CF-006 deployed: Source commit 0bf5ecf deployed with --keep-vars as Worker version 5ee20438-7c60-42a2-a43d-de1037a696b0. Home and Events return 200 and reference index-CzuDQKkm.css. Direct inspection confirms the published full white border (#ffffffb3), grey shadow (#78809138), and solid-white hover/focus border with stronger shadow. Existing border width and grid rules are preserved. No application logic, schedule or data changed. Notes updated; source commits remain local.

## HOME-001: Fit home sections to the viewport

Date: 2026-12-30 (America/Denver)

Status: Deployed and verified on 2026-12-30. Source is present in commit 5093055; production verification is recorded below.

### Planned work and corrected scope

- Size Home sections to the available viewport below the measured sticky header; adapt spacing, imagery and card layout to the screen.
- The initial split/paging proposal was superseded by the user's clarification: keep FAQ and Registration together and preserve original logic. Retain all existing content, filters, event lists, accordions, calendar modes and registration behavior.
- Fit oversized rendered content proportionally after responsive layout adjustments. Keep native page scrolling between sections, with no inner section scroll area or clipped content.
- Preserve the approved full white event/class card outlines and subtle neutral shadows; change Home presentation only.
- Validate desktop, tablet, phone, landscape and expanded states locally. The initial scope was local-only; the subsequent production deployment is recorded below.

### Actual outcome and validation

- Added a Home-only viewport wrapper that uses the measured header height and stable viewport height. It refits after window/header/content resizing, font/image loading and content mutations, including accordion expansion and form error messages.
- FAQ and Registration remain children of the same combined section. All original child components and business/data/form logic are unchanged. No paging, truncation or new detail flow was introduced.
- Responsive Home CSS reduces spacing and image heights and arranges phone event cards horizontally. Fitting expands the available layout width before scaling. White card outlines retain their visible thickness when scaled; neutral shadows remain present. No decorative lines or one-sided accents were added.
- Anchor offsets account for scaled content and the sticky header. With JavaScript unavailable, sections retain natural document flow rather than overlapping fixed-height frames.
- Browser checks using an isolated in-memory database with nine synthetic public records (eight upcoming, one archived) passed at 1920x1080, 1440x900, 1366x768, 1024x600, 768x1024, 390x844, 375x667, 320x568, 844x390 and 667x375. All nine Home sections fit vertically without horizontal overflow.
- Verified programme and FAQ expansion (including all accordions open), calendar Agenda mode, archive switching, registration input/selection, both themes and the registration anchor. No form was submitted. Spam-provider requests were blocked during fixture checks, exercising the existing failure/retry UI without external verification.
- Standalone Events and Calendar retain their original list/navigation behavior and have no viewport wrappers. Their shared card border/shadow treatment is unchanged. Browser checks reported no application errors.
- Type checking, lint (zero warnings/errors), production build, whitespace checks and all 11 calendar/recurrence tests passed. Visual inspection covered the phone combined FAQ/registration section and warm-theme registration view.

### Limits and remaining work

- Fitting preserves content by scaling it down when needed. Dense event lists, short landscape viewports and multiple expanded programme details can produce substantially smaller text and controls. It does not guarantee a minimum readable font size while also forcing unlimited content into one viewport.
- Cookie notices and existing dialogs retain their original overlay behavior. No production data, schedules, forms, DNS or deployment settings were changed.
- Production deployment and automated live-browser viewport verification are completed below. Physical-device browser testing has not been performed.

Related release entry: RELEASE_NOTES.md, HOME-001.

## LOGO-001: Replace non-navigation site logos

Date: 2026-12-30 (America/Denver)

Status: Deployed and verified on 2026-12-30. Source is present in commit 5093055; production verification is recorded below.

Plan: Copy the supplied square gold-on-navy Om Yoga Denver PNG into the site's public assets without changing its artwork. Update the shared full-logo variant used by the Home hero and every page's footer, plus the browser icon, to use this asset. Preserve the main navigation's separate menu logo, its asset bytes and header styling. Correct the full-logo alt text to match the supplied artwork, which has no tagline. Audit rendered logo references, run the production build/type checking/lint, and check representative desktop/mobile pages. Keep unrelated social photography and existing application behavior intact. The initial scope was local-only; subsequent production deployment is recorded below.

Related release entry: RELEASE_NOTES.md, LOGO-001.

LOGO-001 actual outcome and validation:

- Added the supplied 1254x1254 PNG as om-yoga-denver-logo-gold-navy.png. SHA-256 comparison confirms the published source asset is byte-for-byte identical to the supplied file; its navy background and artwork were retained.
- The shared full-logo variant now uses it in the Home hero and site-wide footer. The browser icon uses the same PNG. Removed the old tagline from the image's alt text because that text is absent from the supplied artwork.
- The main navigation retains its menu variant, existing source image, intrinsic dimensions and styling. Before/after SHA-256 comparisons confirm both the menu asset and site-header source are unchanged.
- Audited all application logo references: no rendered full-logo reference remains to the old main image. Historical unused assets were retained. The unrelated social preview photograph is unchanged.
- Browser checks passed for Home, Events, Calendar, Login, Signup, Privacy and the Gita programme page: each footer loads the new 1254x1254 image, the icon references it, and navigation retains the original menu image. No application errors were reported. Desktop Home and mobile footer screenshots were visually inspected; the existing Home viewport fit still passes at 390x844.
- Production build, type checking, lint (zero warnings/errors) and whitespace checks passed. No business logic, database records, layout styles or main navigation changes were made by this logo update.
- Initial verification was local-only. The subsequent production deployment and live checks are recorded below.

HOME-001 deployment follow-up planned (2026-12-30): The user reports the live page still overflows. Public HTML confirms production still serves the earlier assets and has no viewport wrappers. Revalidate the existing Home/logo changes, deploy them to the existing om-yoga-denver Worker using --keep-vars, then verify both website domains and the rendered live Home sections at desktop/mobile sizes. Preserve FAQ/Registration together, original interactions, database/schema, secrets and current bindings. No production database migration is planned. This follow-up supersedes the earlier local-only scope; deployment results pending.

LOGO-001 deployment follow-up planned (2026-12-30): Include the already-validated logo changes in the same Worker deployment as HOME-001. Verify the supplied PNG is served, the Home/footer/icon reference it, and the main navigation remains unchanged. Deployment and live checks pending.

HOME-001 / LOGO-001 production result (2026-12-30):

- Deployed the reviewed build to the existing om-yoga-denver Worker with --keep-vars. Worker version: 1c1a81dd-70b9-4591-ab84-644462679dc1. Current source is present in commit 5093055. No remote database migration was run; the existing build hook explicitly skipped migrations.
- Both dycdenver.org and www.dycdenver.org return HTTP 200 for Home and health. Both serve nine Home viewport wrappers and the new index-CvDw31ms.css / compact-home-BVOR1Map.css stylesheets. Before this deployment, live HTML had neither viewport wrappers nor the new logo.
- Both domains serve the new logo PNG with byte-for-byte identity to the source file. Home/footer/icon references are current; the navigation retains om-yoga-denver-logo-menu-line.png.
- Live Chromium checks with real public event data passed for all nine sections at 1440x900, 1366x768, 390x844, 375x667, 320x568 and 844x390. Rendered content remains within each section's available height, without horizontal overflow. FAQ and Registration remain in one section.
- Live programme/FAQ expansion and calendar Agenda mode also fit. No browser application errors were reported. No form was submitted or production data edited. Visual inspection confirmed current live event cards fit within the screen beneath the navigation.
- Build, type checking, lint and whitespace checks passed before publication. Existing database binding, variables and scheduled trigger were retained. No account secret, schema, schedule or DNS changes were made by this deployment.
- Dense or expanded content still scales down by design; the previously documented readability tradeoff remains. A page already open on the old release needs reloading to receive the new assets. Physical-device checks and Git-triggered deployment verification remain separate from these live Chromium checks.

## LOGO-002: Remove the new logo background

Date: 2026-12-30 (America/Denver)

Status: Deployed and verified on 2026-12-30. Source changes remain local and uncommitted.

Plan: Use the built-in image editor to remove the navy background from the supplied new logo, including background visible through the figure, arch and lettering. Preserve the gold meditation/Om/lotus/arch artwork and exact Om Yoga Denver name. Save a real RGBA PNG with transparent background, use it for the shared full logo and browser icon, and leave the main navigation logo unchanged. Check alpha, appearance on both site themes, build/type checking/lint and rendered image references, then deploy to the existing Worker with --keep-vars and verify live assets. No database, schema, schedule or application logic changes are planned.

Related release entry: RELEASE_NOTES.md, LOGO-002.

LOGO-002 actual outcome and validation:

- Used the built-in imagegen editor in background-extraction mode. Saved the project asset at apps/web/public/om-yoga-denver-logo-gold-transparent.png (1254x1254, 32-bit RGBA). The gold meditation/Om/lotus/arch and exact Om Yoga Denver name remain; the navy rectangle and internal navy background are removed.
- Verified actual alpha with a decoded bitmap and live browser canvas. Three corner pixels have alpha 0; the fourth has alpha 1/255, a visually negligible edge value. Transparent and partially transparent pixels are present throughout the background/edges. Visual composites on light and dark backgrounds show no opaque rectangular backdrop.
- Updated the shared full-logo source and browser icon to the new filename so previously cached opaque images are not reused. Home/footer/icon references are current. The main navigation image, header source, intrinsic menu dimensions and styling are unchanged; menu/header hashes still match the earlier verified values.
- Production build, type checking, lint (zero warnings/errors) and whitespace checks passed. Deployed with --keep-vars as Worker version 3ab4f4e2-5b93-419f-b0b5-f0024a80c9b9. The deployment hook skipped remote migrations; no database, schedule, schema, DNS or application logic changes were made.
- Both website domains return HTTP 200 and serve the new transparent PNG byte-for-byte identical to the project asset. Their Home HTML no longer references the opaque navy image. Live browser checks verified both themes, decoded corner alpha, full-logo/icon references, unchanged navigation source and the existing nine-section Home viewport fit.
- No implementation work remains for this correction. Source changes are not committed/pushed. Previously opened pages need reloading to receive the new image references.

### LOGO-002 artwork prompt (built-in imagegen)

Use case: background-extraction. Edit target: the attached square Om Yoga Denver logo. Remove ONLY its dark navy blue background and return a genuine transparent RGBA PNG, not a checkerboard baked into pixels. Preserve this exact existing logo design: the golden circular arch with its top light, seated meditating figure and Om symbol, lotus petals, metallic gold shading and precise serif lettering. Text verbatim: "Om Yoga Denver". Remove the navy background EVERYWHERE, including inside the arch, through the figure's negative spaces and within/around the letters. Retain gold/brown shading that belongs to the gold artwork; no opaque navy fills or rectangular backdrop anywhere. Keep the artwork's shape, typography, arrangement, and golden appearance unchanged. No tagline, no extra symbols, no new border, no redesign. Keep the complete logo centered with modest transparent padding; preserve a square canvas and don't clip the gold glow.

## HOME-002: Consolidate the Home landing and simplify registration

Date: 2026-12-30 (America/Denver)

Status: Planned; implementation, validation and deployment pending.

Plan:
- Reduce Home to four sections: combined introduction, existing Events, Programmes, and combined FAQ/Registration.
- Remove the large introduction photograph, merge the community/about copy into the introduction, and retain the transparent logo with room for future description. Put a manual upcoming-event carousel in the right-hand inset, using the existing event cards and their detail links. Reserve roughly 75% of the sidebar height for upcoming items and 25% for volunteer content.
- Remove the Home calendar and separate children/community section; retain standalone Calendar and programme detail pages. Move volunteer content into the introduction sidebar.
- Keep Events content and card behavior unchanged. Simplify Programmes to a short unnumbered heading; retain its filters and accordion details and remove the redundant bottom registration pitch. Remove the FAQ section number.
- Reduce registration panel padding and visual repetition while preserving fields, consent, optional update choices, verification and submission behavior. Put a smaller Register button next to the Cloudflare verification box.
- Reduce empty section spacing while keeping each section within the viewport height; maintain the combined FAQ/Registration section and approved white full-perimeter event-card outlines with neutral shadows. Add no decorative lines or accent borders.
- Validate carousel navigation/detail targets, filters, accordions, volunteer selection, registration/verification layout and viewport fit on desktop/mobile and both themes. Run appropriate build/type/lint and existing submission/privacy tests. Deploy with --keep-vars and verify live behavior, preserving production data and schema.

Related release entry: RELEASE_NOTES.md, HOME-002.

## HOME-003: Standalone programmes page and navigation cleanup

Date: 2026-12-30 (America/Denver)

Status: Planned; implementation, validation and deployment pending alongside HOME-002.

Plan: Add /programmes as a full-size listing that reuses the Home Programmes component, data, filters and accordion details. Add All programs and all six programme detail links to the desktop/mobile navigation, and remove Individuals, FAQ and Join Us from the main menu. Retain the navigation logo unchanged. Point programme-page back links and the footer programme link at the new listing; add it to the sitemap and supply page metadata. Ensure registration links from the listing/detail pages select the requested programme in the Home form. Keep the standalone page in normal document flow; Home retains its compact, viewport-fitting section. Validate routes, filters, programme links, menus and registration targeting, then publish with HOME-002.

Related release entry: RELEASE_NOTES.md, HOME-003.
