# M30 — Privacy, Support and Compliance

**Status:** Business decisions approved; implementation unverified.

**Provenance:** Approved conversation decision baseline; wording condensed without intentional scope changes.

## Functional requirements

### Privacy and compliance foundation

| ID | Requirement |
|---|---|
| M30-FR01 | Privacy by design and default across all modules. |
| M30-FR02 | India-first architecture with international expansion readiness. |
| M30-FR03 | Support applicable Indian DPDP, GDPR, UK GDPR and relevant privacy obligations as markets expand. |
| M30-FR04 | Assign privacy, information security and compliance ownership. |
| M30-FR05 | Central inventory of personal, commercial and operational data. |
| M30-FR06 | Document processing purposes, categories, recipients and applicable grounds. |
| M30-FR07 | Appropriate impact assessments for high-risk processing. |
| M30-FR08 | Version policies, obligations, ownership and evidence. |

### Data classification and minimization

| ID | Requirement |
|---|---|
| M30-FR09 | Public, Internal, Confidential and Restricted classifications. |
| M30-FR10 | Classify and protect personal information by sensitivity and purpose. |
| M30-FR11 | Identity documents, business verification and ownership screenshots are restricted. |
| M30-FR12 | Protect private budgets, financial records, invoices and commitments. |
| M30-FR13 | Unpublished content, scripts, strategies and creative assets confidential by default. |
| M30-FR14 | Collect only necessary information for approved functionality. |
| M30-FR15 | No unrelated reuse without appropriate processing basis. |
| M30-FR16 | Distinguish mandatory information from optional enrichment. |

### Consent and processing preferences

| ID | Requirement |
|---|---|
| M30-FR17 | Purpose-specific lawful processing grounds under applicable law. |
| M30-FR18 | Central consent management where consent is applicable. |
| M30-FR19 | Separate optional marketing, social integration, AI processing and independently configurable permissions. |
| M30-FR20 | Record purpose, notice version, action and timestamp. |
| M30-FR21 | Accessible optional consent withdrawal. |
| M30-FR22 | Explain dependent capabilities unavailable after withdrawal. |
| M30-FR23 | Renew acknowledgement or consent where material changes or law require. |
| M30-FR24 | No manipulative consent, misleading defaults or unnecessary bundling. |

### User Privacy Centre

| ID | Requirement |
|---|---|
| M30-FR25 | Dedicated authenticated privacy settings. |
| M30-FR26 | Explain categories of information held. |
| M30-FR27 | Manage publication and visibility through M05 and M09 authoritative controls. |
| M30-FR28 | Review and revoke eligible purpose-specific sharing grants. |
| M30-FR29 | Review authorized social, AI and other integrations. |
| M30-FR30 | Inspect, modify or disable optional personalization. |
| M30-FR31 | Independent promotional communication preferences. |

### Personal data rights

| ID | Requirement |
|---|---|
| M30-FR32 | Access requests for eligible personal information. |
| M30-FR33 | Correct and update inaccurate personal information. |
| M30-FR34 | Applicable erasure subject to legitimate retention. |
| M30-FR35 | Eligible machine-readable portability where applicable. |
| M30-FR36 | Applicable restrictions and objections by jurisdiction. |
| M30-FR37 | Accessible privacy grievance and escalation. |
| M30-FR38 | Verify requester appropriately without excessive information. |
| M30-FR39 | Acknowledgement, status, deadlines, resolution and escalation records. |

### Account closure and retention

| ID | Requirement |
|---|---|
| M30-FR40 | Temporary deactivation where appropriate. |
| M30-FR41 | Accessible permanent deletion request with explicit confirmation. |
| M30-FR42 | Distinguish individual deletion from Brand/Agency workspace closure. |
| M30-FR43 | Preserve necessary outstanding obligations, disputes and lawful retention records. |
| M30-FR44 | Immediately remove applicable discovery visibility on eligible closure or unpublication. |
| M30-FR45 | Revoke integrations and stop future collection. |
| M30-FR46 | Purpose-specific retention schedules for major categories. |
| M30-FR47 | Controlled deletion and anonymization jobs. |
| M30-FR48 | Narrow legal holds for legitimate legal, regulatory or dispute preservation. |

### AI privacy and governance

