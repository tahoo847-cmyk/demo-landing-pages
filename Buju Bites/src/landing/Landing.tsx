/*
 * Buju Bites public landing page.
 * Lives at the site root (#/ or #/home); every CTA points at a real portal route.
 * Fonts (Fraunces + Plus Jakarta Sans), GSAP and these styles load only with this page
 * and are scoped under .bl so the portal's design system is untouched.
 */
import '@fontsource/fraunces/600.css';
import '@fontsource/fraunces/700.css';
import '@fontsource/fraunces/800.css';
import '@fontsource/fraunces/900.css';
import '@fontsource/fraunces/700-italic.css';
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/500.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import './landing.css';

import { Fragment, useEffect, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { actions, useStore } from '../store/store';
import { href } from '../lib/router';
import { money } from '../lib/domain';

gsap.registerPlugin(ScrollTrigger);

/* ---------------- helpers ---------------- */
const A = (file: string) => `./assets/landing/${file}`;
const photo = (name: string) => ({
  src: A(`${name}-1400.webp`),
  srcSet: `${A(`${name}-720.webp`)} 720w, ${A(`${name}-1400.webp`)} 1400w`,
});
const plate = (name: string) => A(`plate-${name}.webp`);

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
  const heading = el.querySelector<HTMLElement>('h2');
  heading?.focus({ preventScroll: true });
}

type IconName = 'arrow' | 'menu' | 'close' | 'check' | 'chevron' | 'search' | 'pin' | 'plus';
function Ico({ name, size = 18 }: { name: IconName; size?: number }) {
  const p = {
    arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    close: <path d="M6 6l12 12M18 6L6 18" />,
    check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
    chevron: <path d="M7 10l5 5 5-5" />,
    search: (
      <>
        <circle cx="11" cy="11" r="6.5" />
        <path d="M16 16l4 4" />
      </>
    ),
    pin: (
      <>
        <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0113 0c0 5.4-6.5 11-6.5 11z" />
        <circle cx="12" cy="10" r="2.4" />
      </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
  }[name];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {p}
    </svg>
  );
}

function Eyebrow({ children, tone }: { children: ReactNode; tone?: 'light' }) {
  return <p className={`bl-eyebrow${tone ? ' bl-eyebrow--light' : ''}`}>{children}</p>;
}

/* Data that maps landing categories onto real marketplace cuisines (filters in Discover). */
const CATEGORIES = [
  { label: 'Caribbean', cuisine: 'Caribbean', img: 'jerk-chicken-plate', blurb: 'Jerk, plantains & island sides' },
  { label: 'Burgers', cuisine: 'Burgers', img: 'double-smash-burger', blurb: 'Crisp-edged smash stacks' },
  { label: 'Pizza', cuisine: 'Pizza', img: 'pepperoni-pizza', blurb: 'Blistered, slow-fermented pies' },
  { label: 'Tacos & Seafood', cuisine: 'Tacos', img: 'blackened-shrimp-tacos', blurb: 'Coastal tacos, Gulf shrimp' },
  { label: 'Healthy Bowls', cuisine: 'Healthy', img: 'citrus-harvest-bowl', blurb: 'Bright grains & greens' },
  { label: 'Desserts', cuisine: 'Desserts', img: 'guava-cheesecake', blurb: 'Guava cheesecake & sweets' },
  { label: 'Drinks', cuisine: 'Drinks', img: 'mango-lime-agua-fresca', blurb: 'Aguas frescas & pressed juice' },
];

const PORTALS = [
  { label: 'Customer account', sub: 'Orders, addresses & profile', to: '/customer/orders' },
  { label: 'Restaurant portal', sub: 'Orders, menu & payouts', to: '/vendor/overview' },
  { label: 'Delivery partner', sub: 'Offers & earnings', to: '/driver/home' },
  { label: 'Admin console', sub: 'Marketplace operations', to: '/admin/overview' },
];

