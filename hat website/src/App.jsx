import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { advance } from '@react-three/fiber';
import { useProgress } from '@react-three/drei';
import Scene from './Scene.jsx';
import { rig, pointer, loop } from './rig';

gsap.registerPlugin(ScrollTrigger);
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);
const TAU = Math.PI * 2;

const SITE = 'https://giuliamiomillinery.com';
const img = (file, w = 1400) => `https://cdn.shopify.com/s/files/1/0296/5687/5143/files/${file}&width=${w}`;

const PRODUCTS = [
  { n: '01', name: '“Mackintosh Rose” Hat', type: 'Couture Hat', handle: 'mackintosh-rose-hat', src: img('MackintoshRose01.jpg?v=1775125982') },
  { n: '02', name: '“Morning Glory” Pillbox', type: 'Pillbox', handle: 'morning-glory-pillbox', src: img('MorningGlory04.jpg?v=1775126376') },
  { n: '03', name: '“Daria” Bandeau — Buttercup', type: 'Bandeau', handle: 'daria-bandeau-buttercup', src: img('DariaBandeau-Buttercup-front.jpg?v=1779869076') },
];

const Line = ({ children, className = '' }) => (
  <span className={`line ${className}`}>
    <span>{children}</span>
  </span>
);

function Loader({ onDone }) {
  const { progress } = useProgress();
  const ref = useRef();
  useEffect(() => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      gsap.to(ref.current, { autoAlpha: 0, duration: 1, delay: 0.25, ease: 'power2.inOut', onComplete: onDone });
    };
    if (window.__hatReady) finish();
    window.addEventListener('hat-ready', finish);
    const t = setTimeout(finish, 9000);
    return () => {
      window.removeEventListener('hat-ready', finish);
      clearTimeout(t);
    };
  }, [onDone]);
  return (
    <div className="loader" ref={ref}>
      <div className="loader-mark">Giulia Mio</div>
      <div className="loader-bar"><i style={{ transform: `scaleX(${Math.max(0.05, progress / 100)})` }} /></div>
      <div className="loader-sub">The Art of Millinery</div>
    </div>
  );
}

