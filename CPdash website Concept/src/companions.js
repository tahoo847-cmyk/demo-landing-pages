import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/* Official CPDASH AI companion copy (cpdash.ai → How it works) */
const COMPANIONS = {
  ray: {
    name: 'RAY',
    desc: 'Your AI-powered system for career diagnostics, placement strategy and direction.',
    avatar: '/images/companions/RAY.png',
    app: '/images/companions/ray_hand.png',
  },
  clara: {
    name: 'CLARA',
    desc: 'Your foundational support system for professional resilience and mental clarity.',
    avatar: '/images/companions/CLARA.png',
    app: '/images/companions/clara_hand.png',
  },
  oliver: {
    name: 'OLIVER',
    desc: 'Your mentor for skill growth, real-world project simulations, and professional guidance.',
    avatar: '/images/companions/OLIVER.png',
    app: '/images/companions/oliver_hand.png',
  },
};

/*
 * Layout mirrors the reference's 4-column scatter (≈0%, 17%, 70%, 88% of width).
 * y = top offset inside the section in vh. speed = parallax factor.
 */
const COLS = window.innerWidth < 768 ? [-12, -2, 72, 82] : [-1, 16.8, 70.3, 88];
const ART = [
  // RAY
  { c: 'ray', type: 'app', col: 1, y: 290, speed: 1.15 },
  { c: 'ray', type: 'avatar', col: 3, y: 265, speed: 0.9 },
  { c: 'ray', type: 'name', col: 2, y: 302, speed: 1.05 },
  { c: 'ray', type: 'avatar', col: 0, y: 330, speed: 0.85 },
  // CLARA
  { c: 'clara', type: 'app', col: 2, y: 403, speed: 1.15 },
  { c: 'clara', type: 'avatar', col: 0, y: 378, speed: 0.9 },
  { c: 'clara', type: 'name', col: 1, y: 412, speed: 1.05 },
  { c: 'clara', type: 'avatar', col: 3, y: 440, speed: 0.85 },
  // OLIVER
  { c: 'oliver', type: 'app', col: 1, y: 515, speed: 1.15 },
  { c: 'oliver', type: 'avatar', col: 3, y: 490, speed: 0.9 },
  { c: 'oliver', type: 'name', col: 2, y: 525, speed: 1.05 },
  { c: 'oliver', type: 'avatar', col: 0, y: 552, speed: 0.85 },
];
// Placeholder "blank" cards (slow layer) — like the reference's grey art blanks
const BLANK = [];
for (let i = 0; i < 18; i++) {
  BLANK.push({ col: [0, 3, 1, 2][i % 4], y: 40 + i * 32 + (i % 2) * 10, h: [1, 1.4, 1.25, 1.8][i % 4] });
}

function splitWords(el) {
  el.innerHTML = el.textContent
    .trim()
    .split(/\s+/)
    .map((t) => `<span class="mask"><span class="w">${t}</span></span>`)
    .join(' ');
}

function buildCards(section) {
  const blankLayer = section.querySelector('.cmp_layer--blank');
  const artLayer = section.querySelector('.cmp_layer--art');

  blankLayer.innerHTML = BLANK.map(
    (b) => `<div class="cmp_blank" style="left:${COLS[b.col] + 1.2}%;top:${b.y}vh;--h:${b.h}"></div>`
  ).join('');

  artLayer.innerHTML = ART.map((a) => {
    const d = COMPANIONS[a.c];
    let media = '';
    if (a.type === 'app') media = `<img src="${d.app}" alt="${d.name} in the CPDASH AI app" loading="lazy" decoding="async" />`;
    if (a.type === 'avatar') media = `<img class="cmp_avatar" src="${d.avatar}" alt="${d.name}" loading="lazy" decoding="async" />`;
    if (a.type === 'name') media = `<span class="cmp_card-meet">Meet</span><span class="cmp_card-name">${d.name}</span>`;
    return `<figure class="cmp_card cmp_card--${a.type}" data-c="${a.c}" data-speed="${a.speed}" style="left:${COLS[a.col]}%;top:${a.y}vh">
      <div class="cmp_card-media">${media}</div>
      <figcaption class="cmp_cap"><strong>${d.name}:</strong> ${d.desc}</figcaption>
    </figure>`;
  }).join('');
}

export function initCompanions() {
  const section = document.querySelector('.section--companions');
  if (!section) return;
  buildCards(section);
  section.querySelectorAll('.cmp_split').forEach(splitWords);

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const steps = gsap.utils.toArray('.cmp_step', section);
  const words = steps.map((s) => s.querySelectorAll('.w'));

  if (reduce) {
    section.classList.add('is-static');
    return;
  }

  /* --- initial state: first step visible (hero flashes into it) --- */
  gsap.set(words.slice(1), { yPercent: 110 });

  /* --- master scrubbed timeline (1 unit = 1vh of scroll) --- */
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.8,
    },
  });

  // White → black (continues the hero's flash into the dark cinematic world)
  tl.fromTo(
    section,
    { '--bg': '#ffffff', '--fg': '#121212' },
    { '--bg': '#000000', '--fg': '#ffffff', duration: 70, ease: 'power1.inOut' },
    40
  );

  // Text step changes (word masks out ↑ / in ↑)
  const stepAt = [0, 110, 205, 318, 430];
  const outDur = 14;
  const inDur = 16;
  steps.forEach((_, i) => {
    if (i > 0) {
      tl.to(words[i - 1], { yPercent: -110, duration: outDur, stagger: 0.5, ease: 'power2.in' }, stepAt[i] - outDur)
        .to(words[i], { yPercent: 0, duration: inDur, stagger: 0.6, ease: 'power3.out' }, stepAt[i] - 2);
    }
  });
  // pad timeline so 1 unit � 1vh across the section's 540vh of sticky scroll
  tl.to({}, { duration: Math.max(0, 540 - tl.duration()) });

  /* --- parallax: art layer cards move at individual speeds, blanks lag --- */
  gsap.to('.cmp_layer--blank', {
    y: () => innerHeight * 0.9,
    ease: 'none',
    scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
  });
  gsap.utils.toArray('.cmp_card', section).forEach((card) => {
    const speed = parseFloat(card.dataset.speed);
    gsap.fromTo(
      card,
      { y: () => innerHeight * (speed - 1) * 1.2 },
      {
        y: () => -innerHeight * (speed - 1) * 1.2,
        ease: 'none',
        scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
      }
    );
    // image reveal (clip wipe + settle), plays once per entry
    const media = card.querySelector('.cmp_card-media');
    gsap.fromTo(
      media,
      { clipPath: 'inset(100% 0% 0% 0% round 6px)', scale: 1.15 },
      {
        clipPath: 'inset(0% 0% 0% 0% round 6px)', scale: 1, duration: 1.3, ease: 'expo.out',
        scrollTrigger: { trigger: card, start: 'top 92%', toggleActions: 'play none none reverse' },
      }
    );
  });

  ScrollTrigger.refresh();
}
