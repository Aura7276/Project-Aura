# M27 — Monetization and Subscriptions

**Status:** Business decisions approved; implementation unverified.

**Provenance:** Approved conversation decision baseline; wording condensed without intentional scope changes.

## Functional requirements

### Monetization foundation

| ID | Requirement |
|---|---|
| M27-FR01 | Freemium SaaS with optional subscriptions and usage-based add-ons. |
| M27-FR02 | Initially free to get started; introduce monetization after product validation. |
| M27-FR03 | Brand and Agency subscriptions are primary revenue sources. |
| M27-FR04 | Creator premium subscriptions and advanced AI are secondary sources. |
| M27-FR05 | Core marketplace participation remains free for Creators. |
| M27-FR06 | No fees for applying to legitimate campaigns. |
| M27-FR07 | No commission initially on manually recorded external Creator payments. |
| M27-FR08 | Subscriptions belong to the applicable workspace, not universal identity-wide access. |

### Creator subscription plans

| ID | Requirement |
|---|---|
| M27-FR09 | Permanent free Creator plan with meaningful growth and collaboration functionality. |
| M27-FR10 | Optional Creator Pro subscription. |
| M27-FR11 | Core social account management including approved initial 10-account limit remains free. |
| M27-FR12 | Core analytics and manual observations remain free. |
| M27-FR13 | Advanced intelligence, expanded history and specialized reports may be premium. |
| M27-FR14 | Limited free AI Growth Assistant usage with larger paid allowances and advanced capabilities. |
| M27-FR15 | Core idea capture, planning and calendar remain free. |
| M27-FR16 | Basic public profile, portfolio and media kit remain free. |
| M27-FR17 | Advanced media-kit customization, custom domains and optional removal of AURA branding may be premium. |
| M27-FR18 | Core applications, negotiations, collaborations, invoices and external earnings tracking remain free. |

### Brand subscription plans

| ID | Requirement |
|---|---|
| M27-FR19 | Free Brand onboarding, verification, basic discovery and limited meaningful campaign participation. |
| M27-FR20 | Brand Growth subscription for small and growing businesses. |
| M27-FR21 | Brand Pro for advanced discovery, campaigns, intelligence and team functionality. |
| M27-FR22 | Brand Enterprise custom commercial arrangements. |
| M27-FR23 | Basic Creator discovery accessible; advanced intelligence and filters may be premium. |
| M27-FR24 | Paid plans may increase active-campaign capacity. |
| M27-FR25 | Configurable outreach capacity without weakening anti-spam controls. |
| M27-FR26 | Free introductory Brand AI allowance with expanded paid usage. |
| M27-FR27 | Core budget, commitment and external expenditure tracking remains free. |
| M27-FR28 | Advanced reporting, approvals, integrations and governance may be premium. |

### Agency and Enterprise monetization

| ID | Requirement |
|---|---|
| M27-FR29 | Basic Agency onboarding, verification and limited authorized client management. |
| M27-FR30 | Agency Pro subscription for multi-client relationships. |
| M27-FR31 | Agency Enterprise custom plans for larger teams and complex operations. |
| M27-FR32 | Paid plans may increase actively managed client workspace count. |
| M27-FR33 | Additional active team seats may be a subscription dimension. |
| M27-FR34 | Advanced authorized cross-client operational reporting may be premium. |
| M27-FR35 | Optional white-label reports and professional client presentations may be premium. |
| M27-FR36 | Support negotiated annual contracts, custom entitlements and authorized billing arrangements. |

### Pricing strategy

| ID | Requirement |
|---|---|
| M27-FR37 | Centrally configurable pricing catalogue; no scattered hardcoded commercial prices. |
| M27-FR38 | Monthly and annual billing plans. |
| M27-FR39 | Configurable annual discounts. |
| M27-FR40 | Optional founding-member pricing with disclosed validity. |
| M27-FR41 | INR-first with future regional and international pricing. |
| M27-FR42 | Versioned prices, effective dates and appropriate advance communication. |
| M27-FR43 | Support explicitly defined grandfathered pricing policies. |
| M27-FR44 | Disclose applicable taxes, discounts, renewal prices and final payable amounts. |

### AI usage and credits

| ID | Requirement |
|---|---|
| M27-FR45 | Centralized allowances across applicable AI services. |
| M27-FR46 | Meaningful introductory and recurring free AI usage. |
| M27-FR47 | Expanded paid allowances and potentially advanced models. |
| M27-FR48 | Configurable credits reflecting operation costs. |
| M27-FR49 | Differentiate lightweight text from costly image, video and analytical operations. |
| M27-FR50 | Optional additional AI credit packs after monetization activation. |
| M27-FR51 | Configurable subscription credit resets and separately disclosed purchased-credit expiry. |
| M27-FR52 | Show consumed, remaining and upcoming reset information. |
| M27-FR53 | Avoid charging credits for unsuccessful operations without usable output. |
| M27-FR54 | Enforce limits, abuse prevention and provider cost controls without unexpected charges. |

### Subscription lifecycle

