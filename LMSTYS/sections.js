/* =========================================================
   LMSTYS — Sections 02–08 + footer
   Interactions + GSAP ScrollTrigger choreography
   (relies on window.LMSTYS exposed by main.js)
   ========================================================= */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const L = window.LMSTYS || {};
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGSAP = !!(window.gsap && window.ScrollTrigger);
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const isDesktop = () => window.matchMedia('(min-width: 961px)').matches;

  /* ---------- Logos ---------- */
  function logo(domain, name, mod) {
    if (L.logoTile) return L.logoTile({ domain, name }, mod);
    const s = document.createElement('span');
    s.className = 'logo-tile is-mono';
    s.textContent = name.charAt(0);
    return s;
  }
  function fillLogos(root = document) {
    $$('.lg[data-d]', root).forEach(el => {
      if (el.firstElementChild) return;
      el.appendChild(logo(el.dataset.d, el.dataset.n || '?'));
    });
  }

  /* ---------- Toast ---------- */
  const toastEl = $('#toast');
  let toastT;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('is-on'), 2800);
  }

  /* ---------- Smooth anchor scrolling ---------- */
  function docTop(el) {
    const host = el.parentElement && el.parentElement.classList.contains('pin-spacer') ? el.parentElement : el;
    return host.getBoundingClientRect().top + window.scrollY;
  }
  function scrollToEl(target, offset = 0) {
    const el = typeof target === 'string' ? $(target) : target;
    if (!el) return;
    const y = Math.max(0, docTop(el) + offset);
    if (L.lenis) L.lenis.scrollTo(y, { duration: Math.min(2.6, 1.2 + Math.abs(window.scrollY - y) / 5000) });
    else window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-scroll]');
    if (a) {
      e.preventDefault();
      if (L.closeMenu) L.closeMenu();
      scrollToEl(a.getAttribute('href'));
      return;
    }
    const top = e.target.closest('[data-top]');
    if (top) {
      e.preventDefault();
      if (L.lenis) L.lenis.scrollTo(0, { duration: 2.4 }); else window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

  /* =======================================================
     02 · FIND A COMPANY — directory
     ======================================================= */
  const CH = [['phone', 'Phone'], ['chat', 'Live chat'], ['mail', 'Email'], ['at', 'Social']];
  const DIR = [
    { id: 'amazon',  name: 'Amazon',   d: 'amazon.com',   cat: 'Retail',    sub: 'Online retail',        score: 3.9, r: [4.2, 3.8, 3.7], ch: ['~6 min', '~2 min', '~24 h', '~3 h'], lvl: 4, contacts: 22 },
    { id: 'walmart', name: 'Walmart',  d: 'walmart.com',  cat: 'Retail',    sub: 'Retail & grocery',     score: 3.6, r: [3.7, 3.5, 3.6], ch: ['~11 min', '~4 min', '~48 h', null],  lvl: 3, contacts: 13 },
    { id: 'apple',   name: 'Apple',    d: 'apple.com',    cat: 'Tech',      sub: 'Devices & services',   score: 4.3, r: [4.4, 4.3, 4.1], ch: ['~5 min', '~3 min', null, '~6 h'],    lvl: 4, contacts: 12 },
    { id: 'uber',    name: 'Uber',     d: 'uber.com',     cat: 'Travel',    sub: 'Rides & delivery',     score: 3.2, r: [3.0, 3.3, 3.2], ch: [null, '~3 min', '~36 h', '~5 h'],     lvl: 3, contacts: 7 },
    { id: 'att',     name: 'AT&T',     d: 'att.com',      cat: 'Telecom',   sub: 'Wireless & internet',  score: 2.9, r: [2.7, 3.0, 2.9], ch: ['~18 min', '~7 min', null, '~4 h'],   lvl: 4, contacts: 18 },
    { id: 'verizon', name: 'Verizon',  d: 'verizon.com',  cat: 'Telecom',   sub: 'Wireless',             score: 3.1, r: [3.0, 3.2, 3.0], ch: ['~14 min', '~6 min', null, '~5 h'],   lvl: 4, contacts: 16 },
    { id: 'delta',   name: 'Delta',    d: 'delta.com',    cat: 'Travel',    sub: 'Airline',              score: 3.7, r: [3.6, 3.8, 3.7], ch: ['~22 min', '~5 min', '~5 days', '~2 h'], lvl: 4, contacts: 15 },
    { id: 'bestbuy', name: 'Best Buy', d: 'bestbuy.com',  cat: 'Retail',    sub: 'Electronics retail',   score: 3.4, r: [3.3, 3.4, 3.5], ch: ['~12 min', '~5 min', null, '~6 h'],   lvl: 4, contacts: 9 },
    { id: 'paypal',  name: 'PayPal',   d: 'paypal.com',   cat: 'Finance',   sub: 'Payments',             score: 3.0, r: [2.8, 3.1, 3.0], ch: ['~16 min', '~8 min', null, null],     lvl: 3, contacts: 11 },
  ];
  const LEVELS = ['Frontline support', 'Team lead', 'Customer relations', 'Executive office'];
  const escLabel = l => (l >= 4 ? 'Executive' : l === 3 ? 'Supervisor' : 'Limited');

  const grid = $('#dirGrid');
  const profile = $('#dirProfile');
  let selected = DIR[0];

  DIR.forEach(c => {
    const cell = document.createElement('div');
    cell.className = 'dcell';
    cell.innerHTML = `
      <button type="button" class="dcard" data-id="${c.id}" aria-pressed="false" aria-label="${esc(c.name)} — show profile">
        <div class="dcard__top">
          <span class="lg" data-d="${c.d}" data-n="${esc(c.name)}"></span>
          <div><p class="dcard__n">${esc(c.name)}</p><p class="dcard__c">${esc(c.sub)}</p></div>
          <div class="dcard__score"><b>${c.score.toFixed(1)}</b><small>sample</small></div>
          <span class="dcard__cta">View profile →</span>
        </div>
        <div class="dcard__bar"><i style="--v:${(c.score / 5).toFixed(2)}"></i></div>
        <div class="dcard__foot">
          <span class="chans">${CH.map(([ic, n], i) => `<span class="${c.ch[i] ? '' : 'is-off'}" title="${n}${c.ch[i] ? '' : ' · not offered'}"><svg class="i"><use href="#i-${ic}"/></svg></span>`).join('')}</span>
          <span class="esc"><i>${[1, 2, 3, 4].map(n => `<b class="${n <= c.lvl ? 'on' : ''}"></b>`).join('')}</i>${escLabel(c.lvl)}</span>
        </div>
      </button>`;
    grid.appendChild(cell);
  });

  function renderProfile(c, animate) {
    profile.innerHTML = `
      <div class="${animate ? 'dp-swap' : ''}">
        <div class="dp-head">
          <span class="lg lg--lg" data-d="${c.d}" data-n="${esc(c.name)}"></span>
          <div><h3>${esc(c.name)}</h3><p>${esc(c.sub)} · ${c.contacts} contacts mapped</p></div>
        </div>
        <div class="dp-score">
          <div class="dp-score__big"><b>${c.score.toFixed(1)}</b><small>Community score · sample</small></div>
          <div class="dp-subs">
            ${['Response', 'Resolution', 'Fairness'].map((n, i) => `<div class="dp-sub"><span>${n}</span><span class="dcard__bar"><i style="--v:${(c.r[i] / 5).toFixed(2)}"></i></span><b>${c.r[i].toFixed(1)}</b></div>`).join('')}
          </div>
        </div>
        <div class="dp-block">
          <p class="dp-h">Support channels · typical wait</p>
          <div class="dp-chans">
            ${CH.map(([ic, n], i) => `<div class="dp-chan ${c.ch[i] ? '' : 'is-off'}"><svg class="i"><use href="#i-${ic}"/></svg><div>${n}<small>${c.ch[i] || 'Not offered'}</small></div></div>`).join('')}
          </div>
        </div>
        <div class="dp-block">
          <p class="dp-h">Escalation availability</p>
          <ul class="dp-ladder">
            ${LEVELS.map((n, i) => `<li class="${i < c.lvl ? '' : 'is-off'}"><span class="lv">L${i + 1}</span>${n}${i < c.lvl ? '<span class="ok">Contacts mapped</span>' : '<span class="no">Not mapped yet</span>'}</li>`).join('')}
          </ul>
        </div>
        <div class="dp-actions">
          <button type="button" class="btn btn--ink" data-profile>View Company Profile <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
          <button type="button" class="btn btn--ghost" data-start>Start a case with ${esc(c.name)}</button>
        </div>
      </div>`;
    fillLogos(profile);
  }

  function select(c, animate = true) {
    selected = c;
    $$('.dcard', grid).forEach(b => {
      const on = b.dataset.id === c.id;
      b.classList.toggle('is-sel', on);
      b.setAttribute('aria-pressed', String(on));
    });
    renderProfile(c, animate);
  }

  grid.addEventListener('click', e => {
    const b = e.target.closest('.dcard');
    if (!b) return;
    select(DIR.find(c => c.id === b.dataset.id));
    if (!isDesktop()) scrollToEl(profile, -(($('#nav') || {}).offsetHeight || 64) - 12);
  });
  profile.addEventListener('click', e => {
    if (e.target.closest('[data-profile]')) location.href = `company.html?c=${selected.id}`;
    if (e.target.closest('[data-start]')) location.href = `assistant.html?c=${selected.id}`;
  });

  const dirSearch = $('#dirSearch');
  const dirCount = $('#dirCount');
  const dirEmpty = $('#dirEmpty');
  let cat = 'All';
  function applyFilter() {
    const q = dirSearch.value.trim().toLowerCase();
    let shown = 0;
    let firstVisible = null;
    $$('.dcard', grid).forEach(b => {
      const c = DIR.find(x => x.id === b.dataset.id);
      const ok = (cat === 'All' || c.cat === cat) && (!q || `${c.name} ${c.sub} ${c.cat}`.toLowerCase().includes(q));
      b.classList.toggle('is-dim', !ok);
      b.tabIndex = ok ? 0 : -1;
      if (ok) { shown++; if (!firstVisible) firstVisible = c; }
    });
    dirCount.textContent = `${shown} shown`;
    dirEmpty.hidden = shown > 0;
    if (firstVisible && !$(`.dcard[data-id="${selected.id}"]`, grid).classList.contains('is-dim')) return;
    if (firstVisible) select(firstVisible);
  }
  const showAll = () => { grid.classList.add('is-all'); if (hasGSAP) ScrollTrigger.refresh(); };
  $('#dirMore').addEventListener('click', showAll);
  dirSearch.addEventListener('input', () => { if (!grid.classList.contains('is-all')) showAll(); applyFilter(); });
  $('#dirFilters').addEventListener('click', e => {
    const b = e.target.closest('.dir-filter');
    if (!b) return;
    cat = b.dataset.cat;
    if (!grid.classList.contains('is-all')) showAll();
    $$('.dir-filter').forEach(x => x.classList.toggle('is-on', x === b));
    applyFilter();
  });
  select(DIR[0], false);

  /* =======================================================
     04 · AI ASSISTANT — interactive follow-ups
     ======================================================= */
  const thread = $('#asstThread');
  const asstForm = $('#asstForm');
  const asstQ = $('#asstQ');
  const asstState = $('#asstState');
  const ANSWERS = {
    no: { q: 'What if they say no?', a: 'Stay calm and ask: “Who in your company is able to approve this?” Note the rep’s name and the time. If they still refuse, tell them you’ll escalate to Executive Customer Relations and the FCC — then do it. Your case file and letter are ready.' },
    credit: { q: 'How much credit can I expect?', a: 'For 6 days at $89.99 a month, a prorated outage credit is about $18. Many providers also credit each missed technician appointment — ask for both, and ask for confirmation in writing.' },
    email: { q: 'Draft the email for me', a: 'Done — I’ve drafted a 168-word email to Executive Customer Relations with your outage dates and both missed appointments. <a href="#letters" data-scroll>Open it in the Letter Generator →</a>' },
  };
  let busy = false;

  function addMsg(html, who) {
    const m = document.createElement('div');
    if (who === 'user') {
      m.className = 'm m--user';
      m.innerHTML = `<p>${html}</p><span class="m__time">Maya · now</span>`;
    } else {
      m.className = 'm m--ai';
      m.innerHTML = `<div class="m--ai-text">${html}</div>`;
    }
    thread.appendChild(m);
    if (hasGSAP && !reduce) gsap.from(m, { y: 14, autoAlpha: 0, duration: .45, ease: 'power3.out' });
    thread.scrollTop = thread.scrollHeight;
    return m;
  }
  function reply(qText, aHtml) {
    if (busy) return;
    busy = true;
    $$('#asstSuggest button').forEach(b => { b.disabled = true; });
    addMsg(esc(qText), 'user');
    const typing = document.createElement('div');
    typing.className = 'm m--ai';
    typing.innerHTML = '<div class="m--typing"><i></i><i></i><i></i></div>';
    setTimeout(() => { thread.appendChild(typing); thread.scrollTop = thread.scrollHeight; }, 250);
    setTimeout(() => {
      typing.remove();
      const m = addMsg('', 'ai');
      const box = m.firstElementChild;
      const finish = () => {
        box.innerHTML = aHtml;
        busy = false;
        $$('#asstSuggest button').forEach(b => { if (!b.dataset.used) b.disabled = false; });
        thread.scrollTop = thread.scrollHeight;
      };
      if (reduce) { finish(); return; }
      const plain = aHtml.replace(/<[^>]+>/g, '');
      let i = 0;
      const t = setInterval(() => {
        i += 3;
        box.textContent = plain.slice(0, i);
        thread.scrollTop = thread.scrollHeight;
        if (i >= plain.length) { clearInterval(t); finish(); }
      }, 16);
    }, 1100);
  }
  $('#asstSuggest').addEventListener('click', e => {
    const b = e.target.closest('button[data-q]');
    if (!b || busy) return;
    b.dataset.used = '1';
    b.hidden = true;
    const A = ANSWERS[b.dataset.q];
    reply(A.q, A.a);
  });
  asstForm.addEventListener('submit', e => {
    e.preventDefault();
    const q = asstQ.value.trim();
    if (!q || busy) return;
    asstQ.value = '';
    reply(q, 'Good question. Based on your case, I’d still start with the Retention call today and keep notes of every conversation — names, times and reference numbers. I’ll update your plan as things change.');
  });
  $$('[data-copy]').forEach(b => b.addEventListener('click', () => {
    copyText($(b.dataset.copy).innerText, 'Script copied to clipboard');
  }));

  function copyText(text, msg) {
    const done = () => toast(msg);
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done));
    else fallbackCopy(text, done);
  }
  function fallbackCopy(text, done) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;opacity:0;';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (err) { /* ignore */ }
    ta.remove();
    done();
  }

  /* =======================================================
     05 · LETTER GENERATOR
     ======================================================= */
  const { PRESETS, FACT_LABELS } = L.docgen;

  const ltr = { company: 'bestbuy', res: 'refund', tone: 'firm', type: 'letter' };
  const ltrDoc = $('#ltrDoc');
  const ltrIssue = $('#ltrIssue');
  const ltrFacts = $('#ltrFacts');

  // fixed line skeleton — content swaps, nodes stay (so scroll timelines keep their targets)
  ltrDoc.innerHTML = '<div class="ld-line ld-from"></div><p class="ld-line ld-re"></p><p class="ld-line"></p><p class="ld-line"></p><p class="ld-line"></p><p class="ld-line ld-ask"></p><p class="ld-line"></p><div class="ld-line ld-sign"></div>';
  const lines = $$('.ld-line', ltrDoc);

  function renderFacts() {
    const P = PRESETS[ltr.company];
    ltrFacts.innerHTML = Object.keys(FACT_LABELS).map(k => `<span class="fact" data-k="${k}"><small>${FACT_LABELS[k]}</small>${esc(P.facts[k])}</span>`).join('');
  }
  function renderDoc() {
    const out = L.docgen.compose(ltr);
    out.lines.forEach((html, i) => { lines[i].innerHTML = html; });
    $('#ltrWords').textContent = `${ltrDoc.innerText.trim().split(/\s+/).length} words`;
    $('#ltrFile').textContent = out.file;
  }
  function setCompany(key) {
    ltr.company = key;
    const P = PRESETS[key];
    ltrIssue.value = P.messy;
    const lg = $('#ltrLogo');
    lg.dataset.d = P.d; lg.dataset.n = P.name;
    lg.replaceChildren(logo(P.d, P.name));
    renderFacts();
    renderDoc();
  }
  setCompany('bestbuy');

  let refreshT;
  function softRefresh() {
    clearTimeout(refreshT);
    refreshT = setTimeout(() => hasGSAP && ScrollTrigger.refresh(), 250);
  }
  function flashDoc() {
    if (!hasGSAP || reduce) return;
    gsap.fromTo(lines, { opacity: .15 }, { opacity: 1, duration: .5, stagger: .05, ease: 'power2.out', overwrite: 'auto' });
  }
  $('#ltrCompany').addEventListener('change', e => { setCompany(e.target.value); flashDoc(); softRefresh(); });
  function segGroup(id, key) {
    $(id).addEventListener('click', e => {
      const b = e.target.closest('button[data-v]');
      if (!b) return;
      ltr[key] = b.dataset.v;
      $$('button', $(id)).forEach(x => x.setAttribute('aria-checked', String(x === b)));
      renderDoc(); flashDoc(); softRefresh();
    });
  }
  segGroup('#ltrType', 'type');
  segGroup('#ltrRes', 'res');
  segGroup('#ltrTone', 'tone');
  $('#ltrForm').addEventListener('submit', e => {
    e.preventDefault();
    renderDoc(); flashDoc();
    if (!isDesktop()) scrollToEl($('.ltr-out'), -80);
    toast('Letter generated from your description');
  });
  ltrIssue.addEventListener('input', () => {
    $$('.fact', ltrFacts).forEach(f => f.classList.add('is-lit'));
  });

  const ltrEdit = $('#ltrEdit');
  ltrEdit.addEventListener('click', () => {
    const on = ltrEdit.getAttribute('aria-pressed') !== 'true';
    ltrEdit.setAttribute('aria-pressed', String(on));
    ltrEdit.querySelector('span').textContent = on ? 'Done' : 'Edit';
    ltrDoc.setAttribute('contenteditable', on ? 'true' : 'false');
    if (on) { ltrDoc.focus({ preventScroll: true }); toast('Editing enabled — click anywhere in the letter'); }
  });
  $('#ltrCopy').addEventListener('click', () => copyText(ltrDoc.innerText, 'Letter copied to clipboard'));
  $('#ltrDownload').addEventListener('click', () => {
    const blob = new Blob([ltrDoc.innerText], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = $('#ltrFile').textContent + '.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('Letter downloaded as a text file (PDF export comes later)');
  });

  /* =======================================================
     06 · COMMUNITY interactions
     ======================================================= */
  $$('.vote').forEach(b => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', String(on));
    b.querySelector('span').textContent = (+b.dataset.n + (on ? 1 : 0)).toLocaleString();
  }));
  $$('.com-follow').forEach(b => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', String(on));
    b.textContent = on ? 'Following' : 'Follow';
  }));

  /* =======================================================
     07 · DASHBOARD interactions
     ======================================================= */
  const bell = $('#dashBell');
  const me = $('#dashMe');
  const pops = { bell: $('#dashNotif'), me: $('#dashProfile') };
  function closePops(except) {
    if (except !== 'bell') { pops.bell.hidden = true; bell.setAttribute('aria-expanded', 'false'); }
    if (except !== 'me') { pops.me.hidden = true; me.setAttribute('aria-expanded', 'false'); }
  }
  bell.addEventListener('click', e => {
    e.stopPropagation();
    const open = pops.bell.hidden;
    closePops('bell');
    pops.bell.hidden = !open;
    bell.setAttribute('aria-expanded', String(open));
  });
  me.addEventListener('click', e => {
    e.stopPropagation();
    const open = pops.me.hidden;
    closePops('me');
    pops.me.hidden = !open;
    me.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', e => { if (!e.target.closest('.dash-pop')) closePops(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closePops(); });
  $('#dashMarkRead').addEventListener('click', () => {
    $$('.dash-notif li').forEach(li => li.classList.remove('is-new'));
    $('#dashBadge').hidden = true;
  });
  $$('.dash-pop a, .dash-nav a, .dd-doc').forEach(a => a.addEventListener('click', () => { location.href = 'dashboard.html'; }));
  $('.dash-new').addEventListener('click', () => { location.href = 'assistant.html'; });
  $$('[data-toast]').forEach(b => b.addEventListener('click', () => toast(b.dataset.toast)));
  $$('.dd-tabs button').forEach(b => b.addEventListener('click', () => {
    $$('.dd-tabs button').forEach(x => x.setAttribute('aria-selected', String(x === b)));
    $$('.dd-pane').forEach(p => { p.hidden = p.dataset.pane !== b.dataset.pane; });
  }));

  /* ---------- Footer newsletter ---------- */
  $('#ftNews').addEventListener('submit', e => {
    e.preventDefault();
    const v = $('#ftEmail').value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { toast('Please enter a valid email address'); $('#ftEmail').focus(); return; }
    $('#ftEmail').value = '';
    toast('Thanks — you’re on the list (preview, nothing was sent)');
  });

  fillLogos();

  /* =======================================================
     MOTION
     ======================================================= */
  if (!hasGSAP) return;

  /* ---------- Editorial headline reveals ---------- */
  function splitWords(el, cls = 'w') {
    const walk = node => {
      Array.from(node.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(p => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
            const w = document.createElement('span');
            w.className = cls;
            if (cls === 'w') {
              const inner = document.createElement('span');
              inner.className = 'w__in';
              inner.textContent = p;
              w.appendChild(inner);
            } else {
              w.textContent = p;
            }
            frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) {
          walk(n);
        }
      });
    };
    walk(el);
  }
  $$('[data-split]').forEach(el => splitWords(el));
  splitWords($('.cta-title'), 'cta-word');

  if (!reduce) {
    $$('[data-split]').forEach(el => {
      gsap.from($$('.w__in', el), {
        yPercent: 118, duration: 1.25, ease: 'expo.out', stagger: 0.045,
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      });
    });
    $$('.sec-head').forEach(h => {
      const bits = $$('.kicker, .lede, .dir-search, .com-stats', h);
      if (bits.length) gsap.from(bits, { y: 22, autoAlpha: 0, duration: 1, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: h, start: 'top 85%', once: true } });
    });
    if ($('.about-grid')) gsap.from('.about-card', { y: 40, autoAlpha: 0, duration: 1.1, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '.about-grid', start: 'top 85%', once: true } });
  }

  /* ---------- Nav: current section ---------- */
  const navMap = { companies: 'companies', 'how-it-works': 'how-it-works', assistant: 'assistant', community: 'community', about: 'about' };
  Object.keys(navMap).forEach(id => {
    const link = $(`.nav__links a[href="#${id}"]`);
    const sec = document.getElementById(id);
    if (!link || !sec) return;
    ScrollTrigger.create({ trigger: sec, start: 'top 55%', end: 'bottom 45%', refreshPriority: -1, onToggle: self => link.classList.toggle('is-current', self.isActive) });
  });

  const seeded = i => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };

  const mm = gsap.matchMedia();
  mm.add({
    desktop: '(min-width: 961px)',
    mobile: '(max-width: 960px)',
    motion: '(prefers-reduced-motion: no-preference)',
  }, ctx => {
    const { desktop, motion } = ctx.conditions;

    /* =====================================================
       02 · directory assembles from scattered cards
       ===================================================== */
    if (motion) {
      const k = desktop ? 1 : 0.35;
      gsap.fromTo('.dcell', {
        x: i => (seeded(i) - 0.5) * 320 * k,
        y: i => (110 + seeded(i + 9) * 220) * (desktop ? 1 : 0.5),
        rotation: i => (seeded(i + 3) - 0.5) * 16,
        scale: 0.84, autoAlpha: 0,
      }, {
        x: 0, y: 0, rotation: 0, scale: 1, autoAlpha: 1, ease: 'power3.out',
        stagger: { each: 0.06, from: 'center' },
        scrollTrigger: { trigger: '#dirGrid', start: 'top 95%', end: desktop ? 'top 42%' : 'top 55%', scrub: 0.9 },
      });
      gsap.fromTo('#dirProfile', { x: desktop ? 60 : 0, y: desktop ? 0 : 40, autoAlpha: 0 }, {
        x: 0, y: 0, autoAlpha: 1, ease: 'power2.out',
        scrollTrigger: { trigger: desktop ? '#dirGrid' : '#dirProfile', start: desktop ? 'top 75%' : 'top 92%', end: desktop ? 'top 40%' : 'top 60%', scrub: 0.9 },
      });
      gsap.fromTo('.dir-filter', { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.04, duration: 0.7, ease: 'power3.out', scrollTrigger: { trigger: '#dirFilters', start: 'top 92%', once: true } });
    }

    /* =====================================================
       03 · How it works — pinned product walkthrough
       ===================================================== */
    const hiw = $('#how-it-works');
    const scr = $$('.hiw-screen');
    const chips = $$('.hiw-chip > span');
    const steps = $$('#hiwSteps li');
    const bars = $$('.hiw-bars i');
    const nodes = $$('.scr-tl__node');
    const t1 = $('#hiwTyped1'), t2 = $('#hiwTyped2');
    const T1 = 'Verizon';
    const T2 = 'I was charged a $35 upgrade fee twice on my October bill. The chat agent said it would be removed — it wasn’t.';
    const ty = { a: 0, b: 0 };
    const B = [0, 1.45, 3.45, 4.95];          // step boundaries
    const E = [1.05, 3.0, 4.5];               // "fully built" moment of each step

    const hiwTl = gsap.timeline({ defaults: { ease: 'power2.inOut' }, paused: !motion });
    const swap = (from, to, at) => {
      hiwTl.to(scr[from], { autoAlpha: 0, y: -26, duration: 0.42 }, at)
        .to(chips[from], { autoAlpha: 0, y: -10, duration: 0.25 }, at)
        .fromTo(chips[to], { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power3.out' }, at + 0.15)
        .fromTo(scr[to], { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power3.out' }, at + 0.15);
    };
    hiwTl
      .fromTo(ty, { a: 0 }, { a: 1, duration: 0.6, ease: 'none', onUpdate: () => { t1.textContent = T1.slice(0, Math.round(ty.a * T1.length)); } }, 0)
      .fromTo('.scr-results', { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.3 }, 0.45)
      .fromTo('.scr-res', { autoAlpha: 0, x: -8 }, { autoAlpha: 1, x: 0, stagger: 0.08, duration: 0.3 }, 0.5)
      .fromTo('.scr-note', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0.8);
    swap(0, 1, 1.3);
    hiwTl
      .fromTo(ty, { b: 0 }, { b: 1, duration: 0.9, ease: 'none', onUpdate: () => { t2.textContent = T2.slice(0, Math.round(ty.b * T2.length)); } }, 1.6)
      .fromTo('.scr-sub', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, 2.35)
      .fromTo('.scr-tags span', { autoAlpha: 0, scale: 0.8 }, { autoAlpha: 1, scale: 1, stagger: 0.08, duration: 0.25, ease: 'back.out(2)' }, 2.4)
      .fromTo('.scr-attach', { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.3 }, 2.7);
    swap(1, 2, 3.3);
    hiwTl
      .fromTo('.scr-opt', { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, stagger: 0.1, duration: 0.35, ease: 'power3.out' }, 3.6)
      .fromTo('.meter i', { scaleX: 0 }, { scaleX: 1, stagger: 0.1, duration: 0.5, ease: 'power2.out' }, 3.75)
      .fromTo('.scr-why', { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.3 }, 4.2);
    hiwTl.to({}, { duration: 0.45 }, 4.5);

    const syncSteps = () => {
      const t = hiwTl.time();
      const cur = t < B[1] ? 0 : t < B[2] ? 1 : 2;
      steps.forEach((li, i) => { li.classList.toggle('is-on', i === cur); li.classList.toggle('is-done', i < cur); });
      $('#hiwStepNum').textContent = cur + 1;
      bars.forEach((b, i) => b.style.setProperty('--f', gsap.utils.clamp(0, 1, (t - B[i]) / (B[i + 1] - B[i])).toFixed(3)));
    };
    hiwTl.eventCallback('onUpdate', syncSteps);

    let hiwST = null;
    if (motion) {
      hiwST = ScrollTrigger.create({
        trigger: hiw, start: 'top top', end: () => '+=' + Math.round(window.innerHeight * 2.3), pin: true, scrub: 0.8,
        animation: hiwTl, invalidateOnRefresh: true, anticipatePin: 1,
      });
      // depth on approach
      gsap.fromTo('.hiw-win', { rotationX: 12, y: 80, transformPerspective: 1600 }, {
        rotationX: 0, y: 0, ease: 'none',
        scrollTrigger: { trigger: hiw, start: 'top bottom', end: 'top top', scrub: true },
      });
    } else {
      hiwTl.seek(E[0]);
      syncSteps();
    }
    steps.forEach((li, i) => {
      li.style.cursor = 'pointer';
      li.onclick = () => {
        if (hiwST) {
          const y = hiwST.start + (hiwST.end - hiwST.start) * (E[i] / hiwTl.duration());
          if (L.lenis) L.lenis.scrollTo(y, { duration: 1.2 }); else window.scrollTo({ top: y, behavior: 'smooth' });
        } else {
          hiwTl.seek(E[i]);
          syncSteps();
        }
      };
    });

    /* =====================================================
       04 · Assistant — read, analyse, plan
       ===================================================== */
    const asTl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
    const setState = (txt, done) => () => {
      asstState.lastChild.textContent = txt;
      asstState.classList.toggle('is-done', !!done);
    };
    asTl
      .call(setState('Reading'), null, 0)
      .fromTo('#asstUserMsg', { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6 }, 0)
      .fromTo('#asstAnalysis', { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5 }, 0.7)
      .fromTo('#asstAnalysis', { '--scan': '-80px' }, { '--scan': '320px', duration: 2.4, ease: 'none' }, 0.8)
      .fromTo('.asst-checks li', { autoAlpha: 0, x: -10 }, { autoAlpha: 1, x: 0, duration: 0.35, stagger: 0.42 }, 1.0);
    $$('.hl').forEach((h, i) => asTl.fromTo(h, { backgroundSize: '0% 100%' }, { backgroundSize: '100% 100%', duration: 0.4, ease: 'power2.out' }, 0.9 + i * 0.42));
    asTl
      .call(setState('Planning'), null, 2.4)
      .fromTo('#asstPlan', { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6 }, 3.0)
      .fromTo('#asstPlan > *', { y: 10, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.4, stagger: 0.12 }, 3.1)
      .fromTo('.asst-steps li', { x: -10, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.35, stagger: 0.12 }, 3.5)
      .fromTo('.asst-ch', { scale: 0.9, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.3, stagger: 0.08 }, 4.0)
      .to(thread, { scrollTop: () => thread.scrollHeight - thread.clientHeight, duration: 2.6, ease: 'power1.inOut' }, 3.0)
      .call(setState('Plan ready', true), null, 4.6)
      .fromTo('#asstSuggest button', { y: 8, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.08, duration: 0.35 }, 4.6);

    if (motion) {
      ScrollTrigger.create({ trigger: '#asstApp', start: 'top 72%', once: true, onEnter: () => asTl.play() });
      gsap.fromTo('#asstApp', { y: 70, rotationY: desktop ? -6 : 0, transformPerspective: 1800 }, {
        y: 0, rotationY: 0, ease: 'none',
        scrollTrigger: { trigger: '#assistant', start: 'top bottom', end: 'top 25%', scrub: true },
      });
      gsap.from('.asst-points li', { x: -16, autoAlpha: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.asst-points', start: 'top 85%', once: true } });
    } else {
      asTl.progress(1);
      thread.scrollTop = 0;
    }

    /* =====================================================
       05 · Letter — raw facts travel into a typeset document
       ===================================================== */
    const bench = $('#ltrBench');
    const tokWrap = $('#ltrTokens');
    tokWrap.innerHTML = '';
    const KEYS = ['item', 'date', 'amount', 'ref'];
    const toks = KEYS.map(k => {
      const t = document.createElement('span');
      t.className = 'ltr-token';
      t.dataset.k = k;
      tokWrap.appendChild(t);
      return t;
    });
    const rel = el => {
      const b = bench.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      return { x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height };
    };
    const src = k => $(`.fact[data-k="${k}"]`, ltrFacts);
    const dst = k => $(`.ld-fact[data-k="${k}"]`, ltrDoc);
    const syncTokText = () => toks.forEach(t => { const s = src(t.dataset.k); t.textContent = s ? s.lastChild.textContent : ''; });

    const ltrTl = gsap.timeline({ defaults: { ease: 'power2.inOut' }, paused: !motion });
    ltrTl
      .fromTo('.ltr-doc', { rotationX: 14, y: 50, scale: 0.96, transformPerspective: 1800 }, { rotationX: 0, y: 0, scale: 1, duration: 1.4, ease: 'power2.out' }, 0)
      .fromTo(lines, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.55, stagger: 0.16, ease: 'power1.inOut' }, 0.2)
      .fromTo('.ltr-flow span', { x: 0, y: 0, autoAlpha: 0 }, {
        x: () => (isDesktop() ? $('.ltr-flow').clientWidth - 12 : 0),
        y: () => (isDesktop() ? 0 : $('.ltr-flow').clientHeight * 0.76),
        autoAlpha: 1, duration: 0.8, stagger: 0.25, ease: 'none', repeat: 0,
      }, 0.3);
    toks.forEach((t, i) => {
      const at = 0.45 + i * 0.22;
      ltrTl.fromTo(t,
        { x: () => { const s = src(t.dataset.k); return s ? rel(s).x : 0; }, y: () => { const s = src(t.dataset.k); return s ? rel(s).y : 0; }, autoAlpha: 0, scale: 1 },
        { x: () => { const d = dst(t.dataset.k); return d ? rel(d).x - 4 : 0; }, y: () => { const d = dst(t.dataset.k); return d ? rel(d).y - 3 : 0; }, autoAlpha: 1, scale: 0.94, duration: 0.7, ease: 'power3.inOut', immediateRender: false }, at)
        .to(t, { autoAlpha: 0, duration: 0.15 }, at + 0.68);
    });
    ltrTl.to({}, { duration: 0.2 });
    const litSync = () => {
      const t = ltrTl.time();
      $$('.fact', ltrFacts).forEach((f, i) => f.classList.toggle('is-lit', t > 0.3 + i * 0.22));
      $$('.ld-fact', ltrDoc).forEach(f => {
        const i = KEYS.indexOf(f.dataset.k || '');
        f.classList.toggle('is-lit', i >= 0 ? t > 1.1 + i * 0.22 : t > 2);
      });
    };
    ltrTl.eventCallback('onUpdate', litSync);
    syncTokText();
    if (motion) {
      ScrollTrigger.create({
        trigger: bench, start: desktop ? 'top 72%' : 'top 80%', end: desktop ? 'bottom 82%' : 'center 40%',
        animation: ltrTl, scrub: 0.9, invalidateOnRefresh: true,
        onRefresh: () => { syncTokText(); litSync(); },
      });
    } else {
      ltrTl.progress(1);
      litSync();
    }
    // keep tokens in sync when the letter is regenerated
    const ltrObs = new MutationObserver(() => { syncTokText(); litSync(); });
    ltrObs.observe(ltrFacts, { childList: true });

    /* =====================================================
       06 · Community — staggered depth + column parallax
       ===================================================== */
    if (motion) {
      gsap.set('.com-card', { autoAlpha: 0 });
      ScrollTrigger.batch('.com-card', {
        start: 'top 90%', once: true,
        onEnter: batch => gsap.fromTo(batch, { autoAlpha: 0, y: 70, rotationX: 9, transformPerspective: 1300, transformOrigin: '50% 0%' }, {
          autoAlpha: 1, y: 0, rotationX: 0, duration: 1.2, ease: 'expo.out', stagger: 0.12, overwrite: true,
        }),
      });
      gsap.from('.com-trending li i', { scaleX: 0, transformOrigin: 'left', duration: 1.2, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.com-trending', start: 'top 85%', once: true } });
      if (desktop) {
        gsap.fromTo('.com-col--b', { y: 70 }, { y: -50, ease: 'none', scrollTrigger: { trigger: '.com-grid', start: 'top bottom', end: 'bottom top', scrub: true } });
        gsap.fromTo('.com-col--c', { y: 110 }, { y: -30, ease: 'none', scrollTrigger: { trigger: '.com-grid', start: 'top bottom', end: 'bottom top', scrub: true } });
      }
    }

    /* =====================================================
       07 · Dashboard — progressive build + case journey
       ===================================================== */
    const fit = $('#dashFit');
    const dash = $('#dash');
    const fitDash = () => {
      if (!desktop) { dash.style.removeProperty('--ds'); return; }
      const s = Math.min(fit.clientWidth / 1240, fit.clientHeight / 760, 1);
      dash.style.setProperty('--ds', s.toFixed(4));
    };
    fitDash();
    const ro = new ResizeObserver(fitDash);
    ro.observe(fit);

    const k = { active: 3, pending: 2, resolved: 9, money: 1284.5 };
    const kEls = { active: $('[data-kpi="active"]'), pending: $('[data-kpi="pending"]'), resolved: $('[data-kpi="resolved"]'), money: $('[data-kpi="money"]') };
    const renderK = () => {
      kEls.active.textContent = Math.round(k.active);
      kEls.pending.textContent = Math.round(k.pending);
      kEls.resolved.textContent = Math.round(k.resolved);
      kEls.money.textContent = '$' + k.money.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };
    const s3 = $('.dd-step[data-step="3"]');
    const s4 = $('.dd-step[data-step="4"]');

    function journey() {
      const j = gsap.timeline({ defaults: { ease: 'power2.inOut' } });
      const stepSync = () => {
        const t = j.time();
        s3.classList.toggle('is-done', t >= 0.9);
        s3.classList.toggle('is-cur', t < 0.9);
        s4.classList.toggle('is-cur', t >= 0.9 && t < 2.0);
        s4.classList.toggle('is-done', t >= 2.0);
      };
      j.eventCallback('onUpdate', stepSync);
      j.fromTo('#dashRowFocus', { '--ring': 0 }, { '--ring': 1, duration: 0.4 }, 0)
        .fromTo('#ddRail', { scaleY: 0.34 }, { scaleY: 0.67, duration: 0.6 }, 0.3)
        .fromTo('#ddNewMsg', { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power3.out' }, 1.0)
        .fromTo('#ddRail', { scaleY: 0.67 }, { scaleY: 1, duration: 0.6, immediateRender: false }, 1.4)
        .fromTo('.st-a', { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.25 }, 2.0)
        .fromTo('.st-b', { autoAlpha: 0, scale: 0.85 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'back.out(2)' }, 2.1)
        .fromTo(k, { active: 3, resolved: 9, money: 1284.5 }, { active: 2, resolved: 10, money: 1319.5, duration: 0.6, ease: 'power1.out', onUpdate: renderK }, 2.1)
        .fromTo('#dashToast', { autoAlpha: 0, y: 24, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, ease: 'power3.out' }, 2.4)
        .fromTo('#dashRowFocus', { '--ring': 1 }, { '--ring': 0.35, duration: 0.4, immediateRender: false }, 2.6)
        .to({}, { duration: 0.4 });
      stepSync();
      return j;
    }

    if (motion && desktop) {
      const d = gsap.timeline({ defaults: { ease: 'power3.out' } });
      d.fromTo(fit, { y: 90, rotationX: 14, autoAlpha: 0.2, transformPerspective: 2200, transformOrigin: '50% 0%' }, { y: 0, rotationX: 0, autoAlpha: 1, duration: 1, ease: 'power2.out' }, 0)
        .fromTo('.dash-side > *', { x: -16, autoAlpha: 0 }, { x: 0, autoAlpha: 1, stagger: 0.05, duration: 0.4 }, 0.5)
        .fromTo('.dash-nav a', { x: -10, autoAlpha: 0 }, { x: 0, autoAlpha: 1, stagger: 0.04, duration: 0.3 }, 0.6)
        .fromTo('.dash-top > :not(.dash-pop)', { y: -10, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.05, duration: 0.35 }, 0.6)
        .fromTo('.kpi', { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.08, duration: 0.4 }, 0.9)
        .fromTo(k, { active: 0, pending: 0, resolved: 0, money: 0 }, { active: 3, pending: 2, resolved: 9, money: 1284.5, duration: 0.7, ease: 'power2.out', onUpdate: renderK }, 0.95)
        .fromTo('.dash-cases', { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.4 }, 1.25)
        .fromTo('.dtr', { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.06, duration: 0.3 }, 1.35)
        .fromTo('.dash-next, .dash-esc', { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.08, duration: 0.4 }, 1.6)
        .fromTo('.dash-detail', { x: 50, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.5 }, 1.75)
        .fromTo('.dd-step', { x: -8, autoAlpha: 0 }, { x: 0, autoAlpha: 1, stagger: 0.06, duration: 0.3 }, 1.95)
        .add(journey(), 2.5);
      ScrollTrigger.create({
        trigger: '#dashPin', start: 'top top', end: () => '+=' + Math.round(window.innerHeight * 2.6), pin: true, scrub: 0.8,
        animation: d, invalidateOnRefresh: true, anticipatePin: 1,
      });
    } else if (motion) {
      const j = journey();
      j.pause(0);
      ScrollTrigger.create({ trigger: '.dash-detail', start: 'top 62%', once: true, onEnter: () => j.play() });
      gsap.from('.kpi, .dash-cases, .dash-next, .dash-esc', { y: 30, autoAlpha: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: '#dash', start: 'top 80%', once: true } });
    } else {
      journey().progress(1);
    }

    /* =====================================================
       08 · CTA — the loop closes
       ===================================================== */
    const words = $$('.cta-word');
    if (motion) {
      const c = gsap.timeline({ defaults: { ease: 'none' } });
      c.fromTo('.cta-ring__draw', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1 }, 0)
        .fromTo('.cta-ring__dot', { rotation: 0 }, { rotation: 360, svgOrigin: '400 400', duration: 1 }, 0)
        .fromTo('.cta-ring svg', { rotation: -30, scale: 0.9 }, { rotation: 0, scale: 1, duration: 1, transformOrigin: '50% 50%' }, 0)
        .fromTo(words, { color: 'rgba(255,255,255,.18)', y: 18 }, {
          color: (i, el) => (el.closest('em') ? '#7D8FFF' : '#FFFFFF'), y: 0,
          stagger: 0.08, duration: 0.3,
        }, 0.1);
      ScrollTrigger.create({ trigger: '#get-started', start: 'top 80%', end: 'center 52%', scrub: 0.8, animation: c });
      gsap.from('.cta-sub, .cta-actions, .cta-note', { y: 24, autoAlpha: 0, duration: 1, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.cta-sub', start: 'top 92%', once: true } });
      gsap.from('.ft-top > *', { y: 30, autoAlpha: 0, duration: 1, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: '.ft', start: 'top 88%', once: true } });
    } else {
      words.forEach(w => { w.style.color = w.closest('em') ? '#7D8FFF' : '#FFFFFF'; });
      gsap.set('.cta-ring__draw', { strokeDashoffset: 0 });
    }

    return () => { ro.disconnect(); ltrObs.disconnect(); };
  });

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
