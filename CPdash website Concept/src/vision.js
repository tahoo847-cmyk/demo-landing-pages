import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/* Section 8 — editorial, un-pinned: reveals tied to each block entering view */
export function initVision() {
  const section = document.querySelector('.section--vision');
  if (!section) return;

  // statement: split into words, preserving <em>
  const st = section.querySelector('.vs_statement');
  st.innerHTML = st.innerHTML.replace(/(<em>.*?<\/em>|[^\s<]+)/g, (w) => `<span class="mask"><span class="w">${w}</span></span>`);

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // background lift: the mission statement is read on navy (continuing Section 7),
  // then the page brightens to warm paper as the mission body arrives.
  gsap.to('.vs_open', {
    scale: 0.9, borderRadius: '0 0 56px 56px', ease: 'none',
    scrollTrigger: { trigger: '.vs_open', start: 'bottom 95%', end: 'bottom 25%', scrub: true },
  });

  gsap.from(st.querySelectorAll('.w'), {
    yPercent: 115, stagger: 0.06, duration: 1.4, ease: 'expo.out',
    scrollTrigger: { trigger: st, start: 'top 78%', toggleActions: 'play none none reverse' },
  });
  gsap.from('.vs_open .vs_eyebrow', { autoAlpha: 0, y: 20, duration: 1, scrollTrigger: { trigger: st, start: 'top 85%', toggleActions: 'play none none reverse' } });
  gsap.fromTo(st.querySelectorAll('em'), { '--u': 0 }, {
    '--u': 1, stagger: 0.3, ease: 'none',
    scrollTrigger: { trigger: st, start: 'top 55%', end: 'bottom 35%', scrub: true },
  });

  // mission lead: line-by-line light-up as you read
  const lead = section.querySelector('.vs_lines');
  lead.innerHTML = lead.textContent.trim().split(/\s+/).map((t) => `<span class="rw">${t}</span>`).join(' ');
  gsap.fromTo(lead.querySelectorAll('.rw'), { opacity: 0.15 }, {
    opacity: 1, stagger: 0.1, ease: 'none',
    scrollTrigger: { trigger: lead, start: 'top 75%', end: 'bottom 45%', scrub: true },
  });

  // parallax depth on oversized wordmark + vision columns
  section.querySelectorAll('[data-speed]').forEach((el) => {
    gsap.fromTo(el, { yPercent: 0 }, {
      yPercent: () => -100 * +el.dataset.speed, ease: 'none',
      scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });
  gsap.from('.vs_cols li', {
    autoAlpha: 0, y: 60, stagger: 0.12, duration: 1.2, ease: 'expo.out',
    scrollTrigger: { trigger: '.vs_cols', start: 'top 80%', toggleActions: 'play none none reverse' },
  });

  // fragmented → connected: "assumptions" fractures, "informed" resolves
  const shift = section.querySelector('.vs_shift');
  const stl = gsap.timeline({ scrollTrigger: { trigger: shift, start: 'top 70%', end: 'bottom 40%', scrub: true } });
  stl.from('.vs_shift-line', { autoAlpha: 0, y: 40, stagger: 0.4, duration: 1 })
    .to('.vs_swap .a', { letterSpacing: '0.18em', opacity: 0.35, filter: 'blur(1.5px)', duration: 1 }, 0.6)
    .from('.vs_swap .b', { letterSpacing: '0.3em', opacity: 0, duration: 1 }, 1);

  // trust index rows
  gsap.from('.vs_trust-head > *', {
    autoAlpha: 0, y: 30, stagger: 0.12, duration: 1, ease: 'power3.out',
    scrollTrigger: { trigger: '.vs_trust', start: 'top 75%', toggleActions: 'play none none reverse' },
  });
  gsap.utils.toArray('.vs_index li', section).forEach((li) => {
    gsap.from(li, {
      autoAlpha: 0, x: 40, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: li, start: 'top 88%', toggleActions: 'play none none reverse' },
    });
  });
}
