import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { hasWebGL, isLowPowerDevice } from '../../three/device';
import { director, SCROLL, STAGES, smoothstep, type Phase } from '../../three/cameraDirector';
import { resolveEarthAsset } from '../../three/resolveEarthAsset';
import type { EarthStatus } from '../../three/Scene';
import { EARTH_ATTRIBUTION } from '../../config/earthAsset';
import { SHIP_ATTRIBUTION } from '../../config/shipAsset';
import { storyDom } from '../../three/ocean/storyDom';
import './HeroSection.css';

gsap.registerPlugin(ScrollTrigger);

const LABELS = ['Shipment Tracking', 'Predictive ETA', 'Risk Monitoring'];

/**
 * Stage 02.2 overlay: positioned and faded every frame by ContainerStory
 * (3D anchors â†’ screen), driven purely by scroll progress.
 * Shipment values are illustrative demo data, labelled as such on the card.
 */
function StoryLayer() {
  return (
    <div className="story" ref={(el) => void (storyDom.layer = el)} aria-live="polite">
      <p className="story__message story__message--top" ref={(el) => void (storyDom.message1 = el)}>
        Every Container Has a Story.
      </p>

      <svg className="story__lines" aria-hidden="true">
        <defs>
          <linearGradient id="story-trail" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#bfe9ff" stopOpacity="0.2" />
            <stop offset="1" stopColor="#7fd6ff" stopOpacity="1" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3].map((i) => (
          <line
            key={i}
            className={i === 3 ? 'is-trail' : undefined}
            ref={(el) => void (storyDom.lines[i] = el)}
            strokeDasharray="400"
          />
        ))}
      </svg>

      {/* Liquid-glass shipment panel — illustrative demo data. Reveal (--r),
          delay update (--a) and sheen (--s) are scrubbed by scroll. */}
      <div className="story__anchor" ref={(el) => void (storyDom.card = el)}>
        <article className="lg" aria-label="Example shipment QBC-001 (illustrative)">
          <span className="lg__sheen" aria-hidden="true" />
          <span className="lg__rim lg__rim--cool" aria-hidden="true" />
          <span className="lg__rim lg__rim--warm" aria-hidden="true" />

          <header className="lg__head lg-row" style={{ ['--i' as string]: 0 }}>
            <div>
              <p className="lg__eyebrow">Container</p>
              <p className="lg__id">QBC-001</p>
            </div>
            <span className="lg__status lg__swap">
              <span className="is-normal">
                <i className="lg__dot lg__dot--ok" aria-hidden="true" />
                In Transit
              </span>
              <span className="is-alert">
                <i className="lg__dot lg__dot--warn" aria-hidden="true" />
                Delay Predicted
              </span>
            </span>
          </header>

          <section className="lg__route lg-row" style={{ ['--i' as string]: 1 }}>
            <div className="lg__port">
              <span className="lg__code">CNSHA</span>
              <span className="lg__city">Shanghai</span>
            </div>
            <div className="lg__path" aria-hidden="true">
              <span className="lg__progress" />
              <span className="lg__vessel" />
            </div>
            <div className="lg__port lg__port--end">
              <span className="lg__code">USLAX</span>
              <span className="lg__city">Los Angeles</span>
            </div>
          </section>

          <dl className="lg__grid lg-row" style={{ ['--i' as string]: 2 }}>
            <div>
              <dt>Cargo</dt>
              <dd>Electronics</dd>
            </div>
            <div>
              <dt>Estimated arrival</dt>
              <dd className="lg__swap">
                <span className="is-normal">Nov 18</span>
                <span className="is-alert lg__warn">Nov 21</span>
              </dd>
            </div>
          </dl>

          <section className="lg__risk" role="status">
            <p className="lg__risk-head">
              <i className="lg__dot lg__dot--warn" aria-hidden="true" />
              Risk · Potential Delay
            </p>
            <div className="lg__risk-row">
              <span>Original ETA</span>
              <s>Nov 18</s>
            </div>
            <div className="lg__risk-row">
              <span>Updated ETA</span>
              <strong>Nov 21</strong>
            </div>
          </section>

          <footer className="lg__foot lg-row" style={{ ['--i' as string]: 3 }}>
            Illustrative demo data
          </footer>
        </article>
      </div>

      {LABELS.map((label, i) => (
        <div key={label} className="story__anchor" ref={(el) => void (storyDom.labels[i] = el)}>
          <div className="story__label">
            <span className="story__label-dot" aria-hidden="true" />
            {label}
          </div>
        </div>
      ))}

      <p className="story__message story__message--end" ref={(el) => void (storyDom.message2 = el)}>
        One Intelligent Platform.
        <br />
        <span>Every Shipment Connected.</span>
      </p>
    </div>
  );
}