/* ======================================================================== */
export default function Landing() {
  const root = useRef<HTMLDivElement>(null);
  const [partnerOpen, setPartnerOpen] = useState(false);

  useEffect(() => {
    document.title = 'Buju Bites — Good food. Great moods. | Local food marketplace in West Palm Beach';
    const meta = document.querySelector('meta[name="description"]');
    const prev = meta?.getAttribute('content');
    meta?.setAttribute(
      'content',
      'Discover local restaurants and food vendors in West Palm Beach — Caribbean, burgers, pizza, tacos, bowls, desserts and drinks — and order through Buju Bites.',
    );
    window.scrollTo(0, 0);
    return () => {
      if (prev && meta) meta.setAttribute('content', prev);
    };
  }, []);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        /* Hero entrance */
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        tl.from('.bl-hero__video', { scale: 1.18, duration: 2.4, ease: 'power2.out' }, 0)
          .from('.bl-hero__shade', { autoAlpha: 0.4, duration: 1.6 }, 0)
          .from('.bl-nav__inner', { y: -30, autoAlpha: 0, duration: 0.8 }, 0.2)
          .from('.bl-hero__eyebrow', { y: 20, autoAlpha: 0, duration: 0.6 }, 0.45)
          .from('.bl-hero .bl-word__in', { yPercent: 110, duration: 1.1, stagger: 0.09, ease: 'power4.out' }, 0.55)
          .from('.bl-hero__lede, .bl-hero__ctas', { y: 24, autoAlpha: 0, duration: 0.8, stagger: 0.12 }, 1.0)
          .from('.bl-hero__scroll, .bl-hero__pause', { autoAlpha: 0, y: 10, duration: 0.6 }, 1.4);

        /* Idle float on hero + finale plates */
        gsap.utils.toArray<HTMLElement>('.bl-float').forEach((el, i) => {
          gsap.to(el, {
            y: i % 2 ? 14 : -14,
            rotate: i % 2 ? 4 : -4,
            duration: 3 + (i % 3) * 0.7,
            ease: 'sine.inOut',
            yoyo: true,
            repeat: -1,
            delay: i * 0.2,
          });
        });

        /* Hero parallax while scrolling away */
        gsap.to('.bl-hero__media', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.bl-hero', start: 'top top', end: 'bottom top', scrub: true } });
        gsap.to('.bl-hero__copy', { yPercent: 30, autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: '.bl-hero', start: 'top top', end: '80% top', scrub: true } });

        /* Generic staggered reveals */
        ScrollTrigger.batch('[data-reveal]', {
          start: 'top 88%',
          once: true,
          onEnter: (els) => gsap.fromTo(els, { y: 46, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, stagger: 0.09, ease: 'power3.out', overwrite: true }),
        });
        gsap.set('[data-reveal]', { autoAlpha: 0 });

        /* Image wipes */
        gsap.utils.toArray<HTMLElement>('[data-wipe]').forEach((el) => {
          gsap.fromTo(
            el,
            { clipPath: 'inset(18% 8% 18% 8% round 28px)' },
            { clipPath: 'inset(0% 0% 0% 0% round 28px)', ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 90%', end: 'top 45%', scrub: 0.6 } },
          );
        });

        /* Slow parallax images */
        gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
          const amt = Number(el.dataset.parallax) || 10;
          gsap.fromTo(el, { yPercent: -amt }, { yPercent: amt, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
        });

        /* How it works — draw the connecting path */
        const path = document.querySelector<SVGPathElement>('.bl-steps__path path');
        if (path) {
          const len = path.getTotalLength();
          gsap.fromTo(path, { strokeDashoffset: len, strokeDasharray: len }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.bl-steps', start: 'top 75%', end: 'bottom 60%', scrub: 0.8 } });
        }

        /* Marketplace mockups */
        gsap.fromTo('.bl-mock__desktop', { rotateX: 16, y: 80, scale: 0.92 }, { rotateX: 0, y: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: '.bl-mock', start: 'top 85%', end: 'center 55%', scrub: 0.8 } });
        gsap.fromTo('.bl-mock__phone', { y: 160, x: 40, rotate: 6 }, { y: 0, x: 0, rotate: 0, ease: 'none', scrollTrigger: { trigger: '.bl-mock', start: 'top 80%', end: 'center 50%', scrub: 0.8 } });
        gsap.fromTo('.bl-mock__vendor', { y: 120, x: -40, autoAlpha: 0 }, { y: 0, x: 0, autoAlpha: 1, ease: 'none', scrollTrigger: { trigger: '.bl-mock', start: 'top 70%', end: 'center 50%', scrub: 0.8 } });

        /* Finale — plates drift at different speeds */
        gsap.utils.toArray<HTMLElement>('.bl-finale__plate').forEach((el, i) => {
          gsap.fromTo(el, { y: 120 + i * 40 }, { y: -60 - i * 30, ease: 'none', scrollTrigger: { trigger: '.bl-finale', start: 'top bottom', end: 'bottom top', scrub: true } });
        });
        gsap.from('.bl-finale .bl-word__in', { yPercent: 110, duration: 1, stagger: 0.07, ease: 'power4.out', scrollTrigger: { trigger: '.bl-finale', start: 'top 70%' } });
      });

      /* Floating pill nav: compact after leaving the top; tucks away while scrolling down, returns on scroll up */
      const nav = document.querySelector<HTMLElement>('.bl-nav');
      ScrollTrigger.create({
        start: 'top -60',
        end: 99999,
        toggleClass: { className: 'is-solid', targets: '.bl-nav' },
        onUpdate: (self) => {
          if (!nav) return;
          const busy = nav.classList.contains('is-open') || !!nav.querySelector('[aria-expanded="true"]') || nav.contains(document.activeElement);
          nav.classList.toggle('is-tucked', !busy && self.direction === 1 && self.scroll() > window.innerHeight * 0.9);
        },
      });
    }, root);

    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener('load', refresh);
    return () => {
      window.removeEventListener('load', refresh);
      ctx.revert();
    };
  }, []);

  return (
    <div className="bl" ref={root}>
      <a className="bl-skip" href="#/home" onClick={(e) => (e.preventDefault(), document.getElementById('bl-main')?.focus())}>
        Skip to content
      </a>
      <Nav />
      <main id="bl-main" tabIndex={-1}>
        <Hero onPartner={() => scrollToId('partner')} />
        <Categories />
        <LocalFlavors />
        <BetterWay />
        <HowItWorks />
        <Partner open={partnerOpen} setOpen={setPartnerOpen} />
        <Experience />
        <Finale />
      </main>
      <Footer onPartner={() => scrollToId('partner')} />
    </div>
  );
}

