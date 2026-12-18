import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { paintArt } from './art.js';
import { TESTIMONIALS, CASES, PROGRAMS } from './content.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent && parent.appendChild(e); return e; };
const pend = t => `<span class="dev">${esc(t)}</span>`;

/* ---------- hero scene details ---------- */
for (let i = 0; i < 16; i++) { const y = 530 + i * i * 1.25 + i * 6, w = 80 - i * 3.2 + Math.sin(i) * 10; el('rect', { x: 1010 - w / 2, y, width: Math.max(w, 8), height: 2 + i * .35, rx: 2, opacity: (1 - i / 16).toFixed(2) }, $('#reflect')); }
for (let i = 0; i < 22; i++) { const y = 532 + Math.pow(i, 1.9) * .95, len = 40 + i * 10, x = (i * 397) % 1500, op = (.18 + i * .012).toFixed(2); el('path', { d: `M${x} ${y} q${len / 2} -${1 + i * .12} ${len} 0`, 'stroke-opacity': op, 'stroke-width': (0.8 + i * .08).toFixed(2) }, $('#waves')); el('path', { d: `M${(x + 700) % 1600} ${y + 3} q${len / 3} -1 ${len * .7} 0`, 'stroke-opacity': op, 'stroke-width': (0.7 + i * .07).toFixed(2) }, $('#waves')); }
for (let i = 0; i < 40; i++) { const x = -60 + i * 19 + (i % 3) * 4; el('ellipse', { cx: x, cy: 566 + (i % 4) * 5 - i * .15, rx: 10 + (i % 5) * 2, ry: 5 + (i % 3) * 1.5 }, $('#rocks')); el('ellipse', { cx: 1660 - i * 19, cy: 566 + (i % 4) * 5 - i * .12, rx: 10 + (i % 4) * 2, ry: 5 + (i % 3) * 1.5 }, $('#rocks')); }
for (let i = -6; i <= 6; i++) el('line', { x1: 800, y1: 736, x2: 800 + i * 66, y2: 910 }, $('#planks'));
[[490, 862], [580, 817], [670, 772], [930, 772], [1020, 817], [1110, 862]].forEach(([x, y]) => el('line', { x1: x, y1: y + 4, x2: x, y2: y - 24 + Math.abs(800 - x) / 30 }, $('#stanch')));
const yacht = (g, x, y, s, flip, mast) => {
  const G = el('g', { transform: `translate(${x} ${y}) scale(${s * (flip ? -1 : 1)} ${s})` }, g);
  el('path', { d: 'M0 0 L170 0 L158 18 L14 22 Z', fill: '#eef2f4' }, G); el('path', { d: 'M14 22 L158 18 L170 0 L176 0 L162 22 Z', fill: '#b8c4cb' }, G);
  el('path', { d: 'M30 0 L48 -20 L128 -20 L140 0 Z', fill: '#dfe6ea' }, G); el('path', { d: 'M54 -14 L120 -14 L124 -7 L50 -7Z', fill: '#29435a' }, G);
  if (mast) { el('rect', { x: 84, y: -190, width: 2.4, height: 170, fill: '#e8eef1' }, G); el('line', { x1: 85, y1: -190, x2: 4, y2: 0, stroke: '#e8eef1', 'stroke-width': .8, opacity: .7 }, G); el('line', { x1: 85, y1: -190, x2: 168, y2: 0, stroke: '#e8eef1', 'stroke-width': .8, opacity: .7 }, G); }
  el('path', { d: 'M14 24 L158 20 L150 40 L22 44Z', fill: '#cfe0ea', opacity: .18 }, G);
};
el('rect', { x: -100, y: 640, width: 700, height: 6, fill: '#33475a' }, $('#marL')); el('rect', { x: 1000, y: 640, width: 700, height: 6, fill: '#33475a' }, $('#marR'));
[[440, 588, .55, 1], [300, 600, .7, 1], [150, 612, .85, 0], [-40, 628, 1.05, 1], [330, 660, 1.2, 0], [60, 690, 1.5, 1]].forEach(([x, y, s, m]) => yacht($('#marL'), x, y, s, false, m));
[[1160, 588, .55, 1], [1300, 600, .7, 0], [1450, 612, .85, 1], [1640, 628, 1.05, 1], [1270, 660, 1.2, 1], [1540, 690, 1.5, 0]].forEach(([x, y, s, m]) => yacht($('#marR'), x, y, s, true, m));

