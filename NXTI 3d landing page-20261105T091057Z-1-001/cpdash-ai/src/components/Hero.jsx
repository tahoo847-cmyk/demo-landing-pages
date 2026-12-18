import { memo, useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createPathwayScene } from '../three/createPathwayScene.js';

gsap.registerPlugin(ScrollTrigger);

const HEADLINE = ['Your Career Journey.', 'Finally Connected.'];

/**
 * Phase 02 hero. One WebGL canvas, pinned (sticky) for the length of the
 * section while a single scrubbed timeline drives the camera.
 *
 * `onReady`  — fires once the scene has compiled and drawn its first frame
 *              (the preloader waits for this).
 * `revealed` — flips true when the preloader starts fading; starts the intro.
 */
function Hero({ revealed, onReady }) {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  /* Scene, render loop, scroll timeline. */
  useLayoutEffect(() => {
    const section = sectionRef.current;
    const stage = section.querySelector('.hero__stage');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let world = null;
    try {
      world = createPathwayScene(canvasRef.current);
    } catch (error) {
      // No WebGL: the gradient, copy and CTAs still stand on their own.
      console.warn('[hero] 3D scene unavailable, showing static hero.', error);
      section.classList.add('hero--no-webgl');
    }
    sceneRef.current = world;
    if (reduced) section.classList.add('hero--static');

    const ctx = gsap.context(() => {
      // Hidden until the reveal so nothing flashes under the fading preloader.
      gsap.set('.hero__line-inner', { yPercent: 110 });
      gsap.set(['.hero__eyebrow', '.hero__copy', '.hero__cta', '.hero__hint-inner'], { autoAlpha: 0, y: 18 });

      if (reduced) return;

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.2,
          invalidateOnRefresh: true,
        },
      });
      // Timeline runs 0 → 1 so positions read as fractions of the hero scroll.
      tl.to('.hero__hint', { autoAlpha: 0, duration: 0.05 }, 0.01)
        .to('.hero__content', { autoAlpha: 0, y: -70, duration: 0.17 }, 0.05)
        .to('.hero__scrim', { autoAlpha: 0, duration: 0.2 }, 0.08);
      if (world) {
        tl.to(world.state, { progress: 1, duration: 1 }, 0).to(
          world.state,
          { shift: 0, duration: 0.4, ease: 'power1.inOut' },
          0.1,
        );
      } else {
        tl.to({}, { duration: 1 }, 0);
      }
    }, section);

    let disposed = false;
    let removeTicker = () => {};
    let observer = null;
    let onPointer = null;
    const ready = () => !disposed && onReadyRef.current?.();
    if (world) {
      const measure = () => world.resize(stage.clientWidth, stage.clientHeight);
      measure();
      observer = new ResizeObserver(measure);
      observer.observe(stage);

      if (reduced) world.state.intro = 0;

      // Nothing is drawn until the shaders are compiled, then the loop starts.
      world
        .warmUp()
        .catch(() => {})
        .then(() => {
          if (disposed) return;
          const tick = (_time, deltaMs) => world.tick(deltaMs / 1000);
          gsap.ticker.add(tick);
          removeTicker = () => gsap.ticker.remove(tick);
          ready();
        });

      if (!reduced && window.matchMedia('(pointer: fine)').matches) {
        onPointer = (event) => {
          world.state.pointerX = (event.clientX / window.innerWidth) * 2 - 1;
          world.state.pointerY = (event.clientY / window.innerHeight) * 2 - 1;
        };
        window.addEventListener('pointermove', onPointer, { passive: true });
      }
    }

    if (!world) ready();

    return () => {
      disposed = true;
      removeTicker();
      observer?.disconnect();
      if (onPointer) window.removeEventListener('pointermove', onPointer);
      ctx.revert();
      world?.dispose();
      sceneRef.current = null;
    };
  }, []);

  /* Intro: plays once, as the preloader fades away. */
  useEffect(() => {
    if (!revealed) return undefined;
    const section = sectionRef.current;
    const world = sceneRef.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      const targets = ['.hero__eyebrow', '.hero__copy', '.hero__cta', '.hero__hint-inner'];
      if (reduced) {
        gsap.set('.hero__line-inner', { yPercent: 0 });
        gsap.to(targets, { autoAlpha: 1, y: 0, duration: 0.4 });
        return;
      }
      const tl = gsap.timeline();
      // Camera cranes down out of the haze into its resting frame.
      if (world) tl.to(world.state, { intro: 0, duration: 2.8, ease: 'power3.out' }, 0);
      tl.to('.hero__eyebrow', { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power2.out' }, 0.55)
        .to('.hero__line-inner', { yPercent: 0, duration: 1.15, ease: 'power4.out', stagger: 0.12 }, 0.65)
        .to('.hero__copy', { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power2.out' }, 1.15)
        .to('.hero__cta', { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power2.out', stagger: 0.08 }, 1.35)
        .to('.hero__hint-inner', { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power2.out' }, 2.0);
    }, section);

    return () => ctx.revert();
  }, [revealed]);

  return (
    <section ref={sectionRef} className="hero" aria-labelledby="hero-title">
      <div className="hero__stage">
        <div className="hero__sky" aria-hidden="true" />
        <canvas ref={canvasRef} className="hero__canvas" aria-hidden="true" />
        <div className="hero__scrim" aria-hidden="true" />

        <div className="hero__content">
          <p className="hero__eyebrow">AI-Powered Career Health</p>
          <h1 id="hero-title" className="hero__title" aria-label={HEADLINE.join(' ')}>
            {HEADLINE.map((line) => (
              <span key={line} className="hero__line" aria-hidden="true">
                <span className="hero__line-inner">{line}</span>
              </span>
            ))}
          </h1>
          <p className="hero__copy">
            From job preparation and skill development to career growth and wellbeing, CPDASH AI brings your
            entire career journey into one connected system.
          </p>
          <div className="hero__actions">
            <a className="hero__cta hero__cta--primary" href="https://cpdash.ai/">
              Explore CPDASH AI
            </a>
            {/* TODO: point at the real app-store link once it is confirmed. */}
            <a className="hero__cta hero__cta--secondary" href="https://cpdash.ai/">
              Download App
            </a>
          </div>
        </div>

        <div className="hero__hint" aria-hidden="true">
          <div className="hero__hint-inner">
            <span className="hero__hint-dot" />
            Scroll
          </div>
        </div>
      </div>
    </section>
  );
}

export default memo(Hero);
