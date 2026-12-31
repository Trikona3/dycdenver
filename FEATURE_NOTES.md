# Feature notes

## MOBILE-007: Remove repeated closing copy and restore the complete footer

Date: 2026-12-31 (America/Denver)

Status: Planned; investigation, implementation, validation and publication pending.

Plan: Remove the redundant mobile Rooted in community closing section now that section 1 has fuller introductory copy. Investigate missing footer copyright/secondary navigation and restore all existing footer links/copyright on phones. Preserve desktop introduction/content and footer behavior, the compact volunteer footnote, registration and the agreed mobile section order. Use spacing/type/backgrounds without decorative lines; retain existing card outlines/shadows. Check end-of-page visibility and link access at 320/390/430 px in both themes, build/type/lint and live publication together with pending slider/Turnstile corrections. No backend/data/image changes are planned.

Related release entry: RELEASE_NOTES.md, MOBILE-007.

## MOBILE-006: Unclipped Turnstile verification

Date: 2026-12-31 (America/Denver)

Status: Investigation planned; implementation, validation and publication pending.

Investigation and implementation refinement: The current live frame rendered at the documented 300x65 normal and 150x140 compact dimensions during 390->320->430->390 px checks, including the real checkbox state; the supplied clipped screenshot was not reproduced. The integration currently reserves no widget height before loading. Reserve the selected widget size explicitly, measure a visible host before rendering, and provide at least 300 px to the Home phone widget (within the 320 px viewport gutters) so these phones use the shorter normal widget. Retain compact mode for truly narrower hosts. Recheck delayed-load/resize/reset/error states and real frame containment; do not claim a reproduced root cause or human verification completion. Official size reference: https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/widget-configurations/.

Plan: Investigate the user's clipped Cloudflare verification screenshot using real widget/container dimensions and responsive transitions. Correct widget sizing or surrounding layout so the complete verification UI is visible above Register on phones, including after resize. Preserve genuine Turnstile verification/token/reset/retry behavior, accessibility and server-side validation. Verify normal/compact rendering, delayed challenge states, viewport transitions and registration action placement locally/live without submitting a production form or completing/bypassing a challenge. Keep pending section 2/4 in-slider arrow changes and prior approved mobile changes. Record findings, appropriate build/type/lint checks and deployment separately. No database/image or verification-policy changes are planned.

Related release entry: RELEASE_NOTES.md, MOBILE-006.

## MOBILE-005: Upcoming arrows inside the slider

Date: 2026-12-31 (America/Denver)

Status: Planned; implementation, responsive validation and publication pending.

Scope update before completion: The user also requested the same arrow placement in section 4. Apply it consistently to both Home mobile sliders (Upcoming and the full browser), while retaining desktop and standalone Events layout. Verify both sliders and every type/date-filter reset, with no bottom control rows and no overlap with card content/actions.

Plan: Move section 2's mobile Previous/Next controls into the slider, over the left/right sides of its artwork, and remove the separate bottom controls row. Keep the slide count available to screen readers without consuming a visible row. Preserve swipe/keyboard navigation, disabled arrow states, 44 px touch targets, card text/Register links, real 3:2 artwork and approved white outlines/shadows. Scope the presentation to mobile Upcoming; keep desktop and section 4 controls unchanged. Check placement, forward/back/swipe/keyboard behavior and card links at 320/390/430 px in both themes; build/type/lint, publish with settings preserved and verify live. No backend/data/image changes are planned.

Related release entry: RELEASE_NOTES.md, MOBILE-005.

## MOBILE-004: Volunteering as a small section-1 footnote

Date: 2026-12-31 (America/Denver)

Status: Deployed and live browser verification passed. Source remains uncommitted/unpushed.

Plan recorded before implementation: Reduce mobile volunteering to roughly one-third of the oversized card, remove its filled background/large padding, shorten its copy, use a 14 px heading and 13 px supporting/link text, and align Get involved alongside it with a usable touch target. Preserve desktop presentation, programme selection, natural scrolling and the expanded introduction/no CTA from MOBILE-003. Build, inspect responsive layouts, publish with runtime settings preserved and verify live. No backend/data/image changes were planned.

