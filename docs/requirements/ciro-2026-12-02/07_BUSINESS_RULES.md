# Consolidated business rules

## Current pilot baseline — 1 December 2026

- **AURA-PILOT-M01:** Lead with a concrete before/after of an Instagram Reel audit and the next Reel it suggests, not a feature catalogue. Keep existing website capabilities but gate launch visibility. Use concise product copy, not requirements text.
- **AURA-PILOT-M02:** After signup, route to Connect Instagram first. Keep Skip for now and a clear fallback when connection fails. Preserve age, identity, MFA, workspace and verification controls; do not bypass mandatory security requirements.
- **AURA-PILOT-M03:** Replace the long initial questionnaire with progressive onboarding. Ask only for a goal or niche where it changes the first result. Connect Instagram first with Skip for now. Show the first actionable audit as soon as sufficient evidence exists; otherwise show progress or an honest limited-data fallback. Preserve optional enrichment for later.
- **AURA-PILOT-M04:** Make one next action and its evidence-based rationale the dominant dashboard element. Link a prior recommendation to the next published Reel and show its performance against comparable posts over equivalent windows. Keep existing widgets and actions accessible through progressive disclosure.
- **AURA-PILOT-M05:** Own Meta authorization, incremental sync, source timestamps, permissions, reconnect and disconnect. Obtain authorized media and metrics where supported. Allow creator-owned original uploads when media is unavailable; label results without performance evidence. WhatsApp is a separate integration, not a source of Instagram insights. Validate allowed account types, media and metrics, refresh limits, consent and retention before committing to coverage. Preserve manual observations and account controls.
- **AURA-PILOT-M06:** Examine actual Reels: opening seconds, visual and spoken hook, pacing, caption and payoff. Compare sufficiently similar posts against the creator baseline over equivalent windows. Cite source posts and sample limitations; distinguish observations, hypotheses and next tests. Missing is not zero; correlation is not causation. Test an open-source model stack on representative Reels for actionable output, latency and cost. For the trend pilot detect rising patterns across several independent accounts in one niche using permitted sources; record observed time, supporting examples and confidence.
- **AURA-PILOT-M07:** Use authorized Reel audit evidence to tailor the next Reel recommendation. For a fresh trend signal, personalize the idea to the creator and retain evidence, confidence and limitations. Hand off to M08 editable draft; link recommendations to later results via M04/M06. No unsupported claims or promises of instantaneous platform-wide trend coverage.
- **AURA-PILOT-M08:** Open an editable ready-to-shoot draft from an audit or trend idea, including hooks, script, shot list and caption. Preserve the originating recommendation or trend reference and link to the eventual published Reel and observations. No autonomous publishing.
- **AURA-PILOT-M09:** Provide one stable mobile-friendly public AURA link without login to view. Lead with what the creator makes, who they reach and one strong sample. Include background, growth and engagement, metric source/update time and contact or invite action; formal invitations may require sign-in. Show creator-selected pinned Reels, then latest up to 20 eligible public Reels, timestamps and original Instagram links plus See more on Instagram. Show fewer when fewer exist; keep lightweight. Allow individual Reel/field hiding and unpublishing. Refresh supported metrics; label stale, unavailable and self-reported data. Never expose private audit notes or unpublished metrics. Revoked, hidden or removed content must disappear after refresh; unpublishing removes public access.
- **AURA-PILOT-M10:** Pilot real paid UGC briefs in one niche. Show pay, eligibility, deliverables, deadlines and usage rights upfront. Judge UGC on work and fit, not follower count. Retain influencer eligibility for other campaign types and gate their launch visibility during the pilot.
- **AURA-PILOT-M11:** Curate matching, cap active applications and outreach using configurable pilot limits, and reuse M09 work samples. Display clear applicant status. Give Brands an explicit way to close each application with a decision or clearly communicated expiry; avoid silent rejection.
- **AURA-PILOT-M12:** Make agreed brief, deadline, submitted version, revision allowance and approval easy to find. Track revision requests and approvals against the correct version. Gate full project management and general-purpose chat during the pilot; preserve approved capability for later.
- **AURA-PILOT-M13:** Lead with who owes what, amount, due date and off-platform payment status. Keep Brand-reported payment distinct from Creator receipt confirmation. Show disagreements and overdue balances; never imply AURA paid, holds or settles funds.
- **AURA-PILOT-M25:** M25 delivers opt-in trend alerts with deduplication, expiry and frequency controls. M06 supplies permitted one-niche signals across several independent accounts with observed time, examples and confidence; M07 tailors; M08 opens editable drafts. Do not promise instantaneous platform-wide coverage. Track signal-to-alert delay, alert-to-published-Reel conversion and subsequent performance. No alert without opt-in.

