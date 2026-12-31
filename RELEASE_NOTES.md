# Release notes

## Unreleased - MOBILE-007: Complete mobile footer

Planned on 2026-12-31: Remove the repeated mobile closing Rooted in community copy and restore the complete footer, including copyright and existing links. Preserve desktop content, the compact volunteer footnote and other approved mobile behavior. Investigate the missing footer section, verify the page end and links at phone widths in both themes, then publish alongside pending slider/Turnstile corrections. Validation/publication are pending; no data/backend/image change is planned.

## Unreleased - MOBILE-006: Turnstile display correction

Planned on 2026-12-31: Investigate and fix the clipped Cloudflare verification display reported by the user, including widget dimensions after delayed rendering and viewport changes. Keep full genuine verification above Register, preserve existing token/reset/retry/server validation, and retain pending mobile slider changes. Responsive/real-widget/build validation and publication are pending; no production registration, challenge completion or policy change is planned.

Investigation: Live normal/compact frame dimensions and real checkbox rendering are correct in the reproduced resize sequence; the exact screenshot clipping has not reproduced. Add explicit widget space before load and use a full 300 px normal widget on Home at tested phone widths, preserving compact mode for narrower hosts. Verify delayed loading, resize and genuine frame containment before publication.

## Unreleased - MOBILE-005: Upcoming controls inside the slider

Planned on 2026-12-31: Move mobile section 2 arrows onto the slider artwork and remove the separate bottom controls row, retaining the count for screen readers. Preserve readable card content/actions, 3:2 artwork, white outlines/shadows, swipe/keyboard navigation and usable touch targets. Desktop and section 4 controls remain unchanged. Responsive/functional/build checks, publication and live validation are pending.

User scope update: Apply the same treatment to section 4 as well. Both Home mobile sliders will use in-slider arrows without bottom control rows; desktop/standalone Events layout remains unchanged. Implementation and verification are in progress.

## 2026-12-31 - MOBILE-004: Compact volunteer footnote

Planned before execution: Reduce mobile volunteering to approximately one-third of the oversized card, with smaller readable text, a short sentence and an adjacent Get involved link. Remove its filled background/large padding; retain desktop presentation, programme selection and MOBILE-003's fuller introduction/no CTA.

Deployed and live-verified: The volunteer footnote is 56 px high, down from about 168-193 px (29-33%), with a 14 px heading, 13 px body/link text and a 44 px link target. Get involved still selects Volunteer opportunities. Build/type/lint/whitespace, local/live 320/390/430 px checks in both themes and pre-publication desktop comparisons passed without overflow/page errors. Phone screenshots were reviewed.

Worker version 45252d59-9821-4d37-82e8-299a0a1f591f, published with --keep-vars. Live mobile-D4qm_HSj.css matches release bytes; desktop assets remain unchanged. Home/Events/health and existing runtime bindings/settings are preserved. No migration, production submission or data/image change was performed. Source is uncommitted/unpushed. Refresh open pages to see the footnote. Feature details: FEATURE_NOTES.md, MOBILE-004.

## 2026-12-31 - MOBILE-003: Fuller mobile introduction

Planned before execution: Add a concise paragraph of mobile introductory context and remove View upcoming events, since Upcoming directly follows in section 2. Retain the headline/free note, volunteering, readable sizes, section order and desktop presentation.

Deployed: Added the phone-only community/practices paragraph and removed the CTA/unused styles. Build/type/lint/whitespace and local/live 320/390/430 px checks in both themes passed; text remains 16 px, with no overflow/page errors and unchanged desktop measurements. Initially published with --keep-vars as version c5858da3-1e24-40f2-9e1e-961d65f07c8a; retained and live-verified in MOBILE-004. No backend/data/image/registration change was made. Source is uncommitted/unpushed. Feature details: FEATURE_NOTES.md, MOBILE-003.

## 2026-12-31 - MOBILE-002: Readable mobile Home and aligned controls

