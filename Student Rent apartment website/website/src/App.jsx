import { Component, lazy, Suspense, useCallback, useLayoutEffect, useRef, useState } from 'react'
import { useProgress } from '@react-three/drei'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { heroState } from './hero/heroState'

gsap.registerPlugin(ScrollTrigger)
if (import.meta.env.DEV) window.__hero = heroState // dev-only inspection hook
// the pinned sequence + entrance are authored from the top: don't restore a mid-sequence position on reload
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
window.scrollTo(0, 0)
const HeroCanvas = lazy(() => import('./hero/HeroCanvas'))

const LINKS = {
  property: 'https://student-cribs.com/locations/leicester/shoe-boot-factory/',
  rooms: 'https://student-cribs.com/locations/leicester/shoe-boot-factory/#districtTabs',
  contact: 'https://student-cribs.com/contact-us/',
  viewing: 'https://viewings.student-cribs.com/',
}

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    const gl = window.WebGL2RenderingContext && c.getContext('webgl2')
    gl?.getExtension('WEBGL_lose_context')?.loseContext() // release the probe context immediately
    return !!gl
  } catch {
    return false
  }
}

class CanvasBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(err) { console.warn('[hero] 3D scene unavailable, showing still image:', err?.message); this.props.onError?.() }
  render() { return this.state.failed ? null : this.props.children }
}

function Loader({ hidden }) {
  const { progress } = useProgress()
  return (
    <div className={`loader ${hidden ? 'is-hidden' : ''}`} aria-hidden={hidden}>
      <div className="loader__brand">Student Cribs</div>
      <div className="loader__bar"><span style={{ transform: `scaleX(${progress / 100})` }} /></div>
      <div className="loader__pct">{Math.round(progress)}%</div>
    </div>
  )
}