const Scene = lazy(() => import('../../three/Scene').then((m) => ({ default: m.Scene })));

/** Peak background blur (px) in the initial, text-focused state. */
const MAX_BLUR = 2.6;

/**
 * SECTION 01 â€” Cinematic Earth & Galaxy hero.
 *
 * Structure: a tall scroll track (`.hero`) containing a sticky, full-viewport
 * stage. One WebGL canvas stays mounted throughout. ScrollTrigger converts the
 * track's scroll position into a single 0â†’1 progress value which drives â€”
 * in lock-step â€” the copy fade, the readability overlay, the background focus
 * (CSS blur on the canvas layer, cheaper than a DOF pass) and the camera
 * approach (director.scroll). Reversing the scroll replays the same mapping
 * backwards, so every state is restored exactly.
 */
export function HeroSection() {
  const reducedMotion = useReducedMotion();
  const webgl = useMemo(hasWebGL, []);
  const lowPower = useMemo(isLowPowerDevice, []);
  const [earth, setEarth] = useState<EarthStatus>({ state: 'checking' });
  const [phase, setPhase] = useState<Phase>(director.phase);
  const [active, setActive] = useState(true);
  const trackRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => director.subscribe(setPhase), []);

  useEffect(() => {
    if (!webgl) return;
    let cancelled = false;
    resolveEarthAsset().then((url) => {
      if (cancelled) return;
      setEarth(url ? { state: 'found', url } : { state: 'missing' });
      if (!url) console.warn('[Qubictron] Earth model not found in public/assets/earth/. See public/assets/earth/README.md');
    });
    return () => {
      cancelled = true;
    };
  }, [webgl]);

  // Stop rendering when the hero track is entirely out of view.
  useEffect(() => {
    const el = trackRef.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Scroll journey.
  useLayoutEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage) return;

    const apply = (journey: number) => {
      // Section 01 keeps its original mapping on the first part of the track.
      const p = Math.min(1, journey / STAGES.spaceEnd);
      director.journey = journey;
      director.scroll = p;
      track.style.setProperty('--haze-o', director.haze.toFixed(4));
      const text = 1 - smoothstep(SCROLL.text[0], SCROLL.text[1], p);
      const scrim = 1 - smoothstep(SCROLL.overlay[0], SCROLL.overlay[1], p);
      const blur = MAX_BLUR * (1 - smoothstep(SCROLL.focus[0], SCROLL.focus[1], p));
      track.style.setProperty('--text-o', text.toFixed(4));
      track.style.setProperty('--scrim-o', scrim.toFixed(4));
      track.dataset.textHidden = text < 0.01 ? 'true' : 'false';
      // Drop the filter entirely once sharp so the compositor skips the blur pass.
      stage.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : 'none';
    };

    const proxy = { p: 0 };
    const ctx = gsap.context(() => {
      gsap.to(proxy, {
        p: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: track,
          start: 'top top',
          end: 'bottom bottom',
          // Short catch-up keeps wheel steps smooth but stops promptly with the scroll.
          scrub: 0.45,
          invalidateOnRefresh: true,
        },
        onUpdate: () => apply(proxy.p),
      });
    }, track);

    apply(0);
    return () => {
      ctx.revert();
      director.scroll = 0;
      director.journey = 0;
    };
  }, []);

  const revealed = !webgl || phase !== 'loading';
  const instant = reducedMotion || phase === 'hero';
  const attribution = EARTH_ATTRIBUTION;

  const onExplore = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const track = trackRef.current;
    if (!track) return;
    e.preventDefault();
    const end = track.offsetTop + (track.offsetHeight - window.innerHeight) * STAGES.spaceEnd;
    window.scrollTo({ top: end, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <section
      ref={trackRef}
      id="hero"
      className={`hero${revealed ? ' is-revealed' : ''}${instant ? ' is-instant' : ''}${webgl ? '' : ' no-webgl'}`}
      aria-labelledby="hero-title"
    >
      <div className="hero__sticky">
        <div ref={stageRef} className="hero__stage" aria-hidden="true">
          {webgl ? (
            <Suspense fallback={null}>
              <Scene
                earth={earth}
                reducedMotion={reducedMotion}
                lowPower={lowPower}
                active={active}
                onEarthError={(message) => {
                  console.error('[Qubictron] Earth model failed to load:', message);
                  setEarth({ state: 'error', message });
                }}
              />
            </Suspense>
          ) : (
            <div className="hero__fallback" />
          )}
        </div>
        <div className="hero__scrim" aria-hidden="true" />
        {/* Cloud bank that bridges the Earth dive and the ocean reveal. */}
        <div className="hero__haze" aria-hidden="true" />

        <StoryLayer />

        <header className="hero__nav reveal" style={{ ['--d' as string]: '0.2s' }}>
          <a className="brand" href="#hero" aria-label="Qubictron home">
            <span className="brand__mark" aria-hidden="true" />
            QUBICTRON
          </a>
        </header>

        <div className="hero__content">
          <p className="hero__eyebrow reveal" style={{ ['--d' as string]: '0s' }}>
            Logistics Technology
          </p>
          <h1 id="hero-title" className="hero__title">
            <span className="reveal" style={{ ['--d' as string]: '0.15s' }}>
              Global Logistics.
            </span>
            <span className="hero__title-accent reveal" style={{ ['--d' as string]: '0.4s' }}>
              Intelligent Decisions.
            </span>
          </h1>
          <p className="hero__lede reveal" style={{ ['--d' as string]: '0.7s' }}>
            Transforming complex supply chain data into clarity, visibility, and smarter decisions.
          </p>
          <div className="reveal" style={{ ['--d' as string]: '0.95s' }}>
            <a className="cta" href="#explore" onClick={onExplore}>
              <span>Explore Qubictron</span>
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path d="M5 12h13m-5-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </div>
        </div>

        {(earth.state === 'missing' || earth.state === 'error') && (
          <p className="hero__notice" role="status">
            {earth.state === 'missing'
              ? 'Earth model not found â€” place the Sketchfab export in public/assets/earth/'
              : 'Earth model failed to load â€” check the files in public/assets/earth/'}
          </p>
        )}

        <p className="hero__credit reveal" style={{ ['--d' as string]: '1.4s' }}>
          Earth model:{' '}
          <a href={attribution.sourceUrl} target="_blank" rel="noopener noreferrer">
            â€œ{attribution.title}â€
          </a>
          {attribution.author && (
            <>
              {' '}by{' '}
              {attribution.authorUrl ? (
                <a href={attribution.authorUrl} target="_blank" rel="noopener noreferrer">
                  {attribution.author}
                </a>
              ) : (
                attribution.author
              )}
            </>
          )}
          {attribution.license && (
            <>
              {' Â· '}
              {attribution.licenseUrl ? (
                <a href={attribution.licenseUrl} target="_blank" rel="noopener noreferrer license">
                  {attribution.license}
                </a>
              ) : (
                attribution.license
              )}
            </>
          )}
          <br />
          Ship model:{' '}
          <a href={SHIP_ATTRIBUTION.sourceUrl} target="_blank" rel="noopener noreferrer">
            â€œ{SHIP_ATTRIBUTION.title}â€
          </a>{' '}
          by{' '}
          <a href={SHIP_ATTRIBUTION.authorUrl} target="_blank" rel="noopener noreferrer">
            {SHIP_ATTRIBUTION.author}
          </a>
          {' Â· '}
          <a href={SHIP_ATTRIBUTION.licenseUrl} target="_blank" rel="noopener noreferrer license">
            {SHIP_ATTRIBUTION.license}
          </a>
        </p>
      </div>
      {/* Transition boundary: Section 02 continues the journey from here. */}
      <span id="explore" className="hero__boundary" aria-hidden="true" />
    </section>
  );
}
