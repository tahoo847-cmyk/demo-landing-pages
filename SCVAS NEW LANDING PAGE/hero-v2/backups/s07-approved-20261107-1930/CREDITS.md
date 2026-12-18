# Credits & licensing

## 3D model

**"Building Modern Glass"** by **overfota1988**
Source: https://sketchfab.com/3d-models/building-modern-glass-1f79bf7c0d2c4d55b9958596543411a8
Author profile: https://sketchfab.com/overfota1988
License: **Creative Commons Attribution 4.0 (CC BY 4.0)** — https://creativecommons.org/licenses/by/4.0/

Verified via the Sketchfab public API on 2026-11-07: license "CC Attribution",
downloadable, 25,222 vertices / 47,332 faces, 21 materials, 0 textures, no animation.

Original download (glTF, as received from Sketchfab, incl. license.txt):
`assets-src/sketchfab-building-modern-glass/`

What the model contains: glass curtain walls, mullions, composite façade
panels, floors, roofs, interior walls, doors, a staircase (treads/risers,
supports) and glass balustrades. It has no textures, furniture, planting or
light fixtures.

Changes made for this website:
- Optimized with gltf-transform (dedup, weld, prune, meshopt compression;
  no simplification) → `public/models/building-modern-glass.glb` (3.52 MB → 626 KB).
- All 21 original grey materials replaced at runtime by name: transparent
  reflective glass, dark anodized metal frames, luminous warm ceilings.
- Scaled, rotated and placed in the scene.

Created for the website, not part of the model: warm interior point lights,
reflective water, light spill on the water, sky arc, atmosphere and fog.

Attribution is shown in the hero (bottom-right credit line), as required by
CC BY 4.0.

## Brand

SCAS Advisory logo retrieved from https://www.scasadvisory.com/ (official
asset). The reversed (white-text) variant on dark backgrounds keeps the
official mark colours; only the wordmark is rendered white for contrast.

## Fonts

Manrope — SIL Open Font License 1.1 (via @fontsource-variable/manrope).

## Section 02 — Three Pillars

No external assets. The three 3D compositions (operating-model layers,
transformation phases, intelligence surface) are procedural geometry written
for this project. Sketchfab was considered; abstract structural diagrams are
better served by controllable primitives than by downloaded objects, so no
model was added.

Motion reference: https://reify.framer.ai/ — behaviour studied visually
(notes and captures in assets-src/reify-study/, not shipped). No Reify code,
imagery or fonts are used.

## Section 03 — Our Expertise

No external assets and no 3D. Service visuals are original duotone plates
generated for this project (public/expertise/*.webp, created by the main
project's scripts/plates generator) plus an inline SVG composition.
Design-language reference: Reify's "Essential Features" section, studied
visually (assets-src/reify-study/features-*). No Reify code or assets used.

## Section 04 — Data, Analytics & AI (Intelligence Engine)

No external assets. Sketchfab was searched on 2026-11-07 (downloadable models:
"data center server rack", "glass layers abstract", "data visualization
structure", "circuit core abstract"). Results were literal server racks,
protein models or NonCommercial-licensed items — none relevant or suitable —
so the engine is procedural Three.js geometry written for this project.
Design-language reference: Reify's "AI Budgeting Tools" section, studied
visually (assets-src/reify-study/ai-*). No Reify code or assets used.

## Section 05 — Risk, Governance & Regulatory (Governance Framework)

No external assets and no additional WebGL canvas: the framework is built from
CSS 3D cuboids (six faces each), gradients and custom-property lighting.
Design-language reference: Reify's "Advanced Security" section, studied
visually (assets-src/reify-study/sec-*). The shield/padlock motif was not used.

## Section 06 — Industries We Serve (photography)

Four photographs from Unsplash, each verified on its photo page on 2026-11-07
as "Free to use under the Unsplash License" (free commercial and
non-commercial use, no permission needed; attribution appreciated but not
required — https://unsplash.com/license). Unsplash+ (paid) images were
excluded at search time. No 3D model and no WebGL canvas were added.

| Industry | File | Photo | Photographer |
|---|---|---|---|
| Insurance | public/industries/insurance.webp | https://unsplash.com/photos/7xKmidpErYE — "Symmetrical building atrium with a glass skylight, looking upwards" | Intricate Explorer (@intricateexplorer) |
| Reinsurance | public/industries/reinsurance.webp | https://unsplash.com/photos/7jya7iDFGtY — "A view of the city of london at dusk" | Leo (@ocuole) |
| Insurance Broking | public/industries/broking.webp | https://unsplash.com/photos/io5clS15h9Q — "A tall glass building" | Egor Komarov (@egorkomarov) |
| Regulated Financial Services | public/industries/regulated.webp | https://unsplash.com/photos/QZFmcIYwpmE — "Grand neoclassical building with columns at night" | Abdelghani Sad djaballah (@abdelghani_djaballah) |

Originals (2400 px JPEG, as downloaded): `assets-src/unsplash-industries/`.
Changes: resized to 1600 px, graded toward the SCAS navy palette
(scripts/grade-industries.mjs), WebP-encoded (104–177 KB each).

The photographs are generic architecture used as mood imagery. They do not
depict SCAS offices, SCAS clients or SCAS projects, and the page does not
caption them as such. No logos or company names are visible in the crops.
Design-language reference: Reify's "Diversify Your Portfolio" section, studied
visually (assets-src/reify-study/port-*). No Reify code, imagery or content used.

## Section 07 — Experience & Leadership

No external assets, no WebGL. The leadership plate is a typographic
composition (monogram, name, title).

Portrait: NOT INCLUDED — pending approval. Checked on 2026-11-07:
- scasadvisory.com (home, /about, /work, /contact) names no individual and
  carries no portrait (the only photograph is a generic stock image).
- linkedin.com/in/sameerchougule/ requires sign-in; it was not accessed, and
  a LinkedIn profile photo is not licensed for reuse on this website.
- No image was taken from a name search (an unrelated public figure shares
  the name). No AI likeness was generated.
To add an approved portrait: place it in public/leadership/ and set
`PORTRAIT` in src/components/LeadershipSection.jsx.

Content provenance:
- Name, title ("Founder & Principal Consultant"), "20+ Years of Experience"
  and principle texts: as supplied in the Stage 07 brief. The title could not
  be independently verified from public SCAS sources — confirm before launch.
- "20+" is presented as Sameer's professional experience (labelled
  "Professional Experience"), not as SCAS Advisory's operating history.
- "Clarity / Discipline / Outcomes": matches scasadvisory.com/work
  ("Engagement Principles").
- "Dubai · Middle East · Global Markets": scasadvisory.com/contact ("Our office
  Dubai, United Arab Emirates — Serving Middle East & Global Clients") and
  /work ("across the Middle East and global markets").
- CTA links to https://www.linkedin.com/in/sameerchougule/ as specified.
Design-language reference: Reify's "Trusted by Industry Leaders" (luminous
hairline grid) and "Leadership Endorsements" (tall portrait card) sections,
studied visually (assets-src/reify-study/trust-*, lead-*). No testimonials,
endorsements, logos or statistics were reproduced.

## Shared corrections log

- Stage 04: hero canvas skips render requests while off screen
  (src/motion.js `heroVisible`, src/App.jsx IntersectionObserver).
- Stage 05: Section 02 entrance now scales the card's inner wrapper so the
  pinned timeline is the sole owner of the card's `scale` (fixes pillar 01
  staying oversized when the section is passed by a fast/jump scroll).