export default function App() {
  const root = useRef(null)
  const [webgl] = useState(hasWebGL)
  const [fallback, setFallback] = useState(!webgl)
  const [ready, setReady] = useState(false)
  const introPlayed = useRef(false)
  const lenisRef = useRef(null)

  const onReady = useCallback(() => setReady(true), [])
  const onError = useCallback(() => { setFallback(true); setReady(true) }, [])

  // ---------------------------------------------------------------- smooth scroll + pinned scroll timeline
  useLayoutEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const lenis = reduce ? null : new Lenis({ duration: 1.25, smoothWheel: true, wheelMultiplier: 0.9 })
    lenisRef.current = lenis
    const raf = (t) => lenis?.raf(t * 1000)
    if (lenis) {
      lenis.on('scroll', ScrollTrigger.update)
      gsap.ticker.add(raf)
      gsap.ticker.lagSmoothing(0)
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          // one pin for the whole continuous shot: hero (first half) + Stage 2 (second half)
          end: '+=680%',
          pin: '.hero__stage',
          scrub: reduce ? true : 1.1,
          invalidateOnRefresh: true,
          onUpdate: (self) => { heroState.velocity = self.getVelocity() },
        },
      })
      // The ONLY writer of camera progress (CameraRig reads heroState.scroll every frame)
      tl.fromTo(heroState, { scroll: 0 }, { scroll: 1, duration: 1 }, 0)

      // ---------------- hero layer (unchanged design; timings scaled into the first half: H = 0.5)
      const H = 0.5
      tl.fromTo('.js-scroll-headline', { yPercent: 0, opacity: 1 }, { yPercent: -38, opacity: 0, duration: 0.34 * H }, 0.06 * H)
      tl.fromTo('.js-scroll-meta', { y: 0, opacity: 1 }, { y: -70, opacity: 0, duration: 0.22 * H }, 0.03 * H)
      tl.fromTo('.js-scroll-bottom', { y: 0, opacity: 1 }, { y: 50, opacity: 0, duration: 0.2 * H }, 0.02 * H)
      tl.fromTo('.js-scroll-cue', { opacity: 1 }, { opacity: 0, duration: 0.06 * H }, 0)
      // sky drifts slower than the scene (background parallax), across the whole shot
      tl.fromTo('.sky', { yPercent: 0 }, { yPercent: 9, duration: 1 }, 0)
      tl.fromTo('.vignette', { opacity: 0.35 }, { opacity: 0.8, duration: 0.4 * H }, 0.6 * H)
      tl.fromTo('.rail__fill', { scaleY: 0 }, { scaleY: 1, duration: 1 }, 0)

      // ---------------- Stage 2 "Discover Your New Home" (second half, 0.5 → 1.0)
      const S = (f) => 0.5 + f * 0.5   // Stage-2-local progress -> global timeline position
      tl.fromTo('.s2-scrim', { opacity: 0 }, { opacity: 1, duration: 0.1 }, S(0.0))
      // 0-25%: section label (masked)
      // (y: 0 is explicit: GSAP would otherwise keep the CSS start offset as a pixel y)
      tl.fromTo('.s2-label .mask > span', { y: 0, yPercent: 110 }, { y: 0, yPercent: 0, duration: 0.06, ease: 'power2.out' }, S(0.06))
      tl.fromTo('.s2-label .rule', { scaleX: 0 }, { scaleX: 1, duration: 0.08, ease: 'power2.out' }, S(0.08))
      // 25-50%: main heading, line-by-line masked reveal
      tl.fromTo('.s2-heading .line > span', { y: 0, yPercent: 108 }, { y: 0, yPercent: 0, duration: 0.07, ease: 'power3.out', stagger: 0.025 }, S(0.27))
      // 50-75%: secondary label + supporting copy
      tl.fromTo('.s2-sub .mask > span', { y: 0, yPercent: 110 }, { y: 0, yPercent: 0, duration: 0.05, ease: 'power2.out' }, S(0.52))
      tl.fromTo('.s2-copy', { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.07, ease: 'power2.out' }, S(0.56))
      // 75-100%: CTA
      tl.fromTo('.s2-cta', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.06, ease: 'power2.out' }, S(0.82))
      // layered parallax: each layer travels a different distance over Stage 2 (depth separation)
      tl.fromTo('.s2-layer--label', { y: 60 }, { y: -30, duration: 0.5 }, S(0))
      tl.fromTo('.s2-layer--heading', { y: 120 }, { y: -40, duration: 0.5 }, S(0))
      tl.fromTo('.s2-layer--copy', { y: 60 }, { y: -20, duration: 0.5 }, S(0))
      tl.fromTo('.s2-index', { opacity: 0 }, { opacity: 1, duration: 0.06 }, S(0.04))

      // keep the sequence PROGRESS (not the pixel offset) across resizes, so the camera never jumps
      const st = tl.scrollTrigger
      let saved = null
      const onRefreshInit = () => { saved = st.progress }
      const onRefresh = () => {
        if (saved == null) return
        const y = st.start + saved * (st.end - st.start)
        saved = null
        if (Math.abs(window.scrollY - y) < 2) return
        if (lenis) lenis.scrollTo(y, { immediate: true, force: true })
        else window.scrollTo(0, y)
        tl.progress(st.progress) // snap the scrub to the restored position (no catch-up sweep)
      }
      ScrollTrigger.addEventListener('refreshInit', onRefreshInit)
      ScrollTrigger.addEventListener('refresh', onRefresh)
      return () => {
        ScrollTrigger.removeEventListener('refreshInit', onRefreshInit)
        ScrollTrigger.removeEventListener('refresh', onRefresh)
      }
    }, root)

    const onResize = () => ScrollTrigger.refresh()
    window.addEventListener('orientationchange', onResize)
    return () => {
      window.removeEventListener('orientationchange', onResize)
      ctx.revert()
      if (lenis) { gsap.ticker.remove(raf); lenis.destroy() }
    }
  }, [])

  // ---------------------------------------------------------------- pointer (normalised, consumed by camera + CSS)
  useLayoutEffect(() => {
    const el = root.current
    let x = 0, y = 0
    const onMove = (e) => {
      heroState.pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      heroState.pointer.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    const onLeave = () => { heroState.pointer.x = 0; heroState.pointer.y = 0 }
    const tick = () => {
      const calm = 1 - Math.min(Math.abs(heroState.velocity) / 1800, 0.85)
      x += (heroState.pointer.x * calm - x) * 0.06
      y += (heroState.pointer.y * calm - y) * 0.06
      el.style.setProperty('--px', x.toFixed(4))
      el.style.setProperty('--py', y.toFixed(4))
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    gsap.ticker.add(tick)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
      gsap.ticker.remove(tick)
    }
  }, [])

  // ---------------------------------------------------------------- entrance sequence (once, after the scene is ready)
  useLayoutEffect(() => {
    // (no "played once" guard: React StrictMode mounts effects twice in dev and the cleanup
    //  reverts the first run, so the effect must be able to run again cleanly)
    if (!ready) return
    introPlayed.current = true
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // the entrance is authored at the top of the sequence
    if (lenisRef.current) lenisRef.current.scrollTo(0, { immediate: true, force: true })
    else window.scrollTo(0, 0)
    ScrollTrigger.refresh()
    const ctx = gsap.context(() => {
      if (reduce) {
        heroState.intro = 1
        gsap.set('.js-intro, .js-intro-nav, .js-intro-late', { opacity: 1, y: 0 })
        gsap.set('.headline .line > span', { y: 0, yPercent: 0 })
        gsap.set('.loader', { autoAlpha: 0 })
        return
      }
      const tl = gsap.timeline()
      tl.to('.loader', { autoAlpha: 0, duration: 0.9, ease: 'power2.out' }, 0)
        .fromTo('.sky', { opacity: 0 }, { opacity: 1, duration: 1.6, ease: 'power1.out' }, 0)
        .fromTo('.hero__canvas-wrap', { opacity: 0 }, { opacity: 1, duration: 2.0, ease: 'power1.out' }, 0.15)
        .fromTo(heroState, { intro: 0 }, { intro: 1, duration: 4.2, ease: 'power3.out' }, 0.15)
        .fromTo('.headline .line > span', { y: 0, yPercent: 105 }, { y: 0, yPercent: 0, duration: 1.7, ease: 'expo.out', stagger: 0.14 }, 1.35)
        .fromTo('.js-intro-nav', { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', stagger: 0.06 }, 1.6)
        .fromTo('.js-intro', { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out', stagger: 0.08 }, 2.0)
        .fromTo('.js-intro-late', { opacity: 0 }, { opacity: 1, duration: 1.2, ease: 'power1.out' }, 2.8)
    }, root)
    return () => ctx.revert()
  }, [ready])

  return (
    <main ref={root} className={`page ${fallback ? 'is-fallback' : ''}`}>
      <section className="hero" aria-label="The Shoe & Boot Factory, Leicester">
        <div className="hero__stage">
          <div className="sky" aria-hidden="true">
            <div className="sky__sun" />
          </div>
          {fallback && <img className="hero__still" src="/images/hero-fallback.jpg" alt="Concept visualisation of a red-brick student residence with curved balconies" />}

          {/* headline sits BEHIND the transparent WebGL canvas: the building physically overlaps it */}
          <div className="headline-wrap parallax-slow">
            <h1 className="headline js-scroll-headline">
              <span className="line"><span>Your space.</span></span>
              <span className="line"><span>Your student</span></span>
              <span className="line line--accent"><span>life.</span></span>
            </h1>
          </div>

          {!fallback && (
            <div className="hero__canvas-wrap">
              <CanvasBoundary onError={onError}>
                <Suspense fallback={null}>
                  <HeroCanvas onReady={onReady} onError={onError} />
                </Suspense>
              </CanvasBoundary>
            </div>
          )}
          <div className="vignette" aria-hidden="true" />

          <header className="nav">
            <a className="brand js-intro-nav" href={LINKS.property} aria-label="Student Cribs – The Shoe & Boot Factory">
              <span className="brand__mark">SC</span>
              <span className="brand__name">Student Cribs</span>
            </a>
            <nav className="nav__links" aria-label="Primary">
              <a className="js-intro-nav" href={LINKS.rooms}>Rooms</a>
              <a className="js-intro-nav" href={LINKS.property}>The Property</a>
              <a className="js-intro-nav" href={LINKS.contact}>Contact</a>
              <a className="btn btn--ghost btn--sm js-intro-nav" href={LINKS.viewing} target="_blank" rel="noopener">Book a Viewing</a>
            </nav>
          </header>

          <div className="meta-wrap parallax-mid">
            <div className="meta js-scroll-meta">
              <p className="eyebrow js-intro">The Shoe &amp; Boot Factory</p>
              <p className="location js-intro"><span className="dot" />Leicester, United Kingdom</p>
            </div>
          </div>

          <div className="bottom-wrap parallax-fast">
            <div className="bottom js-scroll-bottom">
              <p className="lede js-intro">Discover student living designed around you.</p>
              <div className="ctas js-intro">
                <a className="btn btn--solid" href={LINKS.property}>Explore the Property<span className="btn__arrow" aria-hidden="true">→</span></a>
                <a className="btn btn--ghost" href={LINKS.viewing} target="_blank" rel="noopener">Book a Viewing</a>
              </div>
            </div>
          </div>

          {/* ---------------- Stage 2: Discover Your New Home (same pinned stage, same canvas) */}
          <div className="s2-scrim" aria-hidden="true" />
          <section className="s2" aria-labelledby="s2-heading">
            <div className="s2-layer s2-layer--label parallax-fast">
              <p className="s2-label">
                <span className="rule" aria-hidden="true" />
                <span className="mask"><span>The Shoe &amp; Boot Factory</span></span>
              </p>
            </div>
            <div className="s2-layer s2-layer--heading parallax-slow">
              <h2 id="s2-heading" className="s2-heading">
                <span className="line"><span>A place</span></span>
                <span className="line"><span>to call</span></span>
                <span className="line line--accent"><span>yours.</span></span>
              </h2>
            </div>
            <div className="s2-layer s2-layer--copy parallax-mid">
              <p className="s2-sub"><span className="mask"><span>Student living in Leicester</span></span></p>
              <p className="s2-copy">
                Discover student accommodation in the heart of Leicester, with spaces designed for studying,
                relaxing and making the most of university life.
              </p>
              <div className="s2-cta">
                <a className="btn btn--solid" href={LINKS.property}>Explore the Property<span className="btn__arrow" aria-hidden="true">→</span></a>
              </div>
            </div>
            <p className="s2-index" aria-hidden="true"><span>02</span>Discover your new home</p>
          </section>

          <div className="scroll-cue js-scroll-cue">
            <div className="js-intro-late scroll-cue__inner">
              <span>Scroll to explore</span>
              <span className="scroll-cue__line" aria-hidden="true"><i /></span>
            </div>
          </div>

          <div className="rail js-intro-late" aria-hidden="true"><span className="rail__fill" /></div>

          <p className="caption js-intro-late">Architectural concept visualisation · not an exact representation of the property</p>

          {!fallback && <Loader hidden={ready} />}
        </div>
      </section>
    </main>
  )
}
