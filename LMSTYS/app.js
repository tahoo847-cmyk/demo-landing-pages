/* =========================================================
   LMSTYS — shared app layer
   Loaded on the landing page (after main.js) and on every
   internal screen. Each module runs only if its markup exists.
   All data is sample data; no backend.
   ========================================================= */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const L = window.LMSTYS = Object.assign(window.LMSTYS || {}, {});
  const APP = document.body.classList.contains('app');
  const PAGE = document.body.dataset.page || 'home';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGSAP = !!(window.gsap && window.ScrollTrigger);
  const qs = new URLSearchParams(location.search);
  if (hasGSAP) gsap.registerPlugin(ScrollTrigger);

  /* ---------- logos ---------- */
  if (!L.logoTile) {
    L.logoTile = (c, mod = '') => {
      const el = document.createElement('span');
      el.className = 'logo-tile' + (mod ? ' ' + mod : '');
      el.setAttribute('aria-hidden', 'true');
      const img = new Image();
      img.alt = '';
      img.src = `https://www.google.com/s2/favicons?domain=${c.domain}&sz=64`;
      img.addEventListener('error', () => { img.remove(); el.classList.add('is-mono'); el.textContent = c.name.charAt(0); });
      el.appendChild(img);
      return el;
    };
  }
  const fillLogos = (root = document) => $$('.lg[data-d]', root).forEach(el => {
    if (!el.firstElementChild) el.appendChild(L.logoTile({ domain: el.dataset.d, name: el.dataset.n || '?' }));
  });
  const lg = (d, n, mod = '') => `<span class="lg ${mod}" data-d="${d}" data-n="${esc(n)}"></span>`;
  L.fillLogos = fillLogos;

  /* ---------- toast ---------- */
  let toastT;
  L.toast = msg => {
    let t = $('#toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove('is-on'), 2800);
  };
  const toast = L.toast;
  L.copy = (text, msg) => {
    const done = () => toast(msg);
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).then(done, done);
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) { /* ignore */ }
    ta.remove(); done();
  };

  /* ---------- icon sprite on internal screens (borrowed from index.html) ---------- */
  if (!document.getElementById('i-phone')) {
    fetch('index.html').then(r => r.text()).then(h => {
      const d = new DOMParser().parseFromString(h, 'text/html');
      const sym = d.querySelector('symbol#i-phone');
      if (sym) document.body.prepend(document.importNode(sym.parentNode, true));
    }).catch(() => {});
  }

  /* =======================================================
     DATA (sample)
     ======================================================= */
  const CH = [['phone', 'Phone'], ['chat', 'Live chat'], ['mail', 'Email / web form'], ['at', 'Social']];
  const CO = {
    amazon:  { name: 'Amazon', d: 'amazon.com', cat: 'Retail', sub: 'Online retail', score: 3.9, r: [4.2, 3.8, 3.7], ch: ['~6 min', '~2 min', '~24 h', '~3 h'], lvl: 4, team: 'Order investigations' },
    walmart: { name: 'Walmart', d: 'walmart.com', cat: 'Retail', sub: 'Retail & grocery', score: 3.6, r: [3.7, 3.5, 3.6], ch: ['~11 min', '~4 min', '~48 h', null], lvl: 3, team: 'Customer care escalations' },
    apple:   { name: 'Apple', d: 'apple.com', cat: 'Tech', sub: 'Devices & services', score: 4.3, r: [4.4, 4.3, 4.1], ch: ['~5 min', '~3 min', null, '~6 h'], lvl: 4, team: 'Senior advisors' },
    uber:    { name: 'Uber', d: 'uber.com', cat: 'Travel', sub: 'Rides & delivery', score: 3.2, r: [3.0, 3.3, 3.2], ch: [null, '~3 min', '~36 h', '~5 h'], lvl: 3, team: 'Trip issues team' },
    netflix: { name: 'Netflix', d: 'netflix.com', cat: 'Streaming', sub: 'Streaming', score: 4.0, r: [4.1, 4.0, 3.9], ch: ['~4 min', '~2 min', null, null], lvl: 3, team: 'Billing support' },
    att:     { name: 'AT&T', d: 'att.com', cat: 'Telecom', sub: 'Wireless & internet', score: 2.9, r: [2.7, 3.0, 2.9], ch: ['~18 min', '~7 min', null, '~4 h'], lvl: 4, team: 'Billing disputes' },
    verizon: { name: 'Verizon', d: 'verizon.com', cat: 'Telecom', sub: 'Wireless', score: 3.1, r: [3.0, 3.2, 3.0], ch: ['~14 min', '~6 min', null, '~5 h'], lvl: 4, team: 'Billing Disputes' },
    xfinity: { name: 'Xfinity', d: 'xfinity.com', alias: 'comcast', cat: 'Telecom', sub: 'Internet & TV', score: 2.8, r: [2.6, 2.9, 2.8], ch: ['~21 min', '~9 min', null, '~4 h'], lvl: 4, team: 'Retention & outage credits' },
    delta:   { name: 'Delta Air Lines', d: 'delta.com', alias: 'delta', cat: 'Travel', sub: 'Airline', score: 3.7, r: [3.6, 3.8, 3.7], ch: ['~22 min', '~5 min', '~5 days', '~2 h'], lvl: 4, team: 'Customer Care (claims)' },
    chase:   { name: 'Chase', d: 'chase.com', cat: 'Finance', sub: 'Banking & cards', score: 3.5, r: [3.8, 3.4, 3.3], ch: ['~9 min', '~4 min', null, '~8 h'], lvl: 3, team: 'Card disputes' },
    spotify: { name: 'Spotify', d: 'spotify.com', cat: 'Streaming', sub: 'Music streaming', score: 3.8, r: [3.6, 3.9, 3.9], ch: [null, '~3 min', '~24 h', '~4 h'], lvl: 2, team: 'Account & billing' },
    bestbuy: { name: 'Best Buy', d: 'bestbuy.com', alias: 'best buy', cat: 'Retail', sub: 'Electronics retail', score: 3.4, r: [3.3, 3.4, 3.5], ch: ['~12 min', '~5 min', null, '~6 h'], lvl: 4, team: 'Executive resolution team' },
    paypal:  { name: 'PayPal', d: 'paypal.com', cat: 'Finance', sub: 'Payments', score: 3.0, r: [2.8, 3.1, 3.0], ch: ['~16 min', '~8 min', null, null], lvl: 3, team: 'Resolution Center' },
  };
  L.CO = CO;

  const KB_CATS = [['all', 'All topics'], ['contacts', 'Support contacts'], ['escalation', 'Escalation procedures'], ['refunds', 'Refund policies'], ['compensation', 'Compensation policies'], ['methods', 'Proven methods']];
  const KB = [
    { id: 'vz-disputes', cat: 'contacts', co: 'verizon', title: 'Reaching Verizon’s Billing Disputes team', sum: 'General support can’t reverse most charges. Ask to be transferred to Billing Disputes by name.', steps: ['Ask any agent for “Billing Disputes” — use those exact words', 'Have the statement date and the charge amount ready', 'Request a dispute reference number before the call ends'], key: 'Ask for the team by name', ch: 'Phone · Chat', time: '3 min read' },
    { id: 'vz-path', cat: 'escalation', co: 'verizon', title: 'Verizon escalation path, step by step', sum: 'Frontline → Billing Disputes → Executive Relations. Move up a level if there’s no written reply in 48 hours.', steps: ['Frontline: get a reference number and the agent’s name', 'Billing Disputes: quote the reference and the promise you were given', 'Executive Relations: send a short written summary with dates'], key: 'Move up after 48 hours without a written reply', ch: 'Phone · Email', time: '4 min read' },
    { id: 'amz-missing', cat: 'refunds', co: 'amazon', title: 'Package marked delivered but missing', sum: 'Report it from the order page, then ask chat to open a delivery investigation and share the case ID.', steps: ['Check the delivery photo and neighbours first', 'Report the issue from the order page', 'Ask chat for a “delivery investigation” and keep the case ID'], key: 'Ask for a delivery investigation case ID', ch: 'Chat', time: '2 min read' },
    { id: 'bby-doa', cat: 'refunds', co: 'bestbuy', title: 'Items damaged on arrival', sum: 'If the store and online support keep referring you to each other, put it in writing to the executive resolution team.', steps: ['Photograph the damage and the packaging', 'Note every contact: date, channel, outcome', 'Send a firm written request with your order number'], key: 'Break the store ↔ online loop in writing', ch: 'Email · Store', time: '3 min read' },
    { id: 'dl-bags', cat: 'compensation', co: 'delta', title: 'Delayed baggage: what to claim', sum: 'Airlines typically reimburse reasonable essential purchases while a bag is delayed. Receipts are everything.', steps: ['File a delayed-bag report before leaving the airport', 'Keep itemised receipts for essentials only', 'Submit your claim promptly and follow up in writing'], key: 'Reasonable, receipted essentials', ch: 'Web form · Email', time: '4 min read' },
    { id: 'xf-outage', cat: 'compensation', co: 'xfinity', title: 'Outage and missed-appointment credits', sum: 'Ask for a prorated credit for days without service, plus a credit for each missed technician appointment.', steps: ['Note the outage start date and each missed appointment', 'Call retention, not technical support', 'Ask for both credits and confirmation in writing'], key: 'Ask for both credits — separately', ch: 'Phone', time: '3 min read' },
    { id: 'xf-exec', cat: 'escalation', co: 'xfinity', title: 'When to go to executive customer relations', sum: 'After two unresolved contacts, a short written summary to executive relations usually gets an owner assigned.', steps: ['Summarise the issue in five sentences or fewer', 'List dates, reference numbers and amounts', 'State the resolution you want and a reply-by date'], key: 'Two failed contacts is enough to escalate', ch: 'Email', time: '3 min read' },
    { id: 'apl-senior', cat: 'contacts', co: 'apple', title: 'Getting to a senior advisor at Apple', sum: 'Politely ask the first advisor to escalate to a senior advisor when the standard fix hasn’t worked.', steps: ['Explain what you’ve already tried', 'Ask: “Could a senior advisor review this?”', 'Save the case number for follow-ups'], key: 'Ask for a senior advisor review', ch: 'Phone · Chat', time: '2 min read' },
    { id: 'att-ret', cat: 'contacts', co: 'att', title: 'AT&T: retention vs. technical support', sum: 'Billing credits and plan changes sit with retention and billing teams, not technical support.', steps: ['Choose the billing or cancel option in the phone menu', 'Ask for the billing disputes team', 'Confirm any credit amount and date in writing'], key: 'Credits live with billing, not tech support', ch: 'Phone', time: '2 min read' },
    { id: 'chase-dispute', cat: 'escalation', co: 'chase', title: 'Disputing a card charge', sum: 'Start the dispute in the app or by calling the number on your card, and keep evidence of your attempt to resolve it with the merchant.', steps: ['Try the merchant first and keep the record', 'Open the dispute in the app or by phone', 'Upload receipts and correspondence'], key: 'Show you tried the merchant first', ch: 'App · Phone', time: '3 min read' },
    { id: 'nfx-cancel', cat: 'refunds', co: 'netflix', title: 'Subscription cancellations and refunds', sum: 'Cancel from account settings first; for unexpected charges, contact support from the help centre with the charge date.', steps: ['Cancel from account settings and screenshot it', 'Note the date and amount of the charge', 'Contact support via chat with both'], key: 'Screenshot the cancellation', ch: 'Chat · Phone', time: '2 min read' },
    { id: 'm-approve', cat: 'methods', co: null, title: 'Ask “who can approve this?”', sum: 'Asking whether someone can approve something invites a “no”. Asking who can approve it gets you transferred to the right person.', steps: ['Stay calm and specific about the outcome you want', 'Ask “Who in your company can approve this?”', 'Get that person’s team name or a callback time'], key: '“Who”, not “can you”', ch: 'Any channel', time: '1 min read' },
    { id: 'm-recap', cat: 'methods', co: null, title: 'Write a recap after every call', sum: 'A two-line email after each call creates a written record that frontline promises can’t quietly disappear from.', steps: ['Note the agent’s name, time and reference number', 'Email a two-line recap of what was promised', 'Attach the recap to your LMSTYS case'], key: 'Written records outlast promises', ch: 'Email', time: '1 min read' },
  ];
  L.KB = KB;

  /* ---------- document generator data ---------- */
  const PRESETS = {
    bestbuy: {
      name: 'Best Buy', d: 'bestbuy.com', file: 'BestBuy',
      facts: { item: 'Dyson V15 Detect', date: 'October 3, 2026', amount: '$429.99', ref: 'BBY01-806122448' },
      messy: 'ordered a dyson v15 from best buy oct 3. showed up w a cracked bin and it won’t even turn on. store says call online support, online support says go to the store?? its been 3 weeks and $429.99 later i still have a broken vacuum. order BBY01-806122448. honestly just want my money back',
      subject: 'damaged item and unresolved return, Order {ref}',
      what: 'my order of a {item} vacuum (Order {ref}), placed on {date}',
      problem: 'It arrived with a cracked dust bin and does not power on.',
      history: 'In-store staff referred me to online support, and online support referred me back to the store. Three weeks and four contacts later, the issue remains unresolved.',
      res: { refund: 'a full refund of {amount} to my original payment method', replace: 'a replacement {item} shipped at no additional cost', credit: 'a store credit of {amount} applied to my account' },
      comp: 'the three weeks and four contacts it has taken to get a working product',
      regulator: 'my state Attorney General’s consumer protection office',
    },
    amazon: {
      name: 'Amazon', d: 'amazon.com', file: 'Amazon',
      facts: { item: 'Sony WH-1000XM5', date: 'November 12, 2026', amount: '$348.00', ref: '112-4839201-5561840' },
      messy: 'amazon says my headphones were delivered nov 12 but the photo is literally someone elses porch. order 112-4839201-5561840, $348. done 2 chats and they keep saying wait 48 hrs. i want them replaced or refunded',
      subject: 'undelivered order, Order {ref}',
      what: 'my order of {item} headphones (Order {ref}), marked as delivered on {date}',
      problem: 'The delivery photo shows a different address, and the package never arrived.',
      history: 'I reported the missing package on November 15 and was asked to wait 48 hours. Two follow-up chats since then have not produced a refund or replacement.',
      res: { refund: 'a full refund of {amount} to my original payment method', replace: 'a replacement pair of {item} headphones shipped with signature confirmation', credit: 'an account credit of {amount}' },
      comp: 'the delay and the repeated follow-ups required',
      regulator: 'my state Attorney General’s consumer protection office',
    },
    delta: {
      name: 'Delta Air Lines', d: 'delta.com', file: 'Delta',
      facts: { item: 'DL 1184', date: 'November 21, 2026', amount: '$612.40', ref: 'ATLDL41872' },
      messy: 'delta lost my bag for 4 days on DL1184 atl to sea nov 21. had to buy clothes + toiletries, receipts total $612.40, file ATLDL41872. sent everything nov 26 and nothing back after 2 follow ups. need reimbursement',
      subject: 'delayed baggage expenses, File {ref}',
      what: 'my checked bag on flight {item} from Atlanta to Seattle (File {ref}) on {date}',
      problem: 'The bag was delayed for four days, and I had to buy essential clothing and toiletries while I waited.',
      history: 'I submitted itemized receipts totaling {amount} on November 26 and have not received a response despite two follow-ups.',
      res: { refund: 'reimbursement of my documented expenses of {amount}', replace: 'reimbursement of {amount} plus a refund of my checked bag fee', credit: 'reimbursement of {amount}, or an equivalent travel credit if that can be issued faster' },
      comp: 'the four days without my belongings during the trip',
      regulator: 'the U.S. Department of Transportation',
    },
    xfinity: {
      name: 'Xfinity', d: 'xfinity.com', file: 'Xfinity',
      facts: { item: 'home internet', date: 'November 28, 2026', amount: '$89.99', ref: '8774 2210 0193' },
      messy: 'xfinity internet out since nov 28. SIX days. tech appointment twice and nobody showed either time. i work from home and still paying $89.99/mo. acct 8774 2210 0193. need this fixed + a credit',
      subject: 'six-day service outage and missed appointments, Account {ref}',
      what: 'my {item} service (Account {ref}), which stopped working on {date}',
      problem: 'Service has now been out for six days, and two scheduled technician appointments were missed without notice.',
      history: 'I work from home and have continued to pay the full monthly rate of {amount} throughout the outage.',
      res: { refund: 'a prorated refund for every day without service, plus credits for both missed appointments', replace: 'a confirmed technician visit within 48 hours and a prorated outage credit', credit: 'an account credit equal to one month of service ({amount})' },
      comp: 'two missed technician appointments and the lost working time they caused',
      regulator: 'the Federal Communications Commission',
    },
  };
  const FACT_LABELS = { item: 'Item', date: 'Date', amount: 'Amount', ref: 'Reference' };
  const TONE = {
    polite: { open: 'I’m writing to ask for your help with', ask: 'To make this right, I’d be grateful for {res}.', due: 'I’d appreciate a reply by December 23, 2026.', close: 'Thank you for your time — I look forward to hearing from you.', sign: 'Kind regards,' },
    firm: { open: 'I’m writing to formally request resolution of an issue with', ask: 'To resolve this, I am requesting {res}.', due: 'Please respond in writing by December 23, 2026.', close: 'I have kept records of all prior contacts and can provide them on request.', sign: 'Sincerely,' },
    final: { open: 'This is my final attempt to directly resolve an issue with', ask: 'I am requesting {res}.', due: 'If this is not resolved by December 19, 2026, I will file a complaint with {reg}.', close: 'Copies of all correspondence, receipts and contact records will accompany that complaint.', sign: 'Sincerely,' },
  };
  const TYPES = {
    letter: { label: 'Complaint letter', file: 'Complaint', pre: 'Formal complaint' },
    email: { label: 'Escalation email', file: 'EscalationEmail', pre: 'Escalation request' },
    refund: { label: 'Refund request', file: 'RefundRequest', pre: 'Refund request' },
    comp: { label: 'Compensation request', file: 'CompensationRequest', pre: 'Compensation request' },
  };
  function compose(s) {
    const P = PRESETS[s.company] || PRESETS.bestbuy;
    const T = TONE[s.tone] || TONE.firm;
    const Y = TYPES[s.type] ? s.type : 'letter';
    const seen = new Set();
    const fill = str => str.replace(/\{(\w+)\}/g, (m, k) => {
      if (!(k in P.facts)) return m;
      const first = !seen.has(k); seen.add(k);
      return `<span class="ld-fact"${first ? ` data-k="${k}"` : ''}>${esc(P.facts[k])}</span>`;
    });
    const head = Y === 'email'
      ? `<div class="ld-mail"><span><i>To</i>${esc(P.name)} Executive Customer Relations</span><span><i>From</i>Maya Chen &lt;maya.chen@example.com&gt;</span><span><i>Date</i>December 9, 2026</span></div><div style="text-align:right">Sent via LMSTYS</div>`
      : `<div><b>Maya Chen</b>214 Alder Street<br>Portland, OR 97205<br>maya.chen@example.com</div><div style="text-align:right">December 9, 2026<br><br>${esc(P.name)} Customer Relations<br>Executive Resolution Team</div>`;
    const subj = `${Y === 'email' ? 'Subject' : 'Re'}: ${TYPES[Y].pre} — ${fill(P.subject)}`;
    const open = { email: 'I’m escalating an unresolved issue with', refund: 'I’m writing to request a refund for', comp: 'I’m writing to request compensation regarding' }[Y] || T.open;
    const p1 = `${open} ${fill(P.what)}. ${fill(P.problem)}`;
    const p2 = fill(P.history) + (Y === 'email' ? ' As frontline support hasn’t been able to resolve this, I’m asking for it to be reviewed by someone with the authority to do so.' : '');
    let ask = T.ask.replace('{res}', fill(Y === 'refund' ? P.res.refund : P.res[s.res] || P.res.refund));
    if (Y === 'comp') ask += ` In addition, I’m requesting fair compensation for ${P.comp}.`;
    const due = T.due.replace('{reg}', esc(P.regulator));
    return {
      lines: [head, subj, `Dear ${esc(P.name)} ${Y === 'email' ? 'Executive Customer Relations' : 'Customer Relations'} Team,`, p1, p2, `${ask} ${due}`, T.close, `${T.sign}<b>Maya Chen</b>`],
      file: `${TYPES[Y].file}_${P.file}_2026-12-09`,
      label: TYPES[Y].label,
    };
  }
  L.docgen = { PRESETS, FACT_LABELS, TONE, TYPES, compose };

  /* =======================================================
     SHARE
     ======================================================= */
  let sharePop = null;
  function closeShare() { if (sharePop) { sharePop.remove(); sharePop = null; } }
  function openShare(btn) {
    closeShare();
    const title = btn.dataset.share || 'LMSTYS';
    const url = new URL(btn.dataset.url || (PAGE === 'home' ? 'community.html' : location.pathname.split('/').pop() || 'index.html'), location.href).href;
    if (navigator.share && window.matchMedia('(pointer: coarse)').matches) { navigator.share({ title, text: title, url }).catch(() => {}); return; }
    const u = encodeURIComponent(url), t = encodeURIComponent(title);
    const links = [
      ['X', `https://twitter.com/intent/tweet?text=${t}&url=${u}`], ['LinkedIn', `https://www.linkedin.com/sharing/share-offsite/?url=${u}`],
      ['Facebook', `https://www.facebook.com/sharer/sharer.php?u=${u}`], ['WhatsApp', `https://wa.me/?text=${t}%20${u}`], ['Email', `mailto:?subject=${t}&body=${u}`],
    ];
    sharePop = document.createElement('div');
    sharePop.className = 'share-pop';
    sharePop.setAttribute('role', 'menu');
    sharePop.innerHTML = `<p class="share-pop__h">Share this ${btn.dataset.kind || 'discussion'}</p><button type="button" role="menuitem" data-copylink><svg class="i"><use href="#i-copy"/></svg>Copy link</button>${links.map(([n, h]) => `<a role="menuitem" href="${h}" target="_blank" rel="noopener">${n}</a>`).join('')}`;
    document.body.appendChild(sharePop);
    const r = btn.getBoundingClientRect();
    const w = sharePop.offsetWidth, h = sharePop.offsetHeight;
    sharePop.style.left = Math.max(12, Math.min(window.innerWidth - w - 12, r.left)) + 'px';
    sharePop.style.top = (r.bottom + h + 12 > window.innerHeight ? r.top - h - 8 : r.bottom + 8) + 'px';
    sharePop.querySelector('[data-copylink]').addEventListener('click', () => { L.copy(url, 'Link copied'); closeShare(); });
    sharePop.querySelector('button').focus();
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-share]');
    if (b) { e.preventDefault(); e.stopPropagation(); sharePop ? closeShare() : openShare(b); return; }
    if (!e.target.closest('.share-pop')) closeShare();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeShare(); });
  window.addEventListener('scroll', closeShare, { passive: true });
  const shareBtn = (title, kind = 'discussion') => `<button type="button" class="share-btn" data-share="${esc(title)}" data-kind="${kind}" aria-label="Share"><svg class="i"><use href="#i-share"/></svg><span>Share</span></button>`;
  L.shareBtn = shareBtn;
  // landing community cards get a share button
  $$('#community .com-card').forEach(card => {
    const title = $('.com-title', card);
    const bar = $('.com-actions, .com-foot', card);
    if (!title || !bar) return;
    bar.insertAdjacentHTML('beforeend', shareBtn(title.textContent.trim(), card.classList.contains('com-story') ? 'story' : 'discussion'));
  });

  /* =======================================================
     LIVE COMMUNITY CHAT (simulated)
     ======================================================= */
  const ROOMS = {
    billing: { name: 'billing-disputes', online: 128, msgs: [
      ['Jordan T.', 210, 'Verizon says the promised credit “isn’t visible on their end.” Anyone else?'],
      ['Priya S.', 30, 'Ask for Billing Disputes by name and give them the chat date and time. Worked for me on Tuesday.'],
      ['Leo K.', 160, 'Same thing with AT&T — duplicate activation fee. Trying that now.'],
      ['Aisha B.', 340, 'And get a reference number before you hang up. Every single time.'],
      ['Leo K.', 160, 'Update: Billing Disputes reversed it in 20 minutes. Thank you!'],
      ['Dana R.', 90, 'Has anyone had a rep keep “escalating” to… themselves?'],
      ['Priya S.', 30, 'Ask “Who can approve this?” instead of “Can you approve this?” Changes the whole call.'],
    ] },
    delivery: { name: 'missing-deliveries', online: 86, msgs: [
      ['Rafael M.', 120, 'Package marked delivered, photo shows a porch that isn’t mine.'],
      ['Sam W.', 160, 'Ask chat for a “delivery investigation” and get the case ID. That starts the clock.'],
      ['Nina P.', 280, 'Mine was refunded 2 days after the investigation opened.'],
      ['Rafael M.', 120, 'Opened one just now. Case ID saved to my LMSTYS case.'],
    ] },
    travel: { name: 'airline-claims', online: 64, msgs: [
      ['Aisha B.', 340, 'Delayed bag claim: keep every receipt, even the toothbrush.'],
      ['Chris D.', 200, 'How long did your reimbursement take?'],
      ['Aisha B.', 340, '14 days after I escalated in writing. Two weeks of nothing before that.'],
      ['Mo H.', 20, 'Written follow-ups made the difference for me too.'],
    ] },
  };
  const initials = n => n.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
  function chatMsg(list, [n, h, t], me) {
    const m = document.createElement('div');
    m.className = 'lmsg' + (me ? ' lmsg--me' : '');
    m.innerHTML = `<span class="avatar avatar--xs" style="--h:${h}">${initials(n)}</span><div><p class="lmsg__n">${esc(n)}<small>${me ? 'now' : 'just now'}</small></p><p class="lmsg__t">${esc(t)}</p></div>`;
    list.appendChild(m);
    if (hasGSAP && !reduce) gsap.from(m, { y: 10, autoAlpha: 0, duration: 0.4, ease: 'power3.out' });
    while (list.children.length > 30) list.firstElementChild.remove();
    list.scrollTop = list.scrollHeight;
  }
  function initChat(root) {
    const list = $('.lchat__list', root), typing = $('.lchat__typing', root), form = $('.lchat__form', root);
    let room = root.dataset.room || 'billing', i = 0, timer = null, visible = false;
    const R = () => ROOMS[room];
    const setHead = () => {
      $('.lchat__room', root).textContent = '#' + R().name;
      $('.lchat__on b', root).textContent = R().online + Math.floor(Math.random() * 6);
    };
    const seed = () => { list.innerHTML = ''; i = 0; R().msgs.slice(0, 3).forEach(m => chatMsg(list, m)); i = 3; };
    const tick = () => {
      clearTimeout(timer);
      if (!visible) return;
      const m = R().msgs[i % R().msgs.length];
      typing.textContent = `${m[0]} is typing…`;
      timer = setTimeout(() => {
        typing.textContent = '';
        chatMsg(list, m); i++; setHead();
        timer = setTimeout(tick, 2200 + Math.random() * 2200);
      }, 1100);
    };
    root.setRoom = r => { room = r; setHead(); seed(); tick(); };
    setHead(); seed();
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? tick() : clearTimeout(timer); }, { threshold: 0.2 }).observe(root);
    form.addEventListener('submit', e => {
      e.preventDefault();
      const inp = $('input', form), v = inp.value.trim();
      if (!v) return;
      inp.value = '';
      chatMsg(list, ['Maya C. (you)', 220, v], true);
      clearTimeout(timer);
      setTimeout(() => {
        chatMsg(list, ['Priya S.', 30, 'Been there. Post your case details in a thread and I’ll share what worked for me — and save every reference number.']);
        tick();
      }, 1600);
    });
  }
  $$('.lchat').forEach(initChat);

  /* =======================================================
     UPLOADS (local only — nothing leaves the browser)
     ======================================================= */
  const fmtSize = b => (b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB');
  function addDocRow(list, name, meta) {
    list.insertAdjacentHTML('beforeend', `<div class="dd-doc is-new"><svg class="i"><use href="#i-doc"/></svg><div><p>${esc(name)}</p><small>${esc(meta)}</small></div><span class="pill pill--ok pill--sm">Uploaded</span></div>`);
  }
  function addHistory(list, text) {
    if (!list) return;
    list.insertAdjacentHTML('afterbegin', `<li class="is-new"><span class="hist-dot"></span><div><p>${esc(text)}</p><small>Just now · You</small></div></li>`);
  }
  L.bindUploads = (root = document) => $$('[data-upload]', root).forEach(z => {
    if (z.dataset.bound) return;
    z.dataset.bound = '1';
    const input = $('input[type=file]', z);
    const handle = files => {
      const list = $(z.dataset.upload);
      Array.from(files).slice(0, 6).forEach(f => {
        addDocRow(list, f.name, `${fmtSize(f.size)} · added just now`);
        addHistory($(z.dataset.history || '#noop'), `Supporting document uploaded: ${f.name}`);
      });
      toast(`${files.length} file${files.length > 1 ? 's' : ''} attached to the case (stays on this device in the demo)`);
    };
    input.addEventListener('change', () => { if (input.files.length) handle(input.files); input.value = ''; });
    ['dragenter', 'dragover'].forEach(ev => z.addEventListener(ev, e => { e.preventDefault(); z.classList.add('is-over'); }));
    ['dragleave', 'drop'].forEach(ev => z.addEventListener(ev, e => { e.preventDefault(); z.classList.remove('is-over'); }));
    z.addEventListener('drop', e => { if (e.dataTransfer.files.length) handle(e.dataTransfer.files); });
  });
  L.bindUploads();

  /* =======================================================
     KNOWLEDGE BASE
     ======================================================= */
  function initKB(root) {
    const cats = $('.kb-cats', root), listEl = $('.kb-list', root), read = $('.kb-read', root);
    const search = $(root.dataset.search || '#kbSearch'), count = $(root.dataset.count || '#kbCount');
    let cat = 'all', sel = null;
    const fixedCo = root.dataset.company || null;
    const pool = () => KB.filter(k => !fixedCo || k.co === fixedCo || !k.co);
    cats.innerHTML = KB_CATS.map(([k, n]) => `<button type="button" data-cat="${k}" class="${k === 'all' ? 'is-on' : ''}"><span>${n}</span><b>${k === 'all' ? pool().length : pool().filter(x => x.cat === k).length}</b></button>`).join('');
    const showRead = k => {
      sel = k;
      $$('.kb-row', listEl).forEach(r => r.setAttribute('aria-selected', String(r.dataset.id === k.id)));
      const c = k.co && CO[k.co];
      const keyHtml = esc(k.sum).replace(esc(k.key), `<mark class="kb-mark">${esc(k.key)}</mark>`);
      read.innerHTML = `
        <div class="kb-read__meta">${c ? lg(c.d, c.name, 'lg--sm') + `<span>${esc(c.name)}</span>` : '<span class="kb-read__all">All companies</span>'}<span class="kb-read__cat">${KB_CATS.find(x => x[0] === k.cat)[1]}</span></div>
        <h3>${esc(k.title)}</h3>
        <p class="kb-read__sum">${keyHtml}</p>
        <p class="kb-read__key"><svg class="i"><use href="#i-spark"/></svg><span><b>Key point:</b> ${esc(k.key)}</span></p>
        <ol class="kb-read__steps">${k.steps.map((s, i) => `<li><span>${i + 1}</span>${esc(s)}</li>`).join('')}</ol>
        <div class="kb-read__foot"><span><svg class="i"><use href="#i-msg"/></svg>${esc(k.ch)}</span><span><svg class="i"><use href="#i-clock"/></svg>${esc(k.time)}</span>
          ${c ? `<a class="mini-btn" href="company.html?c=${k.co}">${esc(c.name)} profile →</a>` : `<a class="mini-btn" href="assistant.html">Ask the assistant →</a>`}</div>`;
      fillLogos(read);
    };
    const render = () => {
      const q = (search && search.value.trim().toLowerCase()) || '';
      const rows = pool().filter(k => (cat === 'all' || k.cat === cat) && (!q || `${k.title} ${k.sum} ${k.co ? CO[k.co].name : ''} ${k.cat}`.toLowerCase().includes(q)));
      listEl.innerHTML = rows.length ? rows.map(k => {
        const c = k.co && CO[k.co];
        return `<button type="button" class="kb-row" role="option" data-id="${k.id}" aria-selected="false">${c ? lg(c.d, c.name, 'lg--sm') : '<span class="kb-row__any"><svg class="i"><use href="#i-spark"/></svg></span>'}<span class="kb-row__t"><b>${esc(k.title)}</b><small>${KB_CATS.find(x => x[0] === k.cat)[1]} · ${esc(k.ch)}</small></span><svg class="i kb-row__go"><use href="#i-arrow"/></svg></button>`;
      }).join('') : '<p class="kb-empty">No articles match. Try “refund”, “escalation” or a company name.</p>';
      if (count) count.textContent = `${rows.length} article${rows.length === 1 ? '' : 's'}`;
      fillLogos(listEl);
      if (rows.length) showRead(rows.find(r => sel && r.id === sel.id) || rows[0]);
    };
    cats.addEventListener('click', e => {
      const b = e.target.closest('[data-cat]');
      if (!b) return;
      cat = b.dataset.cat;
      $$('[data-cat]', cats).forEach(x => x.classList.toggle('is-on', x === b));
      render();
    });
    listEl.addEventListener('click', e => { const r = e.target.closest('.kb-row'); if (r) showRead(KB.find(k => k.id === r.dataset.id)); });
    if (search) search.addEventListener('input', render);
    render();

    // Static section: no scroll-linked or entrance animation
  }
  $$('.kb-app').forEach(initKB);

  /* =======================================================
     INTERNAL SCREENS
     ======================================================= */
  if (!APP) return;

  /* ---------- app nav + footer ---------- */
  const NAV = [['company.html', 'Companies', 'company'], ['assistant.html', 'AI Assistant', 'assistant'], ['community.html', 'Community', 'community'], ['documents.html', 'Documents', 'documents'], ['dashboard.html', 'Dashboard', 'dashboard']];
  const logoSvg = '<svg class="logo__mark" viewBox="0 0 28 28" aria-hidden="true"><rect width="28" height="28" rx="8" fill="#0F1013"/><path d="M7 20h4v-4h4v-4h3" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="20.6" cy="8.4" r="2.5" fill="#6A80FF"/></svg><span class="logo__word">lmstys</span>';
  const navLinks = NAV.map(([h, n, p]) => `<a href="${h}" class="${p === PAGE ? 'is-current' : ''}" ${p === PAGE ? 'aria-current="page"' : ''}>${n}</a>`).join('');
  $('#appNav').outerHTML = `
    <header class="nav is-scrolled" id="nav">
      <div class="nav__inner">
        <a class="logo" href="index.html" aria-label="LMSTYS — home">${logoSvg}</a>
        <nav class="nav__links" aria-label="Primary">${navLinks}</nav>
        <div class="nav__actions">
          <a class="nav__signin" href="dashboard.html">Sign In</a>
          <a class="btn btn--ink btn--sm" href="assistant.html">Get Help</a>
          <button class="nav__burger" type="button" aria-expanded="false" aria-controls="mnav" aria-label="Open menu"><span></span><span></span></button>
        </div>
      </div>
      <div class="mnav" id="mnav" hidden>${navLinks}<div class="mnav__foot"><a class="btn btn--ghost" href="dashboard.html">Sign In</a><a class="btn btn--ink" href="assistant.html">Get Help</a></div></div>
    </header>`;
  const burger = $('.nav__burger');
  burger.addEventListener('click', () => {
    const open = burger.getAttribute('aria-expanded') !== 'true';
    burger.setAttribute('aria-expanded', String(open));
    $('#mnav').hidden = !open;
  });
  const foot = $('#appFoot');
  if (foot) foot.outerHTML = `
    <footer class="ft ft--app"><div class="container">
      <div class="ft-bottom"><a class="logo" href="index.html" aria-label="LMSTYS — home">${logoSvg}</a>
        <div>${NAV.map(([h, n]) => `<a href="${h}">${n}</a>`).join('')}<a href="index.html#knowledge">Knowledge Base</a></div></div>
      <p class="ft-disclaimer">LMSTYS is free for consumers at launch. This is a demonstration build: every company detail, rating, case, message and policy summary is sample data, and no information leaves your browser. LMSTYS is independent and not affiliated with the companies shown; names and logos belong to their owners.</p>
      <div class="ft-bottom"><p>© 2026 LMSTYS, Inc.</p><div><a href="#">Privacy Policy</a><a href="#">Terms of Service</a></div></div>
    </div></footer>`;

  const coFromQS = () => {
    const c = (qs.get('c') || '').toLowerCase();
    if (CO[c]) return c;
    const q = (qs.get('q') || '').toLowerCase();
    return Object.keys(CO).find(k => q && (CO[k].name.toLowerCase() === q || CO[k].name.toLowerCase().startsWith(q))) || null;
  };
  const docLink = c => `documents.html?c=${PRESETS[c] ? c : 'bestbuy'}`;

  document.addEventListener('click', e => {
    const b = e.target.closest('.vote');
    if (!b) return;
    const on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', String(on));
    b.querySelector('span').textContent = (+b.dataset.n + (on ? 1 : 0)).toLocaleString();
  });

  /* ---------- page: COMPANY PROFILE ---------- */
  if (PAGE === 'company') {
    const key = coFromQS() || 'verizon';
    const c = CO[key];
    document.title = `${c.name} — Company profile · LMSTYS`;
    const sel = $('#cpSwitch');
    sel.innerHTML = Object.entries(CO).map(([k, v]) => `<option value="${k}" ${k === key ? 'selected' : ''}>${esc(v.name)}</option>`).join('');
    sel.addEventListener('change', () => { location.href = `company.html?c=${sel.value}`; });
    const ROUTE = ['Main support line — say “billing” or “cancel” to reach a person faster', 'In-app and web chat — ask for a transfer by team name', 'Web form — keeps a written record automatically', 'Official support account — DM, don’t post account details publicly'];
    const LVL = [
      ['Frontline support', 'Start here. Get the agent’s name and a reference number.', '“Can you give me a reference number for this conversation?”'],
      ['Team lead', 'If the agent can’t help, ask for a supervisor on the same call.', '“Who on your team can approve this?”'],
      [c.team, 'The team with authority over your issue type. Quote your reference.', `“I’d like this reviewed by ${c.team}.”`],
      ['Executive customer relations', 'If there’s no written resolution after 48 hours, escalate in writing.', '“I’m escalating after two unresolved contacts.”'],
    ];
    $('#cpHead').innerHTML = `
      <div class="cp-id">${lg(c.d, c.name, 'lg--lg')}<div><p class="kicker"><span>${esc(c.cat)}</span>Company profile</p><h1 class="display display--md">${esc(c.name)}</h1><p class="cp-sub">${esc(c.sub)} · ${c.lvl} escalation levels mapped</p></div></div>
      <div class="cp-score"><div class="dp-score__big"><b>${c.score.toFixed(1)}</b><small>Community score · demo data</small></div>
        <div class="dp-subs">${['Response', 'Resolution', 'Fairness'].map((n, i) => `<div class="dp-sub"><span>${n}</span><span class="dcard__bar"><i style="--v:${(c.r[i] / 5).toFixed(2)}"></i></span><b>${c.r[i].toFixed(1)}</b></div>`).join('')}</div></div>
      <div class="cp-actions"><a class="btn btn--ink" href="assistant.html?c=${key}">Start a case <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a><a class="btn btn--ghost" href="${docLink(key)}">Generate a document</a></div>`;
    $('#cpContacts').innerHTML = CH.map(([ic, n], i) => `
      <div class="cp-row ${c.ch[i] ? '' : 'is-off'}"><span class="cp-row__ic"><svg class="i"><use href="#i-${ic}"/></svg></span><div><p>${n}</p><small>${c.ch[i] ? ROUTE[i] : 'Not offered for this company'}</small></div><span class="cp-row__wait">${c.ch[i] || '—'}</span></div>`).join('');
    $('#cpLadder').innerHTML = LVL.map(([n, d, say], i) => `
      <li class="${i < c.lvl ? '' : 'is-off'}"><span class="cp-lv">L${i + 1}</span><div><p>${esc(n)} ${i < c.lvl ? '' : '<small>· not mapped yet</small>'}</p><small>${esc(d)}</small><q>${esc(say)}</q></div></li>`).join('');
    const kbRoot = $('#cpKB');
    kbRoot.dataset.company = key;
    initKB(kbRoot);
    const exps = [
      [`Got a ${c.name} charge reversed by asking for ${c.team} by name`, 'Priya S.', 30, 'Resolved', 182],
      [`Three transfers in one call — what finally worked with ${c.name}`, 'Jordan T.', 210, 'Discussion', 64],
      [`Written recap after each call made ${c.name} take it seriously`, 'Aisha B.', 340, 'Resolved', 97],
    ];
    $('#cpExp').innerHTML = exps.map(([t, n, h, s, v]) => `
      <article class="com-card com-exp"><div class="com-meta"><span class="com-topic">${lg(c.d, c.name, 'lg--xs')}${esc(c.name)}</span><span class="pill ${s === 'Resolved' ? 'pill--ok' : 'pill--open'} pill--sm">${s}</span></div>
      <h3 class="com-title com-title--sm">${esc(t)}</h3>
      <div class="com-actions"><span class="com-author"><span class="avatar avatar--xs" style="--h:${h}">${initials(n)}</span>${n}</span><button type="button" class="vote vote--sm" aria-pressed="false" data-n="${v}"><svg class="i"><use href="#i-up"/></svg><span>${v}</span></button>${shareBtn(t)}</div></article>`).join('');
    $('#cpSimilar').innerHTML = Object.entries(CO).filter(([k, v]) => v.cat === c.cat && k !== key).slice(0, 4).map(([k, v]) => `<a class="cp-sim" href="company.html?c=${k}">${lg(v.d, v.name, 'lg--sm')}<span>${esc(v.name)}</span><b>${v.score.toFixed(1)}</b></a>`).join('') || '<p class="t-muted">No similar companies in the demo set.</p>';
  }

  /* ---------- page: AI ASSISTANT ---------- */
  if (PAGE === 'assistant') {
    const thread = $('#apThread'), form = $('#apForm'), input = $('#apQ'), route = $('#apRoute');
    const ISSUES = [['refund', 'Refund'], ['charge', 'Billing'], ['bill', 'Billing'], ['fee', 'Billing'], ['deliver', 'Delivery'], ['package', 'Delivery'], ['outage', 'Service outage'], ['internet', 'Service outage'], ['cancel', 'Cancellation'], ['bag', 'Baggage'], ['flight', 'Travel'], ['delay', 'Delay'], ['broken', 'Defective product'], ['damaged', 'Defective product'], ['crack', 'Defective product']];
    const TEAM = { Refund: 'Returns & refunds escalation', Billing: 'Billing Disputes', Delivery: 'Order investigations', 'Service outage': 'Retention & outage credits', Cancellation: 'Retention (cancellation desk)', Baggage: 'Customer Care (claims)', Travel: 'Customer Care (claims)', Delay: 'Customer Relations', 'Defective product': 'Executive resolution team', 'General complaint': 'Customer Relations' };
    const DOCTYPE = { Refund: 'refund', Billing: 'email', Delivery: 'refund', 'Service outage': 'comp', Baggage: 'comp', Travel: 'comp', Delay: 'comp', 'Defective product': 'letter', Cancellation: 'email', 'General complaint': 'letter' };
    let ctx = { co: coFromQS() };
    const analyze = text => {
      const t = text.toLowerCase();
      const co = Object.keys(CO).find(k => t.includes(CO[k].name.toLowerCase().split(' ')[0]) || (CO[k].alias && t.includes(CO[k].alias))) || ctx.co;
      const amt = (text.match(/\$\s?\d[\d,]*(\.\d{2})?/) || [])[0] || null;
      const dur = (text.match(/\b(\d+|two|three|four|five|six|seven)\s+(days?|weeks?|months?)\b/i) || [])[0] || null;
      const issue = (ISSUES.find(([k]) => t.includes(k)) || [0, 'General complaint'])[1];
      return { co, amt, dur, issue };
    };
    const msg = (html, who) => {
      const m = document.createElement('div');
      m.className = who === 'user' ? 'm m--user' : 'm m--ai';
      m.innerHTML = who === 'user' ? `<p>${html}</p><span class="m__time">You · now</span>` : `<div class="m--ai-text">${html}</div>`;
      thread.appendChild(m);
      if (hasGSAP && !reduce) gsap.from(m, { y: 12, autoAlpha: 0, duration: 0.4, ease: 'power3.out' });
      thread.scrollTop = thread.scrollHeight;
      return m;
    };
    const renderRoute = a => {
      if (!a) { route.innerHTML = '<div class="ap-empty"><svg class="i"><use href="#i-flag"/></svg><p>Describe your issue and the routing plan appears here — company, team, channel and escalation level.</p></div>'; return; }
      const c = CO[a.co];
      const chIdx = { Billing: 0, 'Service outage': 0, Cancellation: 0, Delivery: 1, Refund: 1 }[a.issue] ?? 2;
      const best = c.ch[chIdx] ? CH[chIdx] : CH[c.ch.findIndex(Boolean)];
      const lvl = a.issue === 'General complaint' ? 2 : 3;
      route.innerHTML = `
        <div class="ap-r-co">${lg(c.d, c.name)}<div><p>${esc(c.name)}</p><small>${esc(c.sub)}</small></div><a class="mini-btn" href="company.html?c=${a.co}">Profile</a></div>
        <dl class="ap-kv"><div><dt>Issue</dt><dd>${esc(a.issue)}</dd></div><div><dt>At stake</dt><dd>${esc(a.amt || 'Not stated')}</dd></div><div><dt>Duration</dt><dd>${esc(a.dur || 'Not stated')}</dd></div></dl>
        <div class="ap-r-best"><p class="dp-h">Route to</p><p class="ap-r-team">${esc(TEAM[a.issue] === 'Billing Disputes' ? c.team : TEAM[a.issue])}</p><p class="ap-r-ch"><svg class="i"><use href="#i-${best[0]}"/></svg>${best[1]} · typical wait ${c.ch[CH.indexOf(best)] || '—'}</p><div class="meter"><i style="--v:${(0.62 + (a.amt ? 0.12 : 0) + (a.dur ? 0.1 : 0)).toFixed(2)}"></i></div><small class="t-muted">Routing confidence · demo estimate</small></div>
        <p class="dp-h">Escalation ladder</p>
        <ol class="ap-ladder">${['Frontline support', 'Team lead', c.team, 'Executive relations'].map((n, i) => `<li class="${i + 1 === lvl ? 'is-rec' : i + 1 < lvl ? 'is-skip' : ''}"><span>L${i + 1}</span>${esc(n)}${i + 1 === lvl ? '<b>Start here</b>' : ''}</li>`).join('')}</ol>
        <div class="ap-r-actions"><a class="btn btn--ink btn--sm" href="documents.html?c=${PRESETS[a.co] ? a.co : 'bestbuy'}&type=${DOCTYPE[a.issue]}">Draft ${esc(TYPES[DOCTYPE[a.issue]].label.toLowerCase())}</a><a class="btn btn--ghost btn--sm" href="dashboard.html">Track in dashboard</a></div>`;
      fillLogos(route);
      if (hasGSAP && !reduce) gsap.from(route.children, { y: 12, autoAlpha: 0, stagger: 0.06, duration: 0.5, ease: 'power3.out' });
    };
    const respond = text => {
      msg(esc(text), 'user');
      const a = analyze(text);
      const typing = msg('<span class="m--typing"><i></i><i></i><i></i></span>', 'ai');
      setTimeout(() => {
        typing.remove();
        if (!a.co) {
          msg(`I can help with that. Which company is it with? <span class="ap-chips">${['amazon', 'verizon', 'xfinity', 'delta', 'bestbuy', 'att'].map(k => `<button type="button" data-co="${k}">${esc(CO[k].name)}</button>`).join('')}</span>`, 'ai');
          ctx.pending = text;
          return;
        }
        ctx.co = a.co;
        const c = CO[a.co];
        const team = TEAM[a.issue] === 'Billing Disputes' ? c.team : TEAM[a.issue];
        msg(`<p><b>Here’s how I’d route this.</b> This looks like a <b>${esc(a.issue.toLowerCase())}</b> issue with ${esc(c.name)}${a.amt ? ` involving <b>${esc(a.amt)}</b>` : ''}. Skip general support — <b>${esc(team)}</b> is the team that can actually resolve it.</p>
          <ol class="ap-plan"><li>Contact ${esc(team)} and ask for them by name. Get a reference number.</li><li>If there’s no written reply in 48 hours, send the drafted ${esc(TYPES[DOCTYPE[a.issue]].label.toLowerCase())}.</li><li>Still stuck after 7 days? Escalate to executive relations — your case file will be ready.</li></ol>
          <p class="ap-say"><b>What to say:</b> “I’d like this reviewed by ${esc(team)}. Who on your team can approve a resolution today?”</p>`, 'ai');
        renderRoute(a);
      }, reduce ? 0 : 1100);
    };
    thread.addEventListener('click', e => {
      const b = e.target.closest('[data-co]');
      if (!b) return;
      ctx.co = b.dataset.co;
      const t = ctx.pending || '';
      ctx.pending = null;
      respond(`It’s with ${CO[b.dataset.co].name}. ${t}`.trim());
    });
    form.addEventListener('submit', e => { e.preventDefault(); const v = input.value.trim(); if (!v) return; input.value = ''; respond(v); });
    $$('[data-prompt]').forEach(b => b.addEventListener('click', () => respond(b.dataset.prompt)));
    $('#apNew').addEventListener('click', () => { thread.innerHTML = ''; ctx = { co: null }; renderRoute(null); greet(); });
    const greet = () => msg(ctx.co ? `Hi Maya — tell me what happened with <b>${esc(CO[ctx.co].name)}</b>. Include dates and amounts if you have them, and I’ll route it to the team that can fix it.` : 'Hi Maya — tell me what happened, in your own words. Include the company, dates and amounts if you have them, and I’ll find the team that can actually fix it.', 'ai');
    renderRoute(null);
    greet();
    if (qs.get('q')) input.value = `My issue is with ${qs.get('q')}: `;
  }

  /* ---------- page: COMMUNITY ---------- */
  if (PAGE === 'community') {
    const THREADS = [
      { t: 'Charged an “upgrade fee” twice. Has anyone actually gotten it reversed?', co: 'verizon', topic: 'billing', n: 'Jordan T.', h: 210, v: 214, r: 48, s: true, ago: '2 d' },
      { t: '“Delivered,” says the tracking. The photo shows a porch that isn’t mine.', co: 'amazon', topic: 'delivery', n: 'Rafael M.', h: 120, v: 133, r: 27, s: false, ago: '5 h' },
      { t: 'Four days without my luggage. Here’s the letter that got the airline to pay.', co: 'delta', topic: 'travel', n: 'Aisha B.', h: 340, v: 96, r: 19, s: true, ago: '3 d' },
      { t: 'The store sent me to online support. Online support sent me to the store.', co: 'bestbuy', topic: 'returns', n: 'Dorothy K.', h: 30, v: 61, r: 12, s: true, ago: '1 d' },
      { t: 'Six-day outage, two missed technician visits. What credit is fair?', co: 'xfinity', topic: 'billing', n: 'Maya C.', h: 220, v: 42, r: 9, s: false, ago: '4 h' },
      { t: 'Cancelled by certified letter after five months of “come in person.”', co: null, topic: 'subscriptions', n: 'Sam W.', h: 160, v: 148, r: 33, s: true, ago: '6 d' },
    ];
    const TOPICS = [['all', 'All topics'], ['billing', 'Billing & fees'], ['delivery', 'Deliveries'], ['travel', 'Travel'], ['returns', 'Returns'], ['subscriptions', 'Subscriptions']];
    let topic = 'all';
    const listEl = $('#cmThreads');
    const renderThreads = () => {
      const rows = THREADS.filter(x => topic === 'all' || x.topic === topic);
      listEl.innerHTML = rows.map(x => {
        const c = x.co && CO[x.co];
        return `<article class="cm-thread"><button type="button" class="vote" aria-pressed="false" data-n="${x.v}"><svg class="i"><use href="#i-up"/></svg><span>${x.v}</span></button>
          <div class="cm-thread__body"><div class="com-meta">${c ? `<span class="com-topic">${lg(c.d, c.name, 'lg--xs')}${esc(c.name)}</span>` : '<span class="com-topic">General</span>'}${x.s ? '<span class="pill pill--ok pill--sm">Solved</span>' : '<span class="pill pill--open pill--sm">Open</span>'}</div>
          <h3 class="com-title com-title--sm">${esc(x.t)}</h3>
          <div class="com-actions"><span class="com-author"><span class="avatar avatar--xs" style="--h:${x.h}">${initials(x.n)}</span>${esc(x.n)} · ${x.ago} ago</span><span class="com-count"><svg class="i"><use href="#i-msg"/></svg>${x.r} replies</span>${shareBtn(x.t, x.s ? 'story' : 'discussion')}</div></div></article>`;
      }).join('');
      fillLogos(listEl);
      if (hasGSAP && !reduce) gsap.from(listEl.children, { y: 16, autoAlpha: 0, stagger: 0.05, duration: 0.5, ease: 'power3.out' });
    };
    $('#cmTopics').innerHTML = TOPICS.map(([k, n]) => `<button type="button" class="dir-filter ${k === 'all' ? 'is-on' : ''}" data-topic="${k}">${n}</button>`).join('');
    $('#cmTopics').addEventListener('click', e => {
      const b = e.target.closest('[data-topic]');
      if (!b) return;
      topic = b.dataset.topic;
      $$('[data-topic]').forEach(x => x.classList.toggle('is-on', x === b));
      renderThreads();
    });
    renderThreads();
    $('#cmRooms').addEventListener('click', e => {
      const b = e.target.closest('[data-room]');
      if (!b) return;
      $$('#cmRooms [data-room]').forEach(x => x.classList.toggle('is-on', x === b));
      $('#cmChat').setRoom(b.dataset.room);
    });
    $('#cmNew').addEventListener('submit', e => {
      e.preventDefault();
      const t = $('#cmNewT').value.trim();
      if (t.length < 8) { toast('Add a short title so others can find your discussion'); return; }
      THREADS.unshift({ t, co: null, topic: topic === 'all' ? 'billing' : topic, n: 'Maya C.', h: 220, v: 0, r: 0, s: false, ago: 'just' });
      $('#cmNewT').value = '';
      renderThreads();
      toast('Discussion posted (demo — visible only to you)');
    });
  }

  /* ---------- page: DOCUMENT GENERATOR ---------- */
  if (PAGE === 'documents') {
    const st = { company: PRESETS[qs.get('c')] ? qs.get('c') : 'bestbuy', type: TYPES[qs.get('type')] ? qs.get('type') : 'letter', res: 'refund', tone: 'firm' };
    const doc = $('#dgDoc');
    const render = () => {
      const P = PRESETS[st.company];
      const out = compose(st);
      doc.innerHTML = out.lines.map((h, i) => `<${i === 0 || i === 7 ? 'div' : 'p'} class="ld-line ${['ld-from', 'ld-re', '', '', '', 'ld-ask', '', 'ld-sign'][i]}">${h}</${i === 0 || i === 7 ? 'div' : 'p'}>`).join('');
      $('#dgFile').textContent = out.file;
      $('#dgTitle').textContent = out.label;
      $('#dgWords').textContent = `${doc.innerText.trim().split(/\s+/).length} words`;
      $('#dgFacts').innerHTML = Object.keys(FACT_LABELS).map(k => `<span class="fact is-lit"><small>${FACT_LABELS[k]}</small>${esc(P.facts[k])}</span>`).join('');
      $$('.ld-fact', doc).forEach(f => f.classList.add('is-lit'));
      if (hasGSAP && !reduce) gsap.fromTo($$('.ld-line', doc), { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.5, stagger: 0.06, ease: 'power2.out' });
    };
    const setCo = k => {
      st.company = k;
      $('#dgCompany').value = k;
      $('#dgIssue').value = PRESETS[k].messy;
      const l = $('#dgLogo');
      l.dataset.d = PRESETS[k].d; l.dataset.n = PRESETS[k].name; l.innerHTML = '';
      fillLogos(l.parentNode);
    };
    $$('[data-seg]').forEach(g => {
      const key = g.dataset.seg;
      $$('button', g).forEach(b => b.setAttribute('aria-checked', String(b.dataset.v === st[key])));
      g.addEventListener('click', e => {
        const b = e.target.closest('button[data-v]');
        if (!b) return;
        st[key] = b.dataset.v;
        $$('button', g).forEach(x => x.setAttribute('aria-checked', String(x === b)));
        render();
      });
    });
    $('#dgCompany').addEventListener('change', e => { setCo(e.target.value); render(); });
    $('#dgForm').addEventListener('submit', e => { e.preventDefault(); render(); toast(`${TYPES[st.type].label} generated`); });
    const edit = $('#dgEdit');
    edit.addEventListener('click', () => {
      const on = edit.getAttribute('aria-pressed') !== 'true';
      edit.setAttribute('aria-pressed', String(on));
      $('span', edit).textContent = on ? 'Done' : 'Edit';
      doc.setAttribute('contenteditable', String(on));
      if (on) doc.focus();
    });
    $('#dgCopy').addEventListener('click', () => L.copy(doc.innerText, 'Document copied to clipboard'));
    $('#dgDownload').addEventListener('click', () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([doc.innerText], { type: 'text/plain' }));
      a.download = $('#dgFile').textContent + '.txt';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      toast('Downloaded as a text file');
    });
    $('#dgSave').addEventListener('click', () => {
      const P = PRESETS[st.company];
      $('#dgRecent').insertAdjacentHTML('afterbegin', `<li class="is-new">${lg(P.d, P.name, 'lg--sm')}<div><p>${esc(TYPES[st.type].label)} — ${esc(P.name)}</p><small>Saved just now</small></div></li>`);
      fillLogos($('#dgRecent'));
      toast('Saved to your dashboard documents (demo)');
    });
    setCo(st.company);
    render();
  }

  /* ---------- page: DASHBOARD ---------- */
  if (PAGE === 'dashboard') {
    const ME = 'You';
    const CASES = [
      { id: 'LM-31027', co: 'verizon', issue: 'Duplicate upgrade fee', amt: '$35.00', st: 'done', label: 'Resolved', up: 'Dec 6', step: 4,
        steps: [['Case filed', 'Dec 2'], ['Complaint letter sent', 'Dec 2'], ['Escalated to Billing Disputes', 'Dec 4'], ['Credit approved', 'Dec 6']],
        msgs: [[ME, 'Sent complaint letter about the duplicate $35 upgrade fee. Transcript attached.', 'Dec 2'], ['Verizon Billing Disputes', 'We’ve found both charges and escalated to our disputes team.', 'Dec 4'], ['Verizon Billing Disputes', 'We’ve reversed the duplicate fee. A $35.00 credit will appear on your next statement.', 'Dec 6']],
        docs: [['Complaint letter — Verizon.pdf', 'Generated by LMSTYS · Dec 2', 'Sent'], ['Chat transcript — Oct 16.pdf', 'Uploaded · 2 pages'], ['October statement.pdf', 'Uploaded · 214 KB']],
        hist: [['Credit confirmed by Verizon Billing Disputes', 'Dec 6'], ['Escalation submitted to Billing Disputes (email)', 'Dec 4'], ['Complaint letter submitted (email)', 'Dec 2'], ['Case created from AI Assistant', 'Dec 2']],
        esc: [['Billing Disputes', 'Used', true], ['Executive Relations', 'Not needed', false], ['FCC informal complaint', 'Not needed', false]] },
      { id: 'LM-30988', co: 'xfinity', issue: 'Outage credit', amt: '$89.99', st: 'open', label: 'In progress · L3', up: 'Today', step: 2,
        steps: [['Case filed', 'Nov 30'], ['Retention call logged', 'Dec 3'], ['Escalation email sent', 'Due Dec 10'], ['Credit approved', 'Pending']],
        msgs: [[ME, 'Six-day outage and two missed technician visits. Requesting prorated and missed-appointment credits.', 'Dec 3'], ['Xfinity Retention', 'We’ve scheduled a technician for Dec 11, 8–10 AM. Credits are under review.', 'Today']],
        docs: [['Compensation request — Xfinity.pdf', 'Generated by LMSTYS · Dec 3', 'Draft'], ['Appointment confirmations.png', 'Uploaded · 2 images']],
        hist: [['Technician visit confirmed for Dec 11', 'Today'], ['Retention call logged with reference XR-55102', 'Dec 3'], ['Case created', 'Nov 30']],
        esc: [['Executive Customer Relations', 'Available', true], ['FCC informal complaint', 'Ready Dec 12', false], ['State consumer protection', 'Optional', false]] },
      { id: 'LM-30951', co: 'bestbuy', issue: 'Damaged item refund', amt: '$429.99', st: 'open', label: 'Awaiting reply', up: 'Dec 4', step: 2,
        steps: [['Case filed', 'Nov 27'], ['Complaint letter sent', 'Dec 4'], ['Follow-up', 'Due Dec 9'], ['Refund approved', 'Pending']],
        msgs: [[ME, 'Sent firm complaint letter to the executive resolution team with photos of the damage.', 'Dec 4']],
        docs: [['Complaint letter — Best Buy.pdf', 'Generated by LMSTYS · Dec 4', 'Sent'], ['Damage photos.zip', 'Uploaded · 6 photos']],
        hist: [['No reply in 5 days — follow-up recommended', 'Today'], ['Complaint letter submitted (email)', 'Dec 4'], ['Case created', 'Nov 27']],
        esc: [['Executive resolution team', 'Contacted', true], ['Card dispute (as last resort)', 'Optional', false], ['State consumer protection', 'Optional', false]] },
      { id: 'LM-30577', co: 'delta', issue: 'Delayed bag expenses', amt: '$612.40', st: 'done', label: 'Resolved', up: 'Nov 30', step: 4,
        steps: [['Case filed', 'Nov 22'], ['Receipts submitted', 'Nov 26'], ['Escalated in writing', 'Nov 28'], ['Reimbursed', 'Nov 30']],
        msgs: [[ME, 'Escalated delayed-bag reimbursement with itemised receipts.', 'Nov 28'], ['Delta Customer Care', 'Your reimbursement of $612.40 has been approved.', 'Nov 30']],
        docs: [['Compensation request — Delta.pdf', 'Generated by LMSTYS · Nov 28', 'Sent'], ['Receipts.pdf', 'Uploaded · 9 pages']],
        hist: [['Reimbursement approved', 'Nov 30'], ['Escalation submitted (web form)', 'Nov 28'], ['Receipts submitted', 'Nov 26'], ['Case created', 'Nov 22']],
        esc: [['Customer Care claims', 'Used', true], ['DOT complaint', 'Not needed', false]] },
      { id: 'LM-30212', co: 'amazon', issue: 'Missing package', amt: '$348.00', st: 'done', label: 'Resolved', up: 'Nov 22', step: 4,
        steps: [['Case filed', 'Nov 15'], ['Investigation opened', 'Nov 16'], ['Follow-up sent', 'Nov 20'], ['Refunded', 'Nov 22']],
        msgs: [['Amazon Support', 'Your refund of $348.00 has been issued to your original payment method.', 'Nov 22']],
        docs: [['Refund request — Amazon.pdf', 'Generated by LMSTYS · Nov 20', 'Sent']],
        hist: [['Refund issued', 'Nov 22'], ['Refund request submitted (chat)', 'Nov 20'], ['Delivery investigation opened', 'Nov 16'], ['Case created', 'Nov 15']],
        esc: [['Order investigations', 'Used', true]] },
    ];
    let filter = 'all', cur = CASES[1], pane = 'conv';
    const pill = c => `<span class="pill ${c.st === 'done' ? 'pill--ok' : 'pill--open'} pill--sm"><span class="dot"></span>${esc(c.label)}</span>`;
    const kpis = () => {
      const open = CASES.filter(c => c.st === 'open').length;
      $('#dbKpis').innerHTML = `
        <div class="kpi"><p>Active cases</p><b>${open}</b><span>${CASES.filter(c => c.label.startsWith('Await')).length} awaiting company reply</span></div>
        <div class="kpi"><p>Pending deadlines</p><b>2</b><span>Next: Dec 10</span></div>
        <div class="kpi"><p>Resolved</p><b>${CASES.length - open + 6}</b><span>Incl. 6 older cases</span></div>
        <div class="kpi kpi--accent"><p>Recovered</p><b>$1,319.50</b><span>Refunds &amp; credits · demo</span></div>`;
    };
    const rows = () => {
      const list = CASES.filter(c => filter === 'all' || (filter === 'open' ? c.st === 'open' : c.st === 'done'));
      $('#dbRows').innerHTML = list.map(c => `
        <button type="button" class="dtr ${c === cur ? 'is-sel' : ''}" role="row" data-id="${c.id}">
          <span role="cell" class="dtc-co">${lg(CO[c.co].d, CO[c.co].name, 'lg--sm')}${esc(CO[c.co].name)}</span>
          <span role="cell">${esc(c.issue)}</span><span role="cell">${pill(c)}</span><span role="cell" class="dtc-up">${c.up}</span></button>`).join('');
      fillLogos($('#dbRows'));
    };
    const detail = () => {
      const c = cur, C = CO[c.co];
      $('#dbDetail').innerHTML = `
        <div class="dd-head">${lg(C.d, C.name)}<div><p class="dd-title">${esc(c.issue)}</p><p class="dd-sub">${esc(C.name)} · Case ${c.id} · ${c.amt}</p></div>${pill(c)}</div>
        <div class="dd-tl"><div class="dd-tl__rail"><i style="transform:scaleY(${((c.step - 1) / 3).toFixed(2)})"></i></div>
          ${c.steps.map(([n, d], i) => `<div class="dd-step ${i < c.step ? 'is-done' : i === c.step ? 'is-cur' : ''}"><span class="dd-step__ic"><svg class="i"><use href="#i-check"/></svg></span><div><p>${esc(n)}</p><small>${esc(d)}</small></div></div>`).join('')}</div>
        <div class="dd-tabs" role="tablist">${[['conv', 'Conversation'], ['docs', 'Documents'], ['hist', 'History']].map(([k, n]) => `<button type="button" role="tab" aria-selected="${k === pane}" data-pane="${k}">${n}${k === 'docs' ? ` <b>${c.docs.length}</b>` : ''}</button>`).join('')}</div>
        <div class="dd-pane" data-pane="conv" ${pane === 'conv' ? '' : 'hidden'}>${c.msgs.map(([w, t, d]) => `<div class="dd-msg ${w === ME ? 'dd-msg--me' : ''}"><p>${esc(t)}</p><small>${esc(w)} · ${d}</small></div>`).join('')}
          <form class="dd-reply"><input type="text" placeholder="Log a call or add a note…" aria-label="Add a note"><button type="submit" class="mini-btn">Add</button></form></div>
        <div class="dd-pane" data-pane="docs" ${pane === 'docs' ? '' : 'hidden'}><div id="dbDocs">${c.docs.map(([n, m, s]) => `<div class="dd-doc"><svg class="i"><use href="#i-doc"/></svg><div><p>${esc(n)}</p><small>${esc(m)}</small></div>${s ? `<span class="pill ${s === 'Sent' ? 'pill--ok' : 'pill--open'} pill--sm">${s}</span>` : ''}</div>`).join('')}</div>
          <label class="upload" data-upload="#dbDocs" data-history="#dbHist"><input type="file" multiple hidden><svg class="i"><use href="#i-plus"/></svg><span><b>Upload supporting documents</b><small>Receipts, photos, transcripts — drag &amp; drop or browse</small></span></label>
          <a class="mini-btn" href="${docLink(c.co)}">Generate a new document →</a></div>
        <div class="dd-pane" data-pane="hist" ${pane === 'hist' ? '' : 'hidden'}><ul class="hist" id="dbHist">${c.hist.map(([t, d]) => `<li><span class="hist-dot"></span><div><p>${esc(t)}</p><small>${d}</small></div></li>`).join('')}</ul></div>`;
      $('#dbEsc').innerHTML = `<div class="dpanel__h"><p>Escalation options · ${esc(C.name)}</p></div><ul>${c.esc.map(([n, s, on]) => `<li><span class="esc-dot ${on ? 'esc-dot--on' : ''}"></span><p>${esc(n)}</p><small>${esc(s)}</small></li>`).join('')}</ul>`;
      fillLogos($('#dbDetail'));
      L.bindUploads($('#dbDetail'));
      if (hasGSAP && !reduce) gsap.from($$('.dd-head, .dd-step, .dd-tabs, .dd-pane:not([hidden]) > *', $('#dbDetail')), { y: 10, autoAlpha: 0, stagger: 0.04, duration: 0.4, ease: 'power3.out' });
    };
    $('#dbRows').addEventListener('click', e => { const r = e.target.closest('[data-id]'); if (!r) return; cur = CASES.find(c => c.id === r.dataset.id); rows(); detail(); if (window.innerWidth < 961) $('#dbDetail').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); });
    $('#dbTabs').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; filter = b.dataset.f; $$('#dbTabs [data-f]').forEach(x => x.classList.toggle('is-on', x === b)); rows(); });
    $('#dbDetail').addEventListener('click', e => {
      const b = e.target.closest('.dd-tabs [data-pane]');
      if (!b) return;
      pane = b.dataset.pane;
      $$('.dd-tabs [data-pane]', $('#dbDetail')).forEach(x => x.setAttribute('aria-selected', String(x === b)));
      $$('.dd-pane', $('#dbDetail')).forEach(p => { p.hidden = p.dataset.pane !== pane; });
    });
    $('#dbDetail').addEventListener('submit', e => {
      e.preventDefault();
      const inp = $('input', e.target), v = inp.value.trim();
      if (!v) return;
      cur.msgs.push([ME, v, 'Today']);
      cur.hist.unshift([`Note added: ${v.slice(0, 60)}`, 'Today']);
      detail();
    });
    const pops = { bell: $('#dashNotif'), me: $('#dashProfile') };
    const toggle = (btn, pop) => e => { e.stopPropagation(); const open = pop.hidden; Object.values(pops).forEach(p => { p.hidden = true; }); pop.hidden = !open; btn.setAttribute('aria-expanded', String(open)); };
    $('#dashBell').addEventListener('click', toggle($('#dashBell'), pops.bell));
    $('#dashMe').addEventListener('click', toggle($('#dashMe'), pops.me));
    document.addEventListener('click', e => { if (!e.target.closest('.dash-pop')) Object.values(pops).forEach(p => { p.hidden = true; }); });
    $('#dashMarkRead').addEventListener('click', () => { $$('#dashNotif li').forEach(li => li.classList.remove('is-new')); $('#dashBadge').hidden = true; });
    $$('[data-toast]').forEach(b => b.addEventListener('click', () => toast(b.dataset.toast)));
    kpis(); rows(); detail();
    fillLogos();
  }

  fillLogos();
  // gentle entrance for app screens
  if (hasGSAP && !reduce) gsap.from('.app-main > .container > *', { y: 24, autoAlpha: 0, stagger: 0.08, duration: 0.8, ease: 'power3.out', clearProps: 'transform,opacity,visibility' });
})();
