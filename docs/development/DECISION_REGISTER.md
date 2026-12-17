# Decision register

| Decision                                                                                                            | Basis or owner                                                       | Disposition                                            |
| ------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------ |
| Build at the inspected workspace root, retain the handover in place                                                 | Phase 00 instruction; older path in development plan is illustrative | Implemented                                            |
| Use local IDs for M01–M03 and preserve decision order for M04–M14                                                   | v0.14 README and consolidated requirements                           | Implemented in traceability                            |
| Registration and growth access below 100 followers; standard influencer eligibility requires one qualifying account | M03 clarified by M04/M05. UGC is separate.                           | Accepted business baseline; implementation Not started |
| Verified Brand required for formal publication and outreach; MFA extends to designated privileged roles             | M14 clarifies earlier M02/M10/M11 language                           | Accepted business baseline; implementation Not started |
| Choose modular monolith, npm-distributed local fonts, a development-only catalog and no demo backend                | Engineering choices for Phase 00                                     | Awaiting manual acceptance                             |
| Use port 3101 for inspection                                                                                        | Port 3000 already had a listener                                     | Implemented                                            |
| Select a real local or dedicated staging Supabase environment                                                       | Product owner / environment operator                                 | Blocked pending access                                 |
| Accept Phase 00 and authorize M01 separately                                                                        | Product owner                                                        | Awaiting manual acceptance                             |

The historical release stages and legacy PRD predate the v0.14 module sequence. Future Agency/Admin features, integrations and commercial actions require their own decisions. The original transcript and numbering for M01–M03 are unavailable. Routes, state machines, entity designs, MVP subsets and negative tests in the handover remain proposals. Before M01 resolve referral policy, indexing, public routes and resource content as needed. See the full per-module decision and dependency list in [baseline register](../../AURA_Requirements_v0.14/16_DECISION_REGISTER.md).

M01.02 retains the approved hero headline. Development audience entries use readiness pages; production entries target the matching homepage journey. Category rollout remains an owner decision.

## M01.03 owner decisions

M01.02 received conditional technical acceptance. Through M14, retain approved assets and use registered CSS/SVG/Lucide/typography placeholders, neutral avatars and interactive UI previews. Defer decorative acquisition, external image URLs and image generation to separate visual refinement. Preserve responsive slots so artwork replacement is independent of business logic.

Owner clarification from later M17 decisions supersedes the earlier public sequencing proposal: paid influencer, UGC and barter first; events and ambassador next; affiliate depends on attribution readiness. Use this wording on both public pages. The original v0.14 handover remains intact. Commercial workflows are pending.

## M01.04 owner direction

M01.03 received conditional technical acceptance. Supplementary Brand Growth OS decisions for M14–M22, campaign operations, reporting, commercial budgets and delegated Agency representation authorize marketing positioning only. V0.14 is preserved. M01.05 requires separate approval.

## M01 module delivery

Owner replaced page-by-page gates with one M01 delivery cycle. Preserve main at the local baseline; work on feature/m01-complete-public-website. No merge, push or M02 authorization. Resource articles are editorial guidance. Legal texts, referral rewards and support mailbox require owner or responsible-module input.

## M02 authorization and policy

The owner authorized M02 on its feature branch. Privileged application operations verify real provider sessions and database memberships. The user-facing flow records adult self-attestation. The exact commercial mobile-verification triggers, assisted account recovery procedure and session retention period still require owner decisions. These settings must be reviewed before release.

## M03 Creator onboarding proposals

Proposed for owner confirmation. The mandatory minimum is Creator name, country, language and self-identified stage; a primary niche or "still exploring"; and at least one goal category. All else is optional. A "relevant individual account" is one the Creator declares as their own rather than a Brand or company page, and the 100-follower rule applies to the single best such account, never a sum. UGC eligibility is shown as needing assessment until criteria are approved. Creator profiles are constrained to private until M09. The AI path is reported unavailable until M07. Screenshot upload is disabled until private storage and scanning exist. The 90-day reminder is a placeholder. Retention of private onboarding data needs an owner decision. M02's migration defect (`end $;`) must be fixed on its branch.

