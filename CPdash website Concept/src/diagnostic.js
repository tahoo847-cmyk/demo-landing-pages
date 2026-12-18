import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function maskWords(el) {
  el.innerHTML = el.textContent.trim().split(/\s+/)
    .map((t) => `<span class="mask"><span class="w">${t}</span></span>`).join(' ');
}

/* Count-up bound to the scrubbed timeline (works forwards and backwards) */
function counter(tl, panel, at, dur) {
  panel.querySelectorAll('[data-count]').forEach((el) => {
    const o = { v: 0 };
    const end = +el.dataset.count;
    const suf = el.dataset.suffix || '';
    tl.to(o, { v: end, duration: dur, ease: 'power2.out', onUpdate: () => (el.textContent = Math.round(o.v) + suf) }, at);
  });
  const ring = panel.querySelector('.dg_ring, .dg_gauge');
  if (ring) {
    const target = +ring.querySelector('[data-count]').dataset.count;
    tl.to(ring, { '--v': target, duration: dur, ease: 'power2.out' }, at);
  }
  panel.querySelectorAll('.dg_bar-f').forEach((f) =>
    tl.fromTo(f, { scaleX: 0 }, { scaleX: f.dataset.w / 100, duration: dur, ease: 'power2.out' }, at));
}

export function initDiagnostic() {
  const section = document.querySelector('.section--diag');
  if (!section) return;
  section.querySelectorAll('.dg_split').forEach(maskWords);

  const panels = gsap.utils.toArray('.dg_panel', section);
  const steps = gsap.utils.toArray('.dg_steps li', section);

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    section.classList.add('is-static');
    section.querySelectorAll('[data-count]').forEach((el) => (el.textContent = el.dataset.count + (el.dataset.suffix || '')));
    section.querySelectorAll('.dg_ring, .dg_gauge').forEach((r) => r.style.setProperty('--v', r.querySelector('[data-count]').dataset.count));
    section.querySelectorAll('.dg_bar-f').forEach((f) => (f.style.transform = `scaleX(${f.dataset.w / 100})`));
    return;
  }

  const mobile = window.matchMedia('(max-width: 767px)').matches;
  const cvX = (v) => (mobile ? 0 : v);

  gsap.set(section.querySelectorAll('.dg_head .w'), { yPercent: 110 });
  gsap.set(panels, { autoAlpha: 0, x: mobile ? 0 : 80, y: mobile ? 40 : 0 });
  gsap.set('.dg_cv', { rotationX: 58, rotationY: 0, y: '34vh', scale: 1.25, transformPerspective: 1600 });
  gsap.set('.dg_steps, .dg_note', { autoAlpha: 0 });
  gsap.set('.dg_scan', { top: '0%', autoAlpha: 0 });
  gsap.set('.dg_mark, .dg_pin', { autoAlpha: 0, scale: 0.6 });

  const setStep = (i) => steps.forEach((s, k) => s.classList.toggle('is-active', k === i));

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1,
      onUpdate: (st) => {
        const p = st.progress;
        setStep(p < 0.2 ? -1 : p < 0.42 ? 0 : p < 0.62 ? 1 : p < 0.8 ? 2 : 3);
      },
    },
  });

  /* Intro — headline reveal over the oversized CV lying in perspective */
  tl.to('.dg_head .w', { yPercent: 0, stagger: 0.2, duration: 4, ease: 'power3.out' }, 0)
    .to('.dg_cv', { y: '22vh', rotationX: 48, duration: 6 }, 0)
    .to({}, { duration: 3 })
    /* camera lifts: headline leaves, CV stands up and moves left */
    .to('.dg_head', { autoAlpha: 0, y: '-18vh', scale: 0.9, duration: 6, ease: 'power2.in' })
    .to('.dg_cv', { rotationX: 0, rotationY: -16, y: 0, x: cvX('-19vw'), scale: mobile ? 0.62 : 0.92, duration: 9, ease: 'power2.inOut' }, '<')
    .to('.dg_steps, .dg_note', { autoAlpha: 1, duration: 3 }, '<5');

  /* 01 Professional CV Check — scan sweep + ATS markers */
  tl.addLabel('p1')
    .to(panels[0], { autoAlpha: 1, x: 0, y: 0, duration: 4, ease: 'power3.out' }, 'p1')
    .to('.dg_scan', { autoAlpha: 1, duration: 1 }, 'p1')
    .to('.dg_scan', { top: '100%', duration: 9, ease: 'power1.inOut' }, 'p1')
    .to('.dg_mark--ats', { autoAlpha: 1, scale: 1, stagger: 2.6, duration: 1.5, ease: 'back.out' }, 'p1+=2.5');
  counter(tl, panels[0], 'p1+=1', 8);
  tl.to('.dg_scan', { autoAlpha: 0, duration: 1 }, '>')
    .to({}, { duration: 3 })
    .to(panels[0], { autoAlpha: 0, x: mobile ? 0 : -60, duration: 3, ease: 'power2.in' })
    .to('.dg_mark--ats', { autoAlpha: 0, duration: 2 }, '<');

  /* 02 Skill Gap Diagnostics — CV turns, skills block lifts */
  tl.addLabel('p2')
    .to('.dg_cv', { rotationY: 16, x: cvX('-21vw'), duration: 7, ease: 'power2.inOut' }, 'p2-=2')
    .to('.dg_cv-sheet', { className: 'dg_cv-sheet focus-3' }, 'p2')
    .to(panels[1], { autoAlpha: 1, x: 0, y: 0, duration: 4, ease: 'power3.out' }, 'p2')
    .fromTo(panels[1].querySelectorAll('.dg_sk i'), { scaleX: 0 }, { scaleX: 1, stagger: 0.8, duration: 5, ease: 'power2.out' }, 'p2+=1')
    .fromTo(panels[1].querySelectorAll('.dg_sk em'), { autoAlpha: 0 }, { autoAlpha: 1, stagger: 0.8, duration: 2 }, 'p2+=3')
    .to({}, { duration: 4 })
    .to(panels[1], { autoAlpha: 0, x: mobile ? 0 : -60, duration: 3, ease: 'power2.in' });

  /* 03 Profile Health Audit — numbered audit pins */
  tl.addLabel('p3')
    .to('.dg_cv', { rotationY: -8, rotationX: 6, x: cvX('-20vw'), duration: 7, ease: 'power2.inOut' }, 'p3-=2')
    .to('.dg_cv-sheet', { className: 'dg_cv-sheet' }, 'p3')
    .to('.dg_pin', { autoAlpha: 1, scale: 1, stagger: 1.2, duration: 1.5, ease: 'back.out' }, 'p3+=1')
    .to(panels[2], { autoAlpha: 1, x: 0, y: 0, duration: 4, ease: 'power3.out' }, 'p3')
    .from(panels[2].querySelectorAll('.dg_audit li'), { autoAlpha: 0, x: 24, stagger: 0.8, duration: 2 }, 'p3+=1');
  counter(tl, panels[2], 'p3+=4', 5);
  tl.to({}, { duration: 4 })
    .to(panels[2], { autoAlpha: 0, x: mobile ? 0 : -60, duration: 3, ease: 'power2.in' })
    .to('.dg_pin', { autoAlpha: 0, duration: 2 }, '<');

  /* 04 Career Readiness Probability Engine (RAY) — CV recedes, gauge resolves */
  tl.addLabel('p4')
    .to('.dg_cv', { z: -700, rotationY: -24, x: cvX('-30vw'), autoAlpha: 0.22, duration: 8, ease: 'power2.inOut' }, 'p4-=2')
    .to(panels[3], { autoAlpha: 1, x: 0, y: 0, duration: 4, ease: 'power3.out' }, 'p4');
  counter(tl, panels[3], 'p4+=1.5', 7);
  tl.to({}, { duration: 8 });
}
