import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { SITE, GALLERY, PATHWAYS, RECORD, MANIFESTO } from './content.js';
import { floatingWords } from './components/floatingWords.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp01 = v => Math.min(1, Math.max(0, v));
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// ---------------------------------------------------------------- content
function renderContent() {
  // manifesto words: *word* = italic silver
  $('#floatWords').innerHTML = MANIFESTO.split(' ').map(w => {
    const it = /^\*.*\*$/.test(w);
    return `<span data-word${it ? ' class="i"' : ''}>${w.replace(/\*/g, '')}</span>`;
  }).join(' ');

  $('#pathCols').innerHTML = PATHWAYS.map((p, i) => `
    <div class="path${p.soon ? ' soon' : ''}${i === 0 ? ' is-open' : ''}" data-i="${i}">
      <i class="path__bg" aria-hidden="true" style="background-image:url(/artwork/${p.image}-960.webp)"></i>
      <span class="path__idx label">${String(i + 1).padStart(2, '0')}</span>
      <div class="path__panel" id="path-${p.key}">
        <div>
          <p>${p.text}</p>
          <a class="pill-btn" href="${p.href}" data-scroll ${p.intent ? `data-intent="${p.intent}"` : ''} data-cursor>${p.cta} <span aria-hidden="true">↗</span></a>
        </div>
        <figure class="path__img art" data-kind="stock"><img src="/artwork/${p.image}-960.webp" alt="" width="1200" height="1600" loading="lazy" decoding="async"></figure>
      </div>
      <button class="path__name label" type="button" aria-expanded="${i === 0}" aria-controls="path-${p.key}"><span class="path__label">${p.label}</span><b>${p.title}</b></button>
    </div>`).join('');

  $('#recordList').innerHTML = RECORD.map((r, i) => `<li data-i="${i}"><span>${r.label}</span>${r.count != null ? `<span class="count">( ${r.count} )</span>` : '<span class="count" aria-hidden="true">↗</span>'}</li>`).join('');
  $('#recordStack').innerHTML = RECORD.map(r => `<figure class="art" data-kind="stock"><img src="/artwork/${r.image}-960.webp" alt="" loading="lazy" decoding="async" width="960" height="640"></figure>`).join('');


  $('#workTotal').textContent = String(GALLERY.length);
  $('#wall').innerHTML = GALLERY.map((w, i) => `<li class="reel__item"><button class="wall__btn" type="button" data-i="${i}" data-cursor aria-label="View ${w.title} in full screen"><img src="${w.thumb ?? w.src}" width="${w.w}" height="${w.h}" alt="${w.title}" decoding="async"></button><span class="reel__cap"><span>${String(i + 1).padStart(2, '0')}</span> ${w.title}</span></li>`).join('');
  $('#year').textContent = new Date().getFullYear();
  if (SITE.socials.length) $('#socials').innerHTML = SITE.socials.map(s => `<a href="${s.href}" target="_blank" rel="noopener">${s.label} ↗</a>`).join(' ');
  if (SITE.studioTimeZone) {
    const el = $('#clock'); el.hidden = false;
    const tick = () => { el.textContent = `${SITE.studioLabel} · ${new Intl.DateTimeFormat('en-GB', { timeZone: SITE.studioTimeZone, hour: '2-digit', minute: '2-digit', timeZoneName: 'short' }).format(new Date())}`; };
    tick(); setInterval(tick, 30000);
  }
}