Planned before execution: Implement natural mobile scrolling, simpler introduction/programme rows/header/cookies, readable text and touch controls, stacked registration, and compact event controls while preserving desktop behavior, artwork, consent/API semantics and card outlines/shadows. The user refined the mobile order to Introduction + Volunteer, Upcoming, Programs, then the full browser defaulting to Classes; approved keeping the menu-bar logo only; and requested removal of the control clutter shown in the screenshot.

Deployed: Mobile sections no longer shrink. Upcoming prioritizes events, while the full browser opens on Classes with one aligned type selector/Filters row. Archive, range, dates and Today expand inside Filters; card navigation follows the cards. The repeated Home-browser category/free labels are removed on phones. Programme summaries retain thumbnail/name/expand control; registration fields and verification/action stack. Body/form text is 16 px, metadata 13-14 px, primary targets at least 44 px, and first-visit cookie choices occupy about 119 px while retaining all choices. Sign-in/theme controls are in the menu; the repeated introductory logo is hidden on mobile. Desktop composition/fitting and existing 3:2 artwork, white outlines and neutral shadows are preserved.

Verified: Build/type/source-lint, whitespace checks and all 48 existing tests passed. Local and live browser checks passed at 320/390/430 px in both themes, also 320x568, including agreed section order, classes default, readable text, actual artwork, cookies/menu/theme, disclosures, filters/date/carousel, registration validation and intercepted synthetic submissions; no production submission was sent. No page errors/width overflow were observed. Desktop measurements and fit scales matched the live site at three sizes in both themes before publication. Real Cloudflare verification renders compact/normal at 320/390 px above the full-width action without overflow; human challenge completion was not attempted.

Published with --keep-vars as Worker version b38d75a8-5218-4d74-be8b-e69ac9af1736. Live mobile-rYKla_Nv.css and retained desktop styles match release bytes. Public/Admin/Login/health routes, existing R2 artwork and protected uploads are verified. D1/R2 bindings, runtime settings, domains and schedule are preserved; no migration, data/image mutation, DNS change or email was performed. Physical-device checks remain separate. Source is uncommitted/unpushed; reload open pages for the new assets. Feature details: FEATURE_NOTES.md, MOBILE-002.

## Proposed only - MOBILE-001: Mobile Home usability improvements

Read-only live audit completed on 2026-12-31 at 390x844 and 320x700, including first-visit cookie state, sections, event controls, menu and registration. Found mobile viewport scaling that reduces some text to roughly 9-11 px, crowded introductory content, repeated event previews, multiple rows of event controls, two-column registration fields, a detached verification/action row and excessive supporting detail. No site code, data or deployment changed. Proposed actions prioritize natural mobile scrolling, a shorter hero/clear CTA, simpler event controls, a single-column form and readable touch controls, followed by cookie/programme/header simplification. Mobile section-rule and copy changes remain unimplemented proposals pending the user's instruction. Details: FEATURE_NOTES.md, MOBILE-001.

## 2026-12-31 - HOME-005: Urgent introductory event-card layout correction

Planned on 2026-12-31: Inspect and repair the live Home introduction's shallow artwork and empty stretched card body. Use real artwork/content for full-screen desktop/mobile verification; preserve text, section logic, slider behavior, event-card treatments and registration. Build and isolated publication are pending; unrelated Home/widget edits remain excluded.

HOME-005 verified before publication: Removed forced introductory sidebar height/proportional rows and slide stretching. The event and volunteer panels now follow content height. Production build, whitespace, real-content browser checks at five viewport sizes in both themes, and desktop screenshot review passed. Artwork stays 3:2; metadata/action spacing is 5-8 px. Public text, section logic, filters and slider behavior are unchanged. Deployment/live verification are pending.

