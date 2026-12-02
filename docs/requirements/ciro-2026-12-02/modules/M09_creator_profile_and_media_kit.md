# M09 — Creator profile and media kit

## 1 December 2026 — approved launch change overlay

**AURA-PILOT-M09:** Provide one stable mobile-friendly public AURA link without login to view. Lead with what the creator makes, who they reach and one strong sample. Include background, growth and engagement, metric source/update time and contact or invite action; formal invitations may require sign-in. Show creator-selected pinned Reels, then latest up to 20 eligible public Reels, timestamps and original Instagram links plus See more on Instagram. Show fewer when fewer exist; keep lightweight. Allow individual Reel/field hiding and unpublishing. Refresh supported metrics; label stale, unavailable and self-reported data. Never expose private audit notes or unpublished metrics. Revoked, hidden or removed content must disappear after refresh; unpublishing removes public access.

**Pilot acceptance:** Logged-out Brand can open profile, understand fit, open original Reel and find enquiry; hidden, revoked and unpublished items stay private.

This overlay takes precedence for initial launch sequencing and visible experience. The baseline below remains intact; gate rather than delete later capabilities. No implementation or test completion is claimed.

Status: business requirements approved; implementation details proposed.

## Functional requirements

- **M09-F01** Dedicated shareable creator website with profile, portfolio, services and media kit.
- **M09-F02** Personalized username and unique URL.
- **M09-F03** Approved themes, cover images, section ordering and featured content.
- **M09-F04** Below 100: private profile and eligible direct sharing; standard influencer discovery restricted.
- **M09-F05** Open, limited or unavailable with optional availability dates.
- **M09-F06** AURA-mediated enquiries; login required; M14 verified Brand outreach required.
- **M09-F07** Organic, genuine commercial work, UGC samples, speculative work and case studies.
- **M09-F08** Label speculative/self-initiated work explicitly.
- **M09-F09** Uploads, permitted links and selected Content Studio records.
- **M09-F10** Optional portfolio metrics with source, date and permissions.
- **M09-F11** Case studies with objectives, approach, contribution, deliverables and supported outcomes.
- **M09-F12** Item-level private/public/restricted visibility and featured status.
- **M09-F13** Media kits populate selected profile data with AI assistance and editing.
- **M09-F14** Shareable web, PDF and QR.
- **M09-F15** Multiple audience-, industry- and service-specific kits.
- **M09-F16** Approved live sections and fixed snapshots.
- **M09-F17** Public, restricted and expiring links with revocation.
- **M09-F18** Multiple professional templates and editable sections.
- **M09-F19** Subtle Created with AURA branding; removal potentially premium.
- **M09-F20** Optional rates, ranges, packages and quote-on-request services.
- **M09-F21** Rates private by default with authorized sharing.
- **M09-F22** Independent UGC services and eligibility.
- **M09-F23** Packages with deliverables, indicative compensation and configurable terms.
- **M09-F24** Optional rates/terms in media kits, restricted where appropriate.
- **M09-F25** External experience self-reported with optional evidence and provenance.
- **M09-F26** Genuine attributable feedback with moderation and disputes.
- **M09-F27** No public composite creator rating.
- **M09-F28** Specific identity, ownership, data provenance and collaboration indicators.
- **M09-F29** AI suggests editable improvements using genuine data.
- **M09-F30** Aggregate profile/kit views, enquiries, link activity and supported conversion analytics.
- **M09-F31** Identifiable Brand visits only with explicit authorization.
- **M09-F32** Private by default; preview, publish/unpublish with eligibility checks.
- **M09-F33** Future custom domains subject to validation.
- **M09-F34** Core profile, portfolio and basic kit free; advanced designs/capacity potentially premium.

## User journey
Build identity → portfolio/services → customize → create kit → review visibility → publish/share → receive verified commercial enquiries → analyze.

## Logical data entities
Profile projection, portfolio item, case study, service, rate card, package, media kit/version/section/share grant, availability, testimonial, view event.

## Proposed screen inventory
`/creator/profile`, `/profile/edit`, `/profile/appearance`, `/profile/preview`, `/profile/completeness`, `/creator/[username]` public, `/creator/portfolio`, `/portfolio/new`, `/portfolio/[id]`, `/creator/media-kit`, `/media-kit/new`, `/media-kit/[id]/edit`, `/media-kit/[id]/share`, `/media-kit/[id]/history`, `/kit/[slug]`, `/creator/services`, `/creator/rates`, `/rates/packages`, `/profile/experience`, `/profile/reviews`, `/profile/verification`, `/profile/privacy`, `/profile/optimize`, `/profile/analytics`, `/profile/availability` (creator-relative paths).

## Business rules and security
Separate private, public, discovery and restricted kit projections. Hosted snapshots enforce current privacy/revocation. Downloaded copies cannot be recalled. No fabricated experience/testimonials; rates not contracts.

## Acceptance and negative tests
- M09-AC01: Profiles private until publication; direct URL cannot bypass restrictions.
- M09-AC02: Item-level permissions respected in kits and exports.
- M09-AC03: Expired/revoked links deny access; QR resolves to correct grant.
- M09-AC04: Sample work labelled; specific verification claims only.
- M09-AC05: Brand outreach requires verification; analytics protect visitor identity.
- M09-AC06: Unpublishing removes authorized discovery/public access.

## Outstanding decisions / dependencies
Username rules, templates, storage, link expiry, PDF architecture and analytics retention pending.

## Implementation — 2 December 2026

AURA-PILOT-M09 — In progress: existing anonymous public projection now leads with explicitly featured, published work when the portfolio section is visible. Selected public Instagram Reels are pinned-first, limited to 20, with original links and an Instagram continuation from the published account. Existing per-item/section hiding and publication controls remain authoritative; private review tables are never queried by the public renderer. Automated latest-Reel sync, source timestamps and refreshed performance metrics remain M05 dependencies; the UI calls this selected work, not a live synced feed.
