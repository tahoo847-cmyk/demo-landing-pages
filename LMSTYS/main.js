/* =========================================================
   LMSTYS — Navigation + Hero interactions
   GSAP ScrollTrigger + Lenis
   ========================================================= */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;
  const reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* -------------------------------------------------------
     Sample data
     ------------------------------------------------------- */
  const COMPANIES = [
    { name: 'Xfinity',            alias: 'comcast',   domain: 'xfinity.com',        cat: 'Internet & TV',        contacts: 14, days: 6 },
    { name: 'Delta Air Lines',    alias: 'delta',     domain: 'delta.com',          cat: 'Airline',              contacts: 15, days: 6 },
    { name: 'Amazon',             alias: '',          domain: 'amazon.com',         cat: 'Retail & marketplace', contacts: 22, days: 3 },
    { name: 'Chase',              alias: 'jpmorgan',  domain: 'chase.com',          cat: 'Banking',              contacts: 19, days: 4 },
    { name: 'Verizon',            alias: '',          domain: 'verizon.com',        cat: 'Wireless',             contacts: 16, days: 5 },
    { name: 'United Airlines',    alias: 'united',    domain: 'united.com',         cat: 'Airline',              contacts: 17, days: 7 },
    { name: 'AT&T',               alias: 'att',       domain: 'att.com',            cat: 'Wireless & internet',  contacts: 18, days: 5 },
    { name: 'T-Mobile',           alias: 'tmobile',   domain: 't-mobile.com',       cat: 'Wireless',             contacts: 12, days: 4 },
    { name: 'Spectrum',           alias: 'charter',   domain: 'spectrum.com',       cat: 'Internet & TV',        contacts: 11, days: 7 },
    { name: 'American Airlines',  alias: 'aa',        domain: 'aa.com',             cat: 'Airline',              contacts: 16, days: 8 },
    { name: 'Southwest Airlines', alias: '',          domain: 'southwest.com',      cat: 'Airline',              contacts: 10, days: 5 },
    { name: 'Bank of America',    alias: 'bofa',      domain: 'bankofamerica.com',  cat: 'Banking',              contacts: 17, days: 5 },
    { name: 'Wells Fargo',        alias: '',          domain: 'wellsfargo.com',     cat: 'Banking',              contacts: 18, days: 6 },
    { name: 'PayPal',             alias: 'venmo',     domain: 'paypal.com',         cat: 'Payments',             contacts: 11, days: 4 },
    { name: 'Walmart',            alias: '',          domain: 'walmart.com',        cat: 'Retail',               contacts: 13, days: 4 },
    { name: 'Best Buy',           alias: '',          domain: 'bestbuy.com',        cat: 'Electronics retail',   contacts: 9,  days: 5 },
    { name: 'Apple',              alias: '',          domain: 'apple.com',          cat: 'Electronics',          contacts: 12, days: 4 },
    { name: 'Samsung',            alias: '',          domain: 'samsung.com',        cat: 'Electronics',          contacts: 10, days: 6 },
    { name: 'Airbnb',             alias: '',          domain: 'airbnb.com',         cat: 'Travel & lodging',     contacts: 9,  days: 5 },
    { name: 'Expedia',            alias: '',          domain: 'expedia.com',        cat: 'Travel booking',       contacts: 8,  days: 6 },
    { name: 'Uber',               alias: 'uber eats', domain: 'uber.com',           cat: 'Rides & delivery',     contacts: 7,  days: 3 },
    { name: 'DoorDash',           alias: '',          domain: 'doordash.com',       cat: 'Food delivery',        contacts: 6,  days: 2 },
  ];
  const POPULAR = COMPANIES.slice(0, 6);
  const QUICK = ['xfinity.com', 'delta.com', 'amazon.com', 'chase.com'].map(d => COMPANIES.find(c => c.domain === d));

  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  function logoTile(c, mod = '') {
    const el = document.createElement('span');
    el.className = 'logo-tile' + (mod ? ' ' + mod : '');
    el.setAttribute('aria-hidden', 'true');
    const img = new Image();
    img.alt = '';
    img.decoding = 'async';
    img.src = `https://www.google.com/s2/favicons?domain=${c.domain}&sz=64`;
    img.addEventListener('error', () => {
      img.remove();
      el.classList.add('is-mono');
      el.textContent = c.name.charAt(0);
    });
    el.appendChild(img);
    return el;
  }

  /* -------------------------------------------------------
     Company search (combobox)
     ------------------------------------------------------- */
  const form = $('#search');
  const input = $('#q');
  const list = $('#suggest');
  const quick = $('#quick');
  const result = $('#result');
  const selLogo = $('#selLogo');
  let items = [];
  let active = -1;
  let selected = null;

  QUICK.forEach(c => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'qchip';
    b.append(logoTile(c, 'logo-tile--chip'), document.createTextNode(c.name));
    b.addEventListener('click', () => { choose(c); input.focus({ preventScroll: true }); closeList(); });
    quick.appendChild(b);
  });

  function matches(q) {
    q = q.trim().toLowerCase();
    if (!q) return POPULAR;
    return COMPANIES
      .filter(c => `${c.name} ${c.alias} ${c.cat}`.toLowerCase().includes(q))
      .sort((a, b) => (b.name.toLowerCase().startsWith(q)) - (a.name.toLowerCase().startsWith(q)))
      .slice(0, 7);
  }

  function highlight(name, q) {
    const i = q ? name.toLowerCase().indexOf(q.toLowerCase()) : -1;
    if (i < 0) return esc(name);
    return esc(name.slice(0, i)) + '<mark>' + esc(name.slice(i, i + q.length)) + '</mark>' + esc(name.slice(i + q.length));
  }

  function render() {
    const q = input.value.trim();
    items = matches(q);
    active = q && items.length ? 0 : -1;
    list.innerHTML = '';

    const label = document.createElement('p');
    label.className = 'suggest__label';
    label.setAttribute('role', 'presentation');
    label.textContent = q ? (items.length ? 'Companies' : 'No exact match') : 'Popular right now';
    list.appendChild(label);

    items.forEach((c, i) => {
      const o = document.createElement('div');
      o.className = 'opt';
      o.id = 'opt-' + i;
      o.setAttribute('role', 'option');
      o.setAttribute('aria-selected', String(i === active));
      o.appendChild(logoTile(c));
      const t = document.createElement('div');
      t.className = 'opt__text';
      t.innerHTML = `<span class="opt__name">${highlight(c.name, q)}</span><span class="opt__cat">${esc(c.cat)}</span>`;
      o.appendChild(t);
      const m = document.createElement('span');
      m.className = 'opt__meta';
      m.innerHTML = `${c.contacts} contacts<br><span>~${c.days} days to resolve</span>`;
      o.appendChild(m);
      o.addEventListener('mousedown', e => { e.preventDefault(); choose(c); closeList(); });
      o.addEventListener('mousemove', () => { if (active !== i) setActive(i); });
      list.appendChild(o);
    });

    if (q && !items.length) {
      const e = document.createElement('div');
      e.className = 'suggest__empty';
      e.innerHTML = `We’ll find the right people at <strong>${esc(q)}</strong>.<span>Press Get Help to start a case anyway.</span>`;
      list.appendChild(e);
    }
    openList();
    if (active >= 0) input.setAttribute('aria-activedescendant', 'opt-' + active);
    else input.removeAttribute('aria-activedescendant');
  }

  function openList() { list.hidden = false; input.setAttribute('aria-expanded', 'true'); }
  function closeList() { list.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); }
  function setActive(i) {
    active = i;
    $$('.opt', list).forEach((o, j) => o.setAttribute('aria-selected', String(j === i)));
    if (i >= 0) {
      input.setAttribute('aria-activedescendant', 'opt-' + i);
      const el = document.getElementById('opt-' + i);
      if (el) el.scrollIntoView({ block: 'nearest' });
    }
  }
  function choose(c) {
    selected = c;
    input.value = c.name;
    selLogo.replaceChildren(logoTile(c, 'logo-tile--sm'));
    selLogo.hidden = false;
    form.classList.add('has-selection');
    result.hidden = true;
  }
  function clearSelection() {
    selected = null;
    selLogo.hidden = true;
    form.classList.remove('has-selection');
  }

  input.addEventListener('focus', render);
  input.addEventListener('input', () => { clearSelection(); result.hidden = true; quick.hidden = false; render(); });
  input.addEventListener('blur', () => setTimeout(closeList, 60));
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (list.hidden) render();
      setActive(Math.min(items.length - 1, active + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive(Math.max(0, active - 1));
    } else if (e.key === 'Enter') {
      if (!list.hidden && active >= 0 && items[active] && selected !== items[active]) {
        e.preventDefault();
        choose(items[active]);
        closeList();
      }
    } else if (e.key === 'Escape') {
      closeList();
    }
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q) {
      form.classList.remove('is-shake');
      void form.offsetWidth;
      form.classList.add('is-shake');
      input.focus();
      return;
    }
    const c = selected || COMPANIES.find(x => x.name.toLowerCase() === q.toLowerCase());
    closeList();
    const check = '<span class="result__ic"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7"/></svg></span>';
    result.innerHTML = c
      ? `${check}<span><strong>${esc(c.name)}</strong> — ${c.contacts} escalation contacts mapped, typical resolution in ~${c.days} days. <a href="assistant.html?q=${encodeURIComponent(c.name)}">Start your case →</a></span>`
      : `${check}<span>We’ll research the escalation path at <strong>${esc(q)}</strong> and get back to you within 24 hours. <a href="assistant.html?q=${encodeURIComponent(q)}">Start your case →</a></span>`;
    quick.hidden = true;
    result.hidden = false;
  });

  document.addEventListener('keydown', e => {
    if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName)) {
      e.preventDefault();
      focusSearch();
    }
  });

  /* -------------------------------------------------------
     Mobile navigation
     ------------------------------------------------------- */
  const burger = $('.nav__burger');
  const mnav = $('#mnav');
  burger.addEventListener('click', () => {
    const open = burger.getAttribute('aria-expanded') !== 'true';
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mnav.hidden = !open;
  });
  const closeMenu = () => { burger.setAttribute('aria-expanded', 'false'); mnav.hidden = true; };

  /* -------------------------------------------------------
     Stage scaling (stage is authored at 640 × 600)
     ------------------------------------------------------- */
  const stage = $('#stage');
  const wrap = $('#stageWrap');
  const fit = () => {
    const w = wrap.clientWidth, h = wrap.clientHeight;
    if (!w || !h) return;
    const s = Math.min(w / 640, h / 600, 1.16);
    stage.style.setProperty('--s', s.toFixed(4));
  };
  new ResizeObserver(fit).observe(wrap);
  fit();

  /* -------------------------------------------------------
     Navigation helpers (filled in once the timeline exists)
     ------------------------------------------------------- */
  let goTo = () => {};
  let scrollToTop = cb => { window.scrollTo(0, 0); cb && cb(); };

  function focusSearch() {
    closeMenu();
    scrollToTop(() => input.focus({ preventScroll: true }));
  }
  $$('[data-focus-search]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); focusSearch(); }));
  $$('[data-how]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); closeMenu(); goTo(2); }));
  $('#explore').addEventListener('click', () => goTo(2));
  $$('#progress [data-go]').forEach(b => b.addEventListener('click', () => goTo(+b.dataset.go)));

  // Shared with sections.js
  window.LMSTYS = { logoTile, closeMenu, focusSearch, lenis: null };

  /* -------------------------------------------------------
     Motion
     ------------------------------------------------------- */
  if (!window.gsap || !window.ScrollTrigger) { root.classList.add('is-ready'); return; }
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  const reduce = reduceMQ.matches;
  const nav = $('#nav');

  // Smooth scrolling
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    window.LMSTYS.lenis = lenis;
  }

  // Intro reveal (page load, not scroll)
  /* Prologue (dark hero): frustration -> transfers -> supervisor -> the LMSTYS route -> hand-off to the light hero */
  const pro = $('#prologue');
  if (pro) {
    const xs = $$('.clr--x', pro);
    const early = $$('.clr:not(.clr--x)', pro);
    const dots = $$('.orb__seg', pro);
    const lines = $$('.call__log .clr', pro);
    const tCount = $('#callTransfers'), status = $('#callStatus'), tEl = $('#callTimer');
    let base = 47 * 60 + 12, extra = 0;
    const fmt = n => String(n).padStart(2, '0');
    const paint = () => { const v = base + extra; const s = fmt(Math.floor(v / 3600)) + ':' + fmt(Math.floor(v / 60) % 60) + ':' + fmt(v % 60); if (s !== tEl.textContent) tEl.textContent = s; };
    setInterval(() => { base++; paint(); }, 1000);
    // Radial voice visualiser inside the orb: calm on hold, agitated when escalated, settled when solved
    const cv = $('.call__wave canvas', pro);
    if (cv) {
      const g = cv.getContext('2d');
      let ph = 0, energy = 0.3;
      const loops = [
        { k: 1, f: 1, s: 1, w: 1.5, c: 'rgba(255,255,255,.75)' },
        { k: .8, f: 1.7, s: -.8, w: 1.2, c: 'rgba(125,143,255,.7)' },
        { k: .6, f: .7, s: .6, w: 1, c: 'rgba(255,255,255,.16)' },
      ];
      const draw = () => {
        const w = cv.clientWidth;
        if (w && window.scrollY < pro.offsetHeight + innerHeight) {
          const dpr = Math.min(2, window.devicePixelRatio || 1);
          if (cv.width !== Math.round(w * dpr)) { cv.width = cv.height = Math.round(w * dpr); }
          g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, w);
          const target = pro.classList.contains('is-playing') ? 1 : pro.classList.contains('is-escalated') ? 0.9 : pro.classList.contains('is-solved') ? 0.18 : 0.45;
          energy += (target - energy) * 0.04;
          const cx = w / 2, R = w * 0.4, amp = w * 0.045;
          loops.forEach((L, li) => {
            g.beginPath(); g.lineWidth = L.w;
            g.strokeStyle = li === 0 && pro.classList.contains('is-solved') ? 'rgba(125,143,255,.85)' : L.c;
            for (let i = 0; i <= 120; i++) {
              const a = (i / 120) * Math.PI * 2;
              const r = R + energy * L.k * amp * (0.6 * Math.sin(a * 5 * L.f + ph * L.s) + 0.4 * Math.sin(a * 9 * L.f - ph * 1.5 * L.s));
              const x = cx + r * Math.cos(a), y = cx + r * Math.sin(a);
              i ? g.lineTo(x, y) : g.moveTo(x, y);
            }
            g.closePath(); g.stroke();
          });
          ph += 0.04;
        }
      };
      if (reduce) draw(); else gsap.ticker.add(draw);
    }
    const setNav = dark => nav.classList.toggle('nav--dark', dark);
    setNav(true);
    ScrollTrigger.create({ trigger: pro, start: 'top top', end: () => 'bottom top+=' + (nav.offsetHeight / 2), onToggle: self => setNav(self.isActive) });
    // Exit: the dark stage recedes as the light hero rises over it
    if (!reduce) gsap.to('.pro__inner', { opacity: 0.3, y: -40, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top bottom', end: 'top top', scrub: true, onToggle: self => $('.pro__inner', pro).classList.toggle('is-layer', self.isActive) } });

    if (!reduce) {
      gsap.timeline({ defaults: { ease: 'expo.out', duration: 1.1 } })
        .from('.nav__inner > *', { y: -10, autoAlpha: 0, stagger: 0.06, duration: 0.9 }, 0)
        .from(['.pro__title', '.pro__pains', '.pro__sub', '.pro-search', '.pro__meta'], { y: 24, autoAlpha: 0, stagger: 0.08, duration: 1.2 }, 0.1)
        .from('.pro__photo img', { scale: 1.08, duration: 2.2, ease: 'power2.out' }, 0)
        .from(early, { y: 16, autoAlpha: 0, stagger: 0.35, duration: 0.7, ease: 'back.out(1.8)' }, 0.9)
        .from('.pro__cue', { autoAlpha: 0, duration: 0.8 }, 1.6);

      gsap.set(xs, { autoAlpha: 0 });
      const stage = $('.pro__stage', pro), body = $('.call__body', pro), inner = $('.pro__inner', pro), log = $('.call__log', pro);
      const VW = () => document.documentElement.clientWidth;
      // Stacked layouts: give the transcript its final height up front (never animated -> no per-frame layout)
      const fitBody = () => {
        body.style.height = '';
        const vw = VW(); if (vw > 960) return;
        const nat = body.offsetHeight, chrome = stage.offsetHeight - nat, availH = window.innerHeight - nav.offsetHeight - 60;
        const s = Math.min(1.42, (vw - 28) / stage.offsetWidth, availH / (chrome + nat));
        body.style.height = Math.round(gsap.utils.clamp(nat, vw <= 600 ? 480 : 340, availH / s - chrome)) + 'px';
      };
      fitBody();
      ScrollTrigger.addEventListener('refreshInit', fitBody);
      // Centred target (layout offsets ignore transforms, so this is refresh-safe)
      const geo = () => {
        const vw = VW(), vh = window.innerHeight, nh = nav.offsetHeight, w = stage.offsetWidth, hgt = stage.offsetHeight;
        const s = Math.min(1.42, (vw - 28) / w, (vh - nh - 60) / hgt);
        return { x: vw / 2 - (inner.offsetLeft + stage.offsetLeft + w / 2), y: nh + (vh - nh) / 2 - (inner.offsetTop + stage.offsetTop + hgt / 2), s };
      };
      // Transcript scrolls as one translated block; the newest line sits at the bottom edge
      const yFor = i => Math.round(body.clientHeight - 8 - (lines[i].offsetTop + lines[i].offsetHeight));
      const narrow = () => VW() <= 960;
      const P = 0.9, O = P + 1.3; // P: photo -> interface; O: conversation starts once centred
      const pt = gsap.timeline({ defaults: { ease: 'power2.inOut' } });
      pt.set(log, { y: () => yFor(4) }, 0)
        .to('.pro__photo', { autoAlpha: 0, scale: 1.06, duration: P, ease: 'power1.in' }, 0)
        .fromTo('.pro__call', { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: P, ease: 'power2.in' }, 0)
        .to('.pro__copy', { autoAlpha: 0, x: () => narrow() ? 0 : -70, y: () => narrow() ? -50 : 0, duration: 0.75, ease: 'power2.in' }, P)
        .to(stage, { x: () => geo().x, y: () => geo().y, scale: () => geo().s, duration: 1.25 }, P)
        .to('.pro__cue', { autoAlpha: 0, duration: 0.3 }, 0)
        .to('.call__dept-a', { yPercent: -110, duration: 0.4 }, O + 0.05)
        .fromTo('.call__dept-b', { y: 0, yPercent: 110 }, { y: 0, yPercent: 0, duration: 0.4 }, O + 0.05);
      [0, 0.6, 1.1, 1.7, 2.3].forEach((at, i) => {
        pt.to(log, { y: () => yFor(5 + i), duration: 0.5 }, O + at)
          .to(xs[i], { autoAlpha: 1, duration: 0.35, ease: 'power1.out' }, O + at + 0.12);
      });
      pt.addLabel('esc', O + 2.3)
        .addLabel('solve', O + 3.05)
        .to(log, { autoAlpha: 0, duration: 0.4 }, O + 3.05)
        .fromTo('.call__solve', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.55, ease: 'power3.out' }, O + 3.05)
        .from('.solve__title', { y: 12, autoAlpha: 0, duration: 0.45, ease: 'power3.out' }, O + 3.25)
        .from(['.solve__list li', '.solve__cta'], { y: 12, autoAlpha: 0, stagger: 0.12, duration: 0.4, ease: 'power3.out' }, O + 3.45)
        .to({}, { duration: 0.7 });
      const L = pt.labels;
      let lastN = 0, lastCur = -1, lastStatus = '', lastMove = null, lastPhase = '';
      ScrollTrigger.create({
        trigger: pro, start: 'top top', end: 'bottom bottom', scrub: 0.6, animation: pt, invalidateOnRefresh: true,
        onUpdate: self => {
          const t = self.progress * pt.duration(), r = t - O;
          // composite the panel on its own layer only while it travels, then let it re-raster crisp
          const moving = t > 0.001 && t < O - 0.02;
          if (moving !== lastMove) { stage.classList.toggle('is-moving', moving); lastMove = moving; }
          const n = r < 0.05 ? 1 : r < 1.1 ? 2 : r < 1.7 ? 3 : 4;
          if (n !== lastN) { dots.forEach((d, i) => d.classList.toggle('on', i < n)); tCount.textContent = n + ' of 4'; lastN = n; }
          let cur = 4 + [0.15, 0.75, 1.25, 1.85, 2.45].filter(v => r >= v).length;
          while (cur > 0 && lines[cur].classList.contains('clr--sep')) cur--;
          if (cur !== lastCur) { lines.forEach((el, i) => el.classList.toggle('is-current', i === cur)); lastCur = cur; }
          const phase = t >= L.solve ? 's' : t >= L.esc ? 'e' : '';
          if (phase !== lastPhase) { pro.classList.toggle('is-escalated', phase === 'e'); pro.classList.toggle('is-solved', phase === 's'); lastPhase = phase; }
          const st = phase === 's' ? 'Better route found' : phase === 'e' ? 'Escalation requested' : n > 1 ? 'Transferred' : 'On hold';
          if (st !== lastStatus) { status.textContent = st; lastStatus = st; }
          const ex = Math.round(gsap.utils.clamp(0, 1, r / (L.esc - O)) * 2280);
          if (ex !== extra) { extra = ex; paint(); }
        },
      });
    }
    // Routing journey: dead-end queue -> right department
    if (!reduce && $('.route')) {
      gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.route', start: 'top 75%', end: 'bottom 55%', scrub: 0.6 } })
        .fromTo('.route__path', { '--p': 0 }, { '--p': 1, duration: 1 }, 0)
        .fromTo('.route__path li', { opacity: 0.25 }, { opacity: 1, stagger: 0.3, duration: 0.2 }, 0.05)
        .fromTo('.route__ph--a', { opacity: 1 }, { opacity: 0.45, duration: 0.6 }, 0)
        .fromTo('.route__ph--b', { opacity: 0.35 }, { opacity: 1, duration: 0.5 }, 0.5);
    }
    // Hero search: hand the query to the main search below
    $('#proSearch').addEventListener('submit', e => {
      e.preventDefault();
      const v = $('#proQ').value.trim();
      const hero = $('#hero');
      if (lenis) lenis.scrollTo(hero, { duration: 1.4 }); else hero.scrollIntoView();
      setTimeout(() => { input.value = v; input.focus({ preventScroll: true }); input.dispatchEvent(new Event('input')); }, lenis ? 1450 : 60);
    });
  }
  // Skip link: jump straight to the search
  $$('[data-pro-skip]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const hero = $('#hero');
    if (lenis) lenis.scrollTo(hero, { duration: 1.2 }); else hero.scrollIntoView();
    
  }));
  // Optional hold music — muted by default, synthesised (no asset), user-initiated only
  const snd = $('#holdSound');
  if (snd) {
    let ctx = null, timer = null;
    const notes = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46];
    const tone = (f, t) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.045, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.45); };
    snd.addEventListener('click', () => {
      const on = snd.getAttribute('aria-pressed') !== 'true';
      snd.setAttribute('aria-pressed', String(on)); if (pro) pro.classList.toggle('is-playing', on);
      snd.setAttribute('aria-label', on ? 'Mute hold music' : 'Play hold music (muted by default)');
      if (on) {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume();
        let i = 0; const play = () => { tone(notes[i++ % notes.length], ctx.currentTime + 0.02); };
        play(); timer = setInterval(play, 440);
      } else { clearInterval(timer); ctx && ctx.suspend(); }
    });
  }

  if (!reduce) {
    const intro = gsap.timeline({
      defaults: { ease: 'expo.out', duration: 1.2 },
      scrollTrigger: pro ? { trigger: '#hero', start: 'top 85%', once: true } : undefined,
    });
    if (!pro) intro.from('.nav__inner > *', { y: -10, autoAlpha: 0, stagger: 0.06, duration: 0.9 }, 0);
    intro
      .from('.hero .eyebrow', { y: 14, autoAlpha: 0 }, 0.1)
      .from('.line__in', { yPercent: 108, stagger: 0.12, duration: 1.4 }, 0.15)
      .from(['.hero__sub', '.search', '.quick', '.hero__ctas'], { y: 18, autoAlpha: 0, stagger: 0.07 }, 0.5)
      .from('.s1el > .card', { y: 56, autoAlpha: 0, stagger: 0.1, duration: 1.5 }, 0.35)
      .from(['.progress', '.scroll-cue'], { autoAlpha: 0, duration: 1 }, 1);
  }
  root.classList.add('is-ready');

  // Nav background once the page moves
  ScrollTrigger.create({
    start: 8,
    end: 'max',
    onToggle: self => nav.classList.toggle('is-scrolled', self.isActive),
  });

  const heroCopy = $('#heroCopy');
  const copyCol = $('.hero__copy-col');
  const stageCol = $('#stageCol');
  const segs = $$('#progress li');
  const centerOf = el => ({ x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + el.offsetHeight / 2 });
  const counter = { v: 1 };
  const dayEl = $('#dayCount');

  let tl = null;
  let st = null;

  const shots = $$('.hero-shot');
  function updateProgress(p) {
    if (!tl) return;
    const d = tl.duration();
    // segment boundaries follow the moments each chapter caption takes over
    const b = [0, tl.labels.b2 / d, tl.labels.b3 / d, tl.labels.b4 / d, 1];
    segs.forEach((li, i) => {
      const f = gsap.utils.clamp(0, 1, (p - b[i]) / (b[i + 1] - b[i]));
      li.style.setProperty('--f', f.toFixed(3));
      const on = p >= b[i] - 0.0001 && (p < b[i + 1] || i === 3);
      li.classList.toggle('is-active', on);
      if (shots[i]) shots[i].classList.toggle('is-on', on);
      li.firstElementChild.setAttribute('aria-current', on ? 'step' : 'false');
    });
    // Captions are only exposed to AT when shown
    $$('.chapter').forEach(ch => ch.setAttribute('aria-hidden', String(getComputedStyle(ch).visibility === 'hidden')));
    if (p > 0.02 && !list.hidden) { closeList(); input.blur(); }
  }

  function buildTimeline(mobile, staticMode) {
    const chat = $('.s1-chat');
    const chatC = () => centerOf(chat);
    const frags = $$('.frag');
    const mapped = frags.filter(f => f.dataset.to);
    const loose = frags.filter(f => !f.dataset.to);

    const t = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      paused: staticMode,
      scrollTrigger: staticMode ? undefined : {
        trigger: '#hero',
        start: 'top top',
        end: () => '+=' + Math.round(window.innerHeight * (mobile ? 3.4 : 3.8)),
        pin: true,
        scrub: 0.9,
        invalidateOnRefresh: true,
        anticipatePin: 1,
        onUpdate: self => updateProgress(self.progress),
        onRefresh: self => updateProgress(self.progress),
      },
    });

    /* ---- Stage 1 → 2 : the runaround ---- */
    t.addLabel('s1', 0).addLabel('b2', 0.6).addLabel('b3', 2.4).addLabel('b4', 4.05)
      .fromTo('#stage3d', { rotationX: 9, rotationY: -12, z: 0 }, { rotationX: 5, rotationY: -5, duration: 1.2 }, 0)
      .to(heroCopy, { autoAlpha: 0, y: mobile ? -24 : -44, duration: 0.5, ease: 'power2.in' }, 0)
      .to('.scroll-cue', { autoAlpha: 0, duration: 0.25 }, 0);

    if (mobile) {
      t.fromTo(stageCol,
        {
          // push the stage down so its top edge peeks out just below the hero copy
          y: () => {
            const s = parseFloat(getComputedStyle(stage).getPropertyValue('--s')) || 1;
            const visualTop = stageCol.offsetTop + wrap.offsetTop + (wrap.clientHeight - 600 * s) / 2;
            return Math.max(0, copyCol.offsetTop + heroCopy.offsetTop + heroCopy.offsetHeight + 22 - visualTop);
          },
        },
        { y: 0, duration: 1.1 }, 0);
    }

    t.to('.s1-sup', { y: -40, autoAlpha: 0, duration: 0.5 }, 0.05)
      .to('.s1-case', {
        x: () => 320 - centerOf($('.s1-case')).x,
        y: () => 300 - centerOf($('.s1-case')).y,
        scale: 0.5, autoAlpha: 0, duration: 0.75,
      }, 0.1)
      .to('.s1-ai', { y: 40, autoAlpha: 0, duration: 0.5 }, 0.1)
      .to('.s1-chat', { scale: 0.88, autoAlpha: 0, duration: 0.45 }, 0.22)
      .fromTo('.s2-ring', { autoAlpha: 0, scale: 0.82 }, { autoAlpha: 1, scale: 1, duration: 0.9 }, 0.3)
      .fromTo('.s2-ring__spin', { rotation: -50 }, { rotation: 90, duration: 2.7, ease: 'none', transformOrigin: '50% 50%' }, 0.3)
      .fromTo('.s2-core', { autoAlpha: 0, scale: 0.78 }, { autoAlpha: 1, scale: 1, duration: 0.6, ease: 'power3.out' }, 0.45)
      .fromTo(counter, { v: 1 }, { v: 23, duration: 0.9, ease: 'power1.out', onUpdate: () => { dayEl.textContent = Math.round(counter.v); } }, 0.45)
      .fromTo(frags, {
        autoAlpha: 0,
        x: (i, el) => chatC().x - centerOf(el).x,
        y: (i, el) => chatC().y - centerOf(el).y,
        scale: 0.55, rotation: 0,
      }, {
        autoAlpha: 1, x: 0, y: 0, scale: 1,
        rotation: (i, el) => +el.dataset.r,
        duration: 0.85, stagger: 0.045, ease: 'power3.out',
      }, 0.28)
      .fromTo('.chapter[data-c="2"]', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.out' }, 0.45)
      .addLabel('s2', 1.3)

      // hold: fragments drift while the ring keeps turning
      .to(frags, { y: i => (i % 2 ? -9 : 9), x: i => (i % 3 ? 5 : -5), duration: 0.5, ease: 'sine.inOut' }, 1.3)

      /* ---- Stage 2 → 3 : the pathway ---- */
      .to('.chapter[data-c="2"]', { autoAlpha: 0, y: -30, duration: 0.4, ease: 'power2.in' }, 1.8)
      .to('.s2-core', { autoAlpha: 0, scale: 0.85, duration: 0.45 }, 1.8)
      .to('.s2-ring', { autoAlpha: 0, scale: 1.12, duration: 0.6 }, 1.85)
      .to('#stage3d', { rotationX: 3, rotationY: -3, duration: 1.2 }, 1.8)
      .to(mapped, {
        x: (i, el) => centerOf($('.node--' + el.dataset.to)).x - centerOf(el).x,
        y: (i, el) => centerOf($('.node--' + el.dataset.to)).y - centerOf(el).y,
        rotation: 0, scale: 1.1, duration: 0.55, stagger: 0.05, ease: 'power3.inOut',
      }, 1.8)
      .to(mapped, { autoAlpha: 0, scale: 1.25, duration: 0.22, stagger: 0.05 }, 2.18)
      .to(loose, { autoAlpha: 0, scale: 0.85, duration: 0.4, stagger: 0.03 }, 1.8)
      .fromTo('.s3-head', { autoAlpha: 0, y: -10 }, { autoAlpha: 1, y: 0, duration: 0.4 }, 2.2)
      .fromTo('.s3-line', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 2.15)
      .fromTo('.node', { autoAlpha: 0, scale: 0.94 }, { autoAlpha: 1, scale: 1, duration: 0.4, stagger: 0.07, ease: 'power3.out' }, 2.28)
      .fromTo('.s3-line__draw', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6, ease: 'none' }, 2.5)
      .fromTo('.s3-ai', { autoAlpha: 0, x: 36 }, { autoAlpha: 1, x: 0, duration: 0.55, ease: 'power3.out' }, 2.6)
      .fromTo('.chapter[data-c="3"]', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.out' }, 2.3)
      .addLabel('s3', 3.2)

      /* ---- Stage 3 → 4 : resolution ---- */
      .to('.chapter[data-c="3"]', { autoAlpha: 0, y: -30, duration: 0.4, ease: 'power2.in' }, 3.6)
      .to('.s3-ai', { autoAlpha: 0, x: 30, duration: 0.4 }, 3.6)
      .to('.s3-path', { autoAlpha: 0, scale: 0.86, x: -10, y: 30, transformOrigin: '30% 50%', duration: 0.6 }, 3.62)
      .to('#stage3d', { rotationX: 0, rotationY: 0, duration: 1.1 }, 3.6)
      .fromTo('.s4-panel', { autoAlpha: 0, y: 70, scale: 0.95 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.8, ease: 'power3.out' }, 3.8)
      .fromTo('.steps li', { autoAlpha: 0, x: -10 }, { autoAlpha: 1, x: 0, stagger: 0.1, duration: 0.4, ease: 'power3.out' }, 4.05)
      .fromTo('.steps__fill', { scaleY: 0 }, { scaleY: 1, duration: 0.55, ease: 'none' }, 4.1)
      .fromTo('.s4-side > *', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, stagger: 0.12, duration: 0.45, ease: 'power3.out' }, 4.2)
      .fromTo('.refund__bar i', { scaleX: 0 }, { scaleX: 1, duration: 0.45, ease: 'power2.out' }, 4.45)
      .fromTo('.panel__foot > *', { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.35 }, 4.5)
      .fromTo('.chapter[data-c="4"]', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.out' }, 3.95)
      .addLabel('s4', 5.0)
      .to({}, { duration: 0.35 });

    return t;
  }

  const mm = gsap.matchMedia();
  mm.add({
    mobile: '(max-width: 960px)',
    desktop: '(min-width: 961px)',
  }, ctx => {
    const { mobile } = ctx.conditions;
    tl = buildTimeline(mobile, reduce);
    st = tl.scrollTrigger || null;
    updateProgress(0);

    // Chapter CTA becomes focusable only when visible
    const ch4link = $('.chapter[data-c="4"] a');

    if (st) {
      goTo = n => {
        const p = tl.labels['s' + n] / tl.duration();
        const y = st.start + (st.end - st.start) * p;
        lenis ? lenis.scrollTo(y, { duration: 1.6 + Math.abs(window.scrollY - y) / 2500 }) : window.scrollTo({ top: y, behavior: 'smooth' });
      };
      scrollToTop = cb => {
        if (window.scrollY < 4) { cb && cb(); return; }
        if (lenis) lenis.scrollTo(0, { duration: 1.4, onComplete: () => cb && cb() });
        else { window.scrollTo({ top: 0, behavior: 'smooth' }); setTimeout(() => cb && cb(), 700); }
      };
      tl.eventCallback('onUpdate', () => { ch4link.tabIndex = tl.progress() > 0.85 ? 0 : -1; });
    } else {
      // Reduced motion: no pinning or scrubbing — the progress steps switch states instantly.
      goTo = n => {
        tl.seek('s' + n);
        updateProgress(tl.progress());
        ch4link.tabIndex = n === 4 ? 0 : -1;
      };
      scrollToTop = cb => { goTo(1); cb && cb(); };
    }

    return () => { tl = null; st = null; };
  });

  // Fonts change text metrics; recalc positions once they're in.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fit(); ScrollTrigger.refresh(); });
  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