## M04 Creator dashboard proposals

Proposed for owner confirmation. Dashboard personalization is rule-based and orders widgets by the Creator's account situation (no account, follower counts unknown, below 100, qualifying) and UGC focus. It never grants access or eligibility, and growth widgets always precede the commercial overview. Daily actions are three to five rule-based suggestions generated once per local day. Milestones are first-time real events only (workspace activated, first action, first observation, first idea), with no thresholds. The streak is consecutive local days with a completed action, with no penalty text. Weeks run Monday to Sunday in the stored time zone, and observations are stale after 14 days. The default time zone is Asia/Kolkata. The weekly email digest is a stored preference only until M25 exists. The commercial overview shows "not available" until M13 records exist. Search covers the Creator's own records, tools and the three public guides, and stores no queries. Observations are keyed by goal category and metric so that editing goals never erases history.

## M05 social account proposals

Proposed for owner confirmation. Limit of 10 accounts (configurable). Challenge TTL 72 hours, 5 attempts. Weekly in-app reminder after 7 days; no email until M25. Freshness windows are metric-specific. Evidence upload is off until a private bucket and malware scanner exist. Manual metrics are always labelled self-reported. Removing an account frees a slot and keeps history; retention needs an owner decision. Reviewers are Platform Admins with an explicit grant and MFA; no self-approval. Provider platform support is proposed and unverified.

## M06 analytics proposals

Proposed for owner confirmation. Baseline tolerance is `min(14, max(3, period/4))` days. Previous-period comparison is blocked when observation coverage differs by more than about 40 percent. Pattern analysis needs at least 3 items per group and at least two groups on one shared measurement basis; 8 or more per group is "suggestive", otherwise "exploratory". Timing suggestions are labelled low or moderate and never high. Scenario ranges need 8 observations over 56 days with no gap over 21 days. Maximum 3 active experiments per workspace. Peer cohorts need opt-in and at least 10 (default 25) comparable creators. Insight priority orders attention only and is not a score. Core features free; pattern, timing, scenario, cohort and PDF features are marked advanced but not gated (M27). Retention of experiments, insights, audience snapshots and export logs is undecided. A Brand export route exists in the database only.

## M09 profile and media kit proposals

Proposed for owner confirmation. Public profiles stay at `/creator/[username]` (approved screen inventory); every Studio route word is reserved as a username instead of moving the public path. Usernames: 3 to 30 characters, lowercase letters, digits, dot, dash, underscore, no doubled punctuation; old names redirect and stay protected for 30 days; 3 changes per 30 days. F04 reading: a Creator below 100 followers may publish for direct sharing; only discovery requires a qualifying account. Restricted kit links expire after 30 days by default (maximum 365); public links have no default expiry. Rates are never public; packages and audience appear only in restricted links. Testimonials need an invitation (30 days, single use), moderation by an MFA reviewer and the Creator's choice to display. QR codes use a dependency-free encoder (level M, versions 1 to 10). Branding removal is free until M27 decides. Analytics retention is undecided.

## M10 marketplace proposals

Proposed for owner confirmation. Until M14 exists, business verification is an interim decision by a restricted platform reviewer (Platform Admin + reviewer grant + MFA, reason required, no self-review), stored in the existing M02 `workspace.verification` field; M14 replaces the process. Restricted visibility means visible only to Creators who meet every mandatory requirement; invitation-only means visible only to invited Creators. A Brand's first publication, fee language, off-platform contact details and exclusivity over 180 days are held for human review. Applicant counts appear only above 10 and only if the Brand allows it (applications are M11). Exclusivity is capped at 365 days. For You orders by shown factors with no score and at most two campaigns per Brand on the first page. Deadline alerts are computed when read (3 days); there is no scheduler yet.

