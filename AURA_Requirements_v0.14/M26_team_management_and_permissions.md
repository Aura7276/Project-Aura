# M26 — Team Management and Permissions

**Status:** Business decisions approved; implementation unverified.

**Provenance:** Approved conversation decision baseline; wording condensed without intentional scope changes.

## Functional requirements

### Organization and workspace architecture

| ID | Requirement |
|---|---|
| M26-FR01 | One individual identity may belong to multiple authorized workspaces. |
| M26-FR02 | Support Creator, Brand, Agency and separately controlled Platform Administration workspaces. |
| M26-FR03 | Every workspace must have at least one authorized owner. |
| M26-FR04 | Users may create or join multiple eligible Brand and Agency workspaces while retaining one personal Creator workspace. |
| M26-FR05 | Isolate workspace data, permissions, teams, configurations and commercial records. |
| M26-FR06 | Allow seamless switching between authorized workspaces without repeated login. |
| M26-FR07 | Support workspace-level teams and departments; advanced multi-entity structures may follow later. |

### Team membership and invitations

| ID | Requirement |
|---|---|
| M26-FR08 | Authorized members can invite users through verified email addresses. |
| M26-FR09 | Existing AURA users can join another workspace without duplicate identity. |
| M26-FR10 | New invitees complete registration before joining. |
| M26-FR11 | Invitations are time-limited, single-use and have configurable expiry. |
| M26-FR12 | Inviters may assign only roles and permissions they are authorized to grant. |
| M26-FR13 | Support cancellation, expiry, resend and invitation status tracking. |
| M26-FR14 | Support configurable membership approval for applicable external users, contractors and sensitive roles. |

### Standard roles and permissions

| ID | Requirement |
|---|---|
| M26-FR15 | Combine RBAC, resource-level access controls and contextual policy conditions. |
| M26-FR16 | Workspace Owner has highest workspace authority subject to platform controls and segregation of duties. |
| M26-FR17 | Workspace Administrator manages delegated administration without automatically inheriting ownership privileges. |
| M26-FR18 | Marketing Manager manages campaigns, Creator relationships and marketing within assigned permissions. |
| M26-FR19 | Campaign Manager manages assigned campaigns, participants, deliverables and operations. |
| M26-FR20 | Content Manager manages authorized content strategies, calendars, assets and publishing workflows. |
| M26-FR21 | Finance Manager manages authorized budgets, invoices, obligations and reconciliation. |
| M26-FR22 | Analyst accesses approved analytics and reporting without automatic operational or financial modification privileges. |
| M26-FR23 | Reviewer reviews assigned content, deliverables, campaigns or approvals without unrestricted editing. |
| M26-FR24 | Viewer has read-only access to explicitly authorized resources. |

### Custom roles and granular access

| ID | Requirement |
|---|---|
| M26-FR25 | Authorized workspace administrators may create custom roles. |
| M26-FR26 | Maintain a centralized versioned permission catalogue. |
| M26-FR27 | Separate view, create, edit, delete, approve, publish, invite, export and administer permissions. |
| M26-FR28 | Restrict access to specific campaigns, clients, projects, content assets or financial resources. |
| M26-FR29 | Allow multiple compatible roles within a workspace. |
| M26-FR30 | Support controlled permission inheritance without unintended privilege escalation. |
| M26-FR31 | Mandatory security restrictions and applicable explicit denials take precedence over grants. |
| M26-FR32 | Provide role templates for startups, established Brands and Agencies. |

### Creator team management

| ID | Requirement |
|---|---|
| M26-FR33 | Creators can invite authorized assistants, editors and managers. |
| M26-FR34 | Creator retains ownership of their personal workspace. |
| M26-FR35 | Assigned content editors manage drafts, calendars and selected production activities. |
| M26-FR36 | Authorized Creator managers manage professional enquiries, campaigns and collaborations. |
| M26-FR37 | Optional financial assistants receive restricted invoice and commercial record access. |
| M26-FR38 | Private goals, AI conversations, personal information and unrelated analytics remain restricted by default. |
| M26-FR39 | Representatives cannot accept binding agreements or financial commitments without explicit applicable delegation. |

### Brand and Agency team management

| ID | Requirement |
|---|---|
| M26-FR40 | Support Brand teams including Marketing, Finance, Content, Legal and Management. |
| M26-FR41 | Assign team members to relevant campaigns and responsibilities. |
| M26-FR42 | Support Agency administrators, account managers, campaign managers, content teams and analysts. |
| M26-FR43 | Assign Agency staff independently to specific authorized client relationships. |
| M26-FR44 | Brands retain control over permissions delegated to Agencies. |
| M26-FR45 | Agency administrators cannot grant staff authority beyond client delegation. |
| M26-FR46 | External subcontractors receive restricted time-bound access only where explicitly authorized. |
| M26-FR47 | Brands can revoke Agency access without losing ownership of records, campaigns or commercial history. |

### Approval workflows and segregation of duties

