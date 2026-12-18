# Reify card showcase — observed behaviour (captured 2026-11-07, 1440×900)

Screenshots in this folder: intro-*ms.png (entrance), scroll-*.png (scroll positions), hover-plus.png.

1. **Entrance (top of page):** a single card stands upright, rotated in 3D perspective
   (portrait orientation, tilted), rising out of a glossy wave behind the headline.
2. **Scroll 0→~700px:** the card rotates down to flat landscape, centred on screen
   (~360×225 px at 1440 wide ≈ 25% width, ~1.6:1). Headline scrolls away; stage is pinned.
3. **~700→1200px:** two more cards slide out *from behind* the centre card to the left and
   right — they overlap the centre card mid-move, then settle into an evenly spaced row.
4. **~1200→1500px:** each card's accent-coloured details tab (drawer) slides down from
   beneath the card, revealing a bulleted description; a pill CTA appears centred below.
5. **After ~1500px:** the pinned stage releases and the row scrolls up naturally.

Visual language: pure black ground, one accent colour (lime) used for borders, tier label
and drawer fill; cards are dark gradient glass with a 1px accent border and rounded corners;
wide-tracked display type; generous empty space; no rotation once flat; all motion is
scroll-scrubbed and reverses cleanly.

SCAS mapping: cards → dark glass panels each holding a live 3D composition; drawer →
supporting text in SCAS cyan; lime → SCAS cyan/electric blue; the single "fan-out" beat is
extended into three focus states (one per pillar) before settling into the same closing row.
No Reify code or assets are used.