export default function App() {
  const root = useRef();
  const [ready, setReady] = useState(false);

  /* Lenis + one shared ticker driving smooth scroll AND the R3F render */
  useEffect(() => {
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    window.__lenis = lenis;
    const tick = (time) => {
      lenis.raf(time * 1000);
      if (!loop.paused) advance(time);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    const onMove = (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  /* Scroll choreography */
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.set('.hero-a .line > span, .hero-b .line > span, .wear .line > span, .nav > *', { yPercent: 120 });
      gsap.set('.model-frame', { clipPath: 'inset(100% 0% 0% 0% round 0px)', autoAlpha: 1 });

      // ---- Section 01: pinned hero — hat flies onto the model, then lifts away into Section 02
      const hero = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=320%', pin: true, scrub: 0.8 },
      });
      hero
        // hero copy leaves, model emerges from the backdrop
        .to('.hero-a', { y: -160, autoAlpha: 0, ease: 'power1.in', duration: 0.9 }, 0)
        .to('.hero-b', { y: -90, autoAlpha: 0, ease: 'power1.in', duration: 0.9 }, 0.05)
        .to('.hero-meta, .scroll-cue, .hero-side', { autoAlpha: 0, y: -30, duration: 0.6 }, 0)
        .to('.halo', { scale: 1.35, autoAlpha: 0, duration: 1 }, 0)
        .to('.model-frame', { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1.4, ease: 'power3.inOut' }, 0.25)
        .fromTo('.model-frame img', { scale: 1.22, filter: 'blur(10px)' }, { scale: 1, filter: 'blur(0px)', duration: 1.5, ease: 'power2.out' }, 0.25)
        // flight: one slow turn in the air into the seated orientation
        .to(rig, { rotY: TAU + 0.35, rotX: 0.1, rotZ: -0.06, idle: 0, duration: 2 }, 0.5)
        .to(rig, { seat: 1, duration: 1.5, ease: 'power1.inOut' }, 0.9)
        // descend, sink a touch, settle
        .to(rig, { hover: -0.03, duration: 0.95, ease: 'power2.inOut' }, 1.95)
        .to(rig, { hover: 0, duration: 0.4, ease: 'sine.out' }, 2.9)
        .to('.wear .line > span', { yPercent: 0, stagger: 0.1, duration: 0.8, ease: 'power3.out' }, 2.7)
        .fromTo('.wear-note', { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 3.0)
        // portrait and hat move as one
        .to('.model-frame', { scale: 0.95, yPercent: -2, duration: 1.1, ease: 'sine.inOut' }, 3.4)
        // lift away and hand over to Section 02
        .to('.wear .line > span, .wear-note', { yPercent: -120, autoAlpha: 0, stagger: 0.05, duration: 0.6, ease: 'power2.in' }, 4.4)
        .to(rig, { hover: 1.2, duration: 1.0, ease: 'power2.in' }, 4.5)
        .to(rig, { seat: 0, duration: 1.1, ease: 'power2.inOut' }, 5.0)
        .to('.model-frame', { autoAlpha: 0, yPercent: -10, scale: 0.9, filter: 'blur(8px)', duration: 1.0, ease: 'power2.in' }, 4.9)
        .to(rig, { rotY: TAU + Math.PI / 4, rotX: 0.26, rotZ: 0, camZ: 5.9, idle: 0.35, duration: 1.3 }, 4.9)
        .to(document.documentElement, { '--bg': '#EEE5D9', duration: 1.3 }, 4.8);

      // ---- Section 02: pinned craftsmanship story
      const craft = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: {
          trigger: '.craft',
          start: 'top top',
          end: '+=320%',
          pin: true,
          scrub: 0.6,
          onUpdate: (self) => {
            const i = self.progress < 0.33 ? 0 : self.progress < 0.66 ? 1 : 2;
            document.querySelectorAll('.rail li').forEach((li, k) => li.classList.toggle('on', k === i));
            gsap.set('.rail-fill', { scaleY: self.progress });
          },
        },
      });
      const stageIn = (sel, at) =>
        craft
          .fromTo(`${sel} .line > span`, { yPercent: 115 }, { yPercent: 0, stagger: 0.08, duration: 0.7, ease: 'power3.out' }, at)
          .fromTo(`${sel} .stage-note`, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.6 }, at + 0.2);
      const stageOut = (sel, at) =>
        craft.to(`${sel} .line > span, ${sel} .stage-note`, { yPercent: -115, autoAlpha: 0, stagger: 0.04, duration: 0.6, ease: 'power2.in' }, at);

      // Stage 1 — Sculpted by Hand
      craft.to(rig, { camZ: 5.3, rotY: TAU + Math.PI / 4 + 0.15, rotX: 0.3, posX: 0.45, duration: 1.6 }, 0);
      stageIn('.s1', 0.1);
      stageOut('.s1', 1.8);
      // Stage 2 — Crafted with Intention: side profile, shift right
      craft.to(rig, { rotY: TAU + Math.PI / 2 + 0.12, rotX: 0.06, posX: 1.95, camZ: 6.3, duration: 1.8 }, 1.9);
      stageIn('.s2', 2.9);
      stageOut('.s2', 4.4);
      // Stage 3 — Made to Be Remembered: pull back, three-quarter
      craft.to(rig, { rotY: TAU + Math.PI * 0.78, rotX: 0.34, posX: -2.1, camZ: 7.4, idle: 0.6, duration: 1.9 }, 4.5);
      stageIn('.s3', 5.5);
      craft.to({}, { duration: 1 }, 6.6); // hold

      // Lift the hat as the collection slides over, then stop rendering
      gsap.to(rig, {
        posY: 0.9,
        ease: 'none',
        scrollTrigger: { trigger: '.collection', start: 'top bottom', end: 'top top', scrub: 0.6 },
      });
      ScrollTrigger.create({
        trigger: '.collection',
        start: 'top top',
        onEnter: () => (loop.paused = true),
        onLeaveBack: () => (loop.paused = false),
      });

      // ---- Section 03: collection
      gsap.from('.col-head .line > span', {
        yPercent: 120, rotate: 3, stagger: 0.12, duration: 1.4, ease: 'expo.out',
        scrollTrigger: { trigger: '.col-head', start: 'top 80%' },
      });
      gsap.to('.col-head .l1', { xPercent: -6, ease: 'none', scrollTrigger: { trigger: '.collection', start: 'top bottom', end: 'top -60%', scrub: true } });
      gsap.to('.col-head .l2', { xPercent: 8, ease: 'none', scrollTrigger: { trigger: '.collection', start: 'top bottom', end: 'top -60%', scrub: true } });
      gsap.from('.col-intro > *', {
        y: 40, autoAlpha: 0, stagger: 0.1, duration: 1.1, ease: 'power3.out',
        scrollTrigger: { trigger: '.col-intro', start: 'top 85%' },
      });

      gsap.utils.toArray('.card').forEach((card, i) => {
        const st = { trigger: card, start: 'top 88%' };
        gsap.fromTo(card.querySelector('.media'), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut', delay: i * 0.08, scrollTrigger: st });
        gsap.fromTo(card.querySelector('.scaler'), { scale: 1.4 }, { scale: 1, duration: 2.2, ease: 'expo.out', delay: i * 0.08, scrollTrigger: st });
        gsap.fromTo(card.querySelector('.media img'), { yPercent: -9 }, { yPercent: 9, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true } });
        gsap.fromTo(card, { y: i === 1 ? 120 : 40 }, { y: i === 1 ? -120 : -40, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true } });
        gsap.from(card.querySelectorAll('.meta > *'), { y: 36, autoAlpha: 0, stagger: 0.08, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: card, start: 'top 60%' } });
      });
      gsap.from('.col-cta > *', {
        y: 40, autoAlpha: 0, stagger: 0.12, duration: 1.1, ease: 'power3.out',
        scrollTrigger: { trigger: '.col-cta', start: 'top 85%' },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  /* Hero intro once the hat is ready */
  useEffect(() => {
    if (!ready) return;
    const ctx = gsap.context(() => {
      gsap.to('.nav > *', { yPercent: 0, stagger: 0.06, duration: 1.2, ease: 'expo.out' });
      gsap.to('.hero-a .line > span, .hero-b .line > span', { yPercent: 0, stagger: 0.09, duration: 1.6, ease: 'expo.out', delay: 0.1 });
      gsap.from('.hero-meta, .scroll-cue', { autoAlpha: 0, y: 20, duration: 1.2, delay: 0.7, stagger: 0.1 });
      gsap.from('.halo', { scale: 0.85, autoAlpha: 0, duration: 2.2, ease: 'expo.out' });
      ScrollTrigger.refresh();
    }, root);
    return () => ctx.kill();
  }, [ready]);

  return (
    <div ref={root}>
      {!ready && <Loader onDone={() => setReady(true)} />}
      <div className="canvas-wrap" aria-hidden="true">
        <div className="halo" />
        <figure className="model-frame">
          <img src="/images/model.jpg" alt="" />
          <span className="model-anchor" />
        </figure>
        <Scene />
      </div>

      {/* SECTION 01 — HERO */}
      <section className="hero">
        <header className="nav">
          <a className="brand" href={SITE}>
            <span className="brand-name">Giulia Mio</span>
            <span className="brand-sub">Millinery</span>
          </a>
          <nav className="nav-links">
            <a href={`${SITE}/collections/new-arrivals`}>Collections</a>
            <a href={`${SITE}/pages/bespoke-service`}>Bespoke</a>
            <a href={SITE}>Our Story</a>
          </nav>
          <a className="btn btn-outline nav-cta" href={`${SITE}/collections/new-arrivals`}>Explore Collection</a>
        </header>

        <h1 className="hero-a">
          <Line>Not Just</Line>
          <Line>a Hat.</Line>
        </h1>
        <h2 className="hero-b">
          <Line className="it">A Work</Line>
          <Line className="it">of Art.</Line>
        </h2>

        <div className="hero-meta">
          <p className="eyebrow">N° 01 — Couture Millinery</p>
          <p>Sculpted felt, silk and hand-made flowers. Each piece blocked, shaped and finished by hand.</p>
          <a className="btn btn-solid" href={`${SITE}/collections/new-arrivals`}>Explore Collection</a>
        </div>
        <div className="hero-side">Felt · Silk · Sinamay</div>
        <div className="wear">
          <h2>
            <Line>Wear the</Line>
            <Line className="it">Extraordinary.</Line>
          </h2>
          <p className="wear-note">Every Giulia Mio piece is finished on the head it was made for — balanced, angled and set by hand.</p>
        </div>
        <div className="scroll-cue"><span>Scroll</span><i /></div>
      </section>

      {/* SECTION 02 — CRAFTSMANSHIP */}
      <section className="craft">
        <p className="craft-kicker eyebrow">02 — Handcrafted to be Extraordinary</p>
        <div className="stage s1">
          <p className="stage-note eyebrow">I. Sculpted by Hand</p>
          <h3><Line>Every Curve</Line><Line className="it">Tells a Story.</Line></h3>
          <p className="stage-note body">Blocked over traditional wooden forms, steamed and shaped until the line is exactly right.</p>
        </div>
        <div className="stage s2">
          <p className="stage-note eyebrow">II. Crafted with Intention</p>
          <h3><Line>Handcrafted.</Line><Line>Considered.</Line><Line className="it">Unmistakably Unique.</Line></h3>
          <p className="stage-note body">Petals cut, curled and set one by one — no two pieces leave the atelier alike.</p>
        </div>
        <div className="stage s3">
          <p className="stage-note eyebrow">III. Made to Be Remembered</p>
          <h3><Line>Created for Life’s</Line><Line className="it">Most Extraordinary</Line><Line className="it">Moments.</Line></h3>
          <p className="stage-note body">For the races, the wedding, the garden party — and the photographs that outlive them.</p>
        </div>
        <ol className="rail">
          <span className="rail-track"><span className="rail-fill" /></span>
          <li className="on">Sculpted</li>
          <li>Crafted</li>
          <li>Remembered</li>
        </ol>
      </section>

      {/* SECTION 03 — COLLECTION */}
      <section className="collection">
        <div className="col-top">
          <h2 className="col-head">
            <Line className="l1">The Extraordinary</Line>
            <Line className="l2 it">Collection</Line>
          </h2>
          <div className="col-intro">
            <p className="eyebrow">03 — New Arrivals</p>
            <p>Hand-finished couture headwear from the Giulia Mio atelier — each piece a study in colour, form and silk flower work.</p>
          </div>
        </div>

        <div className="grid">
          {PRODUCTS.map((p, i) => (
            <article className={`card c${i + 1}`} key={p.handle}>
              <a href={`${SITE}/products/${p.handle}`} target="_blank" rel="noreferrer" aria-label={p.name}>
                <div className="media">
                  <div className="scaler">
                    <div className="hover">
                      <img src={p.src} alt={p.name} loading="eager" decoding="async" />
                    </div>
                  </div>
                </div>
                <div className="meta">
                  <span className="num">{p.n}</span>
                  <h4>{p.name}</h4>
                  <span className="type">{p.type} · Handmade</span>
                  <span className="link">Discover the piece <i>→</i></span>
                </div>
              </a>
            </article>
          ))}
          <div className="col-cta">
            <p className="eyebrow">Bespoke Millinery</p>
            <p className="quote">Designed with you, made for you — a one-of-a-kind piece shaped around your occasion.</p>
            <a className="btn btn-solid" href={`${SITE}/collections/new-arrivals`} target="_blank" rel="noreferrer">Explore the Collection</a>
            <a className="btn btn-outline" href={`${SITE}/pages/bespoke-service`} target="_blank" rel="noreferrer">Discover Bespoke Millinery</a>
          </div>
        </div>

        <footer className="foot">
          <span className="brand-name">Giulia Mio</span>
          <span>Couture & Bespoke Millinery</span>
          <span>Concept prototype</span>
        </footer>
      </section>
    </div>
  );
}
