# Development status

## Ciro pilot realignment — 3 December 2026

Branch: `feature/ciro-product-strategy-realignment`. M01–M13 have module-scoped implementation commits; the complete approved scope is **In progress**, not accepted or fully implemented. The updated module files under `docs/requirements/ciro-2026-12-02/modules/` record actual changes and remaining dependencies. M25 adds an opt-in in-app inbox and draft handoff. Seven additive pilot migrations await database deployment. Meta authorization/sync, automated video analysis, comparable-window outcome measurement, refreshed public Reel data and structured agreed revision allowances remain unfinished. Pilot niche, active caps and permitted trend-source thresholds are intentionally unset. No merge to main is authorized.

**M22 — In progress (30 November 2026).** Finance core and shared Brand navigation are implemented on feature/m22-brand-finance, integrated with origin/main through M23 (6aed84b). This is not completion of all 73 requirements. Database deployment, shared obligations/reservations and further financial workflows remain pending. See [M22 report](M22_FINANCE_REPORT.md) and [individual requirement status](M22_REQUIREMENTS_TRACEABILITY.md).

**M15 — In progress.** The owner authorized the recovered Brand Dashboard scope on 27 November 2026. A private planning dashboard and development preview are implemented locally on feature/m15-brand-dashboard. M14 integration, original requirement reconciliation and validation remain pending. See [M15 report](M15_BRAND_DASHBOARD.md).

**M13 — In progress.** Earnings, private ledger, invoices and shared M12 payment reports are implemented locally on feature/m13-commercial-workspace. Tests and validation were skipped under the build-only instruction. Hosted migration and remaining commercial integrations are pending. See [M13 report](M13_COMMERCIAL_WORKSPACE.md).

**M12 — In progress.** Shared collaboration workspace implemented locally on feature/m12-collaboration-workspace. Testing and validation deferred at the owner’s request. Hosted migration, M11 provisioning and legal-template integration remain pending. See [M12 implementation report](M12_COLLABORATION_WORKSPACE.md).

**M07 Growth Studio — In progress.** See the [stage report](M07_GROWTH_STUDIO.md) for the current preview and hosted integration status.

Current work: M04 Creator dashboard is Implemented and tested on local PostgreSQL and a development preview; live Supabase verification and owner acceptance are outstanding (see M04_COMPLETE_REPORT.md). M03 Creator onboarding is Implemented and tested on local PostgreSQL; live Supabase verification and owner acceptance are outstanding (see M03_COMPLETE_REPORT.md). M02 registration and authentication is In progress. See [M02 integration and acceptance](M02_AUTHENTICATION.md).

Phase 00 — Accepted conditionally by the project owner. Git commits and hosted Supabase configuration are Deferred. The production preview gate and foundation checks are recorded in PHASE_00_REPORT.md. Real Supabase environment verification is Blocked pending configuration. The application has no business workflows.

M01 — In progress. Public M01 delivery awaits manual acceptance. Live publication, authenticated campaign/referral handoffs and support delivery have outstanding dependencies; see M01_MODULE_REPORT.md. M02 — In progress. M03 — Implemented, awaiting live verification. M04 — Implemented, awaiting live verification. M05–M14 — Not started. Each requirement is individually recorded in REQUIREMENTS_TRACEABILITY.md.

Allowed statuses: Not started, In progress, Implemented, Tested, Awaiting manual acceptance, Accepted, Deferred, Blocked. Only the product owner records manual acceptance.

## M05 social account management

Implemented on `feature/m05-social-account-management`, verified on local PostgreSQL with stubs and the local stack (see `M05_COMPLETE_REPORT.md`). Not pushed or merged. M06 not started.

## M06 Creator analytics and Growth Experiment Lab

Implemented on `feature/m06-creator-analytics`, verified on local PostgreSQL with stubs and the local stack (see `M06_COMPLETE_REPORT.md`). Not pushed or merged. M07 not started.

## M09 Creator profile and media kit

Implemented on `feature/m09-creator-profile` (built on M06; M07 and M08 not merged), verified on local PostgreSQL with stubs and the local stack. See `M09_COMPLETE_REPORT.md`.

## M10 Campaign marketplace

Implemented on `feature/m10-campaign-marketplace` (built on M09), verified locally. Includes a minimal Brand campaign editor and interim reviewer verification (owner approval needed). See `M10_COMPLETE_REPORT.md`.