| ID | Requirement |
|---|---|
| M30-FR49 | Inventory approved AI uses, purposes, categories and providers. |
| M30-FR50 | Isolate private conversations, creative content and personalized context across users/workspaces. |
| M30-FR51 | No private Creator or Brand data for shared model training by default. |
| M30-FR52 | Future voluntary training requires separate informed authorization and validated withdrawal limitations. |
| M30-FR53 | Send only data necessary for requested AI operation. |
| M30-FR54 | Inspect, correct, disable and delete eligible AI personalization memory. |
| M30-FR55 | Process Reels, screenshots, audio and assets only for authorized purposes. |
| M30-FR56 | Evaluate provider retention, secondary use, locations and deletion capabilities. |
| M30-FR57 | Distinguish AI recommendations, observed evidence, assumptions and limitations. |

### Third-party and vendor governance

| ID | Requirement |
|---|---|
| M30-FR58 | Register hosting, AI, authentication, social, email, payment and other providers. |
| M30-FR59 | Proportionate security/privacy due diligence before material vendor onboarding. |
| M30-FR60 | Appropriate contractual data-protection obligations with processors. |
| M30-FR61 | Visibility of subprocessors and material dependencies. |
| M30-FR62 | Minimum necessary OAuth scopes and provider permissions. |
| M30-FR63 | Secure credential management, rotation and revocation. |
| M30-FR64 | Data return, deletion and revocation on vendor/integration termination. |

### Data residency and international transfers

| ID | Requirement |
|---|---|
| M30-FR65 | Prefer appropriate India-region deployment subject to infrastructure and requirement validation. |
| M30-FR66 | Inventory application, storage, backup and third-party processing locations. |
| M30-FR67 | International transfers only under applicable legal and contractual requirements. |
| M30-FR68 | Future region-specific hosting and processing where justified. |
| M30-FR69 | Accurate material location disclosures without unsupported residency guarantees. |

### Information security framework

| ID | Requirement |
|---|---|
| M30-FR70 | Security management aligned with recognized practices. |
| M30-FR71 | Appropriate encryption in transit and at rest. |
| M30-FR72 | Controlled key/secret management, separation and rotation. |
| M30-FR73 | Threat modelling, secure coding and security review. |
| M30-FR74 | Vulnerability identification, prioritization, remediation and exceptions. |
| M30-FR75 | Proportionate application, API, infrastructure and authorization assessments. |
| M30-FR76 | Centralized security events, alerts and detection. |
| M30-FR77 | Least privilege, MFA, isolation and protected admin access via M02/M26/M28. |
| M30-FR78 | Readiness for future independent assessments and certifications. |

### Incident and breach management

| ID | Requirement |
|---|---|
| M30-FR79 | Central incident identification, assessment, response and recovery. |
| M30-FR80 | Classify actual impact, information, urgency and regulatory implications. |
| M30-FR81 | Assess whether a reportable personal data breach occurred. |
| M30-FR82 | Jurisdiction-specific reporting workflow and validated deadlines. |
| M30-FR83 | Accurate actionable affected-user notifications when required or justified. |
| M30-FR84 | Preserve forensic evidence, decisions, timelines and communications. |
| M30-FR85 | Root cause, remediation, lessons and corrective actions. |

### Business continuity and resilience

| ID | Requirement |
|---|---|
| M30-FR86 | Proportionate business continuity and disaster recovery framework. |
| M30-FR87 | Identify critical services, dependencies and impacts through BIA. |
| M30-FR88 | Approved RTO and RPO for critical services. |
| M30-FR89 | Secure monitored backups, retention and restoration procedures. |
| M30-FR90 | Periodic restoration and recovery validation. |
| M30-FR91 | Graceful degradation and recovery for social, AI, authentication and other provider outages. |

### Customer support experience

| ID | Requirement |
|---|---|
| M30-FR92 | Searchable self-service Help Centre. |
| M30-FR93 | Concise relevant contextual help. |
| M30-FR94 | Authenticated ticket submission and tracking. |
| M30-FR95 | Categories: account access, verification, social, AI, campaigns, billing, privacy, security and technical. |
| M30-FR96 | Secure screenshots and relevant attachments with redaction guidance. |
| M30-FR97 | Contextual conversation history with authorized support personnel. |
| M30-FR98 | Route sensitive/complex cases to authorized specialists. |
| M30-FR99 | Feedback on completed support interactions. |

### Support service levels and AI assistance

| ID | Requirement |
|---|---|
| M30-FR100 | Prioritize security incidents, compromised accounts, commercial risks and urgent issues. |
| M30-FR101 | Realistic response and resolution targets by severity and capacity. |
| M30-FR102 | Essential account, safety, privacy and billing support for free users. |
| M30-FR103 | Faster general support and dedicated account management may be premium. |
| M30-FR104 | Ground AI support in approved articles and authorized context. |
| M30-FR105 | Human escalation when AI cannot reliably resolve issues. |