HOME-005 deployed: Worker version 07c4bff0-7414-4363-9f74-87b0a7611b2b, published with --keep-vars. The introductory event/volunteer panels now follow content height instead of forced 3:1 stretching. Live real-artwork checks passed at six viewport sizes in both themes, including short desktops and mobile: 3:2 artwork, no empty card-body gap, working slider controls, existing section fitting and no page errors/width overflow. Served compact-home-Byn73npc.css matches the release bytes. Build/whitespace checks passed. Public text, section logic, navigation, registration, records, images, schema and schedules are unchanged. Existing short-screen viewport scaling remains. Source is uncommitted/unpushed. Refresh open pages for the correction.

## 2026-12-31 - EVENTS-003: Consistent 1200 x 800 artwork proportions

Planned on 2026-12-31: Apply responsive 3:2 image containers to event/class cards, the introduction slider, details and the existing event popup; remove conflicting image-height limits. Use four cards on wide desktops with existing responsive slider browsing. Preserve section/viewport logic, controls, content and approved card treatments. CSS-only implementation, responsive image/control checks, build and isolated live publication are pending. Unrelated pending Home/widget changes remain excluded.

EVENTS-003 verified locally: CSS-only 3:2 artwork sizing is implemented across cards, the introductory slider, details and popup, with four wide-desktop cards and responsive 3/2/1 layouts. Production build, whitespace and browser checks passed on six viewport sizes in both themes using 1200 x 800 test artwork. Existing section fitting, content, arrows, date filters and archive browsing are unchanged. Deployment/live verification are pending; no record, image object or schema changes are planned.

EVENTS-003 deployed: Worker version 875ba530-3567-4a3c-b4da-961075f9dd30, using --keep-vars. Live 3:2 artwork/1200 x 800 fit, responsive 4/3/2/1 card counts, Home fitting and existing controls passed checks across six sizes in both themes. Public links, routes and the image-upload/storage feature remain verified. This release changes CSS only; section logic and content remain unchanged. No production records, images, schema, schedule or DNS changes were made; no migration ran. Unrelated pending Home/widget edits remain excluded. Build and whitespace checks passed. Source is uncommitted/unpushed. Refresh open pages to load the new proportions.

## 2026-12-31 - EVENTS-002: Taller artwork and week/month event slider

Planned on 2026-12-31: Add a shared horizontal event/class slider with all-upcoming, month and week browsing, taller imagery, two-row date/time/venue details, compact actions and clear labeled event/class color treatments. Preserve white full-perimeter outlines, neutral shadows, recurrence, archive/detail links and image uploads. Audit Home viewport/mobile overrides and verify Denver date boundaries, slider interactions, both themes and responsive layout. Build/type/lint/regression and live publication checks are pending. Unrelated pending Home/widget edits will remain separate.

EVENTS-002 verified locally: Added responsive horizontal card browsing, Month/Week/All settings with period navigation, taller uncropped images, two-row metadata and smaller content-width actions. Gold/ticket events and teal/graduation-cap classes are visually distinct; full white outlines and neutral shadows remain. Build, type checking, lint, all 48 tests and desktop/tablet/mobile browser checks in both themes passed. Home keeps fitting to its viewport while showing one horizontal row of larger cards. The isolated release preserves the deployed image uploader and excludes unrelated pending Home/widget edits. Deployment and live checks are pending; no event/class records or schema changes are planned.

EVENTS-002 deployed: Worker version dd405838-7212-42f9-aab8-3c048e8493d4, using --keep-vars. Home and Events now show taller uncropped artwork in a responsive horizontal slider with Month/Week/All browsing, two-row date/time/venue details, smaller actions and labeled gold-event/teal-class treatments. Live desktop/mobile checks in both themes passed, including slider/date controls, all existing event/class links, white outlines, Home viewport fitting and no page errors/width overflow. The new stylesheet matches the release byte-for-byte. Existing image-upload code, protected endpoint and R2 delivery were reverified. All 48 tests, build, type checking, lint and whitespace checks passed. No production records, schemas, schedules or image objects changed; unrelated pending Home/widget edits remain excluded. Source is uncommitted/unpushed. Refresh open pages to receive the update.

## 2026-12-31 - MEDIA-001: Event and class image uploads

