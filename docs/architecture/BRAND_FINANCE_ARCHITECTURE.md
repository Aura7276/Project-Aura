# M22 Brand Finance

The Finance workspace is part of the existing Next.js modular monolith. It uses the same identity, Brand workspace IDs, BrandFrame, fonts, navigation, dialogs and Supabase request clients. No application or independent authentication system was scaffolded.

## Implemented boundary

Routes: /brand/finance selects the existing Brand workspace; /brand/workspaces/[workspace]/finance checks exact membership and kind. /dev/brand-finance is development-only and imports labelled fictional fixtures. Fixtures never enter the database.

src/features/brand-finance contains presentation, command schemas, exact amount calculations, server actions and development-only transitions. The real write path is the Supabase RPC aura_finance_command. The preview transition is not a backend substitute and is imported only by the development route.

The new migration creates a private aura_finance schema with ledger, permission and event tables. RLS is enabled, direct access is revoked, and the public RPCs use empty search paths and workspace checks. The migration is written but not applied or verified on PostgreSQL.

## Accounting implemented

Approved parent budgets fund child allocations; only root approved budgets contribute to the portfolio total. Parent available capacity subtracts direct obligations and approved child allocations. Every obligation belongs to an approved budget. Payments consume an obligation balance and reduce its outstanding commitment; expenditure and outstanding commitments are mutually exclusive. Reversal restores outstanding rather than releasing total committed budget.

Money persists as bounded decimal strings, PostgreSQL numeric performs backend arithmetic, and BigInt performs interface arithmetic. No floating-point money addition or implied foreign-exchange conversion. Mixed-currency allocations are rejected. Budget transfers require approved budgets sharing a parent and currency and validate the entire resulting document atomically. A zero remaining source budget is permitted after a transfer. Dates and currencies are preserved.

External obligations are explicitly separate from AURA shared agreements. Invoices refer to obligations and create no additional liability. Registers are non-posting records: barter, reimbursement requests and manually recorded affiliate entries do not silently create expenditure.

## Authorization and integrity

Owners/admins have workspace finance access through existing identity authorization. Other active workspace members need explicit finance capabilities. View, create, approve, edit, reconcile and export are separate backend capabilities. Mutations and exports require an AAL2 session; immutable event entries retain actor, timestamp, original command and generated result ID. Owner-only capability changes are audited. The member-facing permission management interface remains dependent on M26.

A workspace advisory lock and row lock serialize writes. Expected revisions reject stale commands. Request IDs support exact idempotent retries, with actor and input comparisons. Every write revalidates parent allocations, total commitments and aggregate payment allocations. There is no service-role browser client, money transfer, AI mutation or unrestricted tenant query. Export permissions are rechecked server-side; CSV cells escape formula-leading content. Print-to-PDF uses browser printing after export authorization.

## Integration limits

M12/M13 shared payment confirmation and dispute workflows remain in their existing collaboration routes, linked from Finance. Shared financial obligation unification and M18 budget reservation/conversion are not implemented by this migration. Accordingly, the interface explicitly labels balances as external-only. No campaign reservation is displayed as zero or fabricated as a successful integration.

M19 attributed cost/return metrics, M20 financial AI context, M23 Agency delegation, M25 reminders, M26 approval hierarchies, M27 entitlements and M30 evidence/retention need further implementation. The existing M20 assistant remains offline until a provider is approved; no financial information is silently added to its context.

There is no file upload or external evidence fetching in this change. Supplied tax information is a restricted note, not a validated GST/TDS calculation. Invoice document ingestion, tax-specific fields and credit/debit note documents are outstanding. No financial or statutory compliance claim is made.