Implemented and verified: Volunteering now reads as a quiet two-column footnote, with Share your time and skills beside Get involved. It measures 56 px high at 320/390/430 px in both themes, down from about 193 px at 320 and 168 px at 390/430 (29-33% of its former height). The background is transparent, heading 14 px, body/link 13 px and link touch target 44 px. Get involved still selects Volunteer opportunities in registration. The fuller mobile introduction and removed Upcoming CTA remain intact. Build, type checking, lint (zero warnings/errors), whitespace and local/live responsive checks passed with no overflow or page errors. Candidate-vs-live desktop dimensions/fit scales matched at three sizes in both themes before publication. First-visit phone screenshots were visually reviewed.

Deployed with --keep-vars as Worker version 45252d59-9821-4d37-82e8-299a0a1f591f. Live mobile-D4qm_HSj.css matches the release bytes; existing desktop index/compact styles remain byte-identical. Home, Events and health respond successfully. D1/R2 bindings, domains, runtime variables and schedule were preserved. No migration, production form submission, data/image mutation or email was performed. No implementation work remains; physical-device checks remain separate. Refresh an open page for the change.

Related release entry: RELEASE_NOTES.md, MOBILE-004.

## MOBILE-003: Fuller introduction without a repeated Upcoming action

Date: 2026-12-31 (America/Denver)

Status: Deployed; live result also verified in the subsequent MOBILE-004 release. Source remains uncommitted/unpushed.

Plan recorded before implementation: Add one short phone-only paragraph explaining the community's Bhagavad Gita, devotional music and Datta Kriya Yoga practices and learning at one's own pace. Remove the View upcoming events button/unused styles because Upcoming follows in section 2. Retain headline, free note, volunteering, natural readable layout and desktop presentation. Build/check responsive layouts, publish with settings preserved and verify live. No backend, data, image or registration changes were planned.

Outcome: Added the introductory paragraph and removed the CTA plus its unused CSS. Build/type/lint/whitespace and local/live browser checks at 320/390/430 px in both themes passed. Both phone paragraphs remain 16 px, with the free note, no duplicate CTA, unchanged section order/classes default and no overflow/page errors. Desktop measurements matched live at three sizes in both themes. Visually reviewed the phone layout.

Initially published with --keep-vars as Worker version c5858da3-1e24-40f2-9e1e-961d65f07c8a; retained and live-verified under MOBILE-004 version 45252d59-9821-4d37-82e8-299a0a1f591f. Existing desktop styles and runtime bindings/settings are preserved. No migration, production submission or data/image change was performed. No implementation work remains.

Related release entry: RELEASE_NOTES.md, MOBILE-003.

## MOBILE-002: Readable mobile Home and aligned event controls

Date: 2026-12-31 (America/Denver)

Status: Deployed and live browser verification passed. Source changes remain uncommitted/unpushed.

Plan recorded before implementation: Apply the user's eight mobile actions: natural section scrolling, a short introduction, single-column registration, compact event controls, readable text/touch sizes, compact cookies, simpler programme summaries, and account/theme controls inside the menu. Preserve desktop behavior, 3:2 artwork, white full-perimeter card outlines and neutral shadows, registration/consent/verification semantics, and existing data/images. Validate locally and live, then publish with runtime settings preserved. The user's subsequent section-order and logo decisions superseded the earlier text-first/hidden-phone proposal.

Approved mobile composition: Section 1 Introduction and Volunteer with us; section 2 Upcoming, prioritizing events; section 3 Programs; section 4 the full events/classes/announcements browser, defaulting to Classes. Registration/FAQ and longer introduction/values follow. Keep the logo in the mobile menu bar only. The full browser should have one aligned type selector/Filters row before cards; Archive/date range/period/Today belong inside Filters, with slider controls after cards. Hide the repeated category eyebrow/free note in this Home browser while retaining the introductory free note and desktop/standalone Events labels.