// ---------------------------------------------------------------- smooth scroll
let lenis = null;
function initScroll() {
  if (reduced) return;
  lenis = new Lenis({ autoRaf: false, lerp: 0.085, wheelMultiplier: 0.9 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
}
function scrollToTarget(target) {
  if (lenis) lenis.scrollTo(target, { duration: 1.8, easing: t => 1 - Math.pow(1 - t, 4) });
  else window.scrollTo({ top: typeof target === 'number' ? target : target.getBoundingClientRect().top + scrollY });
}

// ---------------------------------------------------------------- hero: entrance + decorative video (never scroll-driven)
async function heroEntrance() {
  const video = $('#heroVideo'), bar = $('#heroBar');
  // reduced motion: keep the still poster frame
  if (reduced) { video.removeAttribute('autoplay'); video.pause(); video.preload = 'none'; }
  else {
    let inView = true;
    const resume = () => { if (inView && !document.hidden) video.play?.().catch(() => {}); else video.pause(); };
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; resume(); }).observe(document.querySelector('.hero'));
    document.addEventListener('visibilitychange', resume);
    resume();
    gsap.ticker.add(() => { if (video.duration) gsap.set(bar, { scaleX: video.currentTime / video.duration }); });
  }
  if (reduced) return;
  gsap.set('.hero', { autoAlpha: 0 });
  await Promise.race([document.fonts.load('200 1em "Inter"'), new Promise(r => setTimeout(r, 1200))]);
  const lines = SplitText.create('.hero__line', { type: 'chars', mask: 'chars' });
  gsap.set('.hero', { autoAlpha: 1 });
  gsap.timeline({ defaults: { ease: 'expo.out' } })
    .from('.hero__media', { opacity: 0, duration: 2.2, ease: 'power2.out' }, 0)
    .from(lines.chars, { yPercent: 105, duration: 1.4, stagger: 0.03 }, 0.15)
    .from('.hero__sub, .hero__cta, .hero__count, .hero__tags li', { y: 14, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.07 }, 0.9);
}

// ---------------------------------------------------------------- chamber reel: drifts right to left on its own, cards curve away at the edges
function initReel() {
  const reel = $('#reel'), track = $('#wall');
  if (reduced) { reel.classList.add('is-static'); return; }
  track.insertAdjacentHTML('beforeend', track.innerHTML.replace(/<li /g, '<li aria-hidden="true" ').replace(/<button /g, '<button tabindex="-1" '));
  const items = $$('.reel__item', track);
  let x = 0, half = 0, speed = 0, target = 180, W = 0, offs = [];
  const measure = () => { half = track.scrollWidth / 2; W = reel.clientWidth; offs = items.map(el => [el.offsetLeft, el.offsetWidth]); };
  measure(); addEventListener('resize', measure);
  $$('img', track).forEach(i => i.complete || i.addEventListener('load', measure, { once: true }));
  reel.addEventListener('pointerenter', () => { target = 30; });
  reel.addEventListener('pointerleave', () => { target = 180; });
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(reel);
  gsap.ticker.add((t, dt) => {
    if (!visible || $('#lightbox').open) return;
    speed += (target - speed) * 0.05;
    x -= speed * dt / 1000;
    if (x <= -half) x += half;
    track.style.transform = `translate3d(${x}px,0,0)`;
    for (let i = 0; i < items.length; i++) {
      const c = offs[i][0] + offs[i][1] / 2 + x, d = (c - W / 2) / (W / 2);
      if (d < -1.6 || d > 1.6) continue;
      const k = Math.max(-1, Math.min(1, d));
      items[i].style.transform = `perspective(1400px) rotateY(${-k * 16}deg) scale(${1 - Math.abs(k) * 0.06})`;
    }
  });
}

// ---------------------------------------------------------------- cursor + magnetic
function initCursor() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const c = $('#cursor');
  const x = gsap.quickTo(c, 'x', { duration: 0.35, ease: 'power3' });
  const y = gsap.quickTo(c, 'y', { duration: 0.35, ease: 'power3' });
  addEventListener('pointermove', e => { x(e.clientX); y(e.clientY); c.classList.add('is-on'); }, { passive: true });
  document.addEventListener('pointerleave', () => c.classList.remove('is-on'));
  const sel = 'a, button, [data-cursor], .path:not(.is-open), .pills label, input, textarea';
  document.addEventListener('pointerover', e => c.classList.toggle('is-hover', !!e.target.closest(sel)));

  for (const el of $$('.pill-btn, .round')) {
    const mx = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' }), my = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
    el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * 0.25); my((e.clientY - r.top - r.height / 2) * 0.3); });
    el.addEventListener('pointerleave', () => { mx(0); my(0); });
  }
}

