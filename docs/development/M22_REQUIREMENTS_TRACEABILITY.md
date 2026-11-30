# M22 requirement traceability

Source: [approved M22 specification](../../AURA_Requirements_v0.14/modules/M22_brand_budget_and_commercial_management.md). Overall status: **In progress**.

“Implemented” here means local source exists, not a deployed or accepted financial system. All database mutations await PostgreSQL/Supabase validation. UI/unit checks are recorded separately in M22_FINANCE_REPORT.md. No skipped test counts as a pass.

| Requirement | Status      | Evidence and remaining scope                                                                                  |
| ----------- | ----------- | ------------------------------------------------------------------------------------------------------------- |
| M22-F01     | Implemented | External-settlement-only controls; no payment processing.                                                     |
| M22-F02     | Implemented | Existing Brand workspaces reused, no new account type.                                                        |
| M22-F03     | In progress | Categories and external costs; automated cross-module expenditure remains pending.                            |
| M22-F04     | Implemented | Shared Brand Studio Finance section and eight views.                                                          |
| M22-F05     | Implemented | INR default, original currency strings and separate totals; no FX conversion.                                 |
| M22-F06     | Implemented | Monthly, quarterly, annual, FY and custom record periods; balances explicitly all-time.                       |
| M22-F07     | Implemented | Configurable FY start with April default.                                                                     |
| M22-F08     | Blocked     | M12/M13 shared obligation model still needs integration; existing shared payment routes linked.               |
| M22-F09     | In progress | Arbitrary-period budgets implemented; campaign binding pending.                                               |
| M22-F10     | Implemented | Multiple independently scoped budgets.                                                                        |
| M22-F11     | Implemented | Standard categories and custom text.                                                                          |
| M22-F12     | In progress | Standalone and parent budgets implemented; campaign reference adapter pending.                                |
| M22-F13     | Implemented | Root totals and parent capacity avoid double-counting allocations.                                            |
| M22-F14     | In progress | Reasons and original commands audited; dedicated historical version view pending.                             |
| M22-F15     | Implemented | Atomic transfer between approved same-parent/same-currency budgets.                                           |
| M22-F16     | Blocked     | Explicit approval implemented; optional workflows and approval hierarchy depend on M26.                       |
| M22-F17     | In progress | Backend blocks overspending; exception approval workflow pending.                                             |
| M22-F18     | In progress | Authorized revisions/transfers can release capacity; explicit carry-forward workflow pending.                 |
| M22-F19     | Implemented | Private schema, workspace checks and granular access.                                                         |
| M22-F20     | In progress | Allocated, committed, spent and available external amounts; reservations not integrated.                      |
| M22-F21     | Blocked     | M18 selection estimate/budget adapter required.                                                               |
| M22-F22     | Blocked     | M18 reservation adapter required; not treated as zero.                                                        |
| M22-F23     | Blocked     | Binding shared obligation and reservation conversion adapter required.                                        |
| M22-F24     | In progress | Private external adjustments require reasons; shared agreement amendments stay in M12.                        |
| M22-F25     | Implemented | External payments allocated against actual external obligations.                                              |
| M22-F26     | In progress | Exact non-duplicated external expenditure and outstanding; reservations pending.                              |
| M22-F27     | Blocked     | Cancellation charge/obligation integration with M12 required.                                                 |
| M22-F28     | In progress | Configurable utilization indicator and insufficient-budget checks; reminders pending M25.                     |
| M22-F29     | In progress | External obligations can represent agreed components; structured compensation builders pending.               |
| M22-F30     | In progress | Partial external payments supported; advance scheduling pending.                                              |
| M22-F31     | Implemented | Multiple payments against one obligation.                                                                     |
| M22-F32     | In progress | Separate/consolidated external entries; automatic deliverable linkage pending.                                |
| M22-F33     | Not started | Recurring obligation automation not implemented.                                                              |
| M22-F34     | Not started | Conditional incentive evidence/confirmation workflow not implemented.                                         |
| M22-F35     | Blocked     | Shared commercial amendment adapter required.                                                                 |
| M22-F36     | In progress | Separate non-posting reimbursement register; approval-to-obligation flow pending.                             |
| M22-F37     | Implemented | Barter records excluded from cash totals.                                                                     |
| M22-F38     | In progress | Manual affiliate register; attribution and posting not implemented.                                           |
| M22-F39     | Implemented | External obligations, due dates, overdue and remaining balances.                                              |
| M22-F40     | In progress | External invoice review links external obligations; shared Creator invoice intake pending.                    |
| M22-F41     | In progress | Invoice references recorded; document upload not implemented.                                                 |
| M22-F42     | Implemented | Required fields, obligation reference and duplicate supplier/number checks.                                   |
| M22-F43     | In progress | Approve/reject/correction decisions recorded; configurable hierarchy and revised document intake pending.     |
| M22-F44     | Not started | Structured credit/debit notes not implemented.                                                                |
| M22-F45     | In progress | Supplied tax note only; configurable tax components pending.                                                  |
| M22-F46     | In progress | Supplied TDS note only; structured deductions and evidence pending.                                           |
| M22-F47     | Blocked     | Private document upload, scanning and M30 retention integration required.                                     |
| M22-F48     | In progress | Free-text international tax information; no automatic compliance claim.                                       |
| M22-F49     | Implemented | No custody or direct processing.                                                                              |
| M22-F50     | Implemented | External payment recording.                                                                                   |
| M22-F51     | In progress | Redacted reference field; secure evidence upload pending.                                                     |
| M22-F52     | In progress | Existing M13 confirmation workflow linked; no duplicate local confirmation.                                   |
| M22-F53     | Implemented | External records explicitly Brand-reported; shared receipts use existing M13 status.                          |
| M22-F54     | Implemented | Multiple same-currency allocations, aggregate balance validation.                                             |
| M22-F55     | In progress | Shared payment disputes retained in M13; amount/date/deduction matching pending.                              |
| M22-F56     | In progress | Existing collaboration workspace linked; direct reconciliation-case adapter pending.                          |
| M22-F57     | Implemented | Reversals and reasoned external adjustments preserve audit commands.                                          |
| M22-F58     | Blocked     | M25 scheduled reminders not integrated.                                                                       |
| M22-F59     | In progress | External finance overview; shared reservations/commitments explicitly excluded.                               |
| M22-F60     | Blocked     | Campaign-budget/actual-expenditure adapter pending.                                                           |
| M22-F61     | Blocked     | Reliable M19 attribution/cost adapter required.                                                               |
| M22-F62     | Blocked     | Attributed revenue/cost adapter required; no fabricated ROI.                                                  |
| M22-F63     | In progress | Known outstanding obligation outlook; configurable assumptions/forecast model pending.                        |
| M22-F64     | Blocked     | M20 financial context and approved AI provider required.                                                      |
| M22-F65     | In progress | Deterministic utilization/overdue display; AI analysis pending.                                               |
| M22-F66     | Implemented | No AI tools can invoke Finance commands; approvals remain human-controlled.                                   |
| M22-F67     | In progress | CSV covers budgets, external obligations/payments/invoices; complete campaign/reconciliation reports pending. |
| M22-F68     | In progress | CSV and browser print-to-PDF; full financial PDF layout and accounting connectors pending.                    |
| M22-F69     | In progress | Six independent backend capabilities; member management UI depends on M26.                                    |
| M22-F70     | Blocked     | M23 explicit delegation integration required; no implied Agency access.                                       |
| M22-F71     | Implemented | Private audit events with actor, timestamp, original command and result ID.                                   |
| M22-F72     | Deferred    | No new paywall; advanced entitlement policy belongs to M27.                                                   |
| M22-F73     | Deferred    | Future provider/accounting/escrow evaluation outside initial release.                                         |