/* ---------------- 01 Navigation ---------------- */
function Nav() {
  const [menu, setMenu] = useState(false);
  const [login, setLogin] = useState(false);
  const loginRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!login) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !loginRef.current?.contains(e.target as Node)) setLogin(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [login]);

  useEffect(() => {
    document.body.style.overflow = menu ? 'hidden' : '';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false);
    if (menu) document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
    };
  }, [menu]);

  const go = (id: string) => {
    // Release the menu's scroll lock before scrolling so the smooth scroll isn't cancelled.
    document.body.style.overflow = '';
    setMenu(false);
    window.setTimeout(() => scrollToId(id), 60);
  };

  return (
    <header className={`bl-nav${menu ? ' is-open' : ''}`}>
      <div className="bl-nav__inner">
        <a className="bl-nav__brand" href="#/home" aria-label="Buju Bites home" onClick={(e) => (e.preventDefault(), window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' }))}>
          <span className="bl-logo-mark" role="img" aria-label="Buju Bites — Your happy place" />
        </a>
        <nav className="bl-nav__links" aria-label="Main">
          <button type="button" className="bl-nav__link" onClick={() => go('discover')}>
            Discover Food
          </button>
          <button type="button" className="bl-nav__link" onClick={() => go('how')}>
            How It Works
          </button>
          <button type="button" className="bl-nav__link" onClick={() => go('partner')}>
            Become a Partner
          </button>
          <div className="bl-login" ref={loginRef}>
            <button type="button" className="bl-nav__link" aria-expanded={login} aria-controls="bl-login-menu" onClick={() => setLogin((v) => !v)}>
              Login <Ico name="chevron" size={16} />
            </button>
            {login && (
              <ul className="bl-login__menu" id="bl-login-menu">
                {PORTALS.map((p) => (
                  <li key={p.to}>
                    <a href={href(p.to)}>
                      <strong>{p.label}</strong>
                      <span>{p.sub}</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </nav>
        <a className="bl-btn bl-btn--primary bl-nav__cta" href={href('/customer/discover')}>
          Explore Food
        </a>
        <button type="button" className="bl-nav__burger" aria-expanded={menu} aria-controls="bl-mobile-menu" aria-label={menu ? 'Close menu' : 'Open menu'} onClick={() => setMenu((v) => !v)}>
          <Ico name={menu ? 'close' : 'menu'} size={24} />
        </button>
      </div>

      <div className="bl-mobile" id="bl-mobile-menu" hidden={!menu}>
        <nav aria-label="Mobile">
          <button type="button" onClick={() => go('discover')}>
            Discover Food
          </button>
          <button type="button" onClick={() => go('how')}>
            How It Works
          </button>
          <button type="button" onClick={() => go('partner')}>
            Become a Partner
          </button>
        </nav>
        <p className="bl-mobile__label">Login</p>
        <ul className="bl-mobile__portals">
          {PORTALS.map((p) => (
            <li key={p.to}>
              <a href={href(p.to)}>
                {p.label}
                <Ico name="arrow" size={16} />
              </a>
            </li>
          ))}
        </ul>
        <a className="bl-btn bl-btn--primary bl-btn--lg bl-btn--block" href={href('/customer/discover')}>
          Explore Food
        </a>
      </div>
    </header>
  );
}

/* ---------------- 02 Hero ---------------- */
function Words({ text, accent }: { text: string; accent?: string }) {
  return (
    <>
      {text.split(' ').map((w, i) => (
        <Fragment key={`${w}${i}`}>
          <span className="bl-word">
            <span className="bl-word__in">{w}</span>
          </span>{' '}
        </Fragment>
      ))}
      {accent && (
        <span className="bl-accent">
          {accent.split(' ').map((w, i) => (
            <Fragment key={`a${w}${i}`}>
              <span className="bl-word">
                <span className="bl-word__in">{w}</span>
              </span>{' '}
            </Fragment>
          ))}
        </span>
      )}
    </>
  );
}

/* Full-bleed hero video: 720p on phones/tablets, 1080p on large screens; poster only for reduced motion. */
function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    const big = window.innerWidth * Math.min(window.devicePixelRatio || 1, 2) >= 1600;
    setSrc(A(`video/hero-grill-${big ? '1080' : '720'}.mp4`));
    if (reducedMotion()) setPaused(true);
  }, []);

  useEffect(() => {
    const v = ref.current;
    if (!v || !src) return;
    if (paused) v.pause();
    // Only a blocked autoplay should flip the control to "play"; an AbortError just means a newer load/pause won.
    else v.play().catch((e: DOMException) => e?.name === 'NotAllowedError' && setPaused(true));
  }, [paused, src]);

  return (
    <>
      <div className="bl-hero__media" aria-hidden="true">
        <video
          ref={ref}
          className="bl-hero__video"
          src={src ?? undefined}
          poster={A('hero-grill-poster-1920.webp')}
          muted
          loop
          playsInline
          autoPlay={!reducedMotion()}
          preload="auto"
          disablePictureInPicture
        />
        <div className="bl-hero__shade" />
      </div>
      <button type="button" className="bl-hero__pause" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play background video' : 'Pause background video'}>
        {paused ? (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M7 4.5v15l13-7.5z" />
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M6 4h4v16H6zM14 4h4v16h-4z" />
          </svg>
        )}
      </button>
    </>
  );
}

function Hero({ onPartner }: { onPartner: () => void }) {
  const s = useStore();
  const cuisines = Array.from(new Set(s.restaurants.filter((r) => !r.paused).flatMap((r) => r.cuisines)));
  return (
    <section className="bl-hero" aria-labelledby="bl-hero-title">
      <div className="bl-hero__stage">
        <HeroVideo />
        <div className="bl-container bl-hero__copy">
          <p className="bl-hero__eyebrow">
            <Ico name="pin" size={16} /> <span className="bl-hero__eyebrow-long">Local food marketplace · </span>West Palm Beach
          </p>
          <h1 id="bl-hero-title" className="bl-hero__title">
            <Words text="Good food." accent="Great moods." />
          </h1>
          <p className="bl-hero__lede">Discover incredible flavors from local food vendors and restaurants, all in one delicious destination.</p>
          <div className="bl-hero__ctas">
            <a className="bl-btn bl-btn--primary bl-btn--lg" href={href('/customer/discover')}>
              Explore Food <Ico name="arrow" />
            </a>
            <button type="button" className="bl-btn bl-btn--ghost-light bl-btn--lg" onClick={onPartner}>
              Become a Partner
            </button>
          </div>
        </div>
        <button type="button" className="bl-hero__scroll" onClick={() => scrollToId('discover')}>
          Scroll down
          <Ico name="chevron" size={18} />
        </button>
      </div>

      <div className="bl-marquee" aria-label={`Cuisines on Buju Bites: ${cuisines.join(', ')}`}>
        <div className="bl-marquee__track" aria-hidden="true">
          {[0, 1].map((k) => (
            <span className="bl-marquee__set" key={k}>
              {cuisines.map((c) => (
                <span key={c}>
                  {c} <i>✺</i>
                </span>
              ))}
              {cuisines.map((c) => (
                <span key={`${c}2`}>
                  {c} <i>✺</i>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- 03 Categories ---------------- */
function Categories() {
  const s = useStore();
  const live = s.restaurants.filter((r) => !r.paused);
  const count = (c: string) => live.filter((r) => r.cuisines.includes(c)).length;
  return (
    <section className="bl-section bl-cats" id="discover" aria-labelledby="bl-cats-title">
      <div className="bl-container">
        <div className="bl-head" data-reveal>
          <Eyebrow>Discover</Eyebrow>
          <h2 id="bl-cats-title" tabIndex={-1}>
            Discover your next <em>favorite bite</em>
          </h2>
          <p>Pick a craving and jump straight to the local kitchens cooking it.</p>
        </div>
        <ul className="bl-cats__grid">
          {CATEGORIES.map((c, i) => {
            const n = count(c.cuisine);
            const p = photo(c.img);
            return (
              <li key={c.label} className={`bl-cat${i === 0 ? ' bl-cat--hero' : ''}`} data-reveal>
                <a href={href(`/customer/discover/${encodeURIComponent(c.cuisine)}`)}>
                  <img src={p.src} srcSet={p.srcSet} sizes={i === 0 ? '(min-width: 900px) 50vw, 100vw' : '(min-width: 900px) 25vw, 50vw'} alt="" loading="lazy" decoding="async" width={1254} height={1254} />
                  <span className="bl-cat__shade" aria-hidden="true" />
                  <span className="bl-cat__body">
                    <span className="bl-cat__name">{c.label}</span>
                    <span className="bl-cat__meta">
                      {c.blurb}
                      {n > 0 && ` · ${n} ${n === 1 ? 'kitchen' : 'kitchens'}`}
                    </span>
                  </span>
                  <span className="bl-cat__go" aria-hidden="true">
                    <Ico name="arrow" />
                  </span>
                </a>
              </li>
            );
          })}
          <li className="bl-cat bl-cat--all" data-reveal>
            <a href={href('/customer/discover')}>
              <span className="bl-cat__stack" aria-hidden="true">
                {['double-smash-burger', 'citrus-harvest-bowl', 'plantain-side'].map((n) => (
                  <img key={n} src={plate(n)} alt="" width={640} height={640} loading="lazy" decoding="async" />
                ))}
              </span>
              <span className="bl-cat__body">
                <span className="bl-cat__name">Everything on the menu</span>
                <span className="bl-cat__meta">
                  {live.length} local kitchens & food vendors in one place
                </span>
              </span>
              <span className="bl-cat__go" aria-hidden="true">
                <Ico name="arrow" />
              </span>
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}

/* ---------------- 04 Local flavors ---------------- */
function LocalFlavors() {
  const s = useStore();
  const live = s.restaurants.filter((r) => !r.paused);
  return (
    <section className="bl-section bl-flavors" aria-labelledby="bl-flavors-title">
      <div className="bl-container">
        <div className="bl-head bl-head--row" data-reveal>
          <div>
            <Eyebrow>On Buju Bites</Eyebrow>
            <h2 id="bl-flavors-title">
              Discover <em>local flavors</em>
            </h2>
          </div>
          <a className="bl-btn bl-btn--dark" href={href('/customer/discover')}>
            See all kitchens <Ico name="arrow" />
          </a>
        </div>
      </div>
      <ul className="bl-flavors__rail" aria-label="Restaurants and food vendors">
        {live.map((r) => {
          const menuCount = s.menu.filter((m) => m.restaurantId === r.id).length;
          return (
            <li key={r.id} className="bl-vendor" data-reveal>
              <a href={href(`/customer/restaurant/${r.id}`)} aria-label={`View menu: ${r.name}`}>
                <div className="bl-vendor__img">
                  <img src={r.image} alt={r.imageAlt} loading="lazy" decoding="async" width={1254} height={1254} />
                  {r.offer && <span className="bl-vendor__offer">{r.offer}</span>}
                </div>
                <div className="bl-vendor__body">
                  <p className="bl-vendor__cuisine">{r.cuisines.join(' · ')}</p>
                  <h3>{r.name}</h3>
                  <p className="bl-vendor__tag">{r.tagline}</p>
                  <p className="bl-vendor__meta">
                    <Ico name="pin" size={15} /> {r.neighborhood}
                    {menuCount > 0 && <> · {menuCount} menu items</>}
                  </p>
                  <span className="bl-vendor__cta">
                    View Menu <Ico name="arrow" size={16} />
                  </span>
                </div>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ---------------- 05 A better way ---------------- */
const BENEFITS = [
  { title: 'Discover local food vendors', body: 'From family-run grills to neighborhood bakers, find the independent kitchens cooking near you.', img: 'vendor-kitchen', alt: 'Cooks plating dishes in a busy restaurant kitchen' },
  { title: 'Explore diverse cuisines', body: 'Pimento-smoked jerk, smash burgers, blistered pies, coastal tacos, bright bowls and guava cheesecake — side by side.', img: 'blackened-shrimp-tacos', alt: 'Blackened shrimp tacos with pink slaw and lime' },
  { title: 'Convenient online ordering', body: 'Choose your options, add sides and check out in a few taps — then follow every step of your order.', img: 'jerk-chicken-plate', alt: 'Jerk chicken plate with rice and peas and fried plantains' },
  { title: 'Easy marketplace navigation', body: 'Search by dish, filter by cuisine and land on the menu you’re craving without the endless scrolling.', img: 'citrus-harvest-bowl', alt: 'Citrus harvest bowl with avocado, quinoa and greens' },
  { title: 'Support local food businesses', body: 'Every order goes to a kitchen that’s part of the West Palm Beach community — and the people who bring it to your door.', img: 'courier-delivery', alt: 'Delivery partner handing over a food order' },
];

function Doodle({ i }: { i: number }) {
  const d = [
    'M6 26c6-14 14-20 26-18M10 30c8-6 16-8 26-6',
    'M8 20a12 12 0 1024 0 12 12 0 10-24 0M20 8v24M8 20h24',
    'M8 14h24l-3 16H11zM14 14l3-6M26 14l-3-6',
    'M18 18m-10 0a10 10 0 1020 0 10 10 0 10-20 0M26 26l8 8',
    'M20 32s-12-7-12-15a7 7 0 0112-4 7 7 0 0112 4c0 8-12 15-12 15z',
  ][i];
  return (
    <svg className="bl-doodle" width="44" height="44" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

function BetterWay() {
  const [active, setActive] = useState(0);
  const items = useRef<(HTMLLIElement | null)[]>([]);

  useLayoutEffect(() => {
    const triggers = items.current.map((el, i) =>
      el
        ? ScrollTrigger.create({
            trigger: el,
            start: 'top 60%',
            end: 'bottom 60%',
            onToggle: (self) => self.isActive && setActive(i),
          })
        : null,
    );
    return () => triggers.forEach((t) => t?.kill());
  }, []);

  return (
    <section className="bl-section bl-better" aria-labelledby="bl-better-title">
      <div className="bl-container">
        <div className="bl-head bl-head--light" data-reveal>
          <Eyebrow tone="light">Why Buju Bites</Eyebrow>
          <h2 id="bl-better-title">
            A better way to satisfy <em>your cravings</em>
          </h2>
        </div>
        <div className="bl-better__grid">
          <div className="bl-better__visual" aria-hidden="true">
            <div className="bl-better__frame">
              {BENEFITS.map((b, i) => {
                const p = photo(b.img);
                return <img key={b.img} src={p.src} srcSet={p.srcSet} sizes="(min-width: 900px) 45vw, 90vw" alt="" loading="lazy" decoding="async" className={i === active ? 'is-on' : ''} />;
              })}
              <span className="bl-better__count">
                0{active + 1}
                <small>/0{BENEFITS.length}</small>
              </span>
            </div>
            <img className="bl-better__plate bl-float" src={plate('plantain-side')} alt="" width={640} height={640} loading="lazy" />
          </div>
          <ol className="bl-better__list">
            {BENEFITS.map((b, i) => {
              const p = photo(b.img);
              return (
                <li key={b.title} ref={(el) => (items.current[i] = el)} className={i === active ? 'is-active' : ''} data-reveal>
                  <span className="bl-better__num">0{i + 1}</span>
                  <div>
                    <Doodle i={i} />
                    <h3>{b.title}</h3>
                    <p>{b.body}</p>
                    <img className="bl-better__inline" src={p.src} srcSet={p.srcSet} sizes="90vw" alt={b.alt} loading="lazy" decoding="async" />
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ---------------- 06 How it works ---------------- */
function HowItWorks() {
  const s = useStore();
  const dish = s.menu.find((m) => m.id === 'el-jerk-plate') ?? s.menu[0];
  const kitchen = s.restaurants.find((r) => r.id === dish?.restaurantId);
  const orderId = `BB-${s.nextOrderNumber}`;
  return (
    <section className="bl-section bl-how" id="how" aria-labelledby="bl-how-title">
      <div className="bl-container">
        <div className="bl-head bl-head--center" data-reveal>
          <Eyebrow>How Buju Bites works</Eyebrow>
          <h2 id="bl-how-title" tabIndex={-1}>
            Three steps to <em>something delicious</em>
          </h2>
        </div>
        <div className="bl-steps">
          <svg className="bl-steps__path" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true">
            <path d="M80 60 C 300 -10, 420 130, 600 60 S 900 -10, 1120 60" />
          </svg>
          <ol>
            <li className="bl-step" data-reveal>
              <div className="bl-step__ui">
                <div className="bl-ui-search">
                  <Ico name="search" size={16} /> Search jerk chicken, tacos, pizza…
                </div>
                <div className="bl-ui-chips">
                  <span>All</span>
                  <span className="on">Caribbean</span>
                  <span>Burgers</span>
                  <span>Pizza</span>
                </div>
              </div>
              <span className="bl-step__n">1</span>
              <h3>Discover</h3>
              <p>Find food and restaurants you love.</p>
            </li>
            <li className="bl-step" data-reveal>
              <div className="bl-step__ui">
                {dish && (
                  <div className="bl-ui-item">
                    <img src={dish.image} alt="" width={64} height={64} loading="lazy" />
                    <div>
                      <strong>{dish.name}</strong>
                      <span>
                        {kitchen?.name} · {money(dish.price)}
                      </span>
                    </div>
                    <span className="bl-ui-add">
                      <Ico name="plus" size={16} />
                    </span>
                  </div>
                )}
              </div>
              <span className="bl-step__n">2</span>
              <h3>Choose</h3>
              <p>Explore menus and select your favorite meals.</p>
            </li>
            <li className="bl-step" data-reveal>
              <div className="bl-step__ui">
                <div className="bl-ui-track">
                  <strong>{orderId}</strong>
                  <ul>
                    <li className="done">
                      <Ico name="check" size={14} /> Placed
                    </li>
                    <li className="done">
                      <Ico name="check" size={14} /> Accepted
                    </li>
                    <li className="now">Preparing</li>
                    <li>Delivered</li>
                  </ul>
                </div>
              </div>
              <span className="bl-step__n">3</span>
              <h3>Order</h3>
              <p>Complete your order through Buju Bites.</p>
            </li>
          </ol>
        </div>
        <div className="bl-center" data-reveal>
          <a className="bl-btn bl-btn--primary bl-btn--lg" href={href('/customer/discover')}>
            Start exploring <Ico name="arrow" />
          </a>
        </div>
      </div>
    </section>
  );
}

/* ---------------- 07 Partner ---------------- */
function Partner({ open, setOpen }: { open: boolean; setOpen: (v: boolean) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState('');
  const [done, setDone] = useState<string | null>(null);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) {
      setError('');
      setDone(null);
      d.showModal();
    }
    if (!open && d.open) d.close();
  }, [open]);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const res = actions.submitApplication({
      name: String(f.get('name') || ''),
      cuisine: String(f.get('cuisine') || ''),
      contact: String(f.get('contact') || ''),
      neighborhood: String(f.get('neighborhood') || ''),
      note: String(f.get('note') || ''),
    });
    if (!res.ok) return setError(res.message);
    setError('');
    setDone(res.message);
    e.currentTarget.reset();
  };

  const p = photo('vendor-kitchen');
  return (
    <section className="bl-section bl-partner" id="partner" aria-labelledby="bl-partner-title">
      <div className="bl-container bl-partner__grid">
        <div className="bl-partner__media">
          <div className="bl-partner__photo" data-wipe>
            <img src={p.src} srcSet={p.srcSet} sizes="(min-width: 900px) 50vw, 100vw" alt="Restaurant team cooking and plating orders in a professional kitchen" loading="lazy" decoding="async" data-parallax="6" />
          </div>
          <img className="bl-partner__plate bl-float" src={plate('guava-cheesecake')} alt="" width={640} height={640} loading="lazy" />
        </div>
        <div className="bl-partner__copy">
          <div data-reveal>
            <Eyebrow>For restaurants & food vendors</Eyebrow>
            <h2 id="bl-partner-title" tabIndex={-1}>
              Your kitchen. <em>A bigger audience.</em>
            </h2>
            <p className="bl-lede">Bring your food to more customers by becoming part of the Buju Bites marketplace.</p>
          </div>
          <ul className="bl-partner__list" data-reveal>
            <li>
              <Ico name="check" /> Take incoming orders and move them from kitchen to pickup
            </li>
            <li>
              <Ico name="check" /> Edit your menu and mark items sold out instantly
            </li>
            <li>
              <Ico name="check" /> Follow sales and weekly payouts in one dashboard
            </li>
            <li>
              <Ico name="check" /> Set your hours, prep time and when you’re accepting orders
            </li>
          </ul>
          <div className="bl-partner__ctas" data-reveal>
            <button type="button" className="bl-btn bl-btn--dark bl-btn--lg" onClick={() => setOpen(true)}>
              Become a Partner <Ico name="arrow" />
            </button>
            <a className="bl-link" href={href('/vendor/overview')}>
              Preview the restaurant portal
            </a>
          </div>
        </div>
      </div>

      <dialog ref={dialog} className="bl-dialog" aria-labelledby="bl-apply-title" onClose={() => setOpen(false)} onClick={(e) => e.target === dialog.current && setOpen(false)}>
        <div className="bl-dialog__box">
          <button type="button" className="bl-dialog__x" aria-label="Close" onClick={() => setOpen(false)}>
            <Ico name="close" />
          </button>
          {done ? (
            <div className="bl-apply__done" role="status">
              <span className="bl-apply__badge">
                <Ico name="check" size={28} />
              </span>
              <h3 id="bl-apply-title">Application received</h3>
              <p>{done} The Buju Bites team reviews new partners in the admin console before onboarding.</p>
              <div className="bl-apply__actions">
                <a className="bl-btn bl-btn--dark" href={href('/admin/restaurants')}>
                  View in admin review queue
                </a>
                <button type="button" className="bl-btn bl-btn--ghost" onClick={() => setOpen(false)}>
                  Back to Buju Bites
                </button>
              </div>
            </div>
          ) : (
            <form className="bl-apply" onSubmit={submit} noValidate>
              <h3 id="bl-apply-title">Become a Buju Bites partner</h3>
              <p className="bl-apply__intro">Tell us about your kitchen. Applications go to the Buju Bites team for review.</p>
              <label>
                Restaurant or business name
                <input name="name" required autoComplete="organization" />
              </label>
              <div className="bl-apply__row">
                <label>
                  Cuisine
                  <input name="cuisine" required placeholder="e.g. Haitian, Bakery" />
                </label>
                <label>
                  Neighborhood
                  <input name="neighborhood" placeholder="e.g. Northwood" />
                </label>
              </div>
              <label>
                Contact name
                <input name="contact" required autoComplete="name" />
              </label>
              <label>
                Anything we should know? <span>(optional)</span>
                <textarea name="note" rows={3} placeholder="Hours, kitchen setup, catering…" />
              </label>
              {error && (
                <p className="bl-apply__error" role="alert">
                  {error}
                </p>
              )}
              <button type="submit" className="bl-btn bl-btn--primary bl-btn--lg bl-btn--block">
                Submit application
              </button>
              <p className="bl-apply__fine">Demo marketplace: applications are saved in this browser and appear under Admin → Restaurants.</p>
            </form>
          )}
        </div>
      </dialog>
    </section>
  );
}

/* ---------------- 08 Marketplace experience ---------------- */
function Experience() {
  return (
    <section className="bl-section bl-exp" aria-labelledby="bl-exp-title">
      <div className="bl-container">
        <div className="bl-head bl-head--center" data-reveal>
          <Eyebrow>The marketplace</Eyebrow>
          <h2 id="bl-exp-title">
            Made for every side <em>of the table</em>
          </h2>
          <p>Customers browse and order, kitchens run their orders, and partners deliver — all on one connected Buju Bites platform.</p>
        </div>
        <div className="bl-mock">
          <figure className="bl-mock__desktop">
            <div className="bl-mock__bar" aria-hidden="true">
              <i />
              <i />
              <i />
              <span>buju-bites.vercel.app</span>
            </div>
            <img src={A('screen-discover-desktop.webp')} alt="Buju Bites customer Discover screen with restaurants and cuisine filters" loading="lazy" decoding="async" width={1440} height={900} />
          </figure>
          <figure className="bl-mock__vendor">
            <div className="bl-mock__bar" aria-hidden="true">
              <i />
              <i />
              <i />
              <span>Restaurant · Orders</span>
            </div>
            <img src={A('screen-vendor-orders.webp')} alt="Buju Bites restaurant portal showing new and in-kitchen orders" loading="lazy" decoding="async" width={1440} height={520} />
          </figure>
          <figure className="bl-mock__phone">
            <div className="bl-mock__notch" aria-hidden="true" />
            <img src={A('screen-restaurant-mobile.webp')} alt="Buju Bites restaurant menu on a phone" loading="lazy" decoding="async" width={585} height={1266} />
          </figure>
        </div>
        <ul className="bl-exp__pills" data-reveal>
          <li>
            <a href={href('/customer/discover')}>Customer ordering</a>
          </li>
          <li>
            <a href={href('/vendor/orders')}>Restaurant dashboard</a>
          </li>
          <li>
            <a href={href('/driver/home')}>Delivery partner app</a>
          </li>
          <li>
            <a href={href('/admin/overview')}>Marketplace operations</a>
          </li>
        </ul>
      </div>
    </section>
  );
}

/* ---------------- 09 Finale ---------------- */
function Finale() {
  return (
    <section className="bl-finale" aria-labelledby="bl-finale-title">
      <img className="bl-finale__plate bl-finale__plate--a" src={plate('pepperoni-pizza')} alt="" loading="lazy" width={640} height={640} />
      <img className="bl-finale__plate bl-finale__plate--b" src={plate('double-smash-burger')} alt="" loading="lazy" width={640} height={640} />
      <img className="bl-finale__plate bl-finale__plate--c" src={plate('citrus-harvest-bowl')} alt="" loading="lazy" width={640} height={640} />
      <img className="bl-finale__plate bl-finale__plate--d" src={plate('guava-cheesecake')} alt="" loading="lazy" width={640} height={640} />
      <div className="bl-container bl-finale__inner">
        <h2 id="bl-finale-title">
          <Words text="Life tastes better" accent="with Buju Bites." />
        </h2>
        <a className="bl-btn bl-btn--primary bl-btn--xl" href={href('/customer/discover')} data-reveal>
          Find Your Next Bite <Ico name="arrow" size={20} />
        </a>
      </div>
    </section>
  );
}

/* ---------------- 10 Footer ---------------- */
function Footer({ onPartner }: { onPartner: () => void }) {
  return (
    <footer className="bl-footer">
      <div className="bl-container">
        <div className="bl-footer__top">
          <div className="bl-footer__brand">
            <span className="bl-logo-mark bl-logo-mark--footer" role="img" aria-label="Buju Bites" />
            <p>A local food marketplace connecting West Palm Beach, Florida with independent restaurants and food vendors.</p>
          </div>
          <nav className="bl-footer__cols" aria-label="Footer">
            <div>
              <h3>Food lovers</h3>
              <ul>
                <li>
                  <a href={href('/customer/discover')}>Discover food</a>
                </li>
                <li>
                  <a href={href('/customer/cart')}>Your cart</a>
                </li>
                <li>
                  <a href={href('/customer/track')}>Track an order</a>
                </li>
                <li>
                  <a href={href('/customer/orders')}>Orders & profile</a>
                </li>
              </ul>
            </div>
            <div>
              <h3>Partners</h3>
              <ul>
                <li>
                  <button type="button" onClick={onPartner}>
                    Become a partner
                  </button>
                </li>
                <li>
                  <a href={href('/vendor/overview')}>Restaurant portal</a>
                </li>
                <li>
                  <a href={href('/driver/home')}>Delivery partner portal</a>
                </li>
              </ul>
            </div>
            <div>
              <h3>Platform</h3>
              <ul>
                <li>
                  <button type="button" onClick={() => scrollToId('how')}>
                    How it works
                  </button>
                </li>
                <li>
                  <a href={href('/admin/overview')}>Admin console</a>
                </li>
              </ul>
            </div>
          </nav>
        </div>
        <div className="bl-footer__bottom">
          <p>© {new Date().getFullYear()} Buju Bites · West Palm Beach, FL</p>
          <p>Client demo: the businesses, menus and orders shown are fictional. Legal policies and contact details have not been published yet.</p>
        </div>
      </div>
    </footer>
  );
}
