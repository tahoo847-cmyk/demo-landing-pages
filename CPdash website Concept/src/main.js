import { Application } from '@splinetool/runtime';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initCompanions } from './companions.js';
import { initJourney } from './journey.js';
import { initDiagnostic } from './diagnostic.js';
import { initTransform } from './transform.js';
import { initScore } from './score.js';
import { initEcosystem } from './ecosystem.js';
import { initVision } from './vision.js';
import { initFinal } from './final.js';
import { portal } from './portal.js';

gsap.registerPlugin(ScrollTrigger);

const SCENE_URL = 'https://prod.spline.design/I1PiQWjhMk-au-QK/scene.splinecode';
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

document.body.classList.add('is-loading');
history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

/* ---------- split helper for .split-words paragraphs ---------- */
document.querySelectorAll('.split-words').forEach((el) => {
  el.innerHTML = el.innerHTML
    .split(/(<br\s*\/?>)/i)
    .map((part) =>
      /^<br/i.test(part)
        ? part
        : part.split(/(\s+)/).map((t) => (t.trim() ? `<span class="mask"><span class="w">${t}</span></span>` : t)).join('')
    )
    .join('');
});

const q = (s) => document.querySelectorAll(s);
const headingWords = q('.hero_heading .w');
const sideWords = q('.hero_side .w');
const bottomWords = q('.hero_bottom .w');
const cta = document.querySelector('.hero_cta');

/* ---------- Loader ---------- */
const progressEl = document.getElementById('loaderProgress');
const loaderTl = gsap.timeline();
gsap.set('.loader_word', { yPercent: 110 });
loaderTl.to('.loader_word', { yPercent: 0, duration: 1.1, stagger: 0.12, ease: 'expo.out' });
let fakeProgress = { v: 0 };
const progressTween = gsap.to(fakeProgress, {
  v: 85, duration: 4, ease: 'power1.out',
  onUpdate: () => (progressEl.style.width = fakeProgress.v + '%'),
});

/* Hide hero text until intro */
gsap.set([headingWords, sideWords, bottomWords], { yPercent: 110 });
gsap.set(cta, { autoAlpha: 0, y: 20 });

/* ---------- Spline ---------- */
const canvas = document.getElementById('splineCanvas');
const app = new Application(canvas);
if (import.meta.env.DEV) window.__app = app;
let cam = null;
const CAM_START = { x: -32, y: 107 };
const camState = { x: CAM_START.x, y: CAM_START.y, zoom: 0.82, px: 0, py: 0 };

// Portrait screens: zoom in so the portal keeps its presence
let baseZoom = 1;
const computeBaseZoom = () => (baseZoom = Math.min(1.8, Math.max(1, 0.8 / (innerWidth / innerHeight))));
computeBaseZoom();
window.addEventListener('resize', () => { computeBaseZoom(); applyCamera(); });

function applyCamera() {
  if (!cam) return;
  // Scene camera is orthographic: 'dolly' = zoom, parallax = pan (scaled by zoom)
  if (portal.mode === 'final') {
    // Section 9 borrows this same scene; its framing is driven by portal.final
    const f = portal.final;
    cam.position.x = CAM_START.x + f.px / f.zoom;
    cam.position.y = CAM_START.y + f.py / f.zoom;
    cam.zoom = f.zoom * baseZoom;
  } else {
    cam.position.x = camState.x + camState.px / camState.zoom;
    cam.position.y = camState.y + camState.py / camState.zoom;
    cam.zoom = camState.zoom * baseZoom;
  }
  cam.updateProjectionMatrix?.();
  app.requestRender?.();
}
Object.assign(portal, { app, canvas, home: document.getElementById('heroScene'), apply: applyCamera });

app
  .load(SCENE_URL)
  .then(() => {
    cam = app._camera;
    if (cam) {
      CAM_START.x = cam.position.x;
      CAM_START.y = cam.position.y;
      camState.x = CAM_START.x;
      camState.y = CAM_START.y;
    }
    applyCamera();
    // Disable Spline orbit / zoom so page scroll is never hijacked
    try { app.setZoom?.(1); } catch (e) {}
    if (app._controls) { app._controls.enabled = false; }
    finishLoading();
  })
  .catch((err) => {
    console.error('Spline scene failed to load', err);
    document.getElementById('heroScene').classList.add('is-fallback');
    finishLoading();
  });

