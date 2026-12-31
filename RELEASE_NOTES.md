# Release notes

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

## Unreleased - HOME-001: Viewport-fitting home sections

Plan: Fit each Home section below the sticky header through responsive layout and proportional sizing. After the user's clarification, preserve the combined FAQ/Registration section and all original interactions; the initial split/paging proposal was superseded. Preserve full white card outlines and neutral shadows. Validate locally; no deployment is included.

Implemented and verified locally: All nine Home sections now use a viewport-height budget and refit as content or screen dimensions change. Existing filters, full event lists, accordions, calendar views and registration behavior remain intact. Home-only responsive spacing, imagery and phone card layout reduce overflow before proportional fitting. Anchor offsets respect the sticky header. Unscripted pages retain natural content flow.

Validation: Ten desktop/tablet/phone/landscape sizes from 320x568 to 1920x1080 passed with isolated synthetic events. Expanded accordions, calendar Agenda, archive switching, form inputs, both themes and anchor navigation were checked. Standalone Events/Calendar behavior is unchanged. Type checking, lint, production build, whitespace checks and 11 calendar/recurrence tests passed; no form was submitted or production data changed.

Limitation: Dense lists and expanded content scale down, potentially substantially on short screens. The implementation preserves full content rather than guaranteeing a minimum text/control size. Existing notices/dialogs keep their overlay behavior. Unreleased, uncommitted and not deployed. Feature details: FEATURE_NOTES.md, HOME-001.

## Unreleased - LOGO-001: New site logo except main navigation

Planned: Use the user-supplied gold-on-navy logo for the shared full-logo variant (Home and all page footers) and browser icon. Preserve the main navigation menu logo exactly. Use the supplied artwork without editing it, update matching alt text, and verify references, build and representative responsive pages. Implementation/validation pending; not deployed.

LOGO-001 implemented and verified locally: The supplied PNG now appears in the Home hero, every page's shared footer and the browser icon. The full-logo alt text matches the new artwork. File hashes confirm the source image was copied exactly and the main navigation image/header source were unchanged. Seven representative routes, desktop/mobile rendering and Home viewport fit passed browser checks with no application errors. Build, type checking, lint and whitespace checks passed. The unrelated social photograph and existing logic/styles remain intact. Uncommitted, unreleased and not deployed. Feature details: FEATURE_NOTES.md, LOGO-001.
