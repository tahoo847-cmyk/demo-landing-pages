'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { pointer } from '@/lib/motion';
import { LINKS, PRODUCTS } from '@/lib/products';

import Chapters from './Chapters';
gsap.registerPlugin(ScrollTrigger);

/* Hero banners: three client photographs, each with its own product line and shop link.
   01 Rosewater: client photo "Organic Rosewater Facial Mist and Roses" (Drive › Creative Production › 03)
   02 Sacred Frankincense: client campaign artwork (Drive › Product Assets › 05 › Frankincensewomancopy.png)
   03 Deep cleansing: client home-page banner photo (naturalbeautyskincare.ca, Deep Cleansing collection) */
const SLIDES = [
  { id: 'rosewater', tab: 'Rosewater', eyebrow: 'Organic Rosewater Facial Mist', lines: ['Calm, soothe', '& hydrate.'], cta: 'Shop the rosewater', href: 'https://naturalbeautyskincare.ca/products/organic-rosewater',
    img: '/img/banner-rosewater.webp', w: 1254, h: 1254, pos: '0% 55%' },
  { id: 'frankincense', tab: 'Frankincense', eyebrow: 'Sacred Frankincense Hyaluronic Acid Serum', lines: ['4,000 years of', 'organic beauty.'], cta: 'Shop the serum', href: LINKS.serum,
    img: '/img/hero-girl.webp', w: 1800, h: 1205, pos: '0% 50%' },
  { id: 'cleansing', tab: 'Deep cleansing', eyebrow: 'Deep cleansing masks', lines: ['Made by nature', 'to restore radiance.'], cta: 'Shop deep cleansing', href: 'https://naturalbeautyskincare.ca/collections/deep-cleansing',
    img: '/img/hero-woman.webp', w: 1200, h: 1200, pos: '62% 30%' },
];
const SLIDE_MS = 6500;
const MARQUEE = ['Pure', 'Organic', 'Ethical'];
const ABOUT = 'Natural Beauty is a Canadian botanical skincare house crafting pure, organic rituals since 1994.';
const TRACK_RATE = 1.19; // px of horizontal travel per px of scroll (measured on the reference)
const COLS = PRODUCTS.length + 2; // title block + products + "discover" block, 50vw each

const chars = (text: string) =>
  text.split('').map((c, i) => (
    <span className="ch" key={i}>
      {c === ' ' ? '\u00a0' : c}
    </span>
  ));