Planned on 2026-12-31: Add image upload controls with previews to event and recurring-class administration, capped at 5 MB in the browser and server. Persist files in dedicated Cloudflare R2 events/ and classes/ folders and serve them through same-site URLs. Require administrator access and validate supported image types. Preserve existing image links and approved card styling. Implementation, storage provisioning, validation and deployment are pending; unrelated Home work remains separate.

MEDIA-001 verified locally: Image picker, preview/removal, 5 MiB browser/server cap, administrator authorization, MIME/signature checks and public same-site image delivery are implemented. Build, type checking, lint and all 45 tests passed. Next: provision om-yoga-denver-images, verify the browser controls and publish a release copy excluding unrelated pending Home CSS/widget changes with --keep-vars. No production event/class records or schema changes are planned. Browser checks, storage provisioning and live deployment remain pending. Detached images are retained to protect historical/shared references.

MEDIA-001 ready to publish: Dedicated R2 bucket created; desktop/mobile upload, preview, save/reopen/remove and class-save browser checks passed with isolated records and no page errors. The isolated release copy excludes unrelated Home edits and preserves private build settings. Build and all 45 tests passed. Publication and live verification are pending; readback will use the existing public site logo in the new storage without editing production event/class records.

MEDIA-001 deployed: Worker version 5e1eac4c-feff-4786-89ba-1bbe7ebccf45, published with --keep-vars and the dedicated IMAGES R2 binding. Admin > Events or Recurring classes > Edit now provides Image > Choose File, preview/removal and a 5 MB maximum. Save uploads the file into events/ or classes/ and attaches its URL. Build, type checking, lint, all 45 tests and desktop/mobile browser checks passed. Live checks verified published upload controls, unauthorized-upload rejection, byte-exact R2 image delivery, public routes and unchanged public event/class detail links. Existing production records/schema were not edited; no remote migration ran. Unrelated pending Home CSS/widget edits were excluded. Production authenticated upload was tested locally with isolated accounts, not with a real administrator password. Source is uncommitted/unpushed. Detached images remain stored to protect historical/shared references; no automatic cleanup is included. Refresh an already-open Admin page to see the control.

## 2026-12-30 — CF-001: Cloudflare domain and database cutover

Status: Live deployment verified; migration source committed locally with CF-003. Documentation and follow-up verification have not been pushed.

### Live behavior observed

- dycdenver.org and www.dycdenver.org serve the site through Cloudflare Workers with healthy HTTP 200 responses.
- Cloudflare D1 is bound to the production Worker. Two migrated accounts and six events are present; account IDs, email addresses, roles, verification flags and password hashes match the source backup.
- The initial backend SQL migration is recorded as applied.
- The old Hostinger backend endpoint returns HTTP 410, and the separate KrishnArjuna subdomain remains available.

### Limitations and pending work

- Transactional email is not configured. Password-reset and verification emails remain unavailable.
- No public MX records were found for dycdenver.org; incoming domain email needs configuration.
- Migration source changes are committed locally in CF-003. The Git-triggered production deployment and its D1 migration permissions still need verification.
- Page and health responses have been checked; successful user login and email delivery have not been verified.

### Planned verification

Rerun cutover and migrated-account checks, live routes and public MX lookup after writing these notes. No production changes are part of this verification.

### Verification result

- Follow-up verification completed on 2026-12-30 (America/Denver): domain mapping, health and migrated-account checks passed; two accounts and six events remain present.
- Website routes and KrishnArjuna returned HTTP 200; the old Hostinger backend health route returned HTTP 410.
- Public DNS still has no MX records. Email setup remains pending.
- git diff --check passed in both project workspaces. No production settings or data were changed during verification.

Feature details: FEATURE_NOTES.md, CF-001.

## Unreleased - CF-002: Email configuration

Status: Configuration inspected; activation blocked on 2026-12-30.

- Inspect and complete the Cloudflare sender integration where current account permissions allow.
- Confirm the intended incoming mailbox or forwarding destination before adding mail DNS.
- Validate configuration and record remaining provider or permission requirements without sending unsolicited mail.