Implemented: At widths up to 767 px, the fitter resets zoom to 1 and releases viewport-height constraints, including after resize and disclosure expansion. The hero has one short sentence, the free note and View upcoming events. Volunteering remains in section 1. Section 2 presents up to three distinct upcoming offerings with events first and retains real 3:2 artwork. Section 4 defaults to Classes and supports Events, Announcements and All programmes, with aligned expandable date/archive controls. Programme rows show thumbnail/name/expand control, with full descriptions available on expansion and no mobile numbering. All four registration fields remain visible and stack vertically; verification precedes a full-width Register button. Registration consent, update choices, field validation, honeypot and API payload behavior are preserved. Mobile body/form text is 16 px, metadata is 13-14 px and primary controls are at least 44 px. Cookie choices retain Accept, Reject and Settings in a compact presentation measuring about 119 px in the standard first-visit state. Account/theme controls remain available in the mobile menu. Longer supporting copy is retained lower on the page.

Desktop preservation: The release retains the current live index-DzQ4XtQj.css and compact-home-khvE_Zdb.css byte for byte. The phone-only order and presentation do not change desktop section fitting, composition or four-card layout. Shared theme controls synchronize their labels, and verification retains its responsive compact/normal sizing when its container changes width. Earlier notes about excluding older pending styles do not imply rolling back CSS already live.

Validation: Production build, type checking, source lint (zero warnings/errors), whitespace checks and all 48 existing tests passed. Local and live browser checks passed at 320x700, 390x844, 430x932 and 320x568 in both themes: unscaled sections, agreed section order/default type, real artwork, full white outlines/shadows, readable sizes, no page-width overflow, first-visit cookies, menu/theme/programme links, type/archive/date/carousel controls, anchors, programme/FAQ expansion, native form validation, optional-update payload and expired verification. Synthetic submissions were intercepted in the browser and never reached the production API. No browser page errors were observed. Before publication, candidate-vs-live desktop measurements at 1440x900, 1280x720 and 1798x820 in both themes matched header/logo/headline/introduction/landing dimensions, section heights and fit scales. Phone/desktop resize transitions and standalone Events/Programs were checked. After publication, the real Cloudflare verification frame rendered in compact and normal layouts at 320/390 px above the full-width action, with no overflow or widget error; human challenge completion was not attempted.

Deployment: Worker version b38d75a8-5218-4d74-be8b-e69ac9af1736, published with --keep-vars. Live mobile/index/desktop styles match release bytes; Home, Events, Programs, Calendar, health, Admin and Login return HTTP 200. Existing real R2 artwork loads and image upload still rejects unauthenticated requests. D1/IMAGES bindings, domains, variables and the daily schedule were preserved. No database migration, production form submission, stored-image mutation, DNS change or email was performed.

Remaining: Physical-device checks and human verification completion remain separate from automated browser validation. No implementation work remains for this brief. Reload an already-open page to receive the new assets. Source commit/push is not part of this release.

Related release entry: RELEASE_NOTES.md, MOBILE-002.

## MOBILE-001: Read-only Home usability audit and proposed actions

Date: 2026-12-31 (America/Denver)

Status: Inspection complete. Remediation is proposed only; no website code, data or deployment changed.

Scope: Inspect the live first-visit state, mobile Home sections, navigation, event browsing and registration at 390x844 and 320x700; document prioritized action items. The user explicitly requested discussion and no coding. Any mobile section-behavior or copy changes below remain proposals.

Observed: At 320 px, the introduction scales to about 78%, event browsing to 86% and the FAQ/registration section to 84% to fit individual screens. Introductory body copy appears near 11 px and event metadata/Register treatment near 9.4 px; form text appears near 13.5 px with small labels. The introductory event artwork is a small side thumbnail while the same event is repeated in the next section. Event date/archive/slider controls occupy several rows before the first card. Registration retains two-column fields, with the verification widget beside a visually detached Register control. The first-visit cookie panel covers the lower introductory event action. Programme rows combine numbers, thumbnails, descriptions and expand controls; header exposes logo, sign-in, theme and menu simultaneously. No horizontal page overflow or JavaScript page errors were observed; those functional checks do not establish mobile usability.