/* ---------- render content ---------- */
paintArt();
$('#yr').textContent = new Date().getFullYear();

const vStage = $('#vStage'), vDots = $('#vDots');
vStage.innerHTML = TESTIMONIALS.map((t, i) => `<figure class="v-item${i ? '' : ' on'}" id="v${i}" role="tabpanel" aria-label="Testimonial ${i + 1} of ${TESTIMONIALS.length}">
  <blockquote class="v-q">${t.quote ? esc(t.quote) : '<span style="opacity:.45">Approved client testimonial goes here.</span>'}</blockquote>
  <figcaption class="v-who">${t.name ? `<b>${esc(t.name)}</b>, ${esc(t.org)}` : '<b>Client name</b>, role and company'}</figcaption>
  ${t.flag ? pend(t.flag) : ''}</figure>`).join('');
vDots.innerHTML = TESTIMONIALS.map((_, i) => `<button type="button" role="tab" aria-selected="${!i}" aria-controls="v${i}" aria-label="Testimonial ${i + 1}"></button>`).join('');

$('#caseList').innerHTML = CASES.map((c, i) => `<article class="case${i % 2 ? ' alt' : ''}">
  <div class="c-media"><div class="art" data-art="${c.art}"></div><span class="c-tag">${esc(c.sector)}</span></div>
  <div class="c-copy">
   <span class="c-num">${['I', 'II', 'III', 'IV', 'V'][i]}</span>
   <h3 class="c-title">${esc(c.title)}</h3>
   <div class="c-figure"><b>${esc(c.figure)}</b><span>${esc(c.figureLabel)}</span></div>
   <dl class="c-rows">${[['Challenge', c.challenge], ['Approach', c.approach], ['Outcome', c.outcome]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v ? esc(v) : pend('Pending: Mathew’s approved wording')}</dd></div>`).join('')}</dl>
   <p class="c-caveat">${esc(c.caveat)}</p>
   <a class="link" href="#contact" aria-label="Explore case study: ${esc(c.title)} (full write-up pending)">Explore case study</a>
  </div></article>`).join('');
paintArt($('#caseList'));

const fmt = n => '$' + n.toLocaleString('en-US');
$('#pList').innerHTML = PROGRAMS.map((p, i) => `<li class="p-item">
  <button class="p-row" type="button" aria-expanded="false" aria-controls="pb${i}">
   <span class="p-n">${['I', 'II', 'III', 'IV', 'V', 'VI'][i]}</span>
   <span class="p-name">${esc(p.name)}</span>
   <span class="p-aud">${p.audience ? esc(p.audience) : ""}</span>
   <span class="p-price" data-i="${i}">${priceHTML(p, 30)}</span>
   <span class="p-tog" aria-hidden="true"></span>
  </button>
  <div class="p-body" id="pb${i}" role="region" aria-label="${esc(p.name)} details"><div class="p-inner">
   <div><h4>Who it’s for</h4><p>${p.audience ? esc(p.audience) : pend("Pending")}</p></div>
   <div><h4>Primary objective</h4><p>${p.objective ? esc(p.objective) : pend('Pending')}</p></div>
   <div><h4>Scope and deliverables</h4><p>${pend('Pending: approved scope')}</p></div>
   <a class="btn btn-red" href="#contact" data-program="${esc(p.name)}">Discuss this program</a>
  </div></div></li>`).join('');
function priceHTML(p, d) {
  if (p.prices) return `<small>${d} days, from</small><b>${fmt(p.prices[d])}</b>`;
  return `<small>${esc(p.priceNote || '')}</small><b>${esc(p.price)}</b>`;
}

/* ---------- interactions ---------- */
// mobile menu
const sheet = $('#sheet'), menuBtn = $('#menuBtn');
const setMenu = open => { sheet.hidden = !open; menuBtn.setAttribute('aria-expanded', open); menuBtn.textContent = open ? 'Close' : 'Menu'; document.body.style.overflow = open ? 'hidden' : ''; open ? lenis?.stop() : lenis?.start(); };
menuBtn.addEventListener('click', () => setMenu(sheet.hidden));
sheet.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden) { setMenu(false); menuBtn.focus(); } });

// gallery plus buttons
$$('.plus').forEach(b => b.addEventListener('click', () => {
  const open = b.getAttribute('aria-expanded') !== 'true';
  $$('.plus').forEach(o => { o.setAttribute('aria-expanded', 'false'); $('#' + o.getAttribute('aria-controls')).hidden = true; });
  b.setAttribute('aria-expanded', open); const d = $('#' + b.getAttribute('aria-controls')); d.hidden = !open;
  if (open && window.gsap) gsap.fromTo(d, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .5, ease: 'power3.out' });
}));

// testimonials
let vi = 0;
const showV = n => {
  const items = $$('.v-item'), next = (n + items.length) % items.length; if (next === vi) return;
  const from = items[vi], to = items[next]; vi = next;
  $$('button', vDots).forEach((b, i) => b.setAttribute('aria-selected', i === vi));
  if (reduce) { from.classList.remove('on'); to.classList.add('on'); return; }
  gsap.timeline()
    .to(from, { opacity: 0, y: -18, duration: .45, ease: 'power2.in', onComplete: () => from.classList.remove('on') })
    .fromTo(to, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .8, ease: 'power3.out', onStart: () => to.classList.add('on') });
};
$('#vPrev').addEventListener('click', () => showV(vi - 1));
$('#vNext').addEventListener('click', () => showV(vi + 1));
$$('button', vDots).forEach((b, i) => b.addEventListener('click', () => showV(i)));

// programs: duration + accordion
let dur = 30;
$$('#seg button').forEach(b => b.addEventListener('click', () => {
  dur = +b.dataset.d; $$('#seg button').forEach(o => o.setAttribute('aria-checked', o === b));
  $$('.p-price').forEach(pe => { const p = PROGRAMS[pe.dataset.i]; if (!p.prices) return; pe.innerHTML = priceHTML(p, dur); if (!reduce) gsap.from(pe.querySelector('b'), { yPercent: 60, opacity: 0, duration: .5, ease: 'power3.out' }); });
}));
$$('.p-row').forEach(r => r.addEventListener('click', () => {
  const item = r.parentElement, body = item.querySelector('.p-body'), open = !item.classList.contains('open');
  item.classList.toggle('open', open); r.setAttribute('aria-expanded', open);
  if (reduce) { body.style.height = open ? 'auto' : '0'; return; }
  gsap.to(body, { height: open ? 'auto' : 0, duration: .7, ease: 'power3.inOut', onComplete: () => ScrollTrigger.refresh() });
  if (open) gsap.from(body.querySelectorAll('.p-inner>*'), { y: 16, opacity: 0, stagger: .06, duration: .6, ease: 'power3.out', delay: .1 });
}));
$$('[data-program]').forEach(a => a.addEventListener('click', () => { const m = $('#fMsg'); if (!m.value) m.value = `I’m interested in the ${a.dataset.program}.`; }));

// consultation form: no booking integration exists yet, so never fake a success
$('#kForm').addEventListener('submit', e => {
  e.preventDefault();
  const name = $('#fName'), email = $('#fEmail'), st = $('#kStatus');
  const bad = [name, email].filter(f => !f.value.trim() || (f.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.value)));
  [name, email].forEach(f => f.setAttribute('aria-invalid', bad.includes(f)));
  if (bad.length) { st.textContent = 'Please add your name and a valid email.'; bad[0].focus(); return; }
  const water = $('input[name=water]:checked').value;
  const body = `Name: ${name.value}\nCompany: ${$('#fCo').value}\nInterest: ${water}\n\n${$('#fMsg').value}`;
  const href = `mailto:salescompassconsulting@gmail.com?subject=${encodeURIComponent('Consultation request: ' + water)}&body=${encodeURIComponent(body)}`;
  st.innerHTML = `Online scheduling is not connected yet, so nothing has been sent. <a href="${href}">Email this request to Mathew</a> instead.`;
});

/* ---------- motion ---------- */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let lenis = null;
// split heading words for the about reveal
const aboutLine = $('#aboutLine');
aboutLine.innerHTML = aboutLine.textContent.split(' ').map(w => `<span class="w">${esc(w)}</span>`).join(' ');

if (reduce) {
  document.documentElement.classList.add('static');
} else {
  gsap.registerPlugin(ScrollTrigger);
  lenis = new Lenis({ lerp: .1, wheelMultiplier: 1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const id = a.getAttribute('href'); if (id.length > 1 && $(id)) { e.preventDefault(); lenis.scrollTo(id === '#top' ? 0 : id, { offset: id === '#contact' ? 0 : -10, duration: 1.4 }); } }));

  // nav state
  const nav = $('#nav'); let lastY = 0;
  lenis.on('scroll', ({ scroll }) => { nav.classList.toggle('solid', scroll > innerHeight * .6); nav.classList.toggle('hide', scroll > lastY && scroll > innerHeight * 1.2 && sheet.hidden); lastY = scroll; });

  // load-in: hero copy rises through masks
  gsap.timeline({ defaults: { ease: 'expo.out' } })
    .from('#sunG', { y: 40, opacity: 0, duration: 2.4 }, 0)
    .from('.intro h1 .mask>span', { yPercent: 105, duration: 1.5, stagger: .12 }, .15)
    .from('.eyebrow span', { y: 14, opacity: 0, duration: 1, stagger: .08 }, .35)
    .from('.lede, .hero-cta', { y: 20, opacity: 0, duration: 1.2, stagger: .1 }, .6)
    .from('.proof li', { y: 16, opacity: 0, duration: 1, stagger: .08 }, .8)
    .from('.nav', { y: -20, opacity: 0, duration: 1 }, .4);

  // idle life
  gsap.to('#lamp', { opacity: .3, duration: 1.6, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  gsap.to('#bow', { y: 6, rotation: .25, transformOrigin: '50% 100%', duration: 3.4, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  gsap.to('#waves', { x: -40, duration: 8, repeat: -1, yoyo: true, ease: 'sine.inOut' });

  // 01 hero dolly, scrubbed and fully reversible
  const st = $$('#statement .mask>span');
  gsap.set(st, { yPercent: 110 });
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom bottom', scrub: 1 } })
    .to('#fill', { scaleY: 1, duration: 100 }, 0)
    .to('#cue', { opacity: 0, duration: 5 }, 0)
    .to('#intro', { yPercent: -18, opacity: 0, duration: 22, ease: 'power1.in' }, 2)
    .to('#proof', { y: 30, opacity: 0, duration: 14 }, 2)
    .to('.shade', { opacity: 0, duration: 30 }, 6)
    .to('#far', { scale: 1.18, duration: 84, ease: 'power1.in' }, 4)
    .to('#water', { scale: 1.9, duration: 84, ease: 'power1.in' }, 4)
    .to('#wall', { scale: 3.4, duration: 60, ease: 'power2.in' }, 4)
    .to('#wall', { opacity: 0, duration: 6 }, 58)
    .to('#marL', { scale: 3.2, xPercent: -55, duration: 54, ease: 'power2.in' }, 4)
    .to('#marR', { scale: 3.2, xPercent: 55, duration: 54, ease: 'power2.in' }, 4)
    .to('#bow', { scale: 1.08, yPercent: 3, duration: 84 }, 4)
    .to('#sunG', { y: -120, duration: 70, ease: 'power1.out' }, 8)
    .to('#am', { opacity: 1, duration: 56 }, 12)
    .to(st, { yPercent: 0, duration: 12, stagger: 3, ease: 'power3.out' }, 38)
    .to('#statement small', { opacity: 1, duration: 8 }, 52)
    .to('#statement', { opacity: 0, y: -40, duration: 10 }, 78)
    .to('#veil', { opacity: 1, duration: 14 }, 86);

  // shared parallax for [data-speed]
  $$('[data-speed]').forEach(n => {
    const sp = parseFloat(n.dataset.speed);
    gsap.fromTo(n, { y: () => -sp * innerHeight * .5 }, { y: () => sp * innerHeight * .5, ease: 'none', scrollTrigger: { trigger: n.closest('section'), start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
  });
  // inner image drift within frames
  $$('.frame .art, .g-img .art').forEach(a => gsap.fromTo(a, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: a.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));

  // 02 about: frames open with clip-path, words ink in as you read
  gsap.from('.f-portrait', { clipPath: 'inset(100% 0 0 0)', duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: '.about', start: 'top 70%' } });
  gsap.from('.f-detail', { clipPath: 'inset(0 0 0 100%)', duration: 1.4, ease: 'expo.inOut', delay: .3, scrollTrigger: { trigger: '.about', start: 'top 70%' } });
  gsap.from('.about-stamp', { scale: .6, opacity: 0, duration: 1, ease: 'back.out(1.6)', delay: .8, scrollTrigger: { trigger: '.about', start: 'top 70%' } });
  gsap.to('#aboutLine .w', { opacity: 1, stagger: .5, ease: 'none', scrollTrigger: { trigger: '#aboutLine', start: 'top 82%', end: 'bottom 45%', scrub: true } });
  gsap.from('.about-body p, .career li, .about .note', { y: 24, opacity: 0, duration: 1, stagger: .08, ease: 'power3.out', scrollTrigger: { trigger: '.about-body', start: 'top 85%' } });

  // split-line headings (03, 05, 06)
  $$('h2.split').forEach(h => {
    h.innerHTML = h.innerHTML.split('<br>').map(l => `<span class="mask"><span>${l}</span></span>`).join('');
    gsap.from(h.querySelectorAll('.mask>span'), { yPercent: 105, duration: 1.3, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 85%' } });
  });

  // 03 gallery: images unveil, then follow the pointer by depth
  $$('.g-item').forEach((g, i) => gsap.from(g.querySelector('.g-img'), { clipPath: 'inset(12% 12% 12% 12% round 4px)', scale: .94, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: g, start: 'top 88%' } }));
  gsap.from('.g-chip', { scale: 0, opacity: 0, duration: .9, stagger: .15, ease: 'back.out(1.8)', scrollTrigger: { trigger: '#gField', start: 'top 70%' } });
  gsap.to('.g-deco', { rotation: 40, ease: 'none', scrollTrigger: { trigger: '.gallery', start: 'top bottom', end: 'bottom top', scrub: true } });
  if (matchMedia('(pointer:fine)').matches) {
    const items = $$('.g-item').map(g => ({ g: g.querySelector('.g-img'), d: +g.dataset.depth, x: gsap.quickTo(g.querySelector('.g-img'), 'x', { duration: .9, ease: 'power3.out' }), y: gsap.quickTo(g.querySelector('.g-img'), 'y', { duration: .9, ease: 'power3.out' }) }));
    $('#gField').addEventListener('pointermove', e => { const r = e.currentTarget.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width - .5, ny = (e.clientY - r.top) / r.height - .5; items.forEach(o => { o.x(nx * o.d); o.y(ny * o.d); }); });
    $('#gField').addEventListener('pointerleave', () => items.forEach(o => { o.x(0); o.y(0); }));
  }

  // 04 voices: quote rises word-group by word-group on entry
  gsap.from('.voices .kicker, .v-item.on .v-q, .v-item.on .v-who, .v-item.on .dev, .v-ctrl', { y: 40, opacity: 0, duration: 1.4, stagger: .12, ease: 'expo.out', scrollTrigger: { trigger: '.voices', start: 'top 65%' } });

  // 05 cases: image wipes in from its side, settles from 1.18 scale; copy follows
  $$('.case').forEach((c, i) => {
    const m = c.querySelector('.c-media'), a = m.querySelector('.art');
    gsap.timeline({ scrollTrigger: { trigger: c, start: 'top 78%' } })
      .from(m, { clipPath: i % 2 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)', duration: 1.5, ease: 'expo.inOut' })
      .from(a, { scale: 1.25, duration: 2, ease: 'expo.out' }, .2)
      .from(c.querySelectorAll('.c-num,.c-title,.c-figure,.c-rows>div,.c-caveat,.c-copy .link'), { y: 30, opacity: 0, duration: 1, stagger: .07, ease: 'power3.out' }, .5);
    gsap.to(a, { yPercent: -6, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // 06 programs: rows draw in with a stagger
  gsap.from('.p-item', { y: 40, opacity: 0, duration: 1, stagger: .08, ease: 'power3.out', scrollTrigger: { trigger: '#pList', start: 'top 85%' } });
  gsap.from('.p-side', { y: 30, opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.p-head', start: 'top 80%' } });

  // 07 contact: night background drifts slower than the page, title rises, form floats in
  gsap.fromTo('#nightArt', { yPercent: -8 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '#contact', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  gsap.from('.k-title .mask>span', { yPercent: 105, duration: 1.5, stagger: .12, ease: 'expo.out', scrollTrigger: { trigger: '.k-title', start: 'top 85%' } });
  gsap.from('.k-sub, .contact .kicker', { y: 24, opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.k-title', start: 'top 85%' } });
  gsap.from('.k-form', { y: 60, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.k-form', start: 'top 90%' } });

  addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}