Execution result: The available Cloudflare login lacks email-administration and DNS-edit access; corresponding API reads return HTTP 403. Sender onboarding could not be verified. The user confirmed that the existing Hostinger mailbox must be retained; Cloudflare incoming forwarding is not requested. CLOUDFLARE.md contains the remaining outgoing sender setup steps and exact sender-binding snippet. No mail DNS, live binding, plan, secrets or message delivery were changed. Feature details: FEATURE_NOTES.md, CF-002.

Planned Hostinger follow-up: Recheck public mail records and DNS access, identify the applicable Hostinger settings, restore verified missing mail DNS if access permits, then record results and commit the documentation locally.

Hostinger follow-up result: The user chose to retain the existing Hostinger mailbox. Public DNS still lacks MX and standard Hostinger DKIM records; SPF is v=spf1 -all. DNS API access still returns HTTP 403, so no records were applied. Standard Hostinger Mail values and hPanel verification steps are prepared in CLOUDFLARE.md; the active mailbox product must be confirmed before applying them. Findings and instructions are recorded in this local documentation commit. Website and mailbox settings remain unchanged.

User-applied DNS check planned: Verify the complete public Hostinger MX, SPF and DKIM values shown in the user's new screenshot, including the presence of DMARC. DNS verification does not establish mailbox delivery or outgoing application mail.

User-applied DNS check result: Cloudflare public DNS confirms both Hostinger MX records (priorities 5/10), one correct SPF record and all three expected DKIM CNAMEs. Google public DNS confirms SPF/DKIM but still returns no MX records, so propagation is incomplete. Both resolvers return NXDOMAIN for _dmarc; restore the prior strict DMARC policy documented in CLOUDFLARE.md. Actual mailbox delivery and outgoing application mail remain unverified. No live DNS or application code changed during this check.

DMARC restoration recheck planned: Following the user's confirmation, verify Hostinger mail records and the restored DMARC policy through Cloudflare and Google public DNS. No live DNS change or mail sending is part of this check.

DMARC restoration recheck result: Both resolvers now confirm correct MX/SPF/DKIM values. They return two DMARC policies: a Cloudflare p=none reporting policy and the restored strict p=reject policy. Consolidate them into one strict record retaining the existing Cloudflare rua reporting destination. Mailbox delivery and outgoing application mail remain unverified. This check changed only project notes.

Final DMARC consolidation check planned: Confirm a single strict policy with Cloudflare reporting and correct Hostinger mail DNS through both public resolvers. No live DNS changes or mail delivery test are included.

Final result: Cloudflare and Google public DNS agree on both correct MX records, one correct SPF record, all three DKIM CNAMEs and a single strict DMARC policy. Duplicate-policy issue resolved. The active policy omits rua; optional aggregate reporting is not configured. Hostinger mail DNS is ready for a real send/receive test, which has not been performed. Outgoing application email setup remains pending.

## Unreleased - CF-003: Migration source commit

Status: Committed locally on 2026-12-30; not pushed.

- Review and commit the existing Cloudflare migration with its local image assets, SQL migrations, backend integration, tests and documentation.
- Run type checking, lint, the Cloudflare integration suite and staged whitespace checks before committing.
- Exclude credentials, exports, backups, local data and generated output. Track production deployment verification separately from a local commit.

Execution result: Committed the Cloudflare backend cutover, initial SQL migration, localized image assets, integration tests and documentation. Type checking, lint (zero warnings/errors), production build and all 33 Cloudflare integration tests passed. Staged whitespace and content checks passed; private exports, credentials and source password hashes remain excluded. No push or production deployment was performed in this work; production Git deployment remains unverified. Feature details: FEATURE_NOTES.md, CF-003.

## 2026-12-30 - CF-004: Admin events and classes visibility

Planned: Investigate empty Admin events/classes after the Cloudflare migration, verify live D1 counts and request/session behavior, fix the cause and validate it. Also recheck mail DNS and site/email configuration. No production record recreation or deletion is planned. Results pending.