Proposed priorities: (1) replace mobile fit-to-one-screen scaling with natural scrolling while retaining desktop behavior; this explicitly changes the existing mobile section rule and is not yet implemented, (2) reduce the mobile hero to headline/one sentence/free note/one clear event CTA, moving supporting copy and volunteer material below, (3) simplify date/slider controls into one compact toolbar with secondary options collapsed, (4) make registration single-column with verification followed by a full-width action, (5) compact the cookie panel while retaining all choices, (6) use readable unscaled type and larger mobile control targets, (7) simplify programme rows and (8) move secondary header controls into the menu. Public copy reductions and mobile-only behavior changes require the user's next implementation instruction. Preserve 3:2 artwork, approved full white card outlines, neutral shadows and existing registration/backend behavior.

## HOME-005: Urgent introductory event-card layout correction

Date: 2026-12-31 (America/Denver)

Status: Deployed and live verification passed on 2026-12-31. Source changes are not committed/pushed.

Plan: Inspect the actual live Home introduction using its real artwork and computed styles, addressing the reported shallow event image and oversized empty card body. Correct only the introductory sidebar/image sizing so the event card follows its content and 3:2 artwork, with the volunteer panel immediately below it. Preserve public text, section/viewport-fitting logic, slider controls, four-card Events layout, white outlines/shadows, registration and existing backend/image storage. Validate the complete first screen using real content (without replacing images with test graphics) at the reported desktop size plus smaller/mobile screens and both themes. Build/publish the isolated correction with --keep-vars, retaining all already-deployed features and excluding unrelated Home/widget edits. Record actual results and any remaining limitations.

Related release entry: RELEASE_NOTES.md, HOME-005.

HOME-005 inspected and verified before publication: A fresh live load served the current 3:2 image styles, but the introduction sidebar still imposed a minimum height and 3fr/1fr rows, stretching the panels and triggering additional viewport scaling. Replaced only these sidebar row/minimum-height rules with content-sized auto rows and stopped the introductory slide flex item from consuming spare height. Public text, 3:2 artwork, four-card Events layout, section-fitting JavaScript, navigation, registration and slider logic are unchanged.

Build and whitespace checks passed. Previewed the candidate CSS against the actual live HTML, fonts, text and existing artwork (no synthetic image replacement), then visually reviewed the complete desktop first screen. Browser checks at 1798x820, 1440x900, 1280x720, 390x844 and 320x700 in both themes passed for real-image loading, 3:2 image shape, no stretched card-body gap, content-height volunteer panel, Home fitting, no page-width overflow, zero page errors and next/previous programme controls. Measured spacing between metadata and actions was 5-8 px. Live publication and final verification remain pending; no production records or image objects were changed.

HOME-005 deployed outcome: Published the isolated correction with --keep-vars as Worker version 07c4bff0-7414-4363-9f74-87b0a7611b2b. Live Home serves compact-home-Byn73npc.css, verified byte-for-byte against the build. Real-content live checks passed in both themes at six viewport sizes, including 1798x820 and the shorter 1440x656 desktop case, plus mobile down to 320x700. Confirmed loaded real artwork at 3:2, sidebar minimum height of zero, 5-8 px metadata/action spacing, content-height volunteer panel, existing section fitting, no page-width overflow, no page errors and working previous/next programme controls. The complete first-screen desktop screenshot was visually reviewed before publication. Inherited viewport scaling still applies on short screens as required by the existing section logic; public copy was not reduced or rewritten. No database migrations, records, stored images, schedules, navigation or registration logic changed. Existing D1/IMAGES bindings and runtime settings were preserved. No correction work remains; refresh an already-open page for the new stylesheet. Source remains uncommitted/unpushed.

## EVENTS-003: Consistent 1200 x 800 artwork proportions

Date: 2026-12-31 (America/Denver)

Status: Deployed and live checks passed on 2026-12-31. Source changes are not committed/pushed.

