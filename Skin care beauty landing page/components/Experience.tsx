'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { pointer, signals, stage } from '@/lib/motion';
import { LINKS, PRODUCTS } from '@/lib/products';

const SerumScene = dynamic(() => import('./SerumScene'), { ssr: false });
import Chapters from './Chapters';
gsap.registerPlugin(ScrollTrigger);

const ROTATE = ['radiance', 'balance', 'calm', 'glow'];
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
  const booted = useRef(false);
  const [env, setEnv] = useState({ reduced: false, mobile: false, ready: false });
  const [sceneOn, setSceneOn] = useState(true);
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
    stage.y = mobile ? 0.085 : 0; // keep the bottle clear of the stacked CTAs on phones
    stage.x = mobile ? 0 : -0.02; // desktop: a touch left of centre, clear of the portrait on the right
    stage.size = mobile ? 0.355 : 0.58; // hero: the serum is the hero, large enough to read its label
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
      lenis.stop(); // released when the loader exits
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

    /* ---------- rotating headline word (blur out / blur in per character) ---------- */
    const rot = q('.rot')[0] as HTMLElement;
    let wordIdx = 0;
    const setWord = (w: string) => { rot.innerHTML = w.split('').map((c) => `<span class="rc">${c}</span>`).join(''); return rot.querySelectorAll('.rc'); };
    const cycle = () => {
      const out = rot.querySelectorAll('.rc');
      gsap.to(out, { filter: 'blur(10px)', opacity: 0, duration: 0.45, stagger: 0.035, ease: 'power2.in', onComplete: () => {
        wordIdx = (wordIdx + 1) % ROTATE.length;
        const inc = setWord(ROTATE[wordIdx]);
        gsap.fromTo(inc, { filter: 'blur(10px)', opacity: 0 }, { filter: 'blur(0px)', opacity: 1, duration: 0.6, stagger: 0.04, ease: 'power2.out' });
      } });
    };
    setWord(ROTATE[0]);
    let rotTimer: ReturnType<typeof setInterval> | null = null;

    const ctx = gsap.context(() => {
      /* ---------- loader → intro ---------- */
      const loader = q('.loader')[0] as HTMLElement;
      const counter = q('.ld-count')[0] as HTMLElement;
      const intro = () => {
        const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
        tl.fromTo(q('.nav'), { y: -16, opacity: 0 }, { y: 0, opacity: 1, duration: 1 }, 0)
          .fromTo(q('.hero h1 .ch'), { yPercent: 40, opacity: 0, filter: 'blur(8px)' }, { yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 1.2, stagger: 0.022 }, 0.05)
          .fromTo(q('.hero .mono-line'), { scaleX: 0 }, { scaleX: 1, duration: 1.2, stagger: 0.1, ease: 'expo.inOut' }, 0.3)
          .fromTo(q('.hero .fade'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1, stagger: 0.06 }, 0.4)
          .to(stage, { intro: 1, duration: 2.2, ease: 'power3.out' }, 0)
          .fromTo(q('.hb-portrait'), { clipPath: 'inset(0% 0% 0% 100%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.8, ease: 'expo.inOut' }, 0.1)
          .fromTo(q('.hb-portrait img'), { scale: 1.2 }, { scale: 1, duration: 2.4, ease: 'power3.out' }, 0.1)
          .fromTo(q('.hb-glow, .hb-ring, .hb-shadow'), { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 2.2, ease: 'power2.out' }, 0);
        if (!reduced) rotTimer = setInterval(cycle, 2600);
        lenis?.start();
      };
      if (reduced || booted.current) {
        loader.style.display = 'none';
        stage.intro = 1;
        intro();
      } else {
        const count = { v: 0 };
        const lt = gsap.timeline();
        lt.fromTo(q('.ld-mark img'), { clipPath: 'inset(0 100% 0 0)', opacity: 0.4 }, { clipPath: 'inset(0 0% 0 0)', opacity: 1, duration: 1.3, ease: 'power2.inOut' }, 0.1)
          .fromTo(q('.ld-words span'), { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.18 }, 0.3)
          .to(count, { v: 100, duration: 1.8, ease: 'power1.inOut', onUpdate: () => { counter.textContent = String(Math.round(count.v)).padStart(3, '0'); } }, 0);
        const exit = () => {
          booted.current = true;
          gsap.timeline({ onComplete: () => { loader.style.display = 'none'; } })
            .to(q('.ld-inner'), { opacity: 0, duration: 0.3 }, 0)
            .fromTo(q('.ld-fill'), { clipPath: 'inset(calc(50% - 65px) calc(50% - 65px) calc(50% - 65px) calc(50% - 65px))' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'expo.inOut' }, 0.15)
            .to(loader, { opacity: 0, duration: 0.35 }, 1.0)
            .add(intro, 0.75);
        };
        const ready = () => new Promise<void>((res) => (signals.modelReady ? res() : addEventListener('nb:model-ready', () => res(), { once: true })));
        Promise.all([lt.then(), ready(), document.fonts?.ready]).then(exit);
      }

      // once the stripes have covered the scene: stop rendering WebGL
      ScrollTrigger.create({
        trigger: '.vision', start: 'bottom bottom',
        onEnter: () => setSceneOn(false),
        onLeaveBack: () => setSceneOn(true),
      });

      if (reduced) return;

      /* ---------- hero photography: layered parallax (each layer at its own depth), never part of the burst ---------- */
      {
        const st = { trigger: '.hero', start: 'top top', end: () => `+=${innerHeight}`, scrub: true };
        gsap.to(q('.hb-portrait'), { yPercent: -8, ease: 'none', scrollTrigger: st });
        gsap.to(q('.hb-portrait img'), { yPercent: 8, scale: 1.06, ease: 'none', scrollTrigger: st });
        gsap.to(q('.hb-ring'), { yPercent: -30, rotate: 40, ease: 'none', scrollTrigger: st });
      }
      // background tone travels ivory → blush → champagne under the transparent hero/about/vision sections
      gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.dark', start: 'top top', end: 'bottom bottom', scrub: true } })
        .fromTo(document.body, { backgroundColor: '#f8f2ea' }, { backgroundColor: '#f4e6e1', duration: 1 })
        .to(document.body, { backgroundColor: '#efe4d6', duration: 1 });
      gsap.fromTo(q('.ab-photo'), { yPercent: 10 }, { yPercent: -10, ease: 'none', scrollTrigger: { trigger: '.about-media', start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.fromTo(q('.ab-photo img'), { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.about-media', start: 'top bottom', end: 'center center', scrub: true } });
      gsap.fromTo(q('.ab-photo'), { clipPath: 'inset(100% 0% 0% 0% round 999px 999px 12px 12px)' }, { clipPath: 'inset(0% 0% 0% 0% round 999px 999px 12px 12px)', ease: 'power2.out', scrollTrigger: { trigger: '.about-media', start: 'top 90%', end: 'top 40%', scrub: true } });
      gsap.fromTo(q('.ab-botanical'), { yPercent: 60, rotate: -12 }, { yPercent: -50, rotate: 10, ease: 'none', scrollTrigger: { trigger: '.about-media', start: 'top bottom', end: 'bottom top', scrub: true } });

      /* ---------- 01 hero (pinned): close-up camera tour over the serum so its label can be read ---------- */
      {
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: '.hero', start: 'top top', end: () => `+=${innerHeight * (mobile ? 2.4 : 2.8)}`, pin: true, scrub: true, anticipatePin: 1, refreshPriority: 1, invalidateOnRefresh: true },
        });
        tl.fromTo(stage, { tour: 0 }, { tour: 1, duration: 1 }, 0)
          .to(q('.hero-grid'), { opacity: 0, y: -40, duration: 0.1, ease: 'power1.in' }, 0)
          .to(q('.hero-bg'), { opacity: 0, duration: 0.14, ease: 'power1.in' }, 0.01);
        // one caption per shot: rises in as the camera arrives, leaves as it moves on
        ([[0.15, 0.36], [0.42, 0.63], [0.69, 0.88]] as const).forEach(([a, b], i) => {
          const cap = q('.tour-cap')[i];
          tl.fromTo(cap, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.06, ease: 'power2.out' }, a)
            .fromTo(cap.querySelectorAll('.tc-line'), { scaleX: 0 }, { scaleX: 1, duration: 0.08, ease: 'power2.out' }, a)
            .to(cap, { opacity: 0, y: -24, duration: 0.05, ease: 'power2.in' }, b - 0.05);
        });
      }
      gsap.fromTo(stage, { dim: 0 }, { dim: 0.3, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'top 30%', scrub: true } });

      /* ---------- about: word-by-word light-up ---------- */
      gsap.fromTo(q('.about-title .w'), { opacity: 0.12 }, { opacity: 1, ease: 'none', stagger: 0.08, scrollTrigger: { trigger: '.about-title', start: 'top 72%', end: 'top 12%', scrub: true } });


      /* ---------- vision: reassemble, marquee, stripes ---------- */
      gsap.timeline({ scrollTrigger: { trigger: '.vision', start: 'top 62%', end: 'top top', scrub: true } })
        .fromTo(stage, { assemble: 0, size: mobile ? 0.355 : 0.58, dim2: 0 }, { assemble: 1, size: mobile ? 0.32 : 0.42, dim2: 0.42, ease: 'power1.inOut' });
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
      if (rotTimer) clearInterval(rotTimer);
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
      {/* ================= preloader ================= */}
      <div className="loader" aria-hidden="true">
        <div className="ld-fill" />
        <div className="ld-inner">
          <div className="ld-frame">
            <i className="tick tl" /><i className="tick tr" /><i className="tick bl" /><i className="tick br" />
            <div className="ld-mark"><img src="/img/emblem-ink.png" alt="" width={121} height={96} /></div>
          </div>
          <p className="ld-words">
            <span>Pure</span><span>Organic</span><span>Ethical</span>
          </p>
          <p className="ld-count">000</p>
        </div>
      </div>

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

      {/* hero backdrop, under the 3D canvas: the client's own skincare photography (naturalbeautyskincare.ca, Deep Cleansing
          banner) as the hero background, blended into the ivory ground. Parallax only, never part of the burst. */}
      <div className="hero-bg" aria-hidden="true">
        <span className="hb-glow" />
        <span className="hb-ring" />
        <span className="hb-shadow" />
        <figure className="hb-portrait">
          <img src="/img/hero-woman.webp" srcSet="/img/hero-woman-760.webp 760w, /img/hero-woman.webp 1200w" sizes="(max-width: 899px) 70vw, 36vw" alt="" width={1200} height={1200} fetchPriority="high" decoding="async" />
        </figure>
      </div>

      <div className={`canvas-wrap${sceneOn ? '' : ' is-off'}`}>{env.ready && <SerumScene reduced={env.reduced} mobile={env.mobile} active={sceneOn} />}</div>

      <main>
        <div className="dark">
          {/* ================= 01 HERO ================= */}
          <section className="hero" id="top" tabIndex={-1} aria-labelledby="hero-title">
            <div className="wrap hero-grid">
              <div className="hero-head">
                <h1 id="hero-title" aria-label="Made by nature to restore radiance.">
                  <span className="hl" aria-hidden="true">{chars('Made by nature')}</span>
                  <span className="hl" aria-hidden="true">
                    {chars('to restore ')}
                    <span className="ch rot-wrap"><span className="rot" /></span>
                    <span className="ch">.</span>
                  </span>
                </h1>
                <div className="hero-ctas">
                  <MonoLink href={LINKS.serum}>Shop the serum</MonoLink>
                  <MonoLink href="#collection">Explore the collection</MonoLink>
                </div>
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
              <a className="scroll-ico fade" href="#about" aria-label="Scroll to about">
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="none" stroke="currentColor" /><path d="M12 7v10m-4-4 4 4 4-4" fill="none" stroke="currentColor" /></svg>
              </a>
            </div>
            {/* close-up captions, one per camera stop (copy from the product page and the packaging) */}
            <div className="tour-caps">
              <p className="tour-cap"><span className="tc-n">01 / 03</span><span className="tc-t">Airless pump with a faceted gold collar</span><span className="tc-line" /></p>
              <p className="tour-cap"><span className="tc-n">02 / 03</span><span className="tc-t">Organic Sacred Frankincense with hyaluronic acid</span><span className="tc-line" /></p>
              <p className="tour-cap"><span className="tc-n">03 / 03</span><span className="tc-t">99% natural · Vegan · 30 ml · $49.99</span><span className="tc-line" /><a className="tc-link" href={LINKS.serum}>Shop the serum →</a></p>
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
