# AURA — M15–M23 supplemental requirements handover (v0.24)

Date: 27 November 2026

This is a supplemental package, not a replacement for the original v0.14 M01–M14 handover. The historical tracker records 23 approved modules and 947 approved functional requirements (421 in M01–M14; 526 in M15–M23). **This archive does not contain all 526 exact requirements.**

## Source integrity and status

The original v0.14 library files end at M14. Later conversation retrieval confirmed some approval records and recovered partial details, but did not return the complete original numbered requirements for M15–M21 or M23. The M22 questionnaire is fully available in the current conversation and all 73 decisions were expressly approved. The eight other module files are partial reconstructions, not authoritative replacements for missing decisions. Proposed routes, acceptance checks and implementation details are identified as such. Do not mark those eight modules complete or treat their historical IDs as recovered.

| Module | Historical count | Package status |
|---|---:|---|
| M15 — Brand Dashboard | 45 | Partial reconstruction; reconcile original |
| M16 — Creator Discovery and Intelligence | 50 | Partial reconstruction; reconcile original |
| M17 — Campaign Creation and Management | 60 | Partial reconstruction; reconcile original |
| M18 — Creator Selection and Comparison | 45 | Partial reconstruction; reconcile original |
| M19 — Campaign Monitoring and Reporting | 60 | Partial reconstruction; reconcile original |
| M20 — Brand AI Growth Assistant | 60 | Partial reconstruction; reconcile original |
| M21 — Brand Content and Social Planning | 62 | Partial reconstruction; reconcile original |
| M22 — Brand Budget and Commercial Management | 73 | Complete approved decision list |
| M23 — Agency Studio | 71 | Partial reconstruction; reconcile original |

## Integration instructions for Codex / Claude

- Preserve the existing repository, AGENTS.md, original 49 documents, architecture and applied migrations.
- Copy these files into a separate supplemental requirements folder first; do not overwrite existing authoritative documents.
- M22 may be tracked against its 73 approved decisions. Reconcile the exact original decisions for the other eight modules before implementation authorization or assigning original requirement IDs.
- Preserve the current premium SaaS design direction: requirements are behaviour, not visible UI copy. Reuse the actual refined design system, concise interfaces and progressive disclosure. Do not generate or acquire images unless separately authorized.
- Use existing authentication, MFA, RLS and workspace boundaries. No fake production data, no unauthorized scraping, no autonomous commercial commitments, no funds held or processed initially.
- M24–M30 remain pending approval. Mark dependencies honestly; do not implement unapproved modules.

## Source references

Existing library: README(1).md, 02_MASTER_PRD.md, 03_FUNCTIONAL_REQUIREMENTS.md, 04_USER_JOURNEYS.md, 12_MVP_AND_ROADMAP.md, 16_DECISION_REGISTER.md. These establish the M01–M14 baseline and cross-module constraints, not complete M15–M23 lists. Later conversation context provides partial module decisions and historical counts; current conversation provides the full approved M22 questionnaire.