Plan: Standardize public event/class artwork containers to a responsive 3:2 aspect ratio so 1200 x 800 images fill them without cropping, stretching or empty bands. Cover shared Home/Events cards, the introduction slider, event/class detail images and the existing event popup; audit and remove conflicting fixed-height/mobile image overrides. Show four cards on wide desktops, three on smaller desktops, two on tablets and one with a next-card preview on phones, using CSS only. Preserve section/viewport fitting logic, slider behavior, period/archive filters, current text, metadata, actions, type colors, white full-perimeter card outlines and neutral shadows. Do not change data, uploads, schedules or application logic. Verify actual image-box ratios and 1200 x 800 rendering across responsive sizes and both themes, recheck existing controls, then build/publish the isolated release with --keep-vars while excluding unrelated pending Home/widget changes. Record actual verification and deployment separately.

Related release entry: RELEASE_NOTES.md, EVENTS-003.

EVENTS-003 verified locally: Updated only index.css, the shared events-carousel.css and image-specific compact-home.css rules. Replaced fixed image heights/max-heights with 3:2 proportions, contained positioned images and matching placeholder boxes. Added the four-card wide-desktop CSS breakpoint (1280 px and above), retaining three/two/one layouts below it. Event/class details and popup artwork use the same proportions. No section, viewport-fitting, slider/filter, data or content source logic changed. The isolated release retains the deployed features and applies only image-related changes to its separate Home stylesheet, excluding unrelated pending Home/widget edits.

Validation: Production build and whitespace checks passed. Browser checks on Home and Events at 1440x900, 1657x650, 1100x800, 768x1024, 390x844 and 320x700 in both themes verified 3:2 image boxes, actual 1200 x 800 test artwork, responsive 4/3/2/1 card counts, unchanged Home viewport fitting, no page-width overflow and zero page errors. Also checked introductory-slider image ratios, event-detail/popup image styling, card arrows, month/week navigation and archive/upcoming counts. Existing non-3:2 files remain contained rather than cropped. Publication and live verification are next; no production records, stored images or schema changes are planned.

EVENTS-003 deployed outcome: Published with --keep-vars as Worker version 875ba530-3567-4a3c-b4da-961075f9dd30. Live browser verification passed all 24 Home/Events combinations (six responsive sizes, both themes), confirming 3:2 artwork ratios, 1200 x 800 test-image fit, four/three/two/one card counts, existing section fitting and unchanged slider/month/week/archive controls. Introductory, detail and popup image styles were checked as well. The synthetic test image was applied only to the test browser DOM; no production image or record was modified. Existing public event/class links, Home/Admin/health/Calendar/Events responses, www redirect, image-upload code, unauthorized-upload rejection and byte-exact R2 delivery passed rechecks. Deployment skipped remote migrations and preserved D1/IMAGES bindings and existing settings. Published stylesheets are index-DzQ4XtQj.css, compact-home-BjbqoTSu.css and events-page-B3zvz2ZP.css. The Home stylesheet includes only this image-proportion correction beyond the previous release; unrelated pending Home/widget edits remain excluded. No application/section logic or public text changed. Build and whitespace checks passed; no implementation work remains. Source is uncommitted/unpushed; refresh already-open pages to receive the CSS.

## EVENTS-002: Taller artwork and week/month event slider

Date: 2026-12-31 (America/Denver)

Status: Deployed and live checks passed on 2026-12-31. Source changes are not committed/pushed.

Plan: Replace the shared Home/Events card grid with an accessible horizontal slider, with manual previous/next controls, swipe/keyboard support and all-upcoming/month/week browsing in Denver time. Increase image height and card width so artwork remains prominent without shrinking the entire event section to fit all cards. Group date/time on one row and venue on another; keep recurrence readable separately. Reduce card action height/width and clearly distinguish events, classes and announcements through labeled icons and contrasting full-area background colors. Preserve full white card outlines, neutral shadows, links, archive browsing, recurrence and uploaded images. Add no decorative lines or accent borders. Audit existing Home compact/mobile and introduction-slider overrides so they do not undo the card changes. Verify range boundaries, navigation, responsive presentation, both themes, event/class links and empty states; run appropriate build/type/lint/regression checks. Publish an isolated release preserving the already-deployed image uploader and excluding unrelated pending Home/widget changes, then verify live assets/routes. Record actual results below.

Related release entry: RELEASE_NOTES.md, EVENTS-002.