## M11 applications proposals

Proposed for owner confirmation (non-production defaults in `aura_apply.setting`): an application locks at the Brand's first action (review, question or decision); invitations expire after 14 days; proposals are valid for 7 days (1 to 30); clarifications are due in 5 days; a Creator may reapply once after their own withdrawal, or any time when the Brand allows it; 20 applications, 50 invitations and 30 enquiries per day, 30 messages per hour; up to 10 screening questions of at most 1,000 characters; short reportable messages beside structured proposals; Agencies have no access until a delegation model is approved; Brands find Creators by published username only.

## M14 Brand onboarding proposals

Proposed for owner confirmation. Required onboarding fields: Brand name, business type, country, intent, objective, stage and experience; everything else optional. Eight business types (individual, sole proprietor, startup, small business, D2C, company, enterprise, international) with the evidence matrix in `aura_brand.setting` (company types: legal name, registration number, registered address, representative name and role; individuals: representative, identity document type and last 4 characters, address; international adds country of registration). Evidence is typed details only until file uploads exist. One appeal per rejection within 30 days, decided by a different reviewer. A legal identity change pauses publishing and outreach until revalidated; existing obligations stay. A public profile needs an approved verification, an about text of at least 40 characters and a unique address. Five cases per workspace per day. Brand social accounts are manual and self-reported. The Brand header (Home, Business, Verification, Campaigns, Inbox) is a minimal private landing pending M15.

## M12 build-only authorization — 26 November 2026

The owner explicitly authorized M12 and requested no tests or validation. This overrides the routine test procedure for this implementation pass. Review M12_COLLABORATION_WORKSPACE.md for actual delivery and outstanding policies. Use participant-scoped shared workspaces, exact submission versions, explicit bilateral acceptance and independent settlement state. Keep original agreements immutable. Legal-template approval is required for live activation and amendment acceptance. Selected Content Studio text is copied only after explicit Creator confirmation. File upload, legal retention, dispute escalation and Agency delegation decisions remain open.

## M13 build-only implementation — 27 November 2026

The owner authorized a premium M13 workspace. The continuing build-only instruction defers tests and validation. Use exact decimal strings, SQL numeric and BigInt for money; reject excess precision without rounding. Current engineering bounds are 12 whole and 6 fractional digits, pending currency-specific policy. Keep private external records separate from shared payment reports. Confirmed report import requires explicit Creator action; bilateral reversal affects only the matched receipt. Invoice issue protects the snapshot and does not duplicate the obligation. Tax-specific compliance, credit notes, reimbursements, retention, FX and automated recurring schedules remain unresolved. See M13_COMMERCIAL_WORKSPACE.md.

## M15 recovered-scope authorization — 27 November 2026

After a read-only context review disclosed the incomplete 45-item specification, the owner authorized building a premium M15 dashboard. This supersedes historical non-authorization for the recovered scope only. Preserve the source reconstruction and do not invent original requirement identifiers. Use manual private focus until M14 data exists. Owners/admins edit the shared plan; other members read pending M26 role decisions. Keep private workspace routes under /brand/workspaces/[id] to preserve the proposed public Brand slug route. The continuing build-only instruction defers tests and validation.

## M17 campaign proposals

Proposed for owner confirmation, because the module file is a partial reconstruction: build M17 on the M10 store; publishable now: paid influencer, UGC, barter; draft-only until opened: events, ambassador, affiliate; campaign plans (objective, KPI, audiences, products, owner, milestones, notes) are private; at most 12 milestones; drafts may be incomplete, publication requires completeness; only drafts and closed campaigns can be archived; budgets stay a range on the campaign until M22; the M11 to M12 agreement link is a separate task.

## M18 selection proposals

