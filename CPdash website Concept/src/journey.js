import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const rand = gsap.utils.random;

function maskWords(el) {
  el.innerHTML = el.textContent.trim().split(/\s+/)
    .map((t) => `<span class="mask"><span class="w">${t}</span></span>`).join(' ');
}

/* "reading" text: words go from dim to bright as you scroll (reference treatment) */
function readWords(el) {
  const wrap = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((t) => {
          if (!t) return;
          if (/^\s+$/.test(t)) frag.appendChild(document.createTextNode(t));
          else { const s = document.createElement('span'); s.className = 'rw'; s.textContent = t; frag.appendChild(s); }
        });
        n.replaceWith(frag);
      } else wrap(n);
    });
  };
  wrap(el);
}

function buildPaths(svg) {
  // Wandering routes from a single starting point; none reach a destination.
  const ox = 260, oy = 470;
  let html = '';
  for (let i = 0; i < 9; i++) {
    let d = `M${ox} ${oy}`;
    let x = ox, y = oy;
    const segs = 3 + (i % 3);
    for (let s = 0; s < segs; s++) {
      const nx = x + rand(120, 260), ny = gsap.utils.clamp(80, 820, y + rand(-260, 260));
      d += ` C${x + rand(40, 140)} ${y + rand(-160, 160)} ${nx - rand(40, 140)} ${ny + rand(-160, 160)} ${nx} ${ny}`;
      x = nx; y = ny;
    }
    html += `<path class="jr_path" d="${d}" pathLength="1"/><circle class="jr_end" cx="${x}" cy="${y}" r="5"/>`;
  }
  html += `<circle class="jr_origin" cx="${ox}" cy="${oy}" r="9"/><circle class="jr_origin-ring" cx="${ox}" cy="${oy}" r="22"/>`;
  svg.innerHTML = html;
}

function buildApps(el) {
  el.innerHTML = Array.from({ length: 16 }, () =>
    `<div class="jr_app"><b></b><i></i><i></i><i class="s"></i><u></u></div>`).join('');
}

function buildDots(el) {
  const cols = 12, rows = 7;
  let html = '';
  for (let i = 0; i < cols * rows; i++) html += '<i></i>';
  el.style.setProperty('--cols', cols);
  el.innerHTML = html;
}

