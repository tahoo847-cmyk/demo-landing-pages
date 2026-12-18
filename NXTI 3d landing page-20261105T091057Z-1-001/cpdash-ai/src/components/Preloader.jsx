import { memo, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { loadAssets, whenFontReady } from '../lib/assetLoader.js';

const DISPLAY_FONT = "700 1em 'Kanit'";
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/* Timings mirror the reference loader (measured from its GSAP calls). */
const INTRO_SHARE = 0.15; // first 15% is a fixed ramp while loading spins up
const INTRO_DURATION = 0.5;
const REEL_DURATION = 0.5;
const ZERO_HOLD = 0.6;
const SWAP_DURATION = 0.5;
const SWAP_SHIFT = 30;
const BRAND_HOLD = 1.6;
const EXIT_DURATION = 0.8;
const FADE_DURATION = 0.9;

/** 100, 97, 94 … 4, 1, 0 — the reference's step-of-three cadence. */
const toDegrees = (progress) => Math.max(0, 100 - Math.floor(progress * 34) * 3);

/**
 * `assets`      — URLs to load.
 * `tasks`       — extra promises to wait for (e.g. the hero's WebGL scene).
 * `onExitStart` — fires as the final fade begins, so the page underneath can
 *                 start its own reveal while the preloader is still dissolving.
 * `onComplete`  — fires when the preloader is fully gone.
 */
function Preloader({ assets, tasks, onExitStart, onComplete }) {
  const rootRef = useRef(null);
  const numberRef = useRef(null);
  const brandRef = useRef(null);
  const hundredsRef = useRef(null);
  const tensRef = useRef(null);
  const unitsRef = useRef(null);

  // Latest callback without re-running the animation effect.
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const onExitStartRef = useRef(onExitStart);
  onExitStartRef.current = onExitStart;
  const assetsRef = useRef(assets);
  const tasksRef = useRef(tasks);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const number = numberRef.current;
    const brand = brandRef.current;
    const reels = {
      hundreds: hundredsRef.current,
      tens: tensRef.current,
      units: unitsRef.current,
    };
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pace = reduced ? 0.5 : 1;

    let cancelled = false;
    const ctx = gsap.context(() => {}, root);
    // Run async callbacks inside the context so every tween is reverted on unmount.
    const scoped = (fn) => (...args) => {
      if (!cancelled) ctx.add(() => fn(...args));
    };

    const intro = { value: 0 };
    const shown = { value: 0 };
    let real = 0;
    let lastDegrees = 100;
    let collapsed = { hundreds: false, tens: false };
    let finishing = false;

    const roll = (reel, digit) => {
      const inner = reel.firstElementChild;
      if (reduced) gsap.set(inner, { yPercent: -digit * 10 });
      else gsap.to(inner, { yPercent: -digit * 10, duration: REEL_DURATION, ease: 'power2.out', overwrite: true });
    };

    // A leading reel closes its column instead of showing a zero: 100 → 97 → 7.
    const collapse = (key) => {
      if (collapsed[key]) return;
      collapsed[key] = true;
      const reel = reels[key];
      if (reduced) gsap.set(reel, { width: 0, opacity: 0 });
      else gsap.to(reel, { width: 0, opacity: 0, duration: REEL_DURATION, ease: 'power2.out' });
    };

    const render = () => {
      const degrees = toDegrees(shown.value);
      if (degrees === lastDegrees) return;
      lastDegrees = degrees;
      root.setAttribute('aria-valuenow', String(100 - degrees));
      if (degrees < 100) collapse('hundreds');
      if (degrees < 10) collapse('tens');
      roll(reels.tens, Math.floor(degrees / 10) % 10);
      roll(reels.units, degrees % 10);
    };

    const outro = () => {
      const tl = gsap.timeline({ onComplete: () => onCompleteRef.current?.() });
      const shift = reduced ? 0 : SWAP_SHIFT;
      tl.to({}, { duration: ZERO_HOLD * pace })
        .to(number, { x: shift, opacity: 0, duration: SWAP_DURATION, ease: 'power2.in' })
        .fromTo(
          brand,
          { x: -shift, opacity: 0 },
          { x: 0, opacity: 1, duration: SWAP_DURATION, ease: 'power2.out' },
        )
        .to(
          brand,
          {
            x: () => (reduced ? 0 : -(brand.offsetWidth + brand.getBoundingClientRect().left)),
            opacity: 0,
            duration: EXIT_DURATION * pace,
            ease: 'power3.in',
          },
          `+=${BRAND_HOLD * pace}`,
        )
        .add('fade', '-=0.3')
        .call(() => onExitStartRef.current?.(), null, 'fade')
        .to(root, { opacity: 0, duration: FADE_DURATION * pace, ease: 'power2.inOut' }, 'fade');
    };

    // The shown value eases toward the real target; it can never get ahead of it.
    const chase = () => {
      const target = Math.min(intro.value / INTRO_SHARE, 1) * (INTRO_SHARE + real * (1 - INTRO_SHARE));
      const remaining = Math.max(0, 1 - shown.value);
      gsap.to(shown, {
        value: target,
        duration: Math.max(remaining * 1.8, 0.6) * pace,
        ease: 'power1.out',
        overwrite: true,
        onUpdate: render,
        onComplete: () => {
          if (target >= 1 && !finishing) {
            finishing = true;
            outro();
          }
        },
      });
    };

    const start = () => {
      gsap.to(number, { opacity: 1, duration: 0.4, ease: 'power1.out' });
      gsap.to(intro, { value: INTRO_SHARE, duration: INTRO_DURATION, ease: 'power2.inOut', onUpdate: chase });
    };

    // Counter stays hidden until its font is in, so there is no fallback-font swap.
    whenFontReady(DISPLAY_FONT).then(scoped(start));
    loadAssets({
      font: DISPLAY_FONT,
      assets: assetsRef.current,
      tasks: tasksRef.current,
      onProgress: scoped((progress) => {
        real = progress;
        chase();
      }),
    });

    return () => {
      cancelled = true;
      ctx.revert();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className="preloader"
      role="progressbar"
      aria-label="Loading CPDASH AI"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
    >
      <div className="preloader__anchor">
        <div ref={numberRef} className="preloader__number" aria-hidden="true">
          <span ref={hundredsRef} className="preloader__reel">
            <span className="preloader__reel-inner">
              <span>1</span>
            </span>
          </span>
          <span ref={tensRef} className="preloader__reel">
            <span className="preloader__reel-inner">
              {DIGITS.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </span>
          </span>
          <span ref={unitsRef} className="preloader__reel">
            <span className="preloader__reel-inner">
              {DIGITS.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </span>
          </span>
          <span className="preloader__degree">°</span>
        </div>

        <div ref={brandRef} className="preloader__brand" aria-hidden="true">
          CPDASH AI
        </div>
      </div>
    </div>
  );
}

export default memo(Preloader);