function Arrow() {
  return (
    <svg className="arr" viewBox="0 0 14 10" aria-hidden="true">
      <path d="M0 5h12.5M8.5 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  );
}

function MonoLink({ href, children, className = '', onClick }: { href: string; children: string; className?: string; onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void }) {
  return (
    <a className={`mono-link ${className}`} href={href} onClick={onClick}>
      <span className="mono-text">{children}</span>
      <Arrow />
      <span className="mono-line" aria-hidden="true" />
    </a>
  );
}

export default function Experience() {
  const root = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const [env, setEnv] = useState({ reduced: false, mobile: false, ready: false });
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    const mqR = matchMedia('(prefers-reduced-motion: reduce)');
    const mqM = matchMedia('(max-width: 899px)');
    const read = () => {
      const reduced = mqR.matches || new URLSearchParams(location.search).has('reduced');
      const mobile = mqM.matches;
      document.documentElement.classList.toggle('reduced', reduced);
      document.documentElement.classList.toggle('is-mobile', mobile);
      setEnv({ reduced, mobile, ready: true });
    };
    read();
    // crossing the breakpoint rebuilds the motion system for the other layout
    mqR.addEventListener('change', read);
    mqM.addEventListener('change', read);
    return () => { mqR.removeEventListener('change', read); mqM.removeEventListener('change', read); };
  }, []);

  useEffect(() => {
    if (!env.ready || !root.current) return;
    const el = root.current;
    const q = gsap.utils.selector(el);
    const { reduced, mobile } = env;
    history.scrollRestoration = 'manual';
    scrollTo(0, 0);

    /* ---------- smooth scroll ---------- */
    let lenis: Lenis | null = null;
    const tick = (t: number) => lenis?.raf(t * 1000);
    if (!reduced) {
      lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
      lenisRef.current = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }
    ScrollTrigger.config({ ignoreMobileResize: true });

    /* ---------- pointer ---------- */
    const head = q('.hero-head')[0] as HTMLElement;
    const onMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / innerWidth) * 2 - 1;
      pointer.y = (e.clientY / innerHeight) * 2 - 1;
      pointer.active = e.pointerType === 'mouse';
      if (head && !reduced && !mobile) head.style.transform = `perspective(600px) translate(${pointer.x * 8}px, ${pointer.y * 6}px) rotateX(${-pointer.y * 4}deg) rotateY(${pointer.x * 5}deg)`;
    };
    const onLeave = () => { pointer.active = false; };
    addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);

    /* ---------- hero banners: crossfading slides, autoplay with a progress bar per tab ---------- */
    const slides = q('.hb-slide') as HTMLElement[];
    const copies = q('.hs-copy') as HTMLElement[];
    const tabs = q('.hs-tab') as HTMLButtonElement[];
    let cur = 0;
    let bar: gsap.core.Tween | null = null;
    const play = () => {
      bar?.kill();
      tabs.forEach((t, i) => gsap.set(t.querySelector('.hs-bar i'), { scaleX: i < cur ? 1 : 0 }));
      if (reduced) return;
      bar = gsap.fromTo(tabs[cur].querySelector('.hs-bar i'), { scaleX: 0 }, { scaleX: 1, duration: SLIDE_MS / 1000, ease: 'none', onComplete: () => go((cur + 1) % slides.length) });
    };
    const go = (n: number) => {
      if (n === cur) return;
      const prev = cur;
      cur = n;
      tabs.forEach((t, i) => t.setAttribute('aria-current', String(i === n)));
      copies.forEach((c, i) => { c.setAttribute('aria-hidden', String(i !== n)); c.inert = i !== n; });
      if (reduced) {
        slides.forEach((s, i) => gsap.set(s, { autoAlpha: i === n ? 1 : 0, clipPath: 'inset(0% 0% 0% 0%)' }));
        copies.forEach((c, i) => gsap.set(c, { autoAlpha: i === n ? 1 : 0 }));
        play();
        return;
      }
      slides.forEach((s, i) => { s.style.zIndex = i === n ? '2' : i === prev ? '1' : '0'; });
      gsap.killTweensOf([slides[n], slides[n].querySelector('img')]);
      gsap.timeline()
        .set(slides[n], { autoAlpha: 1 })
        .fromTo(slides[n], { clipPath: 'inset(0% 0% 0% 100%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut' }, 0)
        .fromTo(slides[n].querySelector('img'), { scale: 1.18 }, { scale: 1, duration: 2.2, ease: 'power3.out' }, 0)
        .to(slides[prev].querySelector('img'), { scale: 1.06, duration: 1.4, ease: 'expo.inOut' }, 0)
        .set(slides[prev], { autoAlpha: 0 }, 1.4)
        .to(copies[prev].querySelectorAll('.ch, .hs-eyebrow, .hero-ctas'), { yPercent: -40, opacity: 0, duration: 0.45, stagger: 0.008, ease: 'power2.in' }, 0)
        .set(copies[prev], { autoAlpha: 0 }, 0.6)
        .set(copies[n], { autoAlpha: 1 }, 0.5)
        .fromTo(copies[n].querySelectorAll('.ch'), { yPercent: 40, opacity: 0, filter: 'blur(8px)' }, { yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 1, stagger: 0.018, ease: 'expo.out' }, 0.55)
        .fromTo(copies[n].querySelectorAll('.hs-eyebrow, .hero-ctas'), { yPercent: 30, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.8, stagger: 0.08, ease: 'expo.out' }, 0.7)
        .fromTo(copies[n].querySelectorAll('.mono-line'), { scaleX: 0 }, { scaleX: 1, duration: 1, stagger: 0.1, ease: 'expo.inOut' }, 0.7);
      play();
    };
    const onTab = (e: Event) => { const t = (e.target as HTMLElement).closest('.hs-tab') as HTMLElement | null; if (t) go(Number(t.dataset.i)); };
    const onArrow = (e: Event) => { const b = (e.target as HTMLElement).closest('[data-step]') as HTMLElement | null; if (b) go((cur + Number(b.dataset.step) + slides.length) % slides.length); };
    const navEl = q('.hs-nav')[0] as HTMLElement;
    navEl.addEventListener('click', onTab);
    navEl.addEventListener('click', onArrow);
    // pause while the hero is off screen or the tab is hidden
    const onVis = () => { if (document.hidden) bar?.pause(); else bar?.resume(); };
    document.addEventListener('visibilitychange', onVis);

    const ctx = gsap.context(() => {
      /* ---------- intro (no loading screen): nav, first banner and its copy come in together ---------- */
      gsap.set(slides.slice(1), { autoAlpha: 0 });
      gsap.set(copies.slice(1), { autoAlpha: 0 });
      gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: play })
        .fromTo(q('.nav'), { y: -16, opacity: 0 }, { y: 0, opacity: 1, duration: 1 }, 0)
        .fromTo(slides[0], { clipPath: 'inset(0% 0% 0% 100%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut' }, 0)
        .fromTo(slides[0].querySelector('img'), { scale: 1.2 }, { scale: 1, duration: 2.4, ease: 'power3.out' }, 0)
        .fromTo(copies[0].querySelectorAll('.ch'), { yPercent: 40, opacity: 0, filter: 'blur(8px)' }, { yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 1.2, stagger: 0.02 }, 0.1)
        .fromTo(copies[0].querySelectorAll('.mono-line'), { scaleX: 0 }, { scaleX: 1, duration: 1.2, stagger: 0.1, ease: 'expo.inOut' }, 0.35)
        .fromTo(q('.hero .fade, .hs-eyebrow'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1, stagger: 0.06 }, 0.4);
      ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: 'bottom top', onToggle: (st) => (st.isActive ? bar?.resume() : bar?.pause()) });

      if (reduced) return;

      /* ---------- hero photography: layered parallax (each layer at its own depth), never part of the burst ---------- */
      {
        const st = { trigger: '.hero', start: 'top top', end: () => `+=${innerHeight}`, scrub: true };
        gsap.to(q('.hb-stack'), { yPercent: -8, ease: 'none', scrollTrigger: st });
        gsap.to(q('.hero-bg'), { opacity: 0, ease: 'power1.in', scrollTrigger: { trigger: '.hero', start: () => `top+=${innerHeight * 0.35} top`, end: () => `+=${innerHeight * 0.75}`, scrub: true } });
        gsap.to(q('.hero-grid'), { y: () => innerHeight * 0.14, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      }
      // background tone travels ivory → blush → champagne under the transparent hero/about/vision sections
      gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.dark', start: 'top top', end: 'bottom bottom', scrub: true } })
        .fromTo(document.body, { backgroundColor: '#f8f2ea' }, { backgroundColor: '#f4e6e1', duration: 1 })
        .to(document.body, { backgroundColor: '#efe4d6', duration: 1 });
      gsap.fromTo(q('.ab-photo'), { yPercent: 10 }, { yPercent: -10, ease: 'none', scrollTrigger: { trigger: '.about-media', start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.fromTo(q('.ab-photo img'), { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.about-media', start: 'top bottom', end: 'center center', scrub: true } });
      gsap.fromTo(q('.ab-photo'), { clipPath: 'inset(100% 0% 0% 0% round 999px 999px 12px 12px)' }, { clipPath: 'inset(0% 0% 0% 0% round 999px 999px 12px 12px)', ease: 'power2.out', scrollTrigger: { trigger: '.about-media', start: 'top 90%', end: 'top 40%', scrub: true } });
      gsap.fromTo(q('.ab-botanical'), { yPercent: 60, rotate: -12 }, { yPercent: -50, rotate: 10, ease: 'none', scrollTrigger: { trigger: '.about-media', start: 'top bottom', end: 'bottom top', scrub: true } });


      /* ---------- about: word-by-word light-up ---------- */
      gsap.fromTo(q('.about-title .w'), { opacity: 0.12 }, { opacity: 1, ease: 'none', stagger: 0.08, scrollTrigger: { trigger: '.about-title', start: 'top 72%', end: 'top 12%', scrub: true } });


      /* ---------- vision: reassemble, marquee, stripes ---------- */
      gsap.fromTo(q('.mq-track'), { xPercent: mobile ? -4 : 0 }, { xPercent: -34, ease: 'none', scrollTrigger: { trigger: '.vision', start: 'top bottom', end: 'bottom bottom', scrub: true } });
      gsap.timeline({ scrollTrigger: { trigger: '.vision', start: () => `top+=${innerHeight * 0.5} top`, end: () => `top+=${innerHeight * 1.45} top`, scrub: true } })
        .fromTo(q('.stripe'), { scaleY: 0 }, { scaleY: 1, ease: 'power1.inOut', duration: 1, stagger: { each: 0.22, from: 'end' } });

      /* ---------- 03: pinned horizontal collection ---------- */
      if (!mobile) {
        const sec = q('.collection')[0] as HTMLElement;
        const track = q('.col-track')[0] as HTMLElement;
        const inners = q('.col-inner') as HTMLElement[];
        const dist = () => (COLS - 2) * innerWidth * 0.5;
        const size = () => { sec.style.height = `${innerHeight + dist() / TRACK_RATE}px`; };
        size();
        const render = (scrollPx: number) => {
          const u = scrollPx - innerHeight; // < 0 while the section is still rising into view
          const x = -gsap.utils.clamp(0, dist(), u * TRACK_RATE);
          track.style.transform = `translate3d(${x}px,0,0)`;
          inners.forEach((n) => {
            const j = Number(n.dataset.col);
            const left = j * innerWidth * 0.5 - u * TRACK_RATE;
            const p = gsap.utils.clamp(0, 1, (innerWidth - left) / (innerWidth * 0.65));
            n.style.transform = `translate3d(0,${(1 - (1 - (1 - p) * (1 - p))) * innerHeight * 0.61}px,0)`;
          });
        };
        ScrollTrigger.create({
          trigger: sec, start: 'top bottom', end: 'bottom bottom', invalidateOnRefresh: true,
          onRefreshInit: size,
          onUpdate: (self) => render((self.end - self.start) * self.progress),
          onRefresh: (self) => render((self.end - self.start) * self.progress),
        });
      }
    }, el);

    /* ---------- in-page navigation through Lenis ---------- */
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!a) return;
      const t = document.querySelector(a.getAttribute('href')!) as HTMLElement | null;
      if (!t) return;
      e.preventDefault();
      setMenu(false);
      if (lenis) lenis.scrollTo(t, { duration: 1.6 });
      else t.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
      t.focus({ preventScroll: true });
    };
    el.addEventListener('click', onClick);

    // keyboard: bring a focused card of the horizontal track into view
    const onFocus = (e: FocusEvent) => {
      if (reduced || mobile) return;
      const col = (e.target as HTMLElement).closest('[data-col]') as HTMLElement | null;
      if (!col || !col.closest('.collection')) return;
      const sec = q('.collection')[0] as HTMLElement;
      const j = Number(col.dataset.col);
      const want = Math.max(0, (j - 1) * innerWidth * 0.5) / TRACK_RATE + innerHeight;
      const top = sec.getBoundingClientRect().top + scrollY - innerHeight;
      lenis ? lenis.scrollTo(top + want, { immediate: true }) : scrollTo(0, top + want);
    };
    el.addEventListener('focusin', onFocus);

    const refresh = () => ScrollTrigger.refresh();
    // sections 04–08 register before this effect runs: re-measure once the collection is sized and the scroll reset has landed
    const raf = requestAnimationFrame(() => requestAnimationFrame(refresh));
    document.fonts?.ready.then(refresh);
    addEventListener('load', refresh);

    return () => {
      ctx.revert();
      cancelAnimationFrame(raf);
      bar?.kill();
      navEl.removeEventListener('click', onTab);
      navEl.removeEventListener('click', onArrow);
      document.removeEventListener('visibilitychange', onVis);
      removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      removeEventListener('load', refresh);
      el.removeEventListener('click', onClick);
      el.removeEventListener('focusin', onFocus);
      gsap.ticker.remove(tick);
      lenis?.destroy();
      lenisRef.current = null;
    };
  }, [env]);

  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', menu);
    if (menu) lenisRef.current?.stop();
    else lenisRef.current?.start();
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false);
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  }, [menu]);

  return (
    <div ref={root} className="page">
      {/* ================= navigation ================= */}
      <header className={`nav is-light${menu ? ' is-open' : ''}`}>
        <a className="nav-logo" href="#top" aria-label="Natural Beauty Skincare, back to top">
          <img src="/img/logo-light.png" alt="Natural Beauty Skincare" width={381} height={191} />
        </a>
        <div className="nav-right">
          <a className="pill pill-solid" href={LINKS.bestSellers}>Shop now</a>
          <button type="button" className="pill pill-line" aria-expanded={menu} aria-controls="menu" onClick={() => setMenu((m) => !m)}>
            {menu ? 'Close' : 'Menu'}
            <span className="burger" aria-hidden="true"><i /><i /></span>
          </button>
        </div>
      </header>
      <nav id="menu" className={`menu${menu ? ' is-open' : ''}`} aria-label="Main" aria-hidden={!menu} inert={!menu}>
        <ol>
          <li><a href="#about"><span>01</span>About</a></li>
          <li><a href="#philosophy"><span>02</span>Philosophy</a></li>
          <li><a href="#collection"><span>03</span>Collection</a></li>
          <li><a href="#ritual"><span>04</span>The ritual</a></li>
          <li><a href="#story"><span>05</span>Our story</a></li>
          <li><a href="#gifting"><span>06</span>Gifting</a></li>
          <li><a href="#contact"><span>07</span>Contact</a></li>
        </ol>
        <p className="menu-foot">Natural Beauty Skincare® · Made in Canada since 1994</p>
      </nav>

      {/* hero banners: three client photographs, layered and cross-faded (art-directed blend into the ivory ground) */}
      <div className="hero-bg" aria-hidden="true">
        <div className="hb-stack">
          {SLIDES.map((sl, i) => (
            <figure className={`hb-slide hb-${sl.id}`} key={sl.id}>
              <img src={sl.img} alt="" width={sl.w} height={sl.h} style={{ objectPosition: sl.pos }} fetchPriority={i === 0 ? 'high' : 'auto'} loading={i === 0 ? 'eager' : 'lazy'} decoding="async" />
            </figure>
          ))}
        </div>
      </div>

      <main>
        <div className="dark">
          {/* ================= 01 HERO ================= */}
          <section className="hero" id="top" tabIndex={-1} aria-labelledby="hero-title">
            <div className="wrap hero-grid">
              <div className="hero-head">
                {SLIDES.map((sl, i) => {
                  const H = i === 0 ? 'h1' : 'h2';
                  return (
                    <div className="hs-copy" key={sl.id} aria-hidden={i !== 0} inert={i !== 0}>
                      <p className="hs-eyebrow caps">{sl.eyebrow}</p>
                      <H id={i === 0 ? 'hero-title' : undefined} className="hs-title" aria-label={sl.lines.join(' ')}>
                        {sl.lines.map((l) => <span className="hl" aria-hidden="true" key={l}>{chars(l)}</span>)}
                      </H>
                      <div className="hero-ctas">
                        <MonoLink href={sl.href}>{sl.cta}</MonoLink>
                        <MonoLink href="#collection">Explore the collection</MonoLink>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="hs-nav fade" role="group" aria-label="Hero banners">
                <button type="button" className="hs-arrow" data-step="-1" aria-label="Previous banner"><svg viewBox="0 0 14 10" aria-hidden="true"><path d="M14 5H1.5M5.5 1l-4 4 4 4" fill="none" stroke="currentColor" strokeWidth="1.1" /></svg></button>
                {SLIDES.map((sl, i) => (
                  <button type="button" className="hs-tab" data-i={i} key={sl.id} aria-current={i === 0}>
                    <span className="hs-n">0{i + 1}</span>{sl.tab}<span className="hs-bar" aria-hidden="true"><i /></span>
                  </button>
                ))}
                <button type="button" className="hs-arrow" data-step="1" aria-label="Next banner"><svg viewBox="0 0 14 10" aria-hidden="true"><path d="M0 5h12.5M8.5 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.1" /></svg></button>
              </div>
              <div className="hero-info fade">
                <div className="info-box">
                  <div className="cell">
                    <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 25C7 13 15 6 26 6c0 12-7 20-19 19Zm0 0L19 13" fill="none" stroke="currentColor" strokeWidth="1.2" /></svg>
                    <span>Est. 1994</span>
                  </div>
                  <div className="cell"><span>30+ years of<br />botanical craft.</span></div>
                </div>
                <p>Organic serums, face oils, mists and cleansers, made in Canada from 100% natural botanicals.</p>
              </div>
            </div>
          </section>

          {/* ================= 02 ABOUT + PHILOSOPHY ================= */}
          <section className="about" id="about" tabIndex={-1} aria-labelledby="about-title">
            <div className="wrap">
              <div className="about-head">
                <span className="label">About</span>
                <h2 className="about-title" id="about-title">
                  {ABOUT.split(' ').map((w, i) => (
                    <span className="w" key={i}>{w} </span>
                  ))}
                </h2>
              </div>
              <div className="about-rule" aria-hidden="true"><i className="plus" /></div>
              <div className="about-grid">
                <p className="caps">100% natural &amp; organic<br />female owned, GMP-certified<br />made in Canada.</p>
                <div className="about-right">
                  <p>Founded in North Vancouver as an aromatherapy and wellness store, Natural Beauty now formulates and manufactures in Gibsons, on BC&rsquo;s Sunshine Coast. Cruelty-free, from root to ritual.</p>
                  <MonoLink href={LINKS.about}>More about us</MonoLink>
                </div>
                {/* client photography: Aroma GLOW Face Complex campaign (naturalbeautyskincare.ca), cropped to the portrait */}
                <div className="about-media">
                  <figure className="ab-photo"><img src="/img/woman-face-oil.webp" alt="A woman applying Aroma GLOW Face Complex oil from its dropper" width={447} height={945} loading="lazy" decoding="async" /></figure>
                  <figure className="ab-botanical" aria-hidden="true"><img src="/img/h-resin.webp" alt="" width={900} height={900} loading="lazy" decoding="async" /></figure>
                  <p className="ab-cap caps">Botanical oils, applied by hand</p>
                </div>
              </div>
            </div>
          </section>

          <section className="vision" id="philosophy" tabIndex={-1} aria-label="Our standards">
            <div className="vision-pin">
              <p className="vision-top caps">Pure by nature.<br />Crafted with care.</p>
              <div className="marquee" aria-hidden="true">
                <div className="mq-track">
                  {Array.from({ length: 4 }).flatMap((_, k) =>
                    MARQUEE.map((w) => (
                      <span className="mq-item" key={`${k}-${w}`}>
                        <i className="mq-plus" />
                        {w}
                      </span>
                    )),
                  )}
                </div>
              </div>
              <p className="sr-only">Pure, organic, ethical.</p>
              <p className="vision-bottom caps">✦ From root to ritual.</p>
              <div className="stripes" aria-hidden="true">
                {[0, 1, 2, 3, 4].map((i) => <span className="stripe" key={i} />)}
              </div>
            </div>
          </section>
        </div>

        {/* ================= 03 SIGNATURE COLLECTION ================= */}
        <section className="collection" id="collection" tabIndex={-1} aria-labelledby="col-title">
          <div className="col-pin">
            <div className="col-track">
              <div className="col col-head" data-col="0">
                <div className="col-head-inner">
                  <h2 id="col-title">Signature<br />collection</h2>
                  <MonoLink href={LINKS.shopAll} className="on-light">Shop all products</MonoLink>
                </div>
              </div>
              {PRODUCTS.map((p, i) => (
                <article className="col col-card" key={p.id} data-col={i + 1} aria-labelledby={`p-${p.id}`}>
                  <span className="col-line" aria-hidden="true">{i === 0 && <i className="plus" />}</span>
                  <div className="col-inner" data-col={i + 1}>
                    <a className="card-media" href={p.href} tabIndex={-1} aria-hidden="true">
                      <img className="bg" src={p.img} alt="" width={760} height={760} loading="lazy" decoding="async" />
                      <img className="fg" src={p.img} alt={p.alt} width={760} height={760} loading="lazy" decoding="async" />
                      <span className="card-n">{String(i + 1).padStart(2, '0')}</span>
                    </a>
                    <div className="card-body">
                      <h3 id={`p-${p.id}`}>{p.name}</h3>
                      <div className="card-row">
                        <p>
                          <span className="card-line">{p.line} — {p.price}</span>
                          {p.copy}
                        </p>
                        <MonoLink href={p.href} className="on-light">Shop now</MonoLink>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
              <div className="col col-end" data-col={COLS - 1}>
                <span className="col-line" aria-hidden="true" />
                <div className="col-inner" data-col={COLS - 1}>
                  <p className="end-title">Discover the complete collection of serums, face oils, mists and cleansers.</p>
                  <MonoLink href={LINKS.shopAll} className="on-light">Shop all products</MonoLink>
                </div>
              </div>
            </div>
          </div>
        </section>

        <Chapters env={env} lenis={lenisRef} />
      </main>
    </div>
  );
}