// ---------------------------------------------------------------- navigation
function initNav() {
  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-scroll]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (!id?.startsWith('#')) return;
    e.preventDefault();
    if (a.dataset.intent) { const r = $(`.pills input[value="${a.dataset.intent}"]`); if (r) r.checked = true; }
    $('#nav').classList.remove('is-open'); $('#menuBtn').setAttribute('aria-expanded', 'false');
    if (id === '#hero') return scrollToTarget(0);
    scrollToTarget($(id));
  });
  $('#menuBtn').addEventListener('click', () => {
    const open = $('#nav').classList.toggle('is-open');
    $('#menuBtn').setAttribute('aria-expanded', String(open));
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && $('#nav').classList.contains('is-open')) $('#menuBtn').click(); });

  // glass indicator follows the section in view
  const links = $$('#nav > a[href^="#"]'), pill = $('#navPill');
  const setActive = id => {
    let hit = null;
    for (const a of links) { const on = a.getAttribute('href') === id; a.classList.toggle('is-active', on); if (on) hit = a; }
    if (hit) { pill.style.width = hit.offsetWidth + 'px'; pill.style.transform = `translateX(${hit.offsetLeft}px)`; pill.style.opacity = 1; }
    else pill.style.opacity = 0;
  };
  for (const id of ['#hero', '#manifesto', '#sanctuary', '#pathways', '#matrix', '#artist', '#record', '#enquire']) {
    if (!$(id)) continue;
    ScrollTrigger.create({ trigger: id, start: 'top 45%', end: 'bottom 45%', onToggle: t => t.isActive && setActive(id) });
  }
  ScrollTrigger.create({ start: 40, onToggle: t => $('#header').classList.toggle('is-scrolled', t.isActive) });
}