EVENTS-002 verified locally: Replaced the shared card grid with a three-card desktop/two-card tablet/one-card-plus-preview mobile slider, manual arrows, native horizontal swiping and focused left/right keyboard navigation. Added Denver-time Month/Week browsing with previous/next periods, Today, all-upcoming/all-past options and explicit empty states. The initial month contains the next available programme when the current month has none. Filtered recurring occurrences before grouping so each window retains its own next class date. Images now use 210–275 px desktop and 195–250 px mobile areas with contain sizing; Home fitting can proportionally reduce these on short screens, but measured visible heights remained 176–275 px across tested sizes. Date/time share a row, venue occupies the next, and recurrence remains separately readable. Actions are content-width and 34 px tall before Home fitting. Shared type styles distinguish gold/ticket events, teal/graduation-cap classes and purple/megaphone announcements; white full-perimeter outlines and neutral shadows remain.

Validation: Build/type checking passed, lint reported zero warnings/errors across 114 files, all 48 regression tests passed, and browser checks passed on Home and Events at 1440x900, 1657x650, 768x1024, 390x844 and 320x700 in both themes. Checked arrows/keyboard, month/week navigation, archive/empty states, two-row metadata, compact buttons, type colors, white outlines, viewport fitting and no page-width overflow or page errors. Repeated build/type/regression/browser validation against the isolated release using the published Home stylesheet; the unrelated pending compact-home.css/widget changes remain excluded. Publication with --keep-vars and live checks are next; no database, schedule, image storage or event/class record changes are planned.

EVENTS-002 deployed outcome:

- Published with --keep-vars as Worker version dd405838-7212-42f9-aab8-3c048e8493d4. Home and standalone Events use the new shared slider and card styling. Remote migrations were skipped; no database/schema, schedule, production event/class record, image object or DNS changes were made.
- Live browser checks passed for card arrows, Month/Week period navigation and all-upcoming links on both Home and Events. All five public event/class detail links match the pre-deployment snapshot. Verified both themes at 1440x900, 1657x650 and 390x844 with zero page errors or page-width overflow; Home fitting remains intact. Live artwork areas measured 170–252 px on Home and 210–252 px on Events across those viewports; actions measured 28–34 px after applicable Home fitting. Date/time occupy one row, venue the next, with recurrence separately readable.
- Visually reviewed live desktop/mobile captures: artwork is larger and uncropped, gold event badges and teal class cards are distinguishable, actions are compact, and full white card outlines/neutral shadows remain. The served events-page stylesheet matches the built file byte-for-byte. The existing Home stylesheet remains compact-home-DFryaqZX.css, excluding the unrelated pending Home CSS/widget edits.
- Reverified Home/Admin/health/Events/Calendar HTTP 200 responses, www redirect, deployed image-picker code, live rejection of unauthenticated uploads and byte-exact R2 image delivery. The image-upload feature and IMAGES/D1 bindings remain available.
- All 48 tests, build, type checking, lint and whitespace checks passed. No implementation work remains for this request. Source changes remain uncommitted/unpushed; already-open pages need refreshing to load the new cards and controls.

## MEDIA-001: Event and class image uploads

Date: 2026-12-31 (America/Denver)

Status: Deployed and live checks passed on 2026-12-31. Source changes are not committed/pushed.

Plan: Add a shared administrator image picker to event/single-class and recurring-class forms, including preview, replacement and removal. Enforce a maximum of 5 MB per image in the browser and server; accept JPEG, PNG, WebP and GIF with server-side file-signature checks. Store uploaded files in dedicated persistent Cloudflare R2 storage under events/ and classes/ folders, with public same-site image URLs and admin-only uploads. Preserve existing image links and the approved full white card outline and neutral shadow; add no decorative lines or accent borders. Validate authentication, size/type rejection, storage/readback and event/class save integration; run build, type checking and lint. Record storage provisioning and deployment separately, and preserve unrelated in-progress Home changes.

Related release entry: RELEASE_NOTES.md, MEDIA-001.

