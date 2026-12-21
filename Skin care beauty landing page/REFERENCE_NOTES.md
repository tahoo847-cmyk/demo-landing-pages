# TRIONN reference — observed at 1440×900 (desktop) and 375×812 (mobile), 2026-12-19

Measured in a live browser from the public page (computed styles, element rects, transforms sampled at scroll
positions). No TRIONN source, models, images or fonts were copied. Familjen Grotesk and Martian Mono are SIL OFL
Google fonts; TRIONN's Neue Haas body face is commercial and is replaced by Inter Tight.

## Global
- Lenis smooth scroll + GSAP ScrollTrigger. Dark wrapper `#0C0C0C` (hero + about + vision, 4050px), then light grey→white.
- One fixed full-screen WebGL canvas behind hero/about/vision; 3D object is the centrepiece throughout the dark wrapper.
- Preloader: grey `#C8C8C8`, 130px square frame with “+” corner ticks, logo draws in, three words, 000→100 counter at
  bottom. Exit: a dark rectangle grows from the frame to fill the viewport, then nav → headline → 3D object assemble.

## 01 Hero (0–900)
- H1 Familjen 90px / lh .9 / ls −.06em / #D8D8D8, at x30 y108. Two lines; last word rotates every ~2.5s with
  per-char blur-out / blur-in.
- Two mono (Martian Mono, uppercase ~12.6px) underline CTAs with arrows under the headline, ~227px wide each.
- Bottom-right: two-cell bordered info box (icon + “EST. 2012” | “14+ YEARS…”) + 16px paragraph. Bottom-left circle
  scroll icon. Bottom-centre two-line uppercase hint: “HOLD TO ✸ BLAST / DARE ⚡ TO TOUCH THE LINES”.
- 3D object centred, ~52% of viewport height, tilted; rotates toward pointer; headline tilts on pointer
  (perspective(600px) rotateX/Y). Thin diagonal light lines cross the scene and react to the pointer. Hold = burst.
- Scroll exit: hero DOM scrolls away normally (info box slight parallax); canvas stays fixed; camera dollies in and the
  object breaks into glowing shards that fly past the camera (0→~700px).

## 02 About + Vision (900–4050)
- About: “ABOUT” label x36; H2 Familjen 85.5px / lh 81px / ls −.06em, starts col 2 (x151) with first-line indent
  ~113px; words scrub from 10% to 100% opacity with scroll. Rule with “+” marker, small uppercase 3-line statement
  (left, col 2), paragraph + mono “MORE ABOUT US →” (right). Shards drift behind.
- Vision: pinned for 150vh (pin-spacer 2250px). Top-left (col 2) two-line uppercase statement; giant marquee
  “INSPIRE + INNOVATE + IMPACT” (132px, ls −.08em, uppercase, mix-blend-difference) drifting left with scroll;
  object reassembled, centred, dimmed, behind the words; “✦ FROM IDEA TO OUTCOME.” bottom centre.
- Exit: five full-width light stripes (20vh each) grow from their bottom edges, staggered bottom-first, scrubbed over
  the last ~65% of the pin, covering the dark scene → light section.

## 03 Selected work (pinned 13050px incl. services; work part ≈ 1800px)
- Light gradient. Horizontal track of 50vw columns: [title block] [card] [card] [card] [discover-all block].
- Title block: “Selected work & explorations” (Familjen ~80px, centred) + mono “VIEW ALL PROJECTS →”.
- Each card column: 1px full-height vertical rule at its left edge (with “+” at the top of the first),
  80px side padding, image aspect 670/460 radius 8px, H3 32.4px, small paragraph, mono underlined “EXPLORE PROJECT →”.
- Track translateX ≈ 1.19 × scroll px while pinned (linear). Each card's inner block rises from +550px (at 900vh)
  to 0 with power2.out as its column's left edge travels from 100vw to ~35vw. Reverses exactly on scroll-up.
- Mobile: no pin, vertical stack, horizontal rules between cards; hero stacks CTAs; object smaller.
