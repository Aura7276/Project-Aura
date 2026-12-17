# M28 — Platform Administration

**Status:** Business decisions approved; implementation unverified.

**Provenance:** Approved conversation decision baseline; wording condensed without intentional scope changes.

## Functional requirements

### Platform administration foundation

| ID | Requirement |
|---|---|
| M28-FR01 | Dedicated internal AURA Control Centre. |
| M28-FR02 | Separate administrative application boundary from public, Creator, Brand and Agency experiences. |
| M28-FR03 | Individually provisioned admin identities; no shared accounts. |
| M28-FR04 | No public administrator registration; authorized internal provisioning only. |
| M28-FR05 | Mandatory MFA for every administrator and step-up for sensitive actions. |
| M28-FR06 | Granular RBAC, resource authorization and purpose-specific access. |
| M28-FR07 | Strict development, staging and production administrative separation. |

### Administrative roles

| ID | Requirement |
|---|---|
| M28-FR08 | Platform Owner has highest business authority subject to security and sensitive-operation approvals. |
| M28-FR09 | Platform Administrator manages approved configuration and operational processes. |
| M28-FR10 | Customer Support Administrator handles cases and limited account information. |
| M28-FR11 | Verification Reviewer handles Creator, Brand and Agency verification. |
| M28-FR12 | Trust and Safety Moderator handles reported users, content, campaigns and communications. |
| M28-FR13 | Finance Administrator manages AURA subscription billing, refunds and commercial configuration. |
| M28-FR14 | Security Administrator manages alerts, admin access and incident operations. |
| M28-FR15 | Product Operations Administrator manages flags, content and approved experiments. |
| M28-FR16 | Business Analyst has read-only authorized aggregate intelligence. |

### Executive platform dashboard

| ID | Requirement |
|---|---|
| M28-FR17 | Central overview of health, business performance and operational priorities. |
| M28-FR18 | Total, new, active, retained and suspended users by workspace type. |
| M28-FR19 | Creator activation, Reel audits, recommendations, content creation and growth-loop engagement. |
| M28-FR20 | Published campaigns, applications, selections, agreements and completed collaborations. |
| M28-FR21 | MRR, ARR, subscription conversion, churn and actual recorded marketplace activity separately. |
| M28-FR22 | Pending verification, moderation, support and financial queues. |
| M28-FR23 | Actual availability, integration health, job failures and incidents. |

### User and workspace management

| ID | Requirement |
|---|---|
| M28-FR24 | Searchable user directory and relevant account statuses. |
| M28-FR25 | Independent Creator, Brand and Agency workspace directories. |
| M28-FR26 | View authorized registration, activation, restriction, suspension and closure states. |
| M28-FR27 | Scoped temporary or permanent restrictions under approved policy. |
| M28-FR28 | Authorized reinstatement with documented reasons. |
| M28-FR29 | Controlled account recovery assistance without exposing passwords or bypassing verification. |
| M28-FR30 | Authorized security administrators can revoke compromised sessions. |
| M28-FR31 | Review authorized membership and Agency delegation relationships. |
| M28-FR32 | Restricted support view rather than unrestricted impersonation. |

### Verification operations

| ID | Requirement |
|---|---|
| M28-FR33 | Unified applicable verification review queue. |
| M28-FR34 | Review Creator identity and professional verification requests. |
| M28-FR35 | Review M05 ownership challenges, evidence and duplicate claims. |
| M28-FR36 | Review Brand identity, business details and commercial eligibility. |
| M28-FR37 | Review Agency identity, legitimacy and representation evidence. |
| M28-FR38 | Approve, reject, request further information or escalate. |
| M28-FR39 | Record reviewer, evidence references, reasons and decision timestamps. |
| M28-FR40 | Authorized policy-driven revocation or restriction of verified status. |

### Campaign and marketplace administration