export function initJourney() {
  const section = document.querySelector('.section--journey');
  if (!section) return;

  const svg = section.querySelector('.jr_paths');
  buildPaths(svg);
  buildApps(section.querySelector('.jr_apps'));
  buildDots(section.querySelector('.jr_dots'));
  readWords(section.querySelector('.jr_read'));
  section.querySelectorAll('.jr_split').forEach(maskWords);

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    section.classList.add('is-static');
    return;
  }

  const scenes = gsap.utils.toArray('.jr_scene', section);
  const countEl = section.querySelector('.jr_count-n');

  gsap.set(scenes.slice(1), { autoAlpha: 0 });
  gsap.set(section.querySelectorAll('.jr_split .w, .jr_huge .w'), { yPercent: 110 });

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1,
      onUpdate: (st) => {
        const p = st.progress;
        countEl.textContent = '0' + Math.min(5, 1 + Math.floor(p * 5.2));
      },
    },
  });

  /* Scene 1 — reading highlight */
  const rw = section.querySelectorAll('.jr_read .rw');
  tl.fromTo(rw, { opacity: 0.16 }, { opacity: 1, stagger: 0.6, duration: 3 }, 0)
    .to('.jr_scene--1', { autoAlpha: 0, y: '-8vh', scale: 0.96, duration: 6, ease: 'power2.in' }, '+=4');

  /* Scene 2 — wandering paths */
  const paths = svg.querySelectorAll('.jr_path');
  const ends = svg.querySelectorAll('.jr_end');
  gsap.set(paths, { strokeDasharray: 1, strokeDashoffset: 1 });
  gsap.set(ends, { scale: 0, transformOrigin: 'center' });
  tl.set('.jr_scene--2', { autoAlpha: 1 })
    .from('.jr_origin, .jr_origin-ring', { scale: 0, transformOrigin: 'center', duration: 3, ease: 'back.out' }, '<')
    .to('.jr_scene--2 .jr_split .w', { yPercent: 0, stagger: 0.25, duration: 4, ease: 'power3.out' }, '<')
    .to(paths, { strokeDashoffset: 0, stagger: 0.8, duration: 14, ease: 'power1.inOut' }, '<0.5')
    .to(ends, { scale: 1, stagger: 0.8, duration: 2, ease: 'back.out' }, '<6')
    .fromTo(svg, { scale: 1 }, { scale: 1.08, duration: 18 }, '<-8')
    .to('.jr_scene--2', { autoAlpha: 0, y: '-8vh', duration: 6, ease: 'power2.in' }, '+=3');

  /* Scene 3 — applications scattering */
  const apps = gsap.utils.toArray('.jr_app', section);
  apps.forEach((a, i) => gsap.set(a, { x: i * 2, y: -i * 2, rotation: rand(-4, 4), autoAlpha: 0 }));
  tl.set('.jr_scene--3', { autoAlpha: 1 })
    .to(apps, { autoAlpha: 1, stagger: 0.12, duration: 2 }, '<')
    .to('.jr_scene--3 .jr_split .w', { yPercent: 0, stagger: 0.25, duration: 4, ease: 'power3.out' }, '<')
    .to(apps, {
      x: () => rand(-0.42, 0.18) * innerWidth,
      y: () => rand(-0.38, 0.38) * innerHeight,
      rotation: () => rand(-28, 28),
      stagger: 0.35, duration: 10, ease: 'power2.out',
    }, '<2')
    .to(apps, { opacity: (i) => (i % 3 === 0 ? 0.9 : 0.25), duration: 6, stagger: 0.2 }, '<4')
    .to(apps, { y: '+=80vh', rotation: '+=12', stagger: 0.15, duration: 8, ease: 'power2.in' }, '+=3')
    .to('.jr_scene--3 .jr_copy', { autoAlpha: 0, y: '-8vh', duration: 5, ease: 'power2.in' }, '<2')
    .set('.jr_scene--3', { autoAlpha: 0 });

  /* Scene 4 — skills grid */
  const dots = gsap.utils.toArray('.jr_dots i', section);
  const shuffled = gsap.utils.shuffle([...dots]);
  const on = shuffled.slice(0, 22), under = shuffled.slice(22, 36), gap = shuffled.slice(36, 50);
  tl.set('.jr_scene--4', { autoAlpha: 1 })
    .from(dots, { scale: 0, stagger: { each: 0.03, from: 'random' }, duration: 2, ease: 'back.out' }, '<')
    .to('.jr_scene--4 .jr_split .w', { yPercent: 0, stagger: 0.25, duration: 4, ease: 'power3.out' }, '<')
    .from('.jr_legend li', { autoAlpha: 0, y: 12, stagger: 0.6, duration: 2 }, '<2')
    .to(on, { className: 'is-on', stagger: 0.12, duration: 0.01 }, '<')
    .to(under, { className: 'is-under', stagger: 0.18, duration: 0.01 }, '+=1')
    .to(gap, { className: 'is-gap', stagger: 0.18, duration: 0.01 }, '+=1')
    .to('.jr_dots', { scale: 1.06, duration: 8 }, '<-4')
    .to('.jr_scene--4', { autoAlpha: 0, y: '-8vh', duration: 6, ease: 'power2.in' }, '+=3');

  /* Scene 5 — the clarity gap, then column curtain into Section 4 */
  tl.set('.jr_scene--5', { autoAlpha: 1 })
    .to('.jr_huge .w', { yPercent: 0, stagger: 1.2, duration: 5, ease: 'power3.out' }, '<')
    .to('.jr_after .w', { yPercent: 0, stagger: 0.15, duration: 3, ease: 'power3.out' }, '<3')
    .to({}, { duration: 4 })
    .fromTo('.jr_curtain i', { yPercent: 101, y: 0, autoAlpha: 1 }, { yPercent: 0, stagger: 1.4, duration: 7, ease: 'power2.inOut' })
    .to('.jr_scene--5', { y: '-10vh', duration: 7 }, '<')
    .to({}, { duration: 4 }); // hold fully covered so Section 4 arrives on a clean light frame

}