| ID | Requirement |
|---|---|
| M26-FR48 | Centralized configurable approval engine shared across applicable modules. |
| M26-FR49 | Small businesses may use simplified authorized workflows. |
| M26-FR50 | Larger organizations may enforce approval requirements for selected operations. |
| M26-FR51 | Support approval before formal campaign publication. |
| M26-FR52 | Support budget creation, revision, transfer and overspending-exception approval. |
| M26-FR53 | Support approval before applicable Creator selection commercial commitments. |
| M26-FR54 | Support internal content review and publishing approval. |
| M26-FR55 | Support authorized commercial and legal agreement review before formal acceptance. |
| M26-FR56 | Support invoice, expenditure and reconciliation approvals. |
| M26-FR57 | Configure approval thresholds by amount, campaign type, resource or operational risk. |
| M26-FR58 | Support sequential and parallel approval stages with configurable escalation. |
| M26-FR59 | Prevent initiators approving their own requests where maker-checker is required. |

### Identity lifecycle and privileged access

| ID | Requirement |
|---|---|
| M26-FR60 | Support invited, active, suspended, expired and revoked membership states. |
| M26-FR61 | Offboarding immediately revokes future access while preserving authorized historical records. |
| M26-FR62 | Support time-bound permissions for contractors, reviewers and external collaborators. |
| M26-FR63 | Enforce additional safeguards for sensitive administrative and financial permissions. |
| M26-FR64 | Mandatory MFA for Platform Administrators, Brand and Agency owners, administrators and designated privileged users. |
| M26-FR65 | Require recent authentication for sensitive operations including ownership transfer and high-risk permission changes. |
| M26-FR66 | Ownership transfer requires explicit verified recipient acceptance, audit evidence and appropriate security checks. |

### Enterprise security and identity integrations

| ID | Requirement |
|---|---|
| M26-FR67 | Future SAML 2.0 and OpenID Connect enterprise SSO. |
| M26-FR68 | Future SCIM-based provisioning and deprovisioning. |
| M26-FR69 | Verify corporate domains without automatically granting membership. |
| M26-FR70 | Future configurable managed identity, approved network and applicable device-posture policies. |
| M26-FR71 | Support periodic recertification of privileged roles, Agency delegations and external memberships. |
| M26-FR72 | Establish narrowly controlled emergency access for authorized platform and enterprise use cases. |

### Audit and governance

| ID | Requirement |
|---|---|
| M26-FR73 | Audit role assignments, permission changes, invitations, delegation changes and revocation. |
| M26-FR74 | Preserve approval requests, decisions, reasons, applicable versions and timestamps. |
| M26-FR75 | Authorized administrators can inspect effective permissions and their origin. |
| M26-FR76 | Provide authorized membership, privilege, delegation and approval-history reports. |
| M26-FR77 | Platform administration privileges remain independent from ordinary workspace administration. |

### AI access and approval intelligence

| ID | Requirement |
|---|---|
| M26-FR78 | AI assistants operate only within current user workspace and resource permissions. |
| M26-FR79 | AI may recommend role templates and least-privilege configurations. |
| M26-FR80 | AI may identify potential excessive access, expired delegation and approval bottlenecks. |
| M26-FR81 | AI cannot autonomously grant access, change roles, approve commitments, disable MFA or override segregation of duties. |

### Monetization and future expansion

| ID | Requirement |
|---|---|
| M26-FR82 | Basic team collaboration and standard role management remain core. |
| M26-FR83 | Custom roles, advanced approvals and enterprise governance may be premium under M27. |
| M26-FR84 | Additional team seats may be monetized; exact limits and pricing remain undecided. |
| M26-FR85 | Enterprise integrations, advanced governance and dedicated support may be included in future enterprise plans. |

## Acceptance criteria

- **M26-AC01:** A multi-workspace user cannot access unauthorized cross-workspace records.
- **M26-AC02:** Invitation recipients cannot modify their assigned role or grant themselves additional access.
- **M26-AC03:** Resource-level permissions restrict access to assigned campaigns, clients and resources.
- **M26-AC04:** Agency delegation cannot exceed client-granted permissions.
- **M26-AC05:** Maker-checker prevents prohibited self-approval.
- **M26-AC06:** Privileged operations enforce applicable MFA and step-up authentication.
- **M26-AC07:** Revocation immediately blocks future access, including applicable sessions, subscriptions and cached resources.
- **M26-AC08:** Approval history and commercial records survive offboarding.
- **M26-AC09:** Ownership transfer requires authorized acceptance and cannot leave a workspace ownerless.
- **M26-AC10:** AI cannot exceed effective permissions or independently grant access.
- **M26-AC11:** Permission changes and approvals produce attributable audit evidence.
- **M26-AC12:** Unauthorized operations are denied at application and database boundaries.

## Implementation boundaries and dependencies

Initial: standard roles, scoped access, Creator/Brand teams, Agency delegation, invitations, privileged MFA, revocation, auditing and basic approvals. Progressive: custom roles, multi-level approvals and access reviews. Future: SSO, SCIM, device/network policies. Enforce server-side and database authorization; frontend visibility is not authorization. Exact role matrix, thresholds, review frequency, seat limits and providers remain open. Dependencies: M02, M11–M14, M22–M25, M27–M30.

**Baseline decision count: 85.**