// Safety net: never hold visitors on the loader if the 3D scene is slow/unavailable.
// The scene keeps loading in the background and appears when ready.
let loadingFinished = false;
setTimeout(() => { if (!loadingFinished) finishLoading(); }, 12000);

function finishLoading() {
  if (loadingFinished) return;
  loadingFinished = true;
  progressTween.kill();
  gsap.to(fakeProgress, {
    v: 100, duration: 0.4, ease: 'power2.out',
    onUpdate: () => (progressEl.style.width = fakeProgress.v + '%'),
  });
  canvas.blur();
  window.scrollTo(0, 0);
  loaderTl.then(() => {
    const tl = gsap.timeline({ delay: 0.35, onComplete: initScroll });
    tl.to('.loader_word', { yPercent: -110, duration: 0.8, stagger: 0.08, ease: 'expo.in' })
      .to('#loader', { autoAlpha: 0, duration: 0.9, ease: 'power2.inOut' }, '-=0.15')
      .add(() => document.body.classList.remove('is-loading'), '<')
      .to(camState, { zoom: 1, duration: 2.6, ease: 'expo.out', onUpdate: applyCamera }, '<')
      .to(headingWords, { yPercent: 0, duration: 1.4, stagger: 0.12, ease: 'expo.out' }, '<0.25')
      .to(sideWords, { yPercent: 0, duration: 1.1, stagger: 0.08, ease: 'expo.out' }, '<0.35')
      .to(bottomWords, { yPercent: 0, duration: 1.1, stagger: 0.025, ease: 'expo.out' }, '<0.1')
      .to(cta, { autoAlpha: 1, y: 0, duration: 1, ease: 'expo.out' }, '<0.3');
  });
}

/* ---------- Scroll: camera pushes through the portal ---------- */
function initScroll() {
  document.getElementById('loader').remove();
  window.scrollTo(0, 0);
  if (reduceMotion) { initCompanions(); initJourney(); initDiagnostic(); initTransform(); initScore(); initEcosystem(); initVision(); initFinal(); return; }

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: '#hero',
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1.2,
    },
  });

  // Typography exits first (matches reference: heading masks up, side labels drop away)
  tl.to(sideWords, { yPercent: -110, duration: 0.12, stagger: 0.02, ease: 'power2.in' }, 0.02)
    .to(headingWords, { yPercent: -110, duration: 0.2, stagger: 0.04, ease: 'power2.in' }, 0.12)
    // Camera dolly through the arch into the light
    .to(camState, { zoom: 11, y: CAM_START.y + 10, duration: 0.9, ease: 'expo.in', onUpdate: applyCamera }, 0)
    .to([bottomWords, cta], { autoAlpha: 0, duration: 0.12, ease: 'power1.in' }, 0.55)
    .to('#heroFlash', { opacity: 1, duration: 0.18, ease: 'power2.in' }, 0.78)
    .to({}, { duration: 0.04 });

  // Mouse parallax (subtle, desktop only)
  if (window.matchMedia('(pointer: fine)').matches) {
    const px = gsap.quickTo(camState, 'px', { duration: 1.4, ease: 'power3.out', onUpdate: applyCamera });
    const py = gsap.quickTo(camState, 'py', { duration: 1.4, ease: 'power3.out', onUpdate: applyCamera });
    window.addEventListener('pointermove', (e) => {
      px((e.clientX / innerWidth - 0.5) * 40);
      py(-(e.clientY / innerHeight - 0.5) * 20);
    });
  }

  // Pause rendering when hero is off-screen
  ScrollTrigger.create({
    trigger: '#hero',
    start: 'top bottom',
    end: 'bottom top',
    onLeave: () => app.stop?.(),
    onEnterBack: () => app.play?.(),
  });

  // Section 2 (AI companions) — scroll scene starts once the hero is ready
  [initCompanions, initJourney, initDiagnostic, initTransform, initScore, initEcosystem, initVision, initFinal].forEach((fn) => {
    try { fn(); } catch (err) { console.error(`[${fn.name}]`, err); }
  });
  ScrollTrigger.refresh();
}