See [approved pilot change set](18_APPROVED_PILOT_CHANGESET.md). It supersedes conflicting launch sequencing only; baseline capabilities remain. M14–M23 unchanged; M25 change limited to trend alerts. All implementation status remains unverified.

---

## Retained earlier baseline (historical where conflicting)

## M01 — Public website and navigation
Public fields allowlisted: published display name/photo/niche/bio/languages/general location/content and opted-in follower range. No private rates, phone, email, analytics or campaign details. No fake endorsements, counts or opportunities. Referral abuse controls; reward policy M27.

## M02 — Registration and authentication
Account, membership, onboarding, verification and MFA are independent. Workspace authorization checked on every read/write. M14 permits multiple isolated Brand workspaces. Do not grant admin privileges via public sign-up.

## M03 — Creator onboarding
At least one relevant individual account with 100+ followers for standard influencer privileges (M05); never sum followers to qualify. Separate UGC eligibility. Private by default. No fabricated metrics. Proposed segments 0–99/no account, 100–999, 1k–4,999, 5k–9,999, 10k–19,999, 20k+.

## M04 — Creator dashboard
Personalization never grants permissions. Distinguish zero, unavailable, stale and self-reported data. No creator quality score; no fake wallet. Commercial widgets derive from M13.

## M05 — Social media account management
Unique active verified claim enforced atomically. No unauthorized scraping; do not request social passwords. Self-reported metrics not verified by ownership alone. Revoked visibility invalidates discovery, search and cached outputs.

## M06 — Creator analytics and insights
No sum of unique audiences across platforms without deduplication evidence. Missing data not zero. Compare same denominators and measurement windows. Cohorts suppress small samples. Private diagnostics never feed Brand rankings.

## M07 — AI Growth Assistant
Server-mediated tools with scoped authorization, no autonomous commercial commitments, no hidden sharing, no training by default. Treat retrieved data as untrusted; do not expose secrets. Use rationale summaries, not private model reasoning.

## M08 — Content ideation and planning
Production state independent of contract approval. Proposed idea/planned/drafting/production/editing/review/revision/ready/published/analyzed/paused/archived/cancelled. Planned date not actual publication. Calendar edits cannot silently change contractual deadlines.

## M09 — Creator profile and media kit
Separate private, public, discovery and restricted kit projections. Hosted snapshots enforce current privacy/revocation. Downloaded copies cannot be recalled. No fabricated experience/testimonials; rates not contracts.

## M10 — Campaign marketplace
Mandatory eligibility independent of ranking. Conditional requirements checked at correct stage. Public previews limited; private campaign direct URL cannot bypass grant. No fabricated counts. Material changes do not amend accepted agreement. M14 requires business verification for all formal publication/outreach.

## M11 — Applications and invitations
Proposed app states draft/submitted/review/clarification/shortlisted/waitlisted/selected/rejected/withdrawn/expired/cancelled/converted. Negotiation state separate. Atomic active application/capacity checks. Proposal edit resets confirmation. M14 verified outreach; no automatic binding agreement.

## M12 — Collaboration and deliverables
Same-version immutable accepted agreement; external attachment discrepancies resolved before activation. Review exact stage and version. Do not auto-approve by default. Separate operational, deliverable, financial lifecycle. Disputed flags independent. No payment processing, binding arbitration or guaranteed external licence enforcement.

## M13 — Earnings and commercial management
Use exact monetary precision and original currencies. Outstanding = adjusted eligible obligation less allocated receipts and valid credits; refunds/reversals adjust allocations. Overdue/disputed flags independent. Never count invoice as duplicate obligation. Separate barter, contingent commission, reimbursements and cash. No wallet, bank verification claim or payment commission.

## M14 — Brand onboarding
No Creator 100-follower threshold for Brands. Verification per workspace; no public/private outreach bypass. Legal identity changes revalidate. Existing obligations not erased by revocation. Public identity distinct from legal evidence. AI imports are drafts pending confirmation.

## Precedence
Latest explicit approved decision prevails: M04 clarifies M03 aspiring eligibility; M05 individual account threshold; M14 extends verification to all campaign visibility and commercial enquiries, and extends privileged MFA. M12 separates agreement, deliverables and financial settlement. M13 prohibits fund holding and payment-processing commission during manual release.