CF-004 validated locally: Fixed the migrated auth-refresh endpoint rejecting the actual SDK empty-body POST (400 before, 200 after in regression testing). Protected routes now await session refresh; invalid Admin sessions return to sign-in. Admin lists expose loading failures with retry instead of showing false empty states, and the Users tab loads on selection. Existing D1 data is intact: three events and three single class sessions. Type checking, lint, production build and all 37 tests pass. Next: commit and deploy to the existing Worker with variables/secrets preserved, then verify live behavior and unchanged data counts. Outgoing website email is still pending.

CF-004 deployed: Source commit 34d6a2c, Worker version d3ebb695-ab2b-42b4-94ff-0e8cd155a696, deployed with --keep-vars. Live Admin assets and the corrected empty-body session-refresh response are verified; public health/events/calendar return 200. Website domains, KrishnArjuna and required secrets are preserved. D1 still contains three events and three single class sessions. All 37 tests, type checking, lint and the production build passed. Refresh Admin and sign in using the existing password when an obsolete session is rejected. Production user credentials were not used for an automated sign-in. Source commits remain local; the Git-triggered deployment and outgoing application email remain separate pending work.

## 2026-12-30 - CF-005: Recurrence on class cards

Planned: Display the saved recurrence and weekdays on public recurring-class cards on Home and Events, alongside the next session date/time. One-off classes remain unchanged. No schedule or database changes are planned. Validation, commit and deployment results pending.

CF-005 validated locally: Added schedule-derived recurrence lines to shared Home/Events cards, supporting configured weekdays and weekly/every-other-week cadence. One-off classes remain unchanged and private links are excluded. Type checking, lint, production build and all 38 tests pass. Commit and production deployment are next.

CF-005 deployed: Commit 7db77dd, Worker version 8f6becf3-c278-49aa-ac92-6301829fcabe. Verified live recurrence text on both Home and Events: Repeats every Saturday and Repeats every Sunday. Labels use saved master weekdays and cadence; one-off classes are unchanged. All 38 tests, type checking, lint and build pass. No schedule or database change was required. Source commits remain local.

## 2026-12-30 - CF-006: Visible event and class cards

Planned: Add a thin white outline around the full card and a subtle neutral grey shadow to improve visibility on Home and Events. Preserve existing responsive card layout. Build and live CSS verification pending.

CF-006 built: Added a 1px white full-perimeter border and soft grey shadow to shared event/class cards, with brighter hover/focus edges. Existing layout dimensions are preserved. Production build and whitespace checks pass; production deployment is next. Saved this user-approved card treatment in AGENTS.md.

CF-006 deployed: Commit 0bf5ecf, Worker version 5ee20438-7c60-42a2-a43d-de1037a696b0. Verified Home/Events load the new stylesheet and that published CSS contains the full white border, neutral grey shadow and brighter hover/focus state. Build and whitespace checks passed. No database or scheduling changes. Source commits remain local.

## 2026-12-30 - HOME-001: Viewport-fitting home sections

Plan: Fit each Home section below the sticky header through responsive layout and proportional sizing. Preserve the combined FAQ/Registration section and original interactions; the initial split/paging proposal was superseded. Preserve full white card outlines and neutral shadows. Initial work was validated locally; publication was added after the user reported that production still showed the earlier overflowing layout.

Implemented: All nine Home sections use a viewport-height budget and refit as screen/content dimensions change. Existing filters, full event lists, accordions, calendar views and registration behavior remain intact. Home-only spacing, imagery and card layouts reduce overflow before proportional fitting. Anchors respect the sticky header; unscripted pages retain natural flow.

Deployed: Worker version 1c1a81dd-70b9-4591-ab84-644462679dc1, using --keep-vars. Source is present in commit 5093055. Both website domains serve the new wrappers and compact-home-BVOR1Map.css and return HTTP 200 for Home and health. No remote database migration or production record edits were performed.