| ID | Requirement |
|---|---|
| M28-FR41 | Search and filter campaigns using authorized operational metadata. |
| M28-FR42 | Review prohibited activity, misleading terms and policy violations. |
| M28-FR43 | Restrict or suspend campaigns without silently deleting contractual obligations. |
| M28-FR44 | Monitor duplicate campaigns, misleading compensation and exploitative requirements. |
| M28-FR45 | Review aggregate application activity and investigate authorized specific cases. |
| M28-FR46 | Access necessary collaboration information for approved operations, support and disputes. |
| M28-FR47 | Support controlled UGC pilot campaigns, approved limits and legitimate curation. |

### Subscription and commercial administration

| ID | Requirement |
|---|---|
| M28-FR48 | Configure Creator, Brand, Agency and Enterprise plans. |
| M28-FR49 | Configure versioned prices, currencies, periods and effective dates. |
| M28-FR50 | Manage approved feature allowances, credits, seats and workspace limits. |
| M28-FR51 | Configure trials, promotions, referral benefits and founding-member offers. |
| M28-FR52 | Review status, payment failures, renewals and billing issues. |
| M28-FR53 | Authorized refunds, credit notes and commercial adjustments. |
| M28-FR54 | Reconcile AURA subscription revenue against authorized provider records. |

### Trust, safety and moderation operations

| ID | Requirement |
|---|---|
| M28-FR55 | Central queue for reported accounts, campaigns, content, messages and attachments. |
| M28-FR56 | Assign case owners, priorities, statuses and internal notes. |
| M28-FR57 | Preserve relevant evidence with restricted access and retention. |
| M28-FR58 | Warnings, scoped restrictions, temporary and permanent suspension under policy. |
| M28-FR59 | Review eligible moderation and enforcement appeals. |
| M28-FR60 | Authorized dispute facilitation and evidence review without claiming legal arbitration. |
| M28-FR61 | Narrow emergency restrictions with authorization, documentation and subsequent review. |

### AI platform administration

| ID | Requirement |
|---|---|
| M28-FR62 | Central configuration of approved AI providers and local models. |
| M28-FR63 | Catalogue models, versions, capabilities, deployment status and use cases. |
| M28-FR64 | Route by task, cost, quality and approved processing requirements. |
| M28-FR65 | Version system prompts, templates and approved instruction changes. |
| M28-FR66 | Track requests, tokens, duration, failures and actual provider costs. |
| M28-FR67 | Evaluate recommendation quality, unsupported claims, extraction accuracy and feedback. |
| M28-FR68 | Configure workspace allowances, global budgets, rate limits and abnormal-usage controls. |
| M28-FR69 | Support disablement, fallback routing and isolation of compromised or unsuitable capabilities. |

### Product configuration and feature management

| ID | Requirement |
|---|---|
| M28-FR70 | Central flags enable or disable capabilities without full redeployment. |
| M28-FR71 | Target approved users, workspace types, cohorts and pilots. |
| M28-FR72 | Manage approved niches, platforms, content formats, campaign categories and limits. |
| M28-FR73 | Manage educational resources, onboarding guidance, templates and approved public content. |
| M28-FR74 | Controlled experiments with success metrics and privacy safeguards. |
| M28-FR75 | Version material configuration changes; require approval for sensitive or high-impact changes. |
| M28-FR76 | Safe rollback of applicable configuration, feature and prompt changes. |

### Growth and business intelligence

| ID | Requirement |
|---|---|
| M28-FR77 | Authorized acquisition sources, registration conversion and referral performance. |
| M28-FR78 | Onboarding completion, Instagram connection, first audit and first actionable recommendation. |
| M28-FR79 | Daily, weekly and monthly activity, cohort retention and repeat growth-loop engagement. |
| M28-FR80 | Campaign supply, eligible participation, conversion and completed collaborations. |
| M28-FR81 | Feature adoption, journeys, abandonment and friction. |
| M28-FR82 | Export authorized aggregate operational and management reports. |

