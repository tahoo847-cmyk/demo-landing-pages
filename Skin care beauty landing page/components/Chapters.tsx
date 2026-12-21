'use client';

import { Fragment, useEffect, useRef, type MutableRefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type Lenis from 'lenis';
import { CONTACT, FOUNDER_PORTRAIT, GIFT, RITUAL, STORY } from '@/lib/chapters';
import { LINKS } from '@/lib/products';

gsap.registerPlugin(ScrollTrigger);

const clamp = gsap.utils.clamp;
/** Continuous index with a rest at every whole step: the middle 60% of each segment moves, the ends hold. */
const held = (p: number, n: number) => {
  const t = clamp(0, 1, p) * (n - 1);
  const i = Math.min(Math.floor(t), n - 2);
  const f = t - i;
  const m = clamp(0, 1, (f - 0.2) / 0.6);
  return i + m * m * (3 - 2 * m);
};

function Arrow() {
  return (
    <svg className="arr" viewBox="0 0 14 10" aria-hidden="true">
      <path d="M0 5h12.5M8.5 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  );
}
function MonoLink({ href, children, className = '' }: { href: string; children: string; className?: string }) {
  return (
    <a className={`mono-link ${className}`} href={href}>
      <span className="mono-text">{children}</span>
      <Arrow />
      <span className="mono-line" aria-hidden="true" />
    </a>
  );
}
/** Footer link with TRIONN-style letter roll on hover (CSS only). */
function Roll({ href, children }: { href: string; children: string }) {
  return (
    <a className="roll" href={href}>
      <span className="roll-in" data-t={children}>{children}</span>
    </a>
  );
}
const splitChars = (s: string) => s.split('').map((c, i) => <span className="cc" key={i}>{c === ' ' ? '\u00a0' : c}</span>);
const splitWords = (s: string) => s.split(' ').map((w, i) => <Fragment key={i}><span className="ww">{w}</span>{' '}</Fragment>);

type Env = { reduced: boolean; mobile: boolean; ready: boolean };

export default function Chapters({ env, lenis }: { env: Env; lenis: MutableRefObject<Lenis | null> }) {
  const root = useRef<HTMLDivElement>(null);
  const clockRef = useRef<HTMLSpanElement>(null);

  // local time in Gibsons, BC (TRIONN shows its studio time)
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-CA', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Vancouver' });
    const tick = () => { if (clockRef.current) clockRef.current.textContent = fmt.format(new Date()); };
    tick();
    const id = setInterval(tick, 20000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!env.ready || !root.current) return;
    const el = root.current;
    const q = gsap.utils.selector(el);
    const { reduced, mobile } = env;

    const ctx = gsap.context(() => {
      if (reduced) return;

      /* ================= 04 RITUAL — pinned carousel in perspective ================= */
      {
        const sec = q('.ritual')[0] as HTMLElement;
        const pin = q('.rt-pin')[0] as HTMLElement;
        const cards = q('.rt-card') as HTMLElement[];
        const words = q('.rt-word') as HTMLElement[];
        const copies = q('.rt-copy') as HTMLElement[];
        const steps = q('.rt-step') as HTMLButtonElement[];
        const fill = q('.rt-fill')[0] as HTMLElement;
        const count = q('.rt-count b')[0] as HTMLElement;
        const bots = q('.rt-bot') as HTMLElement[];
        const tints = RITUAL.map((r) => r.tint);
        const N = RITUAL.length;
        let last = -1;
        const render = (p: number) => {
          const t = held(p, N);
          cards.forEach((c, i) => {
            const d = i - t, a = Math.abs(d);
            // previous card swings out to the left; the next one waits small, behind the current card,
            // so the step copy on the right is never covered
            const x = mobile ? d * 74 : d < 0 ? d * 34 : d * 14;
            const ry = clamp(-70, 70, -d * (d < 0 ? 40 : 30));
            c.style.transform = `translate3d(${x}vw, ${a * (mobile ? 2 : 3)}vh, ${-a * (d < 0 ? 520 : 760)}px) rotateY(${ry}deg) rotateZ(${d * 3}deg) scale(${1 - Math.min(a, 2) * 0.1})`;
            // outgoing cards are gone before they reach the step list on the left
            c.style.opacity = String(clamp(0, 1, mobile ? 1.3 - a * 0.68 : d < 0 ? 1 - a * 1.5 : 1 - a * 0.72));
            c.style.zIndex = String(10 - Math.round(a * 2));
            c.inert = a > 0.5;
          });
          words.forEach((w, i) => { w.style.transform = `translate3d(0, ${clamp(-1.1, 1.1, i - t) * 100}%, 0)`; });
          copies.forEach((c, i) => {
            const d = i - t;
            c.style.setProperty('--d', String(clamp(-1, 1, d)));
            c.style.opacity = String(clamp(0, 1, 1 - Math.abs(d) * 2.2));
            c.style.visibility = Math.abs(d) < 0.5 ? 'visible' : 'hidden';
          });
          const lo = Math.min(Math.floor(t), N - 1), hi = Math.min(N - 1, lo + 1);
          pin.style.backgroundColor = gsap.utils.interpolate(tints[lo], tints[hi], t - lo) as string;
          fill.style.transform = `scaleY(${clamp(0, 1, p)})`;
          bots.forEach((b, i) => {
            const s = Number(b.dataset.s);
            b.style.transform = `translate3d(0, ${(0.5 - p) * s * 60}vh, 0) rotate(${(p - 0.5) * s * 30 + i * 7}deg)`;
          });
          const idx = Math.round(t);
          if (idx !== last) {
            last = idx;
            steps.forEach((s, i) => s.setAttribute('aria-current', String(i === idx)));
            count.textContent = String(idx + 1).padStart(2, '0');
          }
        };
        ScrollTrigger.create({ trigger: sec, start: 'top top', end: 'bottom bottom', onUpdate: (s) => render(s.progress), onRefresh: (s) => render(s.progress) });
        render(0);
        // the stage drifts in from below as the section arrives
        gsap.fromTo(pin, { '--seam': 1 }, { '--seam': 0, ease: 'none', scrollTrigger: { trigger: sec, start: 'top 60%', end: 'top top', scrub: true } });
        gsap.fromTo(q('.rt-stage'), { yPercent: 18, rotateX: 14 }, { yPercent: 0, rotateX: 0, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top top', scrub: true } });
      }

      /* ================= 05 STORY — expanding dark panel, moving type, masked imagery ================= */
      {
        gsap.fromTo(q('.story'), { clipPath: 'inset(9% 5% 0% 5% round 48px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: '.story', start: 'top bottom', end: 'top 10%', scrub: true } });
        (q('.st-line') as HTMLElement[]).forEach((l, i) => {
          const dir = i % 2 ? -1 : 1;
          gsap.fromTo(l, { xPercent: dir * (mobile ? 6 : 4) }, { xPercent: -dir * (mobile ? 4 : 3), ease: 'none', scrollTrigger: { trigger: '.st-intro', start: 'top bottom', end: 'bottom top', scrub: true } });
        });
        gsap.fromTo(q('.st-hero-mask'), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.out', scrollTrigger: { trigger: '.st-hero', start: 'top 85%', end: 'top 25%', scrub: true } });
        // internal parallax that settles at the full, uncropped photo once it is in view
        gsap.fromTo(q('.st-hero img'), { scale: 1.2, yPercent: -6 }, { scale: 1, yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.st-hero', start: 'top bottom', end: 'center 60%', scrub: true } });
        gsap.fromTo(q('.st-lede .ww'), { opacity: 0.15 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '.st-lede', start: 'top 80%', end: 'top 35%', scrub: true } });
        // sticky media: each chapter wipes its picture over the previous one
        (q('.st-chapter') as HTMLElement[]).forEach((ch, i) => {
          const media = q('.st-media-item')[i] as HTMLElement;
          const tl = gsap.timeline({ scrollTrigger: { trigger: ch, start: 'top 75%', end: 'top 25%', scrub: true } });
          if (i > 0) tl.fromTo(media, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.inOut' }, 0)
            .fromTo(media.querySelector('img'), { scale: 1.15 }, { scale: 1, ease: 'none' }, 0); // settles at full frame
          tl.fromTo(ch.querySelector('.st-mark'), { yPercent: 100 }, { yPercent: 0, ease: 'power3.out' }, 0)
            .fromTo(ch.querySelectorAll('.ww'), { opacity: 0.12 }, { opacity: 1, stagger: 0.03, ease: 'none' }, 0.1);
        });
      }

      /* ================= 06 GIFTING — ring of products settles into a composed set ================= */
      {
        const sec = q('.gift')[0] as HTMLElement;
        const items = q('.gf-item') as HTMLElement[];
        const R = mobile ? 70 : 52; // ring radius, vw
        const render = (p: number) => {
          const m = gsap.parseEase('power3.inOut')(clamp(0, 1, p / 0.62));
          items.forEach((it, i) => {
            const fx = Number(it.dataset.x) * (mobile ? 1.35 : 1), fy = Number(it.dataset.y), fr = Number(it.dataset.r), fs = Number(it.dataset.s);
            const th = ((i - (items.length - 1) / 2) * 34 + (1 - m) * 70) * (Math.PI / 180);
            const rx = Math.sin(th) * R, rz = (Math.cos(th) - 1) * R * 9;
            const x = gsap.utils.interpolate(rx, fx, m), y = gsap.utils.interpolate(-4, fy, m);
            const z = gsap.utils.interpolate(rz, 0, m), ry = gsap.utils.interpolate((th * 180) / Math.PI, 0, m);
            it.style.transform = `translate3d(${x}vw, ${y}vh, ${z}px) rotateY(${ry}deg) rotateZ(${fr * m}deg) scale(${gsap.utils.interpolate(0.8, fs, m)})`;
            it.style.opacity = String(clamp(0, 1, 0.2 + p * 3));
          });
        };
        ScrollTrigger.create({ trigger: sec, start: 'top top', end: 'bottom bottom', onUpdate: (s) => render(s.progress), onRefresh: (s) => render(s.progress) });
        render(0);
        // light panel rises over the dark story with a rounded edge that flattens as it reaches the top
        gsap.fromTo(q('.gf-pin'), { borderTopLeftRadius: '6vw', borderTopRightRadius: '6vw' }, { borderTopLeftRadius: 0, borderTopRightRadius: 0, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top top', scrub: true } });
        const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom bottom', scrub: true } });
        // 0 → 0.33 approach (section rising), 0.33 → 1 pinned
        tl.fromTo(q('.gf-glow'), { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.55 }, 0.15)
          .fromTo(q('.gf-bg'), { backgroundColor: '#fbf8f4' }, { backgroundColor: '#f1e2d6', duration: 0.5 }, 0.2)
          .fromTo(q('.gf-word-a'), { xPercent: -60 }, { xPercent: 8, duration: 0.6 }, 0.05)
          .fromTo(q('.gf-word-b'), { xPercent: 60 }, { xPercent: -8, duration: 0.6 }, 0.05)
          .fromTo(q('.gf-bot-back'), { clipPath: 'inset(50% 50% 50% 50% round 999px)', y: '20vh' }, { clipPath: 'inset(0% 0% 0% 0% round 999px)', y: '-6vh', duration: 0.45 }, 0.3)
          .fromTo(q('.gf-bot-front'), { clipPath: 'inset(50% 50% 50% 50% round 999px)', y: '40vh' }, { clipPath: 'inset(0% 0% 0% 0% round 999px)', y: '-14vh', duration: 0.45 }, 0.42)
          .fromTo(q('.gf-head .cc'), { yPercent: 115 }, { yPercent: 0, stagger: 0.006, duration: 0.14, ease: 'power3.out' }, 0.62)
          .fromTo(q('.gf-cta'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.1 }, 0.74)
          .fromTo(q('.gf-stripe'), { scaleY: 0 }, { scaleY: 1, duration: 0.06, stagger: { each: 0.008, from: 'end' } }, 0.91);
      }

      /* ================= 07 FOOTER — wordmark rises out of its scanlines ================= */
      gsap.fromTo(q('.ft-mark .cc'), { yPercent: 100 }, { yPercent: 0, stagger: 0.04, ease: 'power2.out', scrollTrigger: { trigger: '.site-foot', start: 'top 70%', end: 'bottom bottom', scrub: true } });
      gsap.fromTo(q('.ft-mark'), { '--fill': '0%' }, { '--fill': '100%', ease: 'none', scrollTrigger: { trigger: '.site-foot', start: 'top 40%', end: 'bottom bottom', scrub: true } });
      gsap.fromTo(q('.ft-head .cc'), { yPercent: 110 }, { yPercent: 0, stagger: 0.015, ease: 'power3.out', scrollTrigger: { trigger: '.site-foot', start: 'top 85%', end: 'top 25%', scrub: true } });
    }, el);

    // jump to a ritual step: scroll stays the single source of truth
    const jump = (sel: string, i: number, n: number) => {
      const sec = el.querySelector(sel) as HTMLElement;
      const top = sec.getBoundingClientRect().top + scrollY;
      const y = top + ((sec.offsetHeight - innerHeight) * i) / (n - 1);
      if (reduced) { (sec.querySelectorAll('[data-jump]')[i] as HTMLElement | undefined)?.scrollIntoView(); return; }
      if (lenis.current) lenis.current.scrollTo(y, { duration: 1.4 });
      else scrollTo({ top: y, behavior: 'smooth' });
    };
    const onClick = (e: MouseEvent) => {
      const b = (e.target as HTMLElement).closest('[data-goto]') as HTMLElement | null;
      if (!b) return;
      const [sel, i, n] = b.dataset.goto!.split(':');
      jump(sel, Number(i), Number(n));
    };
    el.addEventListener('click', onClick);
    // keyboard: focusing a link inside a non-current ritual step brings it into place
    const onFocus = (e: FocusEvent) => {
      const host = (e.target as HTMLElement).closest('[data-jump]') as HTMLElement | null;
      if (!host || reduced) return;
      const sec = host.closest('.ritual') as HTMLElement;
      const list = [...sec.querySelectorAll('[data-jump]')].filter((x) => x.classList.contains(host.classList[0]));
      jump('.ritual', list.indexOf(host), list.length);
    };
    el.addEventListener('focusin', onFocus);

    return () => {
      ctx.revert();
      el.removeEventListener('click', onClick);
      el.removeEventListener('focusin', onFocus);
    };
  }, [env, lenis]);

  return (
    <div ref={root} className="chapters">
      {/* ================= 04 THE SKINCARE RITUAL ================= */}
      <section className="ritual" id="ritual" tabIndex={-1} aria-labelledby="rt-title">
        <div className="rt-pin">
          <div className="rt-bots" aria-hidden="true">
            <figure className="rt-bot b1" data-s="1.4"><img src="/img/h-roses.webp" alt="" width={1000} height={1000} loading="lazy" decoding="async" /></figure>
            <figure className="rt-bot b2" data-s="-0.9"><img src="/img/h-resin.webp" alt="" width={900} height={900} loading="lazy" decoding="async" /></figure>
            <figure className="rt-bot b3" data-s="0.22"><img src="/img/hero-girl.webp" alt="" width={1800} height={1205} loading="lazy" decoding="async" /></figure>
            <figure className="rt-bot b4" data-s="-1.6"><img src="/img/h-mist.webp" alt="" width={900} height={806} loading="lazy" decoding="async" /></figure>
          </div>
          <div className="rt-head">
            <p className="caps">04 — The ritual</p>
            <h2 id="rt-title">Morning &amp; night,<br />in five steps.</h2>
          </div>
          <div className="rt-words" aria-hidden="true">
            {RITUAL.map((r) => <span className="rt-word" key={r.word}>{r.word}</span>)}
          </div>
          <div className="rt-stage">
            {RITUAL.map((r, i) => (
              <figure className="rt-card" key={r.word}>
                <img src={r.img} alt={r.product.alt} width={760} height={760} loading="lazy" decoding="async" />
                <figcaption className="rt-tag">0{i + 1} · {r.word}</figcaption>
              </figure>
            ))}
          </div>
          <ol className="rt-steps" aria-label="Ritual steps">
            <span className="rt-rail" aria-hidden="true"><span className="rt-fill" /></span>
            {RITUAL.map((r, i) => (
              <li key={r.word}>
                <button type="button" className="rt-step" aria-current={i === 0} data-goto={`.ritual:${i}:${RITUAL.length}`}>
                  <span>0{i + 1}</span>{r.word}
                </button>
              </li>
            ))}
          </ol>
          <div className="rt-copies">
            <p className="rt-count caps" aria-hidden="true"><b>01</b> / 05</p>
            {RITUAL.map((r, i) => (
              <article className="rt-copy" key={r.word} data-jump aria-labelledby={`rt-${i}`}>
                <h3 id={`rt-${i}`}><span className="ln"><span>Step {i + 1} · {r.word}</span></span></h3>
                <p className="rt-prod ln"><span>{r.product.name}</span></p>
                <p className="rt-text ln"><span>{r.text}</span></p>
                <div className="ln"><span><MonoLink href={r.product.href} className="on-light">{r.cta}</MonoLink></span></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ================= 05 MEET SUZANNE / OUR STORY ================= */}
      <section className="story" id="story" tabIndex={-1} aria-labelledby="st-title">
        <div className="st-intro">
          <p className="caps st-label">05 — Meet Suzanne</p>
          <h2 className="st-title" id="st-title">
            <span className="st-line">The products</span>
            <span className="st-line"><em>she wanted</em> didn’t</span>
            <span className="st-line">exist. So she</span>
            <span className="st-line">created them.</span>
          </h2>
          <figure className="st-hero">
            <div className="st-hero-mask">
              <img src={FOUNDER_PORTRAIT ?? '/img/story-studio.webp'} alt={FOUNDER_PORTRAIT ? 'Suzanne Laurin-Seale, founder of Natural Beauty Skincare, in her aromatherapy store' : 'Freshly filled jars in Natural Beauty’s production studio in Gibsons, BC'} width={940} height={627} loading="lazy" decoding="async" />
            </div>
            <figcaption className="caps">{FOUNDER_PORTRAIT ? 'Suzanne Laurin-Seale, founder & formulator' : 'Handcrafted in Gibsons, BC'}</figcaption>
          </figure>
          <p className="st-lede">{splitWords('Natural Beauty Skincare® was founded by Suzanne Laurin-Seale, who began by sourcing products from companies worldwide — until a deep dive into cosmetic ingredients showed her that the truly natural skincare she wanted simply wasn’t being made.')}</p>
        </div>
        <div className="st-seq">
          <div className="st-media" aria-hidden="true">
            {STORY.map((s) => (
              <div className="st-media-item" key={s.mark}><img src={s.img} alt="" width={1000} height={1000} loading="lazy" decoding="async" /></div>
            ))}
          </div>
          <div className="st-chapters">
            {STORY.map((s) => (
              <article className="st-chapter" key={s.mark}>
                <p className="st-mark-wrap" aria-hidden="true"><span className="st-mark">{s.mark}</span></p>
                <h3 className="caps">{s.title}</h3>
                <p className="st-text">{splitWords(s.text)}</p>
                <img className="st-inline" src={s.img} alt={s.alt} width={1000} height={1000} loading="lazy" decoding="async" />
              </article>
            ))}
            <div className="st-end"><MonoLink href={LINKS.about}>Read our full story</MonoLink></div>
          </div>
        </div>
      </section>

      {/* ================= 06 GIFTING & FINAL SHOP ================= */}
      <section className="gift" id="gifting" tabIndex={-1} aria-labelledby="gf-title">
        <div className="gf-pin">
          <div className="gf-bg" aria-hidden="true"><span className="gf-glow" /></div>
          <figure className="gf-bot gf-bot-back" aria-hidden="true"><img src="/img/h-roses-l.webp" alt="" width={1200} height={1200} loading="lazy" decoding="async" /></figure>
          <p className="gf-words" aria-hidden="true"><span className="gf-word-a">Gift the</span><span className="gf-word-b">ritual</span></p>
          <div className="gf-set">
            <figure className="gf-item gf-pouch" data-x="-21" data-y="-3" data-r="-7" data-s="1"><img src="/img/gift-pouch.webp" alt="The Organic Rose Travel Set’s drawstring pouch" width={900} height={1209} loading="lazy" decoding="async" /></figure>
            <figure className="gf-item gf-card" data-x="21" data-y="-9" data-r="7" data-s="1"><img src="/img/gift-card.webp" alt="Natural Beauty Skincare gift card" width={900} height={900} loading="lazy" decoding="async" /></figure>
            <figure className="gf-item gf-main" data-x="0" data-y="2" data-r="0" data-s="1"><img src="/img/gift-travel-set.webp" alt="Organic Rose Travel Set: trial sizes of the cleansing milk, rosewater, Micro Gel exfoliant, Face Complex and Face Therapy" width={1000} height={1000} loading="lazy" decoding="async" /></figure>
            <figure className="gf-item gf-trio" data-x="-12" data-y="21" data-r="-4" data-s="1"><img src="/img/gift-frank-trio.webp" alt="Organic Frankincense Christmas Trio" width={900} height={900} loading="lazy" decoding="async" /></figure>
            <figure className="gf-item gf-milk" data-x="14" data-y="17" data-r="5" data-s="1"><img src="/img/cut-milk.webp" alt="Rose Geranium Cleansing Milk with its carton" width={690} height={871} loading="lazy" decoding="async" /></figure>
          </div>
          <figure className="gf-bot gf-bot-front" aria-hidden="true"><img src="/img/h-roses.webp" alt="" width={1000} height={1000} loading="lazy" decoding="async" /></figure>
          <div className="gf-copy">
            <p className="caps">06 — Gifting</p>
            <h2 className="gf-head" id="gf-title" aria-label="Give the gift of a natural ritual.">
              <span className="hl" aria-hidden="true">{splitChars('Give the gift of')}</span>
              <span className="hl" aria-hidden="true">{splitChars('a natural ritual.')}</span>
            </h2>
            <div className="gf-cta">
              <a className="gf-buy" href={GIFT.set.href}>
                <span>Shop the {GIFT.set.name}</span><b>{GIFT.set.price}</b>
              </a>
              <div className="gf-links">
                <MonoLink href={GIFT.cards.href} className="on-light">{GIFT.cards.label}</MonoLink>
                <MonoLink href={GIFT.ideas.href} className="on-light">{GIFT.ideas.label}</MonoLink>
              </div>
            </div>
          </div>
          <p className="gf-note caps">{GIFT.shipping}</p>
          <div className="gf-stripes" aria-hidden="true">{[0, 1, 2, 3, 4].map((i) => <span className="gf-stripe" key={i} />)}</div>
        </div>
      </section>

      {/* ================= 07 FOOTER ================= */}
      <footer className="site-foot" id="contact">
        <div className="ft-lines" aria-hidden="true">{[0, 1, 2, 3, 4, 5].map((i) => <i key={i} />)}</div>
        <div className="ft-top">
          <div>
            <p className="caps ft-eyebrow">Rooted in nature since 1994.</p>
            <h2 className="ft-head" aria-label="Ready to begin your ritual?">
              <span className="hl" aria-hidden="true">{splitChars('Ready to begin')}</span>
              <span className="hl" aria-hidden="true">{splitChars('your ritual?')}</span>
            </h2>
          </div>
          <div className="ft-ctas">
            <p className="caps ft-time">Gibsons, BC → <span ref={clockRef}>--:--</span></p>
            <MonoLink href={LINKS.shopAll}>Shop all products</MonoLink>
            <MonoLink href={CONTACT.message}>Send us a message</MonoLink>
          </div>
        </div>
        <div className="ft-grid">
          <div className="ft-brand">
            <img src="/img/logo-light.png" alt="Natural Beauty Skincare" width={381} height={191} loading="lazy" />
            <p>100% natural, organic botanical skincare. Made in Canada, female owned and operated.</p>
            <p className="caps ft-hint">Touch <b>✦</b> the lines.</p>
          </div>
          <nav aria-label="Footer">
            <p className="caps">Explore</p>
            <Roll href="#collection">Collection</Roll>
            <Roll href="#ritual">The ritual</Roll>
            <Roll href="#story">Our story</Roll>
            <Roll href="#gifting">Gifting</Roll>
          </nav>
          <div>
            <p className="caps">Get in touch</p>
            <Roll href={`tel:${CONTACT.phone}`}>{CONTACT.phone}</Roll>
            <address>{CONTACT.address[0]}<br />{CONTACT.address[1]}</address>
            <Roll href={CONTACT.message}>Contact form</Roll>
          </div>
          <div>
            <p className="caps">Social</p>
            {CONTACT.social.map((s) => <Roll key={s.label} href={s.href}>{s.label}</Roll>)}
          </div>
          <div>
            <p className="caps">Policies</p>
            {CONTACT.policies.map((s) => <Roll key={s.label} href={s.href}>{s.label}</Roll>)}
          </div>
        </div>
        <div className="ft-bottom">
          <p className="ft-mark" aria-hidden="true">{splitChars('Natural Beauty')}</p>
          <div className="ft-legal">
            <span>© 2026 Natural Beauty Skincare® by Nature’s Creations Aromatherapy</span>
            <a href="#top">Back to top ↑</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
