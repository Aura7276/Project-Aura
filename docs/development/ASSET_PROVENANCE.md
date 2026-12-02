# Homepage editorial assets

public/images/home/studio.webp is an original AI-generated editorial illustration produced for AURA with the OpenAI image generation tool. The scene depicts fictional creative professionals filming pottery in a studio inspired by Mumbai. No third-party reference photo, model testimonial or actual customer likeness was supplied. Production source exec-d59386e3-9ce2-4113-9864-560ce210abd4.png was resized to 1100 × 1375 and encoded locally as WebP (206278 bytes). Use in the prototype as commissioned generated artwork; owner to review image suitability before launch. Lucide icons and locally packaged fonts retain the Phase 00 dependency licences.

## Central visual asset register

| ID                 | Page and section                 | Intended visual                                    | Dimensions / ratio          | Placeholder or asset reference        | Replacement status                     |
| ------------------ | -------------------------------- | -------------------------------------------------- | --------------------------- | ------------------------------------- | -------------------------------------- |
| creator-hero       | /creators hero                   | Creator at work in their studio                    | 800 × 600 target, fluid 4:3 | VisualSlot, data-asset=creator-hero   | Deferred to visual refinement          |
| creator-kit-avatar | /creators illustrative media kit | Neutral example identity                           | 48 × 48, 1:1                | CSS initials C                        | Neutral default                        |
| home-studio        | Homepage hero                    | Creator filming ceramicist                         | 1100 × 1375, 4:5 source     | public/images/home/studio.webp        | Existing approved asset retained       |
| home-studio-mobile | Homepage mobile hero             | Same studio scene, mobile crop                     | 750 × 536, about 1.4:1      | public/images/home/studio-mobile.avif | Optimized derivative of existing asset |
| brand-hero         | /brands hero                     | Business marketing team preparing a product launch | 800 × 600 target, fluid 4:3 | VisualSlot, data-asset=brand-hero     | Deferred to visual refinement          |
| agency-hero        | /agencies hero                   | Agency team planning client work                   | 800 × 600 target, fluid 4:3 | VisualSlot, data-asset=agency-hero    | Deferred to visual refinement          |

| M03 onboarding | /onboarding/creator/\* | No image slots. Option cards, progress and icons are CSS and text. | n/a | CSS only | No visual asset required |

| M04 Creator Studio | /creator/* | No image slots. Navigation uses Lucide icons, avatars are initials, the trend chart is inline SVG from real observations. | n/a | CSS, SVG and Lucide only | No visual asset required |

## M05

No new images or third-party assets. Icons reuse existing Lucide usage.

## M06

No images, icons or third-party assets were added. Charts are inline SVG drawn from recorded data, each with a data-table alternative.

Account studio print: identity routes on desktop use a decorative responsive 400:460 inline SVG in the identity layout. The intersecting ellipses are a reusable brand treatment. No external source or replacement is required.

## M09

No images were generated, sourced or downloaded. Covers are CSS gradients and inline SVG waves or grids; avatars are initials; portfolio thumbnails are labelled typographic placeholders (16:10) to be replaced by Creator uploads once storage scanning exists. Screenshots in `docs/development/evidence/m09/` show real pages with sample text typed by the test (brand names marked illustrative).

## M10

No images. Category colours use the approved palette; screenshots in `docs/development/evidence/m10/` show real pages with sample text typed by the test.

## M11

No images. Screenshots in `docs/development/evidence/m11/` show real pages with sample text typed by the test.

## M14

No images. The public Brand hero is a CSS gradient; Brand colours are hex values the Brand enters. Screenshots in `docs/development/evidence/m14/` show real pages with sample text typed by the test (business names and numbers are illustrative).

## M12 visual placeholders

| Asset                  | Page / section                        | Intended asset             | Dimensions                                | Placeholder                               | Replacement |
| ---------------------- | ------------------------------------- | -------------------------- | ----------------------------------------- | ----------------------------------------- | ----------- |
| M12-partner-mark       | Collaboration sidebar and list        | Partner identity           | 53 × 53 px / 1:1                          | Initials on neutral tile                  | Deferred    |
| M12-submission-preview | Deliverable detail                    | Authorized submitted media | 16:9 responsive, min-height 190 px mobile | Lucide Film with explicit submission link | Deferred    |
| M12-participant        | Collaboration header and conversation | Participant avatar         | 30 × 30 px / 1:1                          | Initials                                  | Deferred    |

Preview-only names, deliverables and amounts are fictional and labelled. No external media was sourced.

## M13 interface visuals

Client monograms use initials in 35 × 35 px circular slots. Invoice previews use typography and Lucide FileText in responsive document layouts. Cash charts are built from the current ledger records; preview-only data is explicitly fictional. No photography slots or external imagery were added. Replacement status is Deferred.

## M15 dashboard placeholders

| Asset              | Location                   | Intended visual        | Geometry                                  | Placeholder                                    | Replacement  |
| ------------------ | -------------------------- | ---------------------- | ----------------------------------------- | ---------------------------------------------- | ------------ |
| M15-brand-mark     | Sidebar workspace switcher | Brand logo             | 31 × 31 px, square                        | Workspace initial                              | Deferred     |
| M15-account-avatar | Top navigation             | Workspace identity     | 30 × 30 px, circle                        | Workspace initial                              | Deferred     |
| M15-empty-signals  | Home signals empty state   | Observation affordance | Responsive 100 px height, 70 px on mobile | Empty grid and Lucide LineChart; no data marks | Not required |

No image generation or external decorative assets used.

## M17

No images. Screenshots in `docs/development/evidence/m17/` show real pages with sample text typed by the test.

## M18

No images. Screenshots in `docs/development/evidence/m18/` show real pages with sample text typed by the test.

## M19

No images. Screenshots in `docs/development/evidence/m19/` show real pages with sample text typed by the test.

## M22 Finance

No photography or generated decorative assets. Budget utilization uses recorded amounts in responsive CSS bars. Neutral workspace initial uses the shared BrandFrame avatar. Development fixture charts and records are explicitly labelled. No asset substitution is required for financial logic.

| PILOT-M01-REEL | Homepage / audit example | Creator-owned cooking Reel placeholder | Responsive 3:4 desktop, 4:3 mobile | src/features/pilot/landing.tsx .pilot-film | Placeholder; final media deferred |
