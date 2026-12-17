# M25 — Notifications and Alerts

**Status:** Business decisions approved; implementation unverified.

**Provenance:** Reconstructed from available approved decision summaries; exact original wording and numbering could not be recovered. Do not interpret reconstruction as new approval.

## Functional requirements

### Notification infrastructure

| ID | Requirement |
|---|---|
| M25-FR01 | Centralized shared notification infrastructure. |
| M25-FR02 | Dedicated notification centre per workspace. |
| M25-FR03 | Independent Creator, Brand and Agency notifications. |
| M25-FR04 | Generate notifications from actual authorized business events. |
| M25-FR05 | Real-time in-app delivery where supported. |
| M25-FR06 | Retain authorized notification history. |
| M25-FR07 | Classify by purpose, priority and business activity. |

### Delivery channels

| ID | Requirement |
|---|---|
| M25-FR08 | In-app is the primary channel for all users. |
| M25-FR09 | Configurable email delivery. |
| M25-FR10 | Optional opt-in browser push in progressive rollout. |
| M25-FR11 | Native mobile push is future scope. |
| M25-FR12 | SMS initially limited to justified security or verification. |
| M25-FR13 | Future opt-in WhatsApp Business through authorized providers. |
| M25-FR14 | Configurable fallback for important alerts. |

### Creator notifications

| ID | Requirement |
|---|---|
| M25-FR15 | Personalized goals and plan reminders. |
| M25-FR16 | Optional reminders for outstanding daily actions. |
| M25-FR17 | Weekly stale or missing social-observation reminders. |
| M25-FR18 | Meaningful evidence-supported analytic findings. |
| M25-FR19 | Upcoming content schedules, deadlines and tasks. |
| M25-FR20 | Eligible campaign recommendations respecting preferences. |
| M25-FR21 | Application changes, clarifications and selection. |
| M25-FR22 | Real-time legitimate Brand or Agency invitations. |
| M25-FR23 | Optional personal milestones. |

### Brand and Agency notifications

| ID | Requirement |
|---|---|
| M25-FR24 | Campaign activity notifications. |
| M25-FR25 | New applications with optional consolidated delivery. |
| M25-FR26 | Invitation acceptance, rejection and counteroffers. |
| M25-FR27 | Reminder before reservation expiry. |
| M25-FR28 | Evidence-supported significant campaign performance alerts. |
| M25-FR29 | Configurable budget thresholds for authorized finance users. |
| M25-FR30 | Client-specific Agency alerts only to assigned members. |
| M25-FR31 | Pending approvals and escalations. |

### Collaboration and commercial notifications

| ID | Requirement |
|---|---|
| M25-FR32 | Agreement proposal, amendment, acceptance and required actions. |
| M25-FR33 | Upcoming and overdue deliverables. |
| M25-FR34 | Submission alerts to authorized reviewers. |
| M25-FR35 | Formal revision deadlines. |
| M25-FR36 | Approval, rejection and clarification alerts. |
| M25-FR37 | Invoice submission, approval, rejection and correction. |
| M25-FR38 | Upcoming and overdue actual external payment obligations. |
| M25-FR39 | Payment confirmation and discrepancies. |
| M25-FR40 | Dispute alerts to authorized participants and reviewers. |

### Security and administration

| ID | Requirement |
|---|---|
| M25-FR41 | Password, MFA, new sign-in and suspicious activity alerts. |
| M25-FR42 | Material workspace access, role and delegation changes. |
| M25-FR43 | Verification decisions, evidence requests and revocation. |
| M25-FR44 | Moderation restrictions and security notices. |
| M25-FR45 | Privacy deletion and export updates. |
| M25-FR46 | Essential justified security, legal and contractual communications cannot be entirely disabled. |

### Preferences and experience

| ID | Requirement |
|---|---|
| M25-FR47 | Category, channel and frequency preferences. |
| M25-FR48 | Timezone-aware quiet hours with justified critical exceptions. |
| M25-FR49 | Daily or weekly nonurgent digest. |
| M25-FR50 | Mute conversations and business threads. |
| M25-FR51 | Read/unread, bulk actions, filters and counts. |
| M25-FR52 | Safe deep links and quick actions with current authorization. |
| M25-FR53 | Sensitive email and push preview controls. |

### AI intelligence

| ID | Requirement |
|---|---|
| M25-FR54 | Recommend priority using authorized context, deadlines and preferences. |
| M25-FR55 | Adapt nonessential reminders to goals, objectives and activity. |
| M25-FR56 | Identify AI-generated summaries. |
| M25-FR57 | Consolidate repetitive alerts and suppress unnecessary alerts. |
| M25-FR58 | Never autonomously change contractual deadlines, approvals, mandatory alerts or disclosure permissions. |

### Reliability, security and privacy

| ID | Requirement |
|---|---|
| M25-FR59 | Deduplicate events and handle retries and concurrency. |
| M25-FR60 | Use queues, retry policies, failure tracking and expiry. |
| M25-FR61 | Revalidate membership and resource permissions before delivery and opening. |
| M25-FR62 | Minimize sensitive payloads and logs. |
| M25-FR63 | Audit generation and delivery under M30 retention. |

### Monetization and administration

| ID | Requirement |
|---|---|
| M25-FR64 | Core notifications, security and commercial alerts remain free; advanced automation may be premium under M27. |
| M25-FR65 | Authorized administration of templates, policies, providers and monitoring under M28. |

## Acceptance criteria

- **M25-AC01:** Actual authorized business events generate scoped notifications.
- **M25-AC02:** Preferences, quiet hours and critical exceptions are enforced.
- **M25-AC03:** Duplicate events and retries do not create duplicate alerts.
- **M25-AC04:** Revocation prevents unauthorized delivery and access.
- **M25-AC05:** Sensitive previews do not expose restricted data.
- **M25-AC06:** Essential security and commercial notices remain available to free users.
- **M25-AC07:** Pilot trend alerts require opt-in, deduplication, expiry and frequency controls; signal-to-alert delay and downstream outcome are recorded.

## Implementation boundaries and dependencies

Priority: critical security and material restrictions immediate; high agreements, overdue obligations and reservations prompt; normal applications/messages/submissions/approvals in-app with configurable external delivery; low growth/learning/milestones optional or digest. Never artificially classify marketing as critical. Providers, retries, thresholds, retention and mandatory classifications remain configurable.

### Approved Ciro overlay — AURA-PILOT-M25

M25 delivers opt-in trend alerts with deduplication, expiry and frequency controls. M06 supplies permitted one-niche signals across several independent accounts with observed time, examples and confidence; M07 tailors; M08 opens editable drafts. Do not promise instantaneous platform-wide coverage. Track signal-to-alert delay, alert-to-published-Reel conversion and subsequent performance. No alert without opt-in. This overlay is additional to the 65 baseline decisions and does not replace them. Source: existing 18_APPROVED_PILOT_CHANGESET.md and 13_ACCEPTANCE_CRITERIA.md (2 December package).

Acceptance checks other than the pilot overlay are reconstructed. Dependencies: M02, M06–M08, M10–M13, M22–M24, M26–M30.

**Baseline decision count: 65.**
