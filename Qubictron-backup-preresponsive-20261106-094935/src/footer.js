import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// ---------- Footer: cinematic hand-off from the Section 03 terminal ----------
// The footer is a normal-flow block after #network, so it rises over the fixed 3D scene by plain scrolling
// (no pinning). Section 03's progress already reaches 1 exactly where this begins (#network 'bottom bottom'
// = #footer 'top bottom'), so the 3D timeline is untouched. One scrubbed timeline drives everything as a
// pure function of scroll position: forward and backward play the same frames.
//   0.00-0.55  veil fades the 3D scene + overlays to midnight navy (the footer's own top edge is a gradient)
//   0.00-1.00  glow + wave layers drift up at different rates (parallax), waves fade in from 0.15
//   0.28-0.72  headline lines rise out of their masks
//   0.42-0.84  eyebrow, supporting text, CTAs, info row fade up
//   0.50-1.00  QUBICTRON wordmark emerges from the bottom
export function initFooter() {
  const root = document.getElementById('footer');
  const q = (s) => [...root.querySelectorAll(s)];
  const veil = document.getElementById('ft-veil');
  const [waveA, waveB] = q('.ft-waves g');

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom bottom', scrub: 0.6 }
  });
  tl.fromTo(veil, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.55, ease: 'power1.inOut' }, 0)
    .fromTo(q('.ft-glow'), { yPercent: 30 }, { yPercent: 0, duration: 1 }, 0)
    .fromTo(waveA, { y: 150, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.85, ease: 'power2.out' }, 0.15)
    .fromTo(waveB, { y: 70, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.85, ease: 'power2.out' }, 0.15)
    .fromTo(q('[data-ft-mask]'), { yPercent: 112 }, { yPercent: 0, duration: 0.36, ease: 'power3.out', stagger: 0.08 }, 0.28)
    .fromTo(q('[data-ft-fade]'), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power2.out', stagger: 0.04 }, 0.42)
    .fromTo(q('[data-ft-mark]'), { autoAlpha: 0, yPercent: 38 }, { autoAlpha: 1, yPercent: 0, duration: 0.5, ease: 'power2.out' }, 0.5);

  // Once the veil is fully opaque the 3D scene is invisible: main.js skips rendering it.
  return { covered: () => tl.progress() >= 0.56 };
}