| ID | Requirement |
|---|---|
| M27-FR55 | Configurable time-limited premium trials. |
| M27-FR56 | Prefer no-card early-acquisition trials subject to abuse controls. |
| M27-FR57 | Explicit upgrade confirmation with transparent billing adjustments. |
| M27-FR58 | Scheduled downgrades normally effective at billing-period end. |
| M27-FR59 | Clearly disclosed recurring renewals through authorized mechanisms. |
| M27-FR60 | Straightforward self-service cancellation. |
| M27-FR61 | Configurable failed-payment grace period and workspace owner notification. |
| M27-FR62 | Restrict applicable premium features on expiry without destroying existing records. |
| M27-FR63 | Expiry cannot invalidate agreements, outstanding payments or legitimate dispute access. |

### Entitlements and usage limits

| ID | Requirement |
|---|---|
| M27-FR64 | Centralized entitlement service across all modules. |
| M27-FR65 | Configurable individual premium capability access. |
| M27-FR66 | Usage entitlements for AI, reports, storage, campaigns and workspace capacity. |
| M27-FR67 | Resource entitlements for seats, clients and approved plan resources. |
| M27-FR68 | Authorized time-limited promotional or contractual overrides with audit evidence. |
| M27-FR69 | Entitlements never replace RBAC, verification, privacy or resource authorization. |
| M27-FR70 | Atomic backend usage enforcement and reliable records. |
| M27-FR71 | Contextual upgrades without excessive pop-ups or manipulation. |

### Billing and payments

| ID | Requirement |
|---|---|
| M27-FR72 | Use authorized third-party payment infrastructure when paid subscriptions launch. |
| M27-FR73 | Provider-independent integration; select provider after commercial and compliance assessment. |
| M27-FR74 | Do not store raw card details, security codes or unnecessary banking credentials. |
| M27-FR75 | Generate applicable invoices, receipts and billing statements. |
| M27-FR76 | Support validated GST and international billing requirements. |
| M27-FR77 | Clearly disclosed refunds, authorized credit notes and billing adjustments. |
| M27-FR78 | Reliable subscription payment records, provider-event validation, reconciliation and audit history. |

### Marketplace monetization

| ID | Requirement |
|---|---|
| M27-FR79 | Evaluate marketplace transaction fees only after marketplace activity and authorized payment infrastructure mature. |
| M27-FR80 | Future clearly labelled paid campaign promotion subject to eligibility. |
| M27-FR81 | Paid Creator subscriptions do not automatically improve organic discovery relevance. |
| M27-FR82 | Future approved tool, professional service and technology partner marketplace. |
| M27-FR83 | Disclosed relevant affiliate referrals without compromising recommendation integrity. |
| M27-FR84 | Future regulated financial services partnerships only; no unapproved lending, insurance or intermediation. |

### Promotions and commercial intelligence

| ID | Requirement |
|---|---|
| M27-FR85 | Configurable promotional codes, campaigns and redemption restrictions. |
| M27-FR86 | Approved referral discounts or premium allowances with abuse prevention. |
| M27-FR87 | Authorized MRR, ARR, churn, conversion, ARPU and subscription analytics. |
| M27-FR88 | Track AI provider costs, workspace usage, plan gross margins and expensive patterns. |
| M27-FR89 | Authorized platform administrators manage plans, prices, entitlements, trials and commercial exceptions. |
| M27-FR90 | Feature flags progressively activate monetization without redesign. |

## Acceptance criteria

- **M27-AC01:** Free Creators retain meaningful approved growth and collaboration functionality.
- **M27-AC02:** Subscriptions cannot expose unauthorized resources or override RBAC.
- **M27-AC03:** Server-side entitlement enforcement cannot be bypassed through direct APIs.
- **M27-AC04:** AI usage accounting remains accurate under concurrency.
- **M27-AC05:** Failed AI operations do not improperly consume credits.
- **M27-AC06:** Expiry does not erase records or invalidate commercial obligations.
- **M27-AC07:** Subscription payment events are authenticated, reconciled and idempotent.
- **M27-AC08:** Upgrade, cancellation and renewal pricing and effective dates are transparent.
- **M27-AC09:** Paid Creator status does not unfairly influence organic ranking.
- **M27-AC10:** Administrative overrides are restricted and audited.
- **M27-AC11:** SaaS billing remains independent from Creator–Brand financial settlement.
- **M27-AC12:** Monetization can be activated progressively using central configuration.

## Implementation boundaries and dependencies

Pricing hypotheses only (not approved final prices): Creator Pro INR 299–599/month; Brand Growth 1,499–2,999; Brand Pro 4,999–9,999; Agency Pro 7,999–19,999; Enterprise custom. Validate willingness to pay and unit economics; do not activate charges or fixed limits without commercial approval. Build infrastructure now; activate paid restrictions after validation. No AURA custody or settlement of Creator–Brand funds in initial scope. Agency plan never overrides client delegation. Dependencies: M07, M13, M20, M22–M26, M28–M30.

**Baseline decision count: 90.**