### Legal documentation and transparency

| ID | Requirement |
|---|---|
| M30-FR106 | Legally reviewed versioned Terms of Service and effective dates. |
| M30-FR107 | Privacy Notice describing actual processing, disclosures, rights and contacts. |
| M30-FR108 | Acceptable Use Policy aligned with M29. |
| M30-FR109 | Appropriate subscription, cancellation, refund and marketplace terms. |
| M30-FR110 | Appropriate cookie/tracking disclosure, consent and preferences. |
| M30-FR111 | Disclose material AI capabilities, processing, limits and responsibilities. |
| M30-FR112 | Evidence of applicable legal acceptance and material policy updates. |

### Compliance management and audit readiness

| ID | Requirement |
|---|---|
| M30-FR113 | Register applicable legal, regulatory, contractual and internal obligations. |
| M30-FR114 | Security/privacy control register with ownership, implementation status and evidence. |
| M30-FR115 | Enterprise, security, privacy, operational and AI risk registers. |
| M30-FR116 | Periodic control effectiveness and regulatory readiness review. |
| M30-FR117 | Findings, remediation owners, dates, exceptions and closure evidence. |
| M30-FR118 | Restricted, versioned and attributable compliance evidence. |

### Responsible analytics and commercial transparency

| ID | Requirement |
|---|---|
| M30-FR119 | Proportionate product analytics with disclosures and processing controls. |
| M30-FR120 | Do not sell private personal information or disclose it to advertisers for unrelated purposes. |
| M30-FR121 | Appropriate transparency and human review of materially consequential automated decisions. |
| M30-FR122 | Clearly identify sponsored recommendations, paid promotions and commercial relationships. |

### Monetization and future compliance

| ID | Requirement |
|---|---|
| M30-FR123 | Privacy requests, account protection, core safety, grievances and statutory rights are free. |
| M30-FR124 | Advanced compliance reporting, enterprise security integrations and dedicated assurance may be premium. |
| M30-FR125 | Additional jurisdiction controls and independent certifications progressively as justified. |

## Acceptance criteria

- **M30-AC01:** Personal and commercial data classified and restricted under policy.
- **M30-AC02:** Optional consent granular, attributable and withdrawable.
- **M30-AC03:** Withdrawal stops applicable optional processing.
- **M30-AC04:** Users submit and track eligible privacy requests.
- **M30-AC05:** Exports do not expose unrelated users or confidential third-party information.
- **M30-AC06:** Deletion removes eligible visibility and revokes future collection.
- **M30-AC07:** Legitimately retained records are restricted under documented retention.
- **M30-AC08:** Expired data deleted or appropriately anonymized.
- **M30-AC09:** Private AI context isolated across users and workspaces.
- **M30-AC10:** Private data not used for shared AI training by default.
- **M30-AC11:** Integrations use authorized permissions and controlled credentials.
- **M30-AC12:** Security incidents can be recorded, escalated, investigated and resolved.
- **M30-AC13:** Backups and restoration produce actual evidence.
- **M30-AC14:** Users submit tickets and receive authorized responses.
- **M30-AC15:** AI support neither discloses unauthorized data nor bypasses escalation.
- **M30-AC16:** Legal notices and applicable consent records versioned.
- **M30-AC17:** Essential privacy, security and safety rights not paywalled.
- **M30-AC18:** Compliance dashboards distinguish actual evidence from planned/unimplemented controls.
- **M30-AC19:** Restricted administrative access purpose-bound and audited.
- **M30-AC20:** No unsupported certification or regulatory compliance claims.

## Implementation boundaries and dependencies

Before launch: legal notices, consent, classification/inventory, retention, AI privacy before processing, material vendor assessment before onboarding, incident response, backup/recovery and core security assessment. Initial: Privacy Centre, rights/deletion, sharing revocation, Help Centre/tickets and internal risk/control registers. Progressive: advanced compliance automation; future enterprise assurance and independent certifications subject to readiness/demand. Reference alignment only: ISO/IEC 27001, 27701, 42001, ISO 22301, OWASP ASVS/API guidance, NIST CSF/AI RMF, CIS benchmarks, SOC 2. No certification or legal applicability claim. Validate statutory deadlines, exact retention, hosting, support SLAs, RTO/RPO, providers and certification timing. Do not claim 24/7 human support without capacity. Preserve manual tools and legitimate records during provider outages wherever possible. Dependencies: all modules, particularly M02, M05, M07–M09, M24–M29.

**Baseline decision count: 125.**
