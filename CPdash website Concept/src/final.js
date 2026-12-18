import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { portal } from './portal.js';

gsap.registerPlugin(ScrollTrigger);

/*
 * Section 9 — the cinematic bookend. The hero's own Spline portal (same
 * Application, same canvas, same scene file) is moved into this stage. The
 * camera starts inside the light (where the hero's scroll ended) and pulls
 * back out of the doorway, revealing the portal behind the closing statement.
 */
export function initFinal() {
  const section = document.querySelector('.section--final');
  if (!section) return;
  const stage = section.querySelector('#finalScene');

  // Borrow the hero canvas only while Section 9 is (nearly) on screen
  ScrollTrigger.create({
    trigger: '.fn_pin',
    start: 'top bottom',
    end: 'bottom top',
    onEnter: () => portal.enterFinal(stage),
    onEnterBack: () => portal.enterFinal(stage),
    onLeaveBack: () => portal.exitFinal(),
  });

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = window.matchMedia('(max-width: 767px)').matches;
  const REST = { zoom: mobile ? 0.62 : 0.9, py: mobile ? -40 : -14 }; // final framing

  if (reduce) {
    section.classList.add('is-static');
    Object.assign(portal.final, REST);
    return;
  }

  gsap.set('.fn_title .w', { yPercent: 110 });
  gsap.set('.fn_ctas > *', { autoAlpha: 0, y: 30 });
  Object.assign(portal.final, { zoom: 11, px: 0, py: 0 });

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: '.fn_pin', start: 'top 60%', end: 'bottom bottom', scrub: 1.2 },
  });

  // Light from Section 8's page becomes the portal's light, then the camera
  // pulls back out through the doorway (the hero's push-in, reversed).
  tl.to('.fn_whiteout', { autoAlpha: 0, duration: 3, ease: 'power1.in' }, 0.5)
    .to(portal.final, { zoom: REST.zoom, py: REST.py, duration: 9, ease: 'expo.out', onUpdate: () => portal.apply() }, 0)
    .fromTo('.fn_vignette', { autoAlpha: 0 }, { autoAlpha: 1, duration: 4 }, 3)
    .to('.fn_title .w', { yPercent: 0, stagger: 0.7, duration: 3, ease: 'power3.out' }, 5)
    .to('.fn_ctas > *', { autoAlpha: 1, y: 0, stagger: 0.5, duration: 2.5, ease: 'power3.out' }, 8)
    .to({}, { duration: 3 });
}
