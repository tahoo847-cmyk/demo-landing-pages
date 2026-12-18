import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function maskWords(el) {
  el.innerHTML = el.textContent.trim().split(/\s+/)
    .map((t) => `<span class="mask"><span class="w">${t}</span></span>`).join(' ');
}

/*
 * Section 7 — a spatial map (larger than the viewport). The "camera" pans and
 * zooms across it: overview → Candidates → Talent Partners → Community → overview.
 */
export function initEcosystem() {
  const section = document.querySelector('.section--eco');
  if (!section) return;
  section.querySelectorAll('.eco_split').forEach(maskWords);

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    section.classList.add('is-static');
    return;
  }

  const map = section.querySelector('.eco_map');
  const mobile = window.matchMedia('(max-width: 767px)').matches;
  const copies = gsap.utils.toArray('.eco_copy', section);
  const links = gsap.utils.toArray('.eco_l', section);

  // camera helper: centre map point (fx, fy in %) at screen point (sx, sy in viewport fractions)
  const cam = (fx, fy, s, sx = 0.5, sy = 0.5) => ({
    scale: s,
    x: () => innerWidth * sx - (fx / 100) * map.offsetWidth * s,
    y: () => innerHeight * sy - (fy / 100) * map.offsetHeight * s,
  });
  const focusX = mobile ? 0.5 : 0.68; // keep subject (and its satellites) right of the copy column on desktop
  const focusY = mobile ? 0.28 : 0.5;

  // overview framing: whole network below the headline, never cropped
  const fit = () => Math.min((innerWidth * 0.92) / map.offsetWidth, (innerHeight * 0.64) / map.offsetHeight);
  const FIT_Y = 0.63;
  gsap.set(map, { transformOrigin: '0 0', scale: fit, x: () => innerWidth * 0.5 - 0.5 * map.offsetWidth * fit(), y: () => innerHeight * FIT_Y - 0.5 * map.offsetHeight * fit() });
  gsap.set(links, { strokeDasharray: 1, strokeDashoffset: 1, attr: { pathLength: 1 } });
  gsap.set('.eco_node', { autoAlpha: 0, scale: 0.6 });
  gsap.set('.eco_hub', { autoAlpha: 1, scale: 1 });
  gsap.set(copies.slice(1), { autoAlpha: 0 });
  gsap.set(section.querySelectorAll('.eco_copy .w'), { yPercent: 110 });
  gsap.set(section.querySelectorAll('.eco_copy .eco_eyebrow, .eco_copy .eco_p, .eco_copy .eco_link'), { autoAlpha: 0, y: 20 });

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 1.2, invalidateOnRefresh: true },
  });

  const showCopy = (i, at) => {
    tl.to(copies[i], { autoAlpha: 1, duration: 0.1 }, at)
      .to(copies[i].querySelectorAll('.w'), { yPercent: 0, stagger: 0.15, duration: 3, ease: 'power3.out' }, at)
      .to(copies[i].querySelectorAll('.eco_eyebrow, .eco_p, .eco_link'), { autoAlpha: 1, y: 0, stagger: 0.4, duration: 2.5 }, at + 0.8);
  };
  const hideCopy = (i, at) => {
    tl.to(copies[i].querySelectorAll('.w'), { yPercent: -110, stagger: 0.08, duration: 2.2, ease: 'power2.in' }, at)
      .to(copies[i].querySelectorAll('.eco_eyebrow, .eco_p, .eco_link'), { autoAlpha: 0, y: -16, duration: 2 }, at)
      .to(copies[i], { autoAlpha: 0, duration: 0.1 }, at + 2.4);
  };

  /* 0 — overview: three zones appear around the hub */
  showCopy(0, 0);
  tl.to('.eco_zone', { autoAlpha: 1, scale: 1, stagger: 0.8, duration: 3, ease: 'back.out(1.6)' }, 1)
    .to('.eco_l--cp', { strokeDashoffset: 0, stagger: 0.6, duration: 4 }, 1.5);
  hideCopy(0, 8);

  // left-hand shade keeps lines/nodes from ever crossing the copy column
  tl.fromTo('.eco_shade', { autoAlpha: 0 }, { autoAlpha: 1, duration: 3 }, 9)
    .to('.eco_shade', { autoAlpha: 0, duration: 3 }, 46);

  /* 1 — Candidates */
  tl.to(map, { ...cam(18, 50, mobile ? 1.05 : 1.2, focusX, focusY), duration: 7, ease: 'power2.inOut' }, 8);
  showCopy(1, 12);
  hideCopy(1, 20);

  /* 2 — Talent Partners */
  tl.to(map, { ...cam(mobile ? 84 : 84, 25, mobile ? 0.85 : 0.95, focusX, focusY), duration: 8, ease: 'power2.inOut' }, 20)
    .to('.eco_sub--p', { autoAlpha: 1, scale: 1, stagger: 0.8, duration: 2.5, ease: 'back.out(1.6)' }, 24)
    .to('.eco_l--pt', { strokeDashoffset: 0, stagger: 0.6, duration: 3 }, 24);
  showCopy(2, 24.5);
  hideCopy(2, 33);

  /* 3 — Community Hub */
  tl.to(map, { ...cam(mobile ? 83 : 82, 79, mobile ? 0.85 : 0.95, focusX, focusY), duration: 8, ease: 'power2.inOut' }, 33)
    .to('.eco_sub--c', { autoAlpha: 1, scale: 1, stagger: 0.5, duration: 2.5, ease: 'back.out(1.6)' }, 37)
    .to('.eco_l--cm', { strokeDashoffset: 0, stagger: 0.4, duration: 3 }, 37);
  showCopy(3, 37.5);
  hideCopy(3, 46);

  /* 4 — pull back: everything linked */
  tl.to(map, { scale: fit, x: () => innerWidth * 0.5 - 0.5 * map.offsetWidth * fit(), y: () => innerHeight * FIT_Y - 0.5 * map.offsetHeight * fit(), duration: 8, ease: 'power2.inOut' }, 46)
    .to('.eco_l--x', { strokeDashoffset: 0, stagger: 0.8, duration: 5 }, 49)
    .to('.eco_map', { '--pulse': 1, duration: 4 }, 50);
  showCopy(4, 51);
  tl.to({}, { duration: 6 });
}
