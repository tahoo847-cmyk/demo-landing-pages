import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/*
 * Section 5 — a camera dolly through four depth "stations".
 * Layers live at fixed Z depths; scroll moves the camera forward and each
 * layer's transform/opacity is derived from its distance to the lens.
 */
export function initTransform() {
  const section = document.querySelector('.section--transform');
  if (!section) return;

  // Reveal order on approach: headline first, then imagery, then copy/quotes
  const FADE_IN = { word: [-2700, -1500], img: [-2300, -1200], copy: [-950, -300] };
  const layers = gsap.utils.toArray('.tf_layer', section).map((el) => ({
    el,
    z: +el.dataset.z,
    x: +el.dataset.x,
    y: +el.dataset.y,
    st: +el.dataset.st,
    fade: el.classList.contains('tf_word') ? FADE_IN.word : el.classList.contains('tf_img') ? FADE_IN.img : FADE_IN.copy,
  }));
  const railItems = gsap.utils.toArray('.tf_rail li', section);
  const railFill = section.querySelector('.tf_rail-fill');

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    section.classList.add('is-static');
    return;
  }

  const mobile = window.matchMedia('(max-width: 767px)').matches;
  const FRAME = 300; // camera dwells this far in front of each station's headline
  const END_Z = 7200 - FRAME + 120; // slight push-in on the last station before the portal
  const cam = { z: -1700 }; // starts back, so "Understand" arrives from depth

  let lastStation = -1;
  function render() {
    for (const l of layers) {
      const rel = l.z + cam.z; // distance in front of camera (negative = far)
      let o;
      const [f0, f1] = l.fade;
      if (rel < f0) o = 0;
      else if (rel < f1) o = ((rel - f0) / (f1 - f0)) * (l.st === lastStation || l.fade !== FADE_IN.word ? 1 : 0.35);
      else if (rel < 60) o = 1;
      else if (rel < 420) o = 1 - (rel - 60) / 360;
      else o = 0;
      const hidden = o <= 0.001;
      l.el.style.visibility = hidden ? 'hidden' : 'visible';
      if (hidden) continue;
      const xs = mobile ? l.x * 0.25 : l.x;
      l.el.style.opacity = o.toFixed(3);
      l.el.style.transform = `translate(-50%, -50%) translate3d(${xs}vw, ${l.y}vh, ${rel.toFixed(1)}px)`;
    }
    const station = Math.max(0, Math.min(3, Math.round((cam.z + FRAME) / 2400)));
    if (station !== lastStation) {
      railItems.forEach((li, i) => li.classList.toggle('is-active', i === station));
      lastStation = station;
    }
    railFill.style.transform = `scaleY(${gsap.utils.clamp(0, 1, (cam.z + 1700) / (END_Z + 1700))})`;
  }

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 1.2 },
  });

  // Camera dolly with a short dwell at each station (ease in/out per leg)
  const stops = [0 - FRAME, 2400 - FRAME, 4800 - FRAME, 7200 - FRAME, END_Z];
  tl.to(cam, { z: stops[0], duration: 6, ease: 'power2.out', onUpdate: render });
  for (let i = 1; i < stops.length; i++) {
    tl.to({}, { duration: i === stops.length - 1 ? 1 : 3 }); // dwell
    tl.to(cam, { z: stops[i], duration: i === stops.length - 1 ? 3 : 8, ease: 'power2.inOut', onUpdate: render });
  }
  // Slight drift of the whole world for parallax (camera sway)
  tl.fromTo('.tf_world', { rotationY: -4, rotationX: 2 }, { rotationY: 4, rotationX: -2, duration: tl.duration() }, 0);

  // Exit: arch-shaped portal opens into the dark Score section (echo of the hero)
  tl.set('.tf_portal', { autoAlpha: 1 }, '+=2').fromTo(
    '.tf_portal',
    { clipPath: 'inset(46% 47% 0% 47% round 999px 999px 0px 0px)' },
    { clipPath: 'inset(0% 0% 0% 0% round 0px 0px 0px 0px)', duration: 7, ease: 'power2.in' },
    '<'
  );
  tl.to('.tf_kicker, .tf_rail', { autoAlpha: 0, duration: 3 }, '<');

  render();
}
