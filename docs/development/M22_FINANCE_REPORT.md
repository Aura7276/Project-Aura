# M22 Brand Finance implementation

Status: In progress. 27 November 2026.

## Repository integration

Created feature/m22-brand-finance from the existing local work. Fetched origin and fast-forwarded to 397708c (origin/feature/m20-brand-ai), which contains the merged M09–M19 implementation and M20 assistant. No force push, main rewrite, remote merge or upload occurred.

Overlapping untracked requirements documents were preserved before integration at C:/Users/JAI~1.PAR/AppData/Local/Temp/aura-m22-before-integration-89106ff7-32fb-45ec-b72d-9dab01e6651b. The remote M22 specification retains the same 73 numbered decisions. Unfinished local M16 source remains untracked and is not represented as delivered M22. Its draft migration was renamed to 20261213000100_m16_creator_discovery.sql because its original timestamp collided with the integrated M17 migration.

## Implemented source

A shared BrandFrame now serves the existing M15 dashboard and new M22 Finance workspace. Cross-module links retain workspace context for campaign, inbox, verification and assistant routes. M15 section links are interpreted by the destination, including the development preview.

Finance includes overview, budgets, obligations, payments, invoices, registers, reports and activity. Commands support budget drafting/approval/revision, parent allocations, reallocation between budgets sharing parent/currency, external obligations and adjustments, split external payment allocations, reversals, invoice recording/review, non-posting registers, configurable financial-year start and utilization alerts. Reporting periods filter dated records; obligation and budget balances remain all-time and are labelled.

A new private Supabase migration provides server-side access checks, granular capabilities, MFA, exact numeric arithmetic, deny-by-default RLS, atomic financial constraints, revision checking, idempotency and append-only audit events. It is not deployed. No new packages, generated imagery, external image assets or production fixtures were added.

## Preview

http://127.0.0.1:3101/dev/brand-finance

Actual live route: /brand/workspaces/[workspace]/finance. /brand/finance routes to the authorized Brand workspace. The preview uses clearly labelled fictional records and temporary state and is unavailable in production. The desktop route was rendered and inspected.

## Scope limits

This is the external financial tracking core, not completion of M22-F01–F73. Shared M12/M13 obligation integration, M18 reservations and conversion, campaign-budget binding, configurable approval hierarchies, recurring automation, conditional incentives, financial document uploads, structured taxation and credit/debit notes, full reconciliation, notifications, attributed ROI/ROAS and financial AI remain outstanding. The application explicitly discloses that shared collaboration commitments and reservations are excluded from current balances.

The repository does not provide a working local PostgreSQL or Docker executable. The migration and database tests have not been run against a database. Hosted Supabase was not changed. Production use of this financial ledger requires database validation and owner acceptance.

## Validation

Execution results are recorded below after the final checks. Skips never count as passes.

- Frozen dependency installation: passed; lockfile unchanged.
- Type checking: passed. Production build: passed; final accessibility fix is being revalidated.
- ESLint: passed with zero errors and one pre-existing unused-variable warning in creator-studio/nav.ts.
- Vitest: 242 passed, 109 skipped, 0 failed across 32 files. M22 contributes 12 passing unit tests and one skipped PostgreSQL test. Skips are not passes.
- Dependency audit: zero reported vulnerabilities across 577 dependencies.
- Formatting: all changed source/test files pass. Repository-wide validation reports 373 inherited formatting issues; original requirements and unrelated implementation files were not reformatted.
- Initial browser regression: 134 passed, 3 failed, 0 skipped. Two failures were caused by an overlapping runner clearing trace artifacts; one route sweep timed out after 30 seconds. A serial targeted rerun with a 90-second timeout passed all three affected tests (and the unknown-route check).
- First M22 browser run: functional flows, navigation and both production guards passed; three viewport accessibility checks failed on a missing chart role and one text contrast colour. Both issues were corrected; final rerun results follow.
- No PostgreSQL executable, running local PostgreSQL process or Docker command was available. The new SQL migration is not deployed or represented as tested.
- No commit, push, deployment or main-branch modification was performed. The feature branch contains integration plus uncommitted M22 work.

## Delivery update — 30 November 2026

Integrated origin/main at 6aed84b, including the previously published M21 and M23 work. Conflict resolution retained the upstream Agency acting-context restrictions, Content links and all module documentation, adding Finance only to the Brand-owned navigation. BrandFrame now links Content and Agency access with the current workspace ID. No new M21/M23 business logic was invented.

The unfinished M16 migration was preserved at docs/development/drafts/M16_creator_discovery.sql, outside executable migrations, because its timestamp also collided with the integrated M21 migration. M16 model/source drafts remain local and are excluded from this M22 delivery.

Final validation after integration:

- Frozen installation passed; no package or lockfile changes.
- Production build and TypeScript passed (140 routes generated).
- ESLint: zero errors, one pre-existing warning in creator-studio/nav.ts.
- Vitest: 257 passed, 121 skipped, zero failed across 36 files. Database suites remain skipped; no skips count as passes.
- M22 Playwright: 8 passed, zero failures or skips. This covers budget approval, aggregate payment rejection, reversal, shared navigation, production preview denial, authentication and axe/overflow at 390, 768 and 1440 pixels.
- Earlier full browser run: 134/137 passed initially; all three affected existing tests passed on serial rerun. It was not a single clean full-suite run, and has not been rerun in full after M21/M23 integration.
- Corrected the budget graphic role and two low-contrast text colours. Final viewport evidence is in evidence/m22-finance-390.png, m22-finance-768.png and m22-finance-1440.png.
- Dependency audit reports zero known vulnerabilities.
- New/changed source is formatted. Repository-wide historical formatting debt remains; no claim that the entire repository formatting check passes.
- Pattern-based staged secret scan found no credentials. It also rejects staged environment files, private keys and runtime/authentication artifacts. Binary screenshots were visually reviewed and contain labelled fictional records only.

The owner authorized an incremental GitHub push. Delivery is on feature/m22-brand-finance, based directly on the existing main history; main will not be changed or force-pushed. This delivery does not mark the remaining financial features or live database validation as complete. See the individual requirement register before planning the next implementation slice.