### Technical operations and observability

| ID | Requirement |
|---|---|
| M28-FR83 | Integrate authorized service-health, database, storage and infrastructure monitoring. |
| M28-FR84 | Track scheduled jobs, social sync, AI workloads, notifications and failures. |
| M28-FR85 | Monitor Meta, AI, email, payments and other approved integrations. |
| M28-FR86 | Incident severity, ownership, status and resolution history. |
| M28-FR87 | Actual backup execution, recovery readiness and restoration evidence. |
| M28-FR88 | Controlled maintenance windows, notices and scoped operational restrictions. |

### Administrative security and governance

| ID | Requirement |
|---|---|
| M28-FR89 | Audit sensitive actions with actor, purpose, time, resource and outcome. |
| M28-FR90 | Protect audit history against unauthorized modification and deletion. |
| M28-FR91 | Time-bound elevation, least privilege and step-up authentication. |
| M28-FR92 | Independent approval for designated high-impact operations including bulk deletion, privilege escalation and sensitive financial adjustments. |
| M28-FR93 | Purpose limitation, field restrictions, redaction and case-linked private data access. |
| M28-FR94 | Periodic privileged account, role, temporary and emergency access reviews. |

### Customer support operations

| ID | Requirement |
|---|---|
| M28-FR95 | Central operational workspace for support requests. |
| M28-FR96 | Assign tickets by category, priority and required authorization. |
| M28-FR97 | Track response, resolution, escalation and applicable SLA performance. |
| M28-FR98 | Maintain approved articles, resolution templates and internal guidance. |

### Administrative automation

| ID | Requirement |
|---|---|
| M28-FR99 | Controlled automation for queue assignment, reminders, escalation, health alerts and approved routine operations. |
| M28-FR100 | AI may summarize cases, recommend actions and identify anomalies; cannot autonomously approve verification, suspend users, access unrelated private records, issue refunds or grant privileges. |

## Acceptance criteria

- **M28-AC01:** Ordinary users cannot access administrative interfaces, APIs or protected records.
- **M28-AC02:** Administrative access requires explicit provisioning and mandatory MFA.
- **M28-AC03:** Roles cannot exceed assigned permissions.
- **M28-AC04:** Sensitive customer data access requires authorization and documented purpose.
- **M28-AC05:** Verification and moderation preserve actor attribution and evidence.
- **M28-AC06:** Restrictions do not silently erase commercial obligations.
- **M28-AC07:** Subscription administration cannot manipulate external Creator–Brand settlement.
- **M28-AC08:** Flags support scoped rollout without bypassing security.
- **M28-AC09:** AI usage and cost derive from actual records.
- **M28-AC10:** Dashboards never display fabricated metrics.
- **M28-AC11:** Designated sensitive operations enforce maker-checker.
- **M28-AC12:** Ordinary administrators cannot modify protected audit records.
- **M28-AC13:** Revocation invalidates future administrative access.
- **M28-AC14:** Development, staging and production access remain isolated.
- **M28-AC15:** AI administrative assistance cannot autonomously execute privileged operations.

## Implementation boundaries and dependencies

Initial: secure admin access, dashboard, directories, verification, campaigns/pilot, AI configuration and cost monitoring, flags, moderation/support queues and audit logging. Subscription administration before paid launch; advanced intelligence, automation and privileged governance progressive; AI admin assistant later. Never expose passwords, MFA secrets, raw OAuth credentials or private payment credentials; no unrestricted impersonation, routine private AI/message browsing, silent commercial amendments, unauthorized settlement changes, self-approval or deletion of protected audit evidence. Integrate existing observability tools rather than recreate SIEM/APM. Exact roles, thresholds, tooling, approval hierarchies and retention remain open. Dependencies: M02, M05–M07, M10–M14, M22–M27, M29–M30.

**Baseline decision count: 100.**
