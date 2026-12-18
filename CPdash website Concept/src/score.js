import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function maskWords(el) {
  el.innerHTML = el.textContent.trim().split(/\s+/)
    .map((t) => `<span class="mask"><span class="w">${t}</span></span>`).join(' ');
}

function countTo(tl, el, at, dur) {
  const o = { v: 0 };
  const end = +el.dataset.count;
  tl.to(o, { v: end, duration: dur, ease: 'power2.out', onUpdate: () => (el.textContent = Math.round(o.v)) }, at);
}

/* Section 6 — Career Health Score (Stage A) → Skills Passport (Stage B) */
export function initScore() {
  const section = document.querySelector('.section--score');
  if (!section) return;
  section.querySelectorAll('.sc_split').forEach(maskWords);

  const rings = gsap.utils.toArray('.sc_ring', section);
  const toggles = gsap.utils.toArray('.pp_tog', section);

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    section.classList.add('is-static');
    rings.forEach((r) => (r.style.strokeDashoffset = 100 - r.dataset.v));
    section.querySelectorAll('[data-count]').forEach((el) => (el.textContent = el.dataset.count));
    toggles.forEach((t) => t.dataset.on === '1' && t.classList.add('is-on'));
    return;
  }

  const mobile = window.matchMedia('(max-width: 767px)').matches;
  const q = (s) => section.querySelectorAll(s);

  gsap.set(q('.sc_copy .w'), { yPercent: 110 });
  gsap.set(q('.sc_copy .sc_eyebrow, .sc_copy .sc_text'), { autoAlpha: 0, y: 24 });
  gsap.set('.sc_score', { rotationX: 62, rotationZ: -8, scale: 0.78, autoAlpha: 0, transformPerspective: 1400 });
  gsap.set(rings, { strokeDashoffset: 100 });
  gsap.set(q('.sc_dims li'), { autoAlpha: 0, y: 16 });
  gsap.set('.sc_track-card', { autoAlpha: 0, x: 80, rotationY: -18, transformPerspective: 1200 });
  gsap.set('.sc_spark', { strokeDasharray: 1, strokeDashoffset: 1 });
  gsap.set(q('.sc_log li'), { autoAlpha: 0, x: 12 });
  gsap.set('.pp_book', { autoAlpha: 0, yPercent: 45, rotationX: 58, xPercent: -25, transformPerspective: 1800 });
  gsap.set('.pp_cover', { rotationY: 0 });
  gsap.set(q('.pp_stamps li'), { autoAlpha: 0, scale: 1.25, rotation: -6 });
  gsap.set(q('.pp_evidence li'), { autoAlpha: 0, x: 14 });
  gsap.set('.sc_note', { autoAlpha: 0 });

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    // begin while the section is still rising into view, so the portal from
    // Section 5 never opens onto an empty frame
    scrollTrigger: { trigger: section, start: 'top 65%', end: 'bottom bottom', scrub: 1 },
  });

  /* ---- Stage A: Career Health Score ---- */
  tl.to('.sc_copy--a .w', { yPercent: 0, stagger: 0.25, duration: 4, ease: 'power3.out' }, 0)
    .to('.sc_copy--a .sc_eyebrow, .sc_copy--a .sc_text', { autoAlpha: 1, y: 0, stagger: 0.6, duration: 3 }, 0.5)
    .to('.sc_score', { autoAlpha: 1, rotationX: 22, rotationZ: 0, scale: 1, duration: 8, ease: 'power2.out' }, 0)
    .to('.sc_note', { autoAlpha: 1, duration: 2 }, 2);
  rings.forEach((r, i) =>
    tl.to(r, { strokeDashoffset: 100 - r.dataset.v, duration: 7, ease: 'power2.out' }, 3 + i * 0.8));
  countTo(tl, section.querySelector('.sc_num'), 3, 9);
  tl.to(q('.sc_dims li'), { autoAlpha: 1, y: 0, stagger: 0.7, duration: 2 }, 4);
  q('.sc_dims b').forEach((b, i) => countTo(tl, b, 4 + i * 0.7, 5));
  tl.to('.sc_track-card', { autoAlpha: 1, x: 0, rotationY: -10, duration: 5, ease: 'power3.out' }, 8)
    .to('.sc_spark', { strokeDashoffset: 0, duration: 6, ease: 'power1.inOut' }, 9)
    .to(q('.sc_log li'), { autoAlpha: 1, x: 0, stagger: 1, duration: 1.5 }, 9.5)
    .to('.sc_score', { rotationX: 12, rotationY: -8, duration: 8 }, 10)
    .to({}, { duration: 4 });

  /* ---- Transition: score condenses into the passport emblem ---- */
  tl.addLabel('toB')
    .to('.sc_copy--a .w', { yPercent: -110, stagger: 0.15, duration: 3, ease: 'power2.in' }, 'toB')
    .to('.sc_copy--a .sc_eyebrow, .sc_copy--a .sc_text', { autoAlpha: 0, y: -20, duration: 2.5 }, 'toB')
    .to('.sc_track-card', { autoAlpha: 0, x: 60, duration: 3, ease: 'power2.in' }, 'toB')
    .to(q('.sc_dims li'), { autoAlpha: 0, duration: 2 }, 'toB')
    .to('.sc_score', { scale: 0.18, rotationX: 0, rotationY: 0, y: mobile ? '-6vh' : '-4vh', duration: 6, ease: 'power3.inOut' }, 'toB+=1')
    .to('.pp_book', { autoAlpha: 1, yPercent: 0, rotationX: 14, duration: 7, ease: 'power3.out' }, 'toB+=2.5')
    .to('.sc_score', { autoAlpha: 0, duration: 2.5 }, 'toB+=2')
    .to('.sc_copy--b .w', { yPercent: 0, stagger: 0.25, duration: 4, ease: 'power3.out' }, 'toB+=4')
    .to('.sc_copy--b .sc_eyebrow, .sc_copy--b .sc_text', { autoAlpha: 1, y: 0, stagger: 0.6, duration: 3 }, 'toB+=4.5');

  /* ---- Stage B: passport opens ---- */
  tl.addLabel('open', '>+1')
    .to('.pp_cover', { rotationY: -178, duration: 7, ease: 'power2.inOut' }, 'open')
    .to('.pp_book', { xPercent: 0, rotationX: 8, rotationY: mobile ? 0 : -6, duration: 7, ease: 'power2.inOut' }, 'open')
    .to(q('.pp_stamps li'), { autoAlpha: 1, scale: 1, rotation: 0, stagger: 1.1, duration: 1.6, ease: 'back.out(2)' }, 'open+=5')
    .to(q('.pp_evidence li'), { autoAlpha: 1, x: 0, stagger: 0.8, duration: 1.5 }, 'open+=8');
  toggles.forEach((t, i) => {
    if (t.dataset.on === '1') tl.to(t, { className: 'pp_tog is-on', duration: 0.01 }, `open+=${7 + i * 1.2}`);
  });
  tl.to('.pp_book', { rotationX: 4, rotationY: mobile ? 0 : 4, duration: 8 }, 'open+=7')
    .to({}, { duration: 4 });
}
