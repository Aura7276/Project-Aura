# M22 acceptance

Status: In progress. Not accepted; not a complete release of all 73 requirements.

Manual review:

- Inspect /dev/brand-finance at phone, tablet and desktop widths.
- Navigate between Finance and Brand dashboard sections using the shared shell.
- Create and approve a budget, allocate a child, revise and reallocate available capacity.
- Record an external obligation, partially pay it and reverse the payment.
- Split one same-currency payment across obligations; reject aggregate over-allocation.
- Review an invoice without creating a second obligation.
- Inspect barter/reimbursement/affiliate registers as non-posting records.
- Check record period, financial year, separate currency totals and CSV contents.
- Verify the explicit external-only balance notice.
- Review error, unavailable, empty and keyboard focus states.

Release gates:

- Apply and verify the migration only against the intended backed-up environment.
- Run tests/unit/db-m22.test.ts on disposable PostgreSQL with AURA_TEST_DB=1.
- Verify live Supabase RLS, MFA, cross-tenant access, member revocation, capabilities and concurrent writes.
- Complete shared obligation/reservation integration before treating available balances as full campaign finance.
- Resolve outstanding requirements listed in M22_REQUIREMENTS_TRACEABILITY.md.
- Owner review and acceptance remain required.