// ---------------------------------------------------------------- forms
function initForms() {
  for (const form of [$('#matrixForm'), $('#enquireForm')]) {
    const msg = $('.form-msg', form);
    form.addEventListener('submit', async e => {
      e.preventDefault();
      msg.className = 'form-msg label';
      if (!form.checkValidity()) {
        const bad = form.querySelector(':invalid');
        msg.textContent = bad?.type === 'email' ? 'Enter a valid email address.' : 'Please fill in the required fields.';
        msg.classList.add('is-error'); bad?.focus(); return;
      }
      if (!SITE.formEndpoint) {
        msg.textContent = 'Form not connected yet: nothing was sent.';
        msg.classList.add('is-error'); return;
      }
      try {
        const res = await fetch(SITE.formEndpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error(res.status);
        form.reset(); msg.textContent = 'Thank you. Your message has been sent.'; msg.classList.add('is-ok');
      } catch {
        msg.textContent = 'Sending failed. Please try again in a moment.'; msg.classList.add('is-error');
      }
    });
  }
}

// ---------------------------------------------------------------- pathways + record
function initPathways() {
  const cols = $$('.path');
  const open = i => cols.forEach((c, k) => { c.classList.toggle('is-open', k === i); $('.path__name', c).setAttribute('aria-expanded', String(k === i)); });
  cols.forEach((c, i) => {
    c.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') open(i); });
    c.addEventListener('click', () => open(i));
    $('.path__name', c).addEventListener('focus', () => open(i));
  });
}
function initRecord() {
  const cards = $$('#recordStack .art'), rows = $$('#recordList li');
  const layout = top => cards.forEach((c, i) => {
    const d = (i - top + cards.length) % cards.length;
    gsap.to(c, { zIndex: cards.length - d, rotate: d === 0 ? 0 : (d % 2 ? -5 : 4) * Math.min(d, 2), x: d === 0 ? 0 : (d % 2 ? -22 : 20), y: d * 6, opacity: d > 2 ? 0 : 1 - d * 0.22, duration: 0.8, ease: 'power3.out' });
  });
  rows.forEach((r, i) => r.addEventListener('pointerenter', () => { rows.forEach(x => x.classList.toggle('is-on', x === r)); layout(i); }));
  layout(0);
}


// ---------------------------------------------------------------- optical matrix lattice (Canvas 2D, procedural)
function matrixLattice(canvas) {
  const g = canvas.getContext('2d');
  let W = 0, H = 0, dpr = 1;
  const size = () => { dpr = Math.min(devicePixelRatio, 2); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * dpr; canvas.height = H * dpr; };
  size(); addEventListener('resize', () => { size(); draw(last); });
  let last = 0;
  function plane(p, dir, alpha) {
    // dir = 1 floor (below the horizon), -1 ceiling (mirrored above)
    const hy = H * 0.62, vx = W / 2, depth = dir > 0 ? H - hy : hy;
    const reach = p;                                     // how far the lattice has drawn outward
    g.lineWidth = 1;
    const cols = 26;
    for (let i = -cols; i <= cols; i++) {
      const d = Math.abs(i) / cols; if (d > reach) continue;
      const x = vx + i * (W / cols) * 1.6;
      g.strokeStyle = `rgba(201,204,216,${alpha * (1 - d * 0.7)})`;
      g.beginPath(); g.moveTo(vx + (x - vx) * 0.02, hy); g.lineTo(x, hy + dir * depth); g.stroke();
    }
    const rows = 16;
    for (let j = 1; j <= rows; j++) {
      const z = j / rows, t = Math.pow(z, 2.2);          // perspective spacing
      if (z > reach * 1.05) continue;
      const y = hy + dir * depth * t;
      const half = (W * 0.02 + W * 1.6 * t) * Math.min(1, reach * 1.2);
      g.strokeStyle = `rgba(201,204,216,${alpha * (0.25 + 0.75 * t)})`;
      g.beginPath(); g.moveTo(vx - half, y); g.lineTo(vx + half, y); g.stroke();
    }
  }
  function draw(p) {
    last = p;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    plane(p, 1, 0.22);
    plane(p, -1, 0.07);
  }
  draw(0);
  return draw;
}

// ---------------------------------------------------------------- scroll choreography
function initChoreography() {

  // 03 · Manifesto, pinned; words rise, then dissolve into the chamber's darkness
  const words = floatingWords($('#floatWords'));
  words.pause();
  ScrollTrigger.create({ trigger: '#manifesto', start: 'top 70%', once: true, onEnter: () => { words.reset(); words.play(); } });
  const fade = document.createElement('div'); fade.className = 'manifesto__fade'; $('.manifesto__pin').append(fade);
  ScrollTrigger.create({
    trigger: '#manifesto', pin: '.manifesto__pin', start: 'top top', end: '+=200%', scrub: true,
    onEnterBack: () => words.play(),
    onUpdate: s => { gsap.set(fade, { opacity: smooth(0.7, 1, s.progress) }); gsap.set('#floatWords', { y: -60 * smooth(0.6, 1, s.progress) }); },
  });

  // 06 · Optical Matrix, pinned briefly; the lattice draws outward, a spectral pulse crosses it
  const lattice = matrixLattice($('#matrixCanvas'));
  const lat = { p: 0 };
  gsap.timeline({ scrollTrigger: { trigger: '#matrix', pin: '.matrix__pin', start: 'top top', end: '+=120%', scrub: true } })
    .fromTo(lat, { p: 0.05 }, { p: 1, ease: 'power1.out', duration: 1, onUpdate: () => lattice(lat.p) })
    .fromTo('.matrix__pulse', { scaleX: 0 }, { scaleX: 1, ease: 'power2.out', duration: 0.6 }, 0.25)
    .from('.matrix__content > *', { y: 30, opacity: 0, stagger: 0.08, duration: 0.4 }, 0.1)
    .to('.matrix__pulse', { opacity: 0.25, duration: 0.3 }, 0.85);

  // 07 · Artist: letters drift out of line and settle as the section arrives
  const artistSplit = SplitText.create('.artist__title', { type: 'chars' });
  gsap.from(artistSplit.chars, {
    y: () => gsap.utils.random(-90, 90), rotate: () => gsap.utils.random(-8, 8), ease: 'none',
    scrollTrigger: { trigger: '.artist', start: 'top bottom', end: 'top 25%', scrub: 1 },
  });
  gsap.from('.artist__block, .artist__copy > .label', { y: 28, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.12, scrollTrigger: { trigger: '.artist__grid', start: 'top 75%' } });
  gsap.from('.artist__portrait', { clipPath: 'inset(100% 0 0 0)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: '.artist__grid', start: 'top 70%' } });

  // 05 / 08 · section heads and rows
  for (const head of $$('.section-head')) gsap.from(head.children, { y: 40, opacity: 0, duration: 1.1, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: head, start: 'top 82%' } });
  gsap.from('.path', { y: 50, opacity: 0, duration: 1, stagger: 0.07, ease: 'power3.out', scrollTrigger: { trigger: '.pathways__cols', start: 'top 80%' } });
  gsap.from('#recordList li', { x: -30, opacity: 0, duration: 0.9, stagger: 0.07, ease: 'power3.out', scrollTrigger: { trigger: '#recordList', start: 'top 80%' } });

  // 09 · Enquire: headline assembles word by word; footer line draws
  const enqSplit = SplitText.create('.enquire__title', { type: 'words', wordsClass: 'word' });
  gsap.from(enqSplit.words, { yPercent: 80, opacity: 0, stagger: 0.12, ease: 'none', scrollTrigger: { trigger: '.enquire', start: 'top 85%', end: 'top 30%', scrub: 1 } });
  gsap.from('.enquire__form > *', { y: 24, opacity: 0, stagger: 0.08, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '.enquire__form', start: 'top 85%' } });
  gsap.from('.footer__line', { scaleX: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.site-footer', start: 'top 95%' } });

}

// reduced motion: no pinning or scrubbing
function initReduced() {
  matrixLattice($('#matrixCanvas'))(1);
  floatingWords($('#floatWords')).pause();
}

// ---------------------------------------------------------------- gallery wall + full-screen viewer
function initGallery() {
  const dlg = $('#lightbox'), img = $('#lbImg');
  let cur = 0, opener = null;
  const show = i => {
    cur = (i + GALLERY.length) % GALLERY.length;
    const w = GALLERY[cur];
    const set = () => {
      img.src = w.src; img.width = w.w; img.height = w.h;
      img.alt = `${w.title}${w.kind === 'artwork' ? ', an optical photograph by Echo Featherston' : ''}`;
      $('#lbIdx').textContent = `${String(cur + 1).padStart(2, '0')} / ${String(GALLERY.length).padStart(2, '0')}`;
      $('#lbTitle').textContent = w.title;
      $('#lbSeries').textContent = [w.series, w.year].filter(Boolean).join(' · ');
    };
    if (!dlg.open || reduced) return set();
    img.classList.add('is-swapping');
    setTimeout(() => { set(); img.decode?.().catch(() => {}).finally(() => img.classList.remove('is-swapping')); }, 220);
  };
  const open = (i, from) => { opener = from; show(i); dlg.showModal(); lenis?.stop(); };
  const close = () => dlg.close();
  dlg.addEventListener('close', () => { lenis?.start(); opener?.focus({ preventScroll: true }); });
  $('#wall').addEventListener('click', e => { const b = e.target.closest('.wall__btn'); if (b) open(+b.dataset.i, b); });
  $('#lbClose').addEventListener('click', close);
  $('#lbPrev').addEventListener('click', () => show(cur - 1));
  $('#lbNext').addEventListener('click', () => show(cur + 1));
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.classList.contains('lightbox__fig')) close(); });
  dlg.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); show(cur + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(cur - 1); }
  });
  let x0 = null;
  dlg.addEventListener('pointerdown', e => { x0 = e.clientX; });
  dlg.addEventListener('pointerup', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 60) show(cur + (e.clientX < x0 ? 1 : -1)); x0 = null; });
}

// ---------------------------------------------------------------- boot
async function boot() {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
  renderContent();
  initScroll();
  initForms();
  initPathways();
  initRecord();
  initGallery();
  initReel();
  heroEntrance();
  await document.fonts.ready.catch(() => {});
  if (reduced) initReduced(); else initChoreography();
  initNav();
  initCursor();
  lenis?.scrollTo(0, { immediate: true });
  lenis?.start();
  ScrollTrigger.refresh();
}

boot();
