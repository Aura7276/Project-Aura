# M24 — Messaging and Communication

**Status:** Business decisions approved; implementation unverified.

**Provenance:** Reconstructed from available approved decision summaries; exact original wording and numbering could not be recovered. Do not interpret reconstruction as new approval.

## Functional requirements

### Messaging foundation

| ID | Requirement |
|---|---|
| M24-FR01 | Unified professional messaging infrastructure across AURA. |
| M24-FR02 | Workspace-specific inboxes with strict isolation. |
| M24-FR03 | Real-time messaging where supported. |
| M24-FR04 | Support direct conversations. |
| M24-FR05 | Support authorized group conversations. |
| M24-FR06 | Support campaign-specific conversations. |
| M24-FR07 | Support collaboration-specific conversations. |
| M24-FR08 | Support private internal workspace conversations. |

### Outreach and requests

| ID | Requirement |
|---|---|
| M24-FR09 | Verified Brands may initiate eligible professional outreach subject to preferences and anti-spam controls. |
| M24-FR10 | Creator-initiated Brand communication is permitted through campaign, authorized relationship or opt-in contexts. |
| M24-FR11 | Creator-to-Creator messaging is deferred. |
| M24-FR12 | Brand-to-Brand messaging is deferred. |
| M24-FR13 | Provide a message request inbox. |
| M24-FR14 | Allow request acceptance, decline, ignore, blocking and reporting. |
| M24-FR15 | Unverified Brands cannot initiate formal outreach. |

### Campaign messaging

| ID | Requirement |
|---|---|
| M24-FR16 | Separate campaign threads by campaign and participants. |
| M24-FR17 | Link application discussions to the relevant application. |
| M24-FR18 | Support clarification requests and responses. |
| M24-FR19 | Support invitation-related discussions. |
| M24-FR20 | Preserve permitted history after rejection or campaign closure, subject to retention. |

### Commercial negotiation

| ID | Requirement |
|---|---|
| M24-FR21 | Ordinary chat is not formal agreement acceptance. |
| M24-FR22 | Display structured M11 proposals as versioned conversation cards. |
| M24-FR23 | Link M12 agreements and amendments to the authoritative records. |
| M24-FR24 | Show relevant shared commercial information only. |
| M24-FR25 | Never expose private budgets or unrelated financial records. |

### Collaboration communication

| ID | Requirement |
|---|---|
| M24-FR26 | Provide threads for active collaborations. |
| M24-FR27 | Link conversations to relevant deliverables. |
| M24-FR28 | Formal revisions and approvals use M12 workflows. |
| M24-FR29 | Link invoice discussions to authoritative invoice records. |
| M24-FR30 | Support payment clarification and discrepancy discussions. |
| M24-FR31 | Preserve relevant dispute evidence with restricted access. |

### Agency and internal communications

| ID | Requirement |
|---|---|
| M24-FR32 | Identify acting Agency member, Agency and represented client where applicable. |
| M24-FR33 | Isolate client conversations. |
| M24-FR34 | Support private internal Agency communication. |
| M24-FR35 | Support private internal Brand communication. |
| M24-FR36 | Allow authorized group membership only. |
| M24-FR37 | Revoke future access immediately on delegation or membership revocation. |

### Message capabilities

| ID | Requirement |
|---|---|
| M24-FR38 | Support text messages and safe links. |
| M24-FR39 | Support authorized attachments. |
| M24-FR40 | Support replies and contextual references. |
| M24-FR41 | Support mentions within authorized conversations. |
| M24-FR42 | Support limited reactions. |
| M24-FR43 | Support configurable editing with version audit. |
| M24-FR44 | Deletion must respect evidence preservation and retention. |
| M24-FR45 | Show accurate delivery status. |
| M24-FR46 | Support optional read receipts. |

### Inbox experience

| ID | Requirement |
|---|---|
| M24-FR47 | Provide inbox categories and filters. |
| M24-FR48 | Search only authorized conversations. |
| M24-FR49 | Support personal and authorized shared pinning. |
| M24-FR50 | Support archiving. |
| M24-FR51 | Support muting. |
| M24-FR52 | Support unread state and counts. |
| M24-FR53 | Keep unsent drafts private. |
| M24-FR54 | Typing and availability indicators are optional. |

### Attachments and resource sharing

| ID | Requirement |
|---|---|
| M24-FR55 | Keep attachments private and resource scoped. |
| M24-FR56 | Use short-lived authorized signed access URLs. |
| M24-FR57 | Validate file types and apply malware scanning and quarantine. |
| M24-FR58 | Allow sharing of authorized AURA resource references. |
| M24-FR59 | Keep formal deliverable submission versions separate from chat attachments. |
| M24-FR60 | Protect previews against SSRF and unsafe content. |
| M24-FR61 | Apply approved attachment retention policies. |

### AI assistance

| ID | Requirement |
|---|---|
| M24-FR62 | Support AI message drafting and tone assistance. |
| M24-FR63 | Support authorized conversation summaries. |
| M24-FR64 | Support English, Hindi and Hinglish translation while preserving original messages. |
| M24-FR65 | Suggest actions only with explicit user confirmation before execution. |
| M24-FR66 | Never autonomously send messages, accept offers, approve deliverables or make commitments. |
| M24-FR67 | Never disclose unauthorized private information. |
| M24-FR68 | Private messages are not used for shared model training by default. |

### Safety, privacy and reliability

| ID | Requirement |
|---|---|
| M24-FR69 | Enforce rate limits and anti-spam safeguards. |
| M24-FR70 | Blocking must not erase existing obligations. |
| M24-FR71 | Reporting integrates with M28 and M29. |
| M24-FR72 | Encrypt transport and stored messages; do not claim end-to-end encryption initially. |
| M24-FR73 | Exceptional administrative access is purpose-bound, restricted and audited. |
| M24-FR74 | Apply M30 retention, export, deletion, consent and legal holds. |
| M24-FR75 | Revalidate access and invalidate applicable caches after revocation. |

### Notifications and commercial boundaries

| ID | Requirement |
|---|---|
| M24-FR76 | Integrate M25 in-app and configurable email notifications. |
| M24-FR77 | Respect quiet hours and sensitive preview preferences. |
| M24-FR78 | Core professional messaging remains free. |
| M24-FR79 | Advanced AI, storage and enterprise capabilities may be premium. |
| M24-FR80 | Voice/video and external WhatsApp/email integrations remain future capabilities; activate only with approved authorization and provider validation. |

## Acceptance criteria

- **M24-AC01:** Unauthorized cross-workspace and cross-client access is denied.
- **M24-AC02:** Unverified Brands cannot initiate restricted outreach.
- **M24-AC03:** Chat messages cannot substitute for structured agreement acceptance.
- **M24-AC04:** Attachments are private, validated and scoped to authorized participants.
- **M24-AC05:** Revoked memberships cannot retrieve future messages or protected attachments.
- **M24-AC06:** AI cannot send or commit autonomously.
- **M24-AC07:** Blocking and deletion preserve applicable obligations and evidence.
- **M24-AC08:** Notification preferences and retention are enforced.

## Implementation boundaries and dependencies

Dependencies: M02, M11–M13, M22–M23, M25–M30. Acceptance criteria are reconstructed implementation checks, not verbatim approved criteria. Exact original FR numbering must be reconciled if recovered.

**Baseline decision count: 80.**