MEDIA-001 implementation verified locally: Added a shared image picker with preview, replacement/removal and existing-URL support to event/single-class and recurring-class forms. Added administrator-only binary uploads capped at 5 MiB (shown as 5 MB), bounded streamed-body reading, supported MIME/file-signature checks, generated filenames, and same-site public image GET/HEAD responses. Runtime/configuration target the dedicated om-yoga-denver-images R2 bucket under events/ and classes/ prefixes. Build, type checking, lint (zero warnings/errors) and all 45 backend/regression tests passed, including exact-limit acceptance, oversized declared/streamed rejection, unauthorized/member rejection, byte-exact image readback, cache/HEAD behavior and saved event/class/session image propagation/removal.

Planned publication follow-up: Provision only the dedicated R2 bucket, complete browser checks, then build a release copy that excludes the unrelated pending compact-home.css and use-turnstile.ts changes. Publish the image feature to the existing Worker with --keep-vars and verify live routes, image delivery and unchanged public event data. No production event/class records or database schema changes are planned. Storage provisioning, browser validation and deployment are still pending. Replaced/detached images are retained so historical/shared references remain valid; automatic unused-image cleanup is outside this change.

MEDIA-001 publication preparation completed: Created the dedicated om-yoga-denver-images R2 bucket without changing existing buckets. Desktop/mobile browser checks passed against isolated local records: oversize rejection, preview, event upload/save/reopen/removal, recurring-class upload/save, responsive picker width and no page errors. The release copy excludes the unrelated pending Home CSS/widget edits and preserves private build environment settings. Its build and all 45 tests passed. Planned live readback uses a copy of the existing public site logo in the new image storage; it does not modify any event/class record. Deployment and live verification remain pending.

MEDIA-001 deployed outcome:

- Published the isolated image-upload release with --keep-vars as Worker version 5e1eac4c-feff-4786-89ba-1bbe7ebccf45. The IMAGES binding points to om-yoga-denver-images. Deployment skipped remote migrations; no event/class record, schema, schedule, DNS or existing bucket was changed.
- Live Admin assets contain the Image file picker, 5 MB instructions and upload client; unauthenticated live uploads return 401. A copy of the existing public transparent logo was stored in the new events/ folder and served byte-for-byte through the live Worker with image/png and immutable caching. Local browser tests covered authenticated upload/save with isolated accounts; production administrator credentials were not used for an end-to-end sign-in/upload test.
- Home, Admin, health, Events and Calendar return HTTP 200; www redirects to the primary domain. All five public event/class detail links match the pre-deployment snapshot. The published Home stylesheet remains compact-home-DFryaqZX.css; the unrelated pending Home CSS/widget changes were excluded and remain in the working tree.
- Build, type checking, lint (zero warnings/errors), all 45 backend/regression tests, desktop/mobile browser checks and whitespace validation passed. HOW-TO-RUN.md and CLOUDFLARE.md document the controls, folders, limits and binding setup.
- No implementation work remains for image upload. Users with Admin already open should refresh. Changes are deployed but source is uncommitted/unpushed. Automatic removal of unused stored images remains outside this feature; detached images are intentionally retained for historical/shared links.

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

HOME-002 responsive verification follow-up planned: The Cloudflare widget chooses normal/compact size when it mounts. Add a width-threshold observer so rotating/resizing the form rebuilds the widget at the correct size instead of leaving a 300px widget inside the compact row. Preserve verification callbacks/token validation; resizing across the threshold resets verification as expected. Check that the Register button stays adjacent without overlap.

## HOME-004: Larger upcoming feature and compact orange navigation

Date: 2026-12-30 (America/Denver)

Status: Planned; implementation, validation and deployment pending with HOME-002/HOME-003.

Plan: Enlarge the upcoming inset and its image area, show event artwork with contain sizing so the full image is visible, and reduce the volunteer inset to a compact content-sized row. Let Home sections fill the available viewport height below the header while retaining compact internal padding. Reduce main-header height and use orange backgrounds with navy text/icons on both themes, including programme/mobile menus and account controls. Retain the existing navigation logo asset and all programme links. Keep Events section content, full card outlines/shadows, and registration behavior intact. Verify both themes, image visibility, menus, responsive fit and adjacent verification/submit controls before publishing all current Home changes with --keep-vars.

Related release entry: RELEASE_NOTES.md, HOME-004.