## M11 Applications and invitations

Implemented on `feature/m11-applications` (built on M10), verified locally. Ends at "ready for an agreement"; agreements are M12. See `M11_COMPLETE_REPORT.md`.

## M14 Brand onboarding

Implemented on `feature/m14-brand-onboarding` (built on M11 with Jai's M07 and M08 merged), verified locally. Replaces the interim reviewer verification with a full case workflow. See `M14_COMPLETE_REPORT.md`.

## M17 Campaign creation and management

Implemented on `feature/m17-campaigns` from the reconstructed module file, verified locally. Extends the M10 campaign editor with a builder, private plans, rollout, management and change notices. See `M17_COMPLETE_REPORT.md`.

## M18 Creator selection and comparison

Implemented on `feature/m18-selection` from the reconstructed module file, verified locally. Adds 72-hour holds, the applicant inbox, comparison, private notes, bulk review and the M11 → M12 hand-off. See `M18_COMPLETE_REPORT.md`.

## M19 Campaign monitoring and reporting

Implemented on `feature/m19-monitoring` from the reconstructed module file, verified locally. See `M19_COMPLETE_REPORT.md`.

## M25 · Notifications and alerts — In progress

`feature/m25-notification-centre` adds the shared in-app centre, Creator activity history and private per-member settings and receipts. Creator Studio uses `/creator/notifications`. Brand and Agency use `/notifications?w=<workspace UUID>`. The interactive development preview at `/dev/notifications` uses local illustrative records only. Production returned 404 for this preview.

Local evidence on 15 December 2026 — Next production build, TypeScript, changed-file lint and formatting passed. Vitest reported 268 passed and 121 skipped, including three passing M25 tests. Two focused Chromium tests passed with keyboard, mobile and axe checks. All 38 migrations and tests/db/m25_rls.sql ran in isolated PGlite with test-only Auth and Storage fixtures. Production dependency audit was clear. Development audit reported one critical, two high and one low finding across cross-spawn and minimatch. No package changes.

Before release, review and apply 20261219000100_m25_notifications.sql to staging after backup, verify real sessions and workspace grants, and confirm trend source configuration. Verify inbox and quiet hours with the owner. Hosted deployment, external channels, background delivery and acceptance remain pending.

## M26 · Team management and permissions — In progress

The local branch `codex/m26-team-access` retains the uncommitted M25 work. The signed-in entry is `/team`. The interactive development fixture at `/dev/team` is unavailable in production. M26 requires the preceding M25 migration. Review and back up before applying the two migrations in order to staging. No hosted database changes were made.

Local checks on 15 December 2026 included 270 passing and 121 skipped Vitest tests, four passing focused M25/M26 Playwright tests with axe checks, and successful M25 and M26 SQL suites on isolated PGlite with Auth and Storage fixtures. All 39 migrations loaded. Production build including TypeScript, changed-file ESLint and Prettier passed. Production preview returned 404 and unauthenticated team entry redirected to login. Production dependency audit reported no known issues. The development audit still reports one critical, two high and one low finding in cross-spawn and minimatch.

Acceptance requires real verified accounts and Supabase MFA sessions in staging. Check role boundaries, dual approval, suspension, revocation, delegated client expiry and ownership transfer. The local preview uses illustrative records and in-memory edits. No invitation emails are sent.

## M27 · Monetization and subscriptions — In progress

Branch `codex/m27-workspace-subscriptions` carries the local M25 and M26 changes. Workspace owners and eligible administrators can inspect `/billing`. Only owners can save or remove preferences and start or end eligible trials. `/dev/billing` uses isolated illustrative Creator, Brand and Agency workspaces. No charge, commercial price, trial or new paid restriction is enabled in the database by default.

The production build including TypeScript, scoped ESLint and formatting passed. A frozen offline install with scripts disabled passed against identical manifests in an isolated directory. Vitest reported 273 passed and 121 skipped. Seven focused Chromium tests across M25–M27 passed with axe checks. The local production server returned 404 for the preview and redirected signed-out billing requests to login. All 40 migrations loaded in PGlite with test-only Auth and Storage fixtures. M25, M26 and M27 SQL checks passed. This does not validate real provider events or concurrent sessions on hosted Supabase. No known production dependency issues were reported. Development dependency audit still reports one critical, two high and one low finding.

Before release, review and back up the staging database, apply migrations in order, test real owner, admin and member access, and verify concurrency, failure recovery and audit retention. The optional server secret AURA_BILLING_SUPABASE_SECRET is blank in .env.example. Leave it unset during validation. No provider secrets, hosted migrations, payments or deployments were performed.

## M28 · Platform administration — In progress

Local branch codex/m28-control-centre retains the existing M25–M27 work. /dev/control provides an illustrative in-memory preview. /admin uses Supabase session checks and the new M28 migration. See the decision register for activation prerequisites. No hosted changes or production grants were made.

Local verification on 15 December 2026 included an isolated offline frozen install without scripts, scoped Prettier and ESLint, a production build with TypeScript, 274 Vitest passes and 121 skipped, and nine passing Chromium tests across M25–M28 including mobile axe checks. Reviewed 12 console views at 320, 768 and 1440 px for overflow. A local production server returned 404 on /dev/control and on /admin with configuration unset. Production dependency audit reported no findings. The full audit reported one critical, two high and one low development finding.

All 41 migrations loaded in disposable PGlite with Auth and Storage stubs. SQL scenarios passed for M05, M07, M09–M11, M14, M20, M23 and M25–M28. Legacy cases used the M04 fixture for M07 and disabled pilot configuration in the disposable database for M10, M11 and M23. The M11 reapplication assertion failed both before and after M28 when the entire script used one transaction. It passed with separate transactions per block. This harness omits psql directives. Staging must verify real sessions, storage authorization, independent reviewer identities, concurrency, monitoring and provider data before acceptance.

## M29 · Trust, safety and verification — In progress

Local branch codex/m29-trust-safety carries M25–M28 work. The illustrative /dev/trust preview provides separate customer and reviewer scenarios. /trust uses actual workspace access. /admin/trust uses M28 role and environment checks. No changes to hosted environments, providers or production data.

On 16 December 2026 the isolated offline frozen install with scripts disabled, scoped ESLint and formatting, and production build with TypeScript passed. Vitest recorded 277 passes and 121 skipped. All 12 M25–M29 Chromium tests passed including keyboard and axe checks. Preview inspected at 320 and 1280 px. Production returned 404 for the development preview and unconfigured admin desk, and redirected signed-out Trust Centre visits to login. The production dependency audit was clear. Development dependencies have one critical, two high and one low audit finding.

All 42 migrations loaded locally with disposable PGlite and test Auth and Storage stubs. SQL scenarios passed for M05, M07, M09–M11, M14, M20, M23 and M25–M29 using the M28 legacy harness settings. M29 includes cross-tenant denial, private case access, outreach restrictions, completed collaboration feedback, independent appeal and attestation revocation checks. Live Supabase sessions, provider evidence, notification delivery and concurrent reviews still need staging verification. Confirm policies, back up, review migrations and verify controls before rollout.

## M30 · Privacy, support and compliance — In progress

Local branch codex/m30-privacy-support retains the M25–M29 working tree. The public /support page provides searchable help. /privacy-centre and /account/support require login. /admin/care uses M28 permissions. /dev/privacy provides customer and staff views with illustrative in-memory scenarios. No hosted migration, external messaging, deployment, production grant or record removal was performed.

On 16 December 2026 the isolated frozen offline install with scripts disabled, scoped formatting and lint, and production build with TypeScript passed. Vitest recorded 280 passes and 121 skipped. All 16 focused M25–M30 Chromium tests passed including mobile accessibility scans. Checked the preview at 320, 768 and 1280 px. The local production server returned 200 for /support, 404 for /dev/privacy and sign-in redirects for the three protected routes. No production dependency findings were reported. The full audit returned one critical, two high and one low development issue.

All 43 migrations loaded with disposable PGlite and Auth and Storage stubs. Fourteen SQL scenarios passed for M05, M07, M09–M11, M14, M20, M23 and M25–M30 using the M28 legacy harness settings. The M30 scenario also verified cross-tenant denial, M05 revocation, M07 memory clearing, stale notice rejection, export boundaries, specialist duties, private reply history, rating and audit. No verified hosted Supabase session, real AI provider call, restore drill or compliance assessment was used. Review the decision register, approve purpose notices, provision specialists, back up and verify in staging before rollout.
