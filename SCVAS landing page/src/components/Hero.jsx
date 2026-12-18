import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motion, reducedMotion, hasWebGL } from '../lib/motion.js'
import { CONTACT_HREF, handleAnchorClick } from '../lib/navigation.js'
import ArrowIcon from './ArrowIcon.jsx'
import HeroFallback from './HeroFallback.jsx'

gsap.registerPlugin(ScrollTrigger)

// Entrance tweens must finish on wall-clock time even when frames are slow
// (heavy GPU load, background tab). Default lag smoothing stretches them out.
gsap.ticker.lagSmoothing(0)

// A reload must start at the hero's initial state, not the restored end of the pin.
if (typeof window !== 'undefined' && 'scrollRestoration' in history) {
  history.scrollRestoration = 'manual'
}

const INTRO_MS = 1900 // text entrance length; the WebGL scene mounts after it

// The WebGL scene (three + r3f) is split into its own chunk and loaded after first paint.
const HeroScene = lazy(() => import('./HeroScene.jsx'))

export default function Hero() {
  const root = useRef(null)
  const [scene, setScene] = useState('pending') // pending | live | ready | static

  // Decide on the 3D scene after the first paint so text is never blocked by it.
  useEffect(() => {
    if (!hasWebGL()) {
      setScene('static')
      return
    }
    // Mount the GPU-heavy scene only once the headline entrance has played,
    // so shader compilation and the first heavy frames can't stall the text reveal.
    let idle
    const start = () => setScene('live')
    const delay = reducedMotion() ? 0 : INTRO_MS
    const timer = window.setTimeout(() => {
      idle = window.requestIdleCallback
        ? window.requestIdleCallback(start, { timeout: 400 })
        : window.setTimeout(start, 0)
    }, delay)
    return () => {
      window.clearTimeout(timer)
      if (idle != null) {
        if (window.cancelIdleCallback) window.cancelIdleCallback(idle)
        else window.clearTimeout(idle)
      }
    }
  }, [])

  // Entrance + scroll choreography
  useLayoutEffect(() => {
    const reduce = reducedMotion()
    let cancelled = false
    if (!location.hash) window.scrollTo(0, 0)
    const ctx = gsap.context(() => {
      if (reduce) {
        motion.intro = 1
        motion.scroll = 0
        return
      }

      // Text: refined staggered reveal (rise + de-blur, as on the reference)
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, delay: 0.25 })
      // fromTo everywhere: explicit end states survive StrictMode's double effect run
      tl.fromTo('[data-hero-frame]', { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.4, ease: 'power2.out' }, 0)
        .fromTo(
          '[data-hero-dot]',
          { scale: 0, autoAlpha: 0 },
          { scale: 1, autoAlpha: 1, duration: 0.6, stagger: 0.05, ease: 'back.out(2)' },
          0.2,
        )
        .fromTo('[data-hero-eyebrow]', { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9 }, 0.15)
        .fromTo(
          '[data-hero-line]',
          { yPercent: 60, autoAlpha: 0, filter: 'blur(14px)' },
          {
            yPercent: 0,
            autoAlpha: 1,
            filter: 'blur(0px)',
            duration: 1.3,
            stagger: 0.12,
            clearProps: 'filter',
          },
          0.25,
        )
        .fromTo('[data-hero-copy]', { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1 }, 0.55)
        .fromTo(
          '[data-hero-cta]',
          { y: 22, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.9, stagger: 0.08, clearProps: 'transform' },
          0.7,
        )

      // 3D: rises into place underneath the type
      gsap.fromTo(motion, { intro: 0 }, { intro: 1, duration: 2.6, ease: 'expo.out', delay: 0.45 })

      // Scroll: pin the hero briefly, rotate the sculpture and fill the headline.
      // Built only after the web font is in, so the pin and "fits" check use final text metrics.
      const mm = gsap.matchMedia()
      const fontsReady = document.fonts?.ready ?? Promise.resolve()
      fontsReady.then(() => {
        // StrictMode mounts twice: the discarded first mount must not add a second pin
        if (cancelled || !root.current) return
        ctx.add(() => setupScroll(mm))
        ScrollTrigger.refresh()
      })
    }, root)

    function setupScroll(mm) {
      mm.add(
        {
          desktop: '(min-width: 992px)',
          mobile: '(max-width: 991px)',
        },
        (c) => {
          // Only pin when the whole hero fits on screen; otherwise let it scroll
          // naturally so the CTAs are never held below the fold.
          const fits = root.current.offsetHeight <= window.innerHeight + 2
          const distance = c.conditions.desktop ? '+=70%' : '+=45%'
          const st = gsap.timeline({
            scrollTrigger: {
              trigger: root.current,
              start: 'top top',
              end: fits ? distance : 'bottom top',
              pin: fits,
              scrub: 0.9,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                motion.scroll = self.progress
              },
            },
          })
          // Resting fills keep the reference's tonal fade but stay readable on navy
          st.fromTo(
            '[data-hero-line="2"]',
            { '--fill': 0.72 },
            { '--fill': 1, ease: 'none', duration: 0.6 },
            0,
          )
            .fromTo(
              '[data-hero-line="3"]',
              { '--fill': 0.6 },
              { '--fill': 1, ease: 'none', duration: 0.6 },
              0.25,
            )
            .to('[data-hero-title]', { yPercent: -6, ease: 'none', duration: 1 }, 0)
            .to('[data-hero-side]', { y: -24, autoAlpha: 0.8, ease: 'none', duration: 1 }, 0)
            .to('[data-hero-ctas]', { y: -14, ease: 'none', duration: 1 }, 0)
          return () => {
            motion.scroll = 0
          }
        },
      )
    }

    ScrollTrigger.config({ ignoreMobileResize: true })
    return () => {
      cancelled = true
      ctx.revert()
    }
  }, [])

  // Pointer parallax (fine pointers only; restrained)
  useEffect(() => {
    if (reducedMotion() || !window.matchMedia('(pointer: fine)').matches) return
    const onMove = (e) => {
      motion.pointerX = (e.clientX / window.innerWidth) * 2 - 1
      motion.pointerY = (e.clientY / window.innerHeight) * 2 - 1
    }
    const onLeave = () => {
      motion.pointerX = 0
      motion.pointerY = 0
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return (
    <section id="top" ref={root} className="hero" aria-labelledby="hero-title">
      {/* Atmosphere */}
      <div className="hero__bg" aria-hidden="true">
        <div className="hero__glow hero__glow--a" />
        <div className="hero__glow hero__glow--b" />
        <div className="hero__grain" />
      </div>

      {/* 3D visual */}
      <div className="hero__visual" aria-hidden="true">
        {(scene === 'live' || scene === 'ready') && (
          <Suspense fallback={null}>
            <HeroScene
              onReady={() => setScene((s) => (s === 'live' ? 'ready' : s))}
              onDegrade={() => setScene('static')}
            />
          </Suspense>
        )}
      </div>

      {/* Architectural frame (reference grid lines + corner dots) */}
      <div className="hero__frame" data-hero-frame aria-hidden="true">
        <span className="hero__rule hero__rule--top" />
        <span className="hero__rule hero__rule--mid" />
        <span className="hero__rule hero__rule--col" />
        <span className="hero__dot hero__dot--tl" data-hero-dot />
        <span className="hero__dot hero__dot--tr" data-hero-dot />
        <span className="hero__dot hero__dot--ml" data-hero-dot />
        <span className="hero__dot hero__dot--mr" data-hero-dot />
      </div>

      <div className="hero__content">
        <div className="hero__side" data-hero-side>
          <p className="eyebrow" data-hero-eyebrow>
            <span className="eyebrow__mark" aria-hidden="true" />
            Strategy &amp; Transformation Advisory
          </p>
          <p className="hero__copy" data-hero-copy>
            Helping insurance, reinsurance, and financial-services organizations translate strategy
            into measurable operational results.
          </p>
        </div>

        {/* Stage: the box the 3D sculpture (and its static fallback) is fitted into */}
        <div className="hero__stage" data-hero-stage aria-hidden="true">
          <HeroFallback visible={scene !== 'ready'} />
        </div>

        <h1 id="hero-title" className="hero__title" data-hero-title>
          <span className="hero__line-wrap">
            <span className="hero__line" data-hero-line="1">
              Turning Strategy
            </span>
          </span>{' '}
          <span className="hero__line-wrap">
            <span className="hero__line" data-hero-line="2">
              Into
            </span>
          </span>{' '}
          <span className="hero__line-wrap hero__line-wrap--indent">
            <span className="hero__line" data-hero-line="3">
              Execution.
            </span>
          </span>
        </h1>

        <div className="hero__ctas" data-hero-ctas>
          <a
            href="#expertise"
            className="btn-primary"
            data-hero-cta
            onClick={(e) => handleAnchorClick(e, '#expertise')}
          >
            <span className="btn-primary__label">Explore Our Expertise</span>
            <span className="btn-primary__icon" aria-hidden="true">
              <ArrowIcon />
            </span>
          </a>
          <a href={CONTACT_HREF} className="btn-secondary" data-hero-cta>
            Contact Us
          </a>
        </div>
      </div>
    </section>
  )
}