Proposed for owner confirmation (the module file is a partial reconstruction): a hold lasts 72 hours and ends when the Creator accepts (the negotiation follows); holds count against positions and selection capacity; declining a place withdraws the application; expiry is evaluated on read until a scheduler exists; comparison takes 2 to 4 candidates; bulk actions are review, shortlist and reject (never selection), up to 50 at once; notes and tags are private to the Brand; the M11 → M12 hand-off creates an "Agreement pending" workspace whose acceptance needs an approved legal template.

## M19 monitoring proposals

Proposed for owner confirmation (the module file is a partial reconstruction): both the Brand and the Creator can record results, each labelled by side and source; only the Brand may cite its own records; results only after publication; nine defined metrics; results older than 30 days are flagged as out of date; Creator-entered figures are shared with the Brand by default and the Creator can withdraw them; reports are Brand-only, versioned by name, and a withdrawal blocks old versions; exports are CSV and PDF.

## M20 assistant proposals

Proposed for owner confirmation (the module file is a partial reconstruction): no AI provider is selected, so the assistant ships in offline mode and needs an owner-approved provider, model and data-processing agreement before it is switched on (AURA_AI_ENDPOINT, AURA_AI_API_KEY, AURA_AI_MODEL); 100 answered requests per Brand workspace per calendar month, reserved under a lock before a provider call and not used while offline; at most 60 messages per conversation; memory off by default and deletable; default shared sources are profile, products, audiences, guidelines, goals and plan, with budget, Creator preferences and competitors opt-in; drafts apply only to private records (M14 plan steps, the campaign's draft brief) or are marked ready for a person to use.

## M21 content proposals

Proposed for owner confirmation (the module file is a partial reconstruction): stages idea → drafting → in production → in review → approved → scheduled → published (plus archived); approval applies to one version and any edit after approval returns the item to review; claims not on the M14 approved list need a written reason to approve; publication is manual and needs the approved version, a completed checklist (final copy, account, links; disclosure for Creator content or when a disclosure is set; claims when claims are made), an https link and a live date within the last year; reuse of Creator content is blocked outside the agreed channels and usage months, counted from the Creator's publication date, and re-checked when published; assets are links only (no file storage); up to 8 active pillars whose target mix cannot exceed 100%; owner/admin with MFA for every change until M26 roles; results reuse M19 metric definitions; M20 gains a "Content ideas" task and a "content plan" context source shared by default.

## M23 Agency proposals

Proposed for owner confirmation (the module file is a partial reconstruction): delegation areas view, profile, campaigns, applications, content, results and assistant (view reads every area except the assistant); grants last 1 to 12 months, are issued by the client (Creator owner, Brand owner or admin with MFA) and can be narrowed or ended at any time; contracting authority (confirming agreed terms, accepting a place or an invitation) is separate, owner-only, needs MFA and the applications area; never delegable: consent and data-sharing grants, identity, business and social-account verification, deletion, onboarding and Agency access itself; delegated writes need an assigned manager with MFA in a verified Agency; dual representation is allowed only after disclosure to and acknowledgement by both clients, and contracting authority can never be used for both sides; Agency verification uses the platform administrator review; client invitations last 14 days and team invitations 7 days; Agency fees are recorded manually and kept apart from client spend.

## M22 integration and finance core — 27 November 2026

The owner authorized M22 and integration of the existing modules as one project. Fast-forwarded feature/m22-brand-finance through origin/feature/m20-brand-ai without modifying main. Reused BrandFrame and existing workspace/identity boundaries. No new dependencies. External-only balance scope is explicitly visible until shared M12/M13 obligations and M18 budget reservations are integrated. Configurable FY starts in April; exact monetary arithmetic and original currencies are retained. Database validation and owner acceptance remain pending. See M22_FINANCE_REPORT.md.

## M02 date of birth replaces 18+ attestation — 6 December 2026

The owner directed that sign-up must not enforce a minimum age; a date of birth input is enough. Registration and identity completion now require a self-declared date of birth (a real date, not in the future, at most 120 years ago, UTC). The "I confirm I am at least 18" checkbox is removed. Migration `20261218000100_m02_date_of_birth.sql` adds `aura_identity.profile.date_of_birth` and replaces `aura_complete_identity(..., p_adult boolean, ...)` with `aura_complete_identity(..., p_date_of_birth date, ...)`. Existing profiles keep `adult_attested_at` and have a null date of birth until profile completion. This supersedes requirement M02-F02 (Age 18+) and the earlier "adult self-attestation" note for the current build; M02-F02 is Deferred pending an owner and legal decision on age policy. Any later age gate must change the form, the server action and the database function together.

## M02 sign-up redesign and site origin — 10 December 2026

At the owner's request the account screens drop the decorative side panel and sign-up was redesigned as one focused card in two short sections, "Your account" and "About you". Validation now reports each problem beside its field and in a focused summary that links to it, and keeps everything typed except passwords. Country is chosen from a static ISO 3166 list (CLDR names, India first and preselected because India is the first market); free-text codes are no longer accepted. The date-of-birth picker cannot go past today. Mobile numbers may include spaces or dashes and are normalised.

Emailed links and OAuth redirects use `AURA_SITE_URL` (a trailing slash is tolerated), then Vercel's production domain, then the local preview in development. With none of these, the action shows a notice instead of failing with a server error. Supabase still rejects redirect URLs outside its allowlist.

## M02 role-first, three-step sign-up — 10 December 2026

The owner chose a role-first flow split into short steps: (1) "How will you use AURA?" with creator and brand cards, (2) email and password, (3) name, country, date of birth and optional mobile. Each step is checked in the browser with the same schemas and messages the server uses; the server validates everything again on submit. Typed values, passwords included, stay in the browser while moving between steps and after a failed submit. The choice is stored as `intended_role` in sign-up metadata so onboarding can start on the right side; it grants nothing by itself. Creator entries link to `/register?role=creator` and Brand entries to `/register?role=brand`, which open on step 2. Campaign links default to creator.

## M26 · Scoped team access — 15 December 2026

Scoped assignments use a private, default-deny schema. They do not imply M02 membership, access to private Creator records or M23 contracting authority. A separate owner invitation explicitly grants ordinary Brand or Agency membership. Assignment expiry does not remove independent membership. Verified recipients sign in and open /team to accept. No email delivery provider is assumed.

The initial catalogue limits resources to curated projections. Review notes do not approve a publication or financial commitment. A Creator caption suggestion writes a new M08 revision only after owner approval against the original version. Approval events use M25 and are rechecked when opened. The initial seven-day invitation window and ten-minute MFA freshness window are configurable operational defaults in aura_team.policy. Confirm those defaults, permission catalogue, required approvers, seat pricing and escalation policy before rollout.

## M27 · Workspace subscription boundaries

Keep rollout flags for trials, metering, prices and subscriptions disabled until approved. Saving a plan preference carries no agreement to pay. Use the workspace identity for subscriptions and a separate ledger from M13 earnings and M22 campaign finance. Membership, delegation, verification and resource rules remain authoritative. The preliminary plan comparison is product positioning only. The seven-day preview trial and illustrative usage are development fixtures.

M07 and M20 retain their existing request counters. Optional M27 credit holds use server-only calls after module authorization. Before switching on metering, provision operation costs for creator.text and brand.text, a validated allowance for each affected plan and a server-only Supabase credential. Validate retry and abandoned-hold behaviour on staging. No production credit costs were chosen. Commercial approval is required for prices, trials, limits, provider, tax, refund and recurring payment policies.

Reconciliation accepts normalized events from a trusted service only for a pre-linked workspace subscription. There is no public webhook. A provider-specific adapter must authenticate the original event, verify the provider account and workspace mapping, and reconcile any exceptions before enabling live billing. No card collection or Creator–Brand settlement is introduced.

## M28 · Control Centre implementation defaults

The server-only AURA_CONTROL_ENVIRONMENT must match the isolated database installation. Leave it blank until rollout. Use a separate Supabase project per environment. After backup, migration review and staging checks, an authorized database operator must provision the singleton aura_control.installation row and individual aura_control.assignment rows linked to existing M02 platform administrators. Confirm independent reviewers, role mappings, grant durations and incident procedures before enabling. No administrator accounts or grants are seeded.

The proposed nine-role permission map is intentionally additive. Owner is not a blanket bypass. Before provisioning the installation the earlier review and allowance RPCs retain their previous checks. Once provisioned, open queues through /admin with a purpose and use the existing reviewer grants where applicable. The grant is bound to the queue, session and M26 recent-authentication interval. Review writes additionally require recent MFA. Scoped controls require a different active administrator in the same functional area to approve. AURA session blocks cover existing session IDs at request time through the identity gate. Provider-side token revocation and external services remain separate.

AI switches stop new M07 and M20 reservations. Trend pause stops new delivery without deleting historical signals. Restoring a switch does not grant entitlements. Pilot caps and niche remain unset until explicitly selected and independently approved. Provider receipts and service telemetry require trusted data feeds. Configuration, retention periods, emergency access, refund authority and production rollout still require review.

## M29 · Trust Centre and case review

The Trust Centre uses direct workspace memberships and the existing identity gate. M29 can use names from real commercial relationships for targeted reports. Free-text references alone cannot establish a target for enforcement. The M11 Creator block list covers new Brand invitations and enquiries. Feedback is private and limited to an active participant in a completed M12 collaboration, once per side. No paid check, ranking signal or public reputation score is introduced.

New safety cases have their own restricted records, accessible through M28’s moderation and verification areas. Existing domain queues continue to own their earlier records. Opening a case records the purpose and reviewer. Material decisions require recent MFA and a separate reviewer for appeals. Restrictions guard new submissions, publication and outreach. They do not mutate collaboration, compensation or dispute records. M25 projects generic updates. No reporter identity or allegation is included in the notification.

The initial policy identifier M29-v1 tracks local implementation, not legal sign-off. Identity and professional intake are disabled by default. Only trusted, unexpired, unrevoked attestations matching the category, workspace and applicant can support approval. A trusted issuer integration, lawful evidence options, expiry rules, designated paid activity checks, category restrictions, retention and appeal timelines still require validation. No new file intake, biometrics, sanctions automation or provider credentials. Keep pilot commercial visibility and all existing security gates in place.

## M30 · Privacy, customer support and governance

M30 uses the M02 identity and direct active workspace memberships. The Privacy Centre is account-wide and uses the owning module’s functions for Creator and Brand unpublication, social disconnect, M05 and M06 grants, M09 media kit revocation and clearing M07 or M20 memory. Only eligible owners see those management actions. Withdrawing assistant permission blocks new generation through the corresponding server action. AI preferences are per requesting individual, separately for Creator and Brand, and start off. The migration must precede application rollout. The three initial purpose notices are product copy pending approval. No legal notices, provider credentials, external deliveries or training permissions are seeded. Product email preference has no sending service attached.

An immediate download contains the requester’s profile and permission history only. More extensive access, correction, portability, restriction, erasure, deactivation, account deletion and workspace closure go through review. Resolving a ticket does not execute any underlying deletion, provider action or legally binding disposition. No automatic deletion runs. Do not collect evidence files until a protected attachment pipeline is available.

M28 staff review uses purpose-bound access, separate customer messages and specialist queues. Privacy and governance each require an independent, unexpired aura_care.duty row for an M28 security administrator in the matching environment. No assignments are seeded. Provision authorized staff in staging before accepting requests. The initial routing and priority mapping are implementation defaults for owner validation. No statutory deadlines, service levels, support hours, retention periods or recovery objectives are assumed.

The versioned governance register records operator-provided evidence references, classification, state, owner and review date. A recorded hold or retention plan does not enforce storage lifecycle, a recovery entry does not execute a backup, and an evidence reference does not attest compliance. Production requires legal, vendor, hosting, incident, security, retention and recovery review.