Verified: All nine sections fit in live Chromium with real event data at six viewport sizes from 320x568 through desktop and landscape. Programme/FAQ expansion and calendar Agenda also fit, with no application errors. Local validation covered ten sizes, both themes, form inputs, anchor navigation, standalone Events/Calendar, build, type checking, lint, whitespace and 11 calendar/recurrence tests. No form was submitted.

Limit: Dense lists and expanded content can become substantially smaller on short screens. Existing dialogs/notices keep their overlay behavior. Reload an already-open page to receive the deployed assets. Physical-device checks remain separate. Feature details: FEATURE_NOTES.md, HOME-001.

## 2026-12-30 - LOGO-001: New site logo except main navigation

Plan: Replace non-navigation logos with the supplied gold-on-navy PNG, preserving its artwork and the main navigation image. Verify references and responsive rendering before publication.

Deployed with HOME-001 as Worker version 1c1a81dd-70b9-4591-ab84-644462679dc1 (source commit 5093055). Home, every shared footer and the browser icon now reference the supplied PNG. Both domains serve an image byte-for-byte identical to the supplied file. The main navigation still uses the original menu logo; image/header file hashes were unchanged during implementation.

Seven representative routes and desktop/mobile rendering passed local browser checks; current live logo/navigation references and asset bytes are verified. Build, type checking, lint and whitespace checks passed. The unrelated social photograph and application logic remain intact. No database/schema/DNS changes or form submissions were performed. Feature details: FEATURE_NOTES.md, LOGO-001.

## 2026-12-30 - LOGO-002: Transparent main logo

Planned: Remove the navy background from the new logo while retaining the gold artwork and exact name. Use a transparent PNG for non-navigation site logos and the browser icon, preserving the main navigation image. Validate alpha and both themes, build, deploy with existing variables preserved and verify live rendering. This plan is completed; deployment results follow.

LOGO-002 deployed: Replaced active non-navigation logos and the browser icon with a genuine transparent RGBA PNG, retaining the gold artwork and exact name. The navigation image/header remain unchanged. Built-in imagegen performed the background extraction; asset and prompt are recorded in FEATURE_NOTES.md. Build, type checking, lint, alpha inspection and light/dark visual checks passed. Worker version: 3ab4f4e2-5b93-419f-b0b5-f0024a80c9b9, deployed with --keep-vars and no remote migrations. Both domains serve the correct image bytes; live theme/logo/alpha/Home-fit checks passed. No database, schema, schedule, DNS or logic changes. Source changes remain local and uncommitted. Reload an already-open page to receive the new references.

## Pending - HOME-002: Consolidated Home layout

Planned: Combine introduction/about copy with a right-hand upcoming-card slider and volunteer inset (75%/25%); remove the Home calendar and separate children section. Keep Events unchanged. Simplify the Programmes heading and registration layout, remove section numbers/redundant CTAs, place a smaller Register button beside Cloudflare verification, and reduce empty section spacing. Preserve existing filters, accordions, consent, submission logic and card outlines. Responsive/interaction validation, build and deployment pending.

## Pending - HOME-003: All programs page and menu

Planned: Add a standalone /programmes page sharing the Home programme filters and accordions. Include All programs plus all programme detail links in desktop/mobile navigation; remove Individuals, FAQ and Join Us. Preserve the menu logo, connect listing/back/footer/sitemap links and check programme-specific Home registration. Validation and deployment pending alongside HOME-002.

HOME-002 planned responsive check: Refresh the existing Cloudflare widget when its container crosses the normal/compact width threshold, retaining the same verification/token behavior and preventing overlap with the adjacent Register button after resize.

## Pending - HOME-004: Larger upcoming image and shorter orange header

Planned: Give upcoming content more space and uncropped event artwork, shrink the volunteer row, use available viewport height, and reduce the main header height with orange backgrounds/navy text in both themes. Preserve the menu logo asset, navigation links, Events content and card treatment. Validate and deploy with HOME-002/HOME-003.
