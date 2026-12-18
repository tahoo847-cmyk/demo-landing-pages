import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motion, requestRender, requestGapRender, prefersReducedMotion, hasWebGL } from './motion'
import { waitForFonts } from './fonts'
import Background from './components/Background'
import Nav from './components/Nav'
import HeroCopy from './components/HeroCopy'
import GapSection from './components/GapSection'

gsap.registerPlugin(ScrollTrigger)
if (import.meta.env.DEV) {
  // inspected by scripts/validate*.mjs
  window.ScrollTrigger = ScrollTrigger
  window.__scasMotion = motion
}

const Scene = lazy(() => import('./scene/Scene'))

const CONTACT_MAIL = 'mailto:info@scasadvisory.com'
const PILLARS = [
  { n: '01', label: 'Strategy' },
  { n: '02', label: 'Transformation' },
  { n: '03', label: 'Governance' },
  { n: '04', label: 'Execution' },
]

// The hero story spans (hero height − 2 viewports); the final viewport of the
// hero wrapper is the runway where Section 02 slides over the pinned hero.
const storyLength = (heroEl) => Math.max(1, heroEl.offsetHeight - 2 * window.innerHeight)

export default function App() {
  const root = useRef(null)
  const [reduced] = useState(prefersReducedMotion)
  const [webgl, setWebgl] = useState(() => hasWebGL())
  const [gapWebgl, setGapWebgl] = useState(webgl)
  const [sceneReady, setSceneReady] = useState(false)
  const labelEls = useRef([])

  motion.reduced = reduced

  // Navigation: scroll to a section when it exists. Stage 01 has only the
  // hero, so missing sections fall back to sensible in-hero targets.
  const scrollToStoryEnd = () => {
    const el = root.current?.querySelector('.hero-scroll')
    if (!el) return
    const top = reduced ? 0 : el.offsetTop + storyLength(el)
    window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' })
  }
  const navigate = (id) => (e) => {
    const target = document.getElementById(id)
    if (target) {
      e.preventDefault()
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
      return
    }
    if (id === 'contact') return // falls through to mailto href
    e.preventDefault()
    if (id === 'about') window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
    else scrollToStoryEnd() // expertise / approach → the four pillars
  }

  useLayoutEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)

    let cancelled = false
    const ctx = gsap.context(() => {}, root)

    // ---- pointer → parallax target (scene damps toward it)
    const onMove = (e) => {
      motion.pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      motion.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1)
      requestRender()
      requestGapRender()
    }
    const onLeave = () => {
      motion.pointer.x = 0
      motion.pointer.y = 0
      requestRender()
      requestGapRender()
    }
    if (!reduced) {
      window.addEventListener('pointermove', onMove, { passive: true })
      document.documentElement.addEventListener('pointerleave', onLeave)
      window.addEventListener('blur', onLeave)
    }

    waitForFonts().then(() => {
      if (cancelled) return
      ctx.add(() => {
        const q = gsap.utils.selector(root)

        if (reduced) {
          root.current.classList.remove('preintro')
          motion.intro = [1, 1, 1, 1]
          motion.light = 1
          gsap.set(q('[data-intro]'), { opacity: 1 })
          requestRender()
          return
        }

        // ---------------- Cinematic intro ----------------
        const bars = [0, 1, 2, 3].map(() => ({ v: 0 }))
        const tl = gsap.timeline({
          defaults: { ease: 'power3.out' },
          onUpdate: requestRender,
          onComplete: () => {
            gsap.set(q('.headline .word'), { clearProps: 'filter,willChange' })
            root.current?.classList.remove('preintro')
          },
        })

        // 0–1s: background, grid, navbar
        tl.fromTo(q('.bg'), { opacity: 0 }, { opacity: 1, duration: 1.1, ease: 'power2.out' }, 0)
          .fromTo(q('.bg-grid'), { opacity: 0 }, { opacity: 0.55, duration: 1.4, ease: 'power1.out' }, 0.25)
          .fromTo(q('.nav [data-intro]'), { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.07 }, 0.2)

          // 1–2s: eyebrow, description, headline
          .fromTo(q('.eyebrow-line'), { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.7, ease: 'power2.inOut' }, 0.85)
          .fromTo(q('.eyebrow-text'), { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.8 }, 0.98)
          .fromTo(q('.lede'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.9 }, 1.08)
          .fromTo(
            q('.headline .word'),
            { opacity: 0, yPercent: 32, filter: 'blur(12px)' },
            { opacity: 1, yPercent: 0, filter: 'blur(0px)', duration: 1.15, stagger: 0.1, ease: 'power4.out' },
            1.2,
          )

        // 2–3s: bars arrive from different depths and lock into place
        bars.forEach((b, i) => {
          tl.to(
            b,
            {
              v: 1,
              duration: 1.55,
              ease: 'power3.inOut',
              onUpdate: () => {
                motion.intro[i] = b.v
              },
            },
            1.75 + [0, 0.22, 0.1, 0.32][i],
          )
        })

        // 3–4s: light settles, CTAs, scroll hint
        tl.to(motion, { light: 1, duration: 1.4, ease: 'power2.inOut' }, 2.75)
          .fromTo(q('.ctas [data-intro]'), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.1 }, 3.0)
          .fromTo(q('.scroll-hint'), { opacity: 0 }, { opacity: 1, duration: 0.8 }, 3.5)

        // ---------------- Scroll story ----------------
        const heroEl = q('.hero-scroll')[0]
        const story = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: heroEl,
            start: 'top top',
            end: () => `+=${storyLength(heroEl)}`,
            scrub: 1.1,
            invalidateOnRefresh: true,
          },
          onUpdate: requestRender,
        })
        story
          .to(motion, { scroll: 1, duration: 1 }, 0)
          .to(q('.scroll-hint-wrap'), { opacity: 0, duration: 0.08 }, 0)
          .to(q('.exit-a'), { opacity: 0, y: -50, duration: 0.3, ease: 'power2.in' }, 0.04)
          .to(q('.exit-b'), { opacity: 0, y: -70, duration: 0.34, ease: 'power2.in' }, 0.08)
          .to(q('.exit-c'), { opacity: 0, y: -40, duration: 0.28, ease: 'power2.in' }, 0.02)
          .to(q('.bg-arc'), { yPercent: -5, duration: 1 }, 0)
          .to(q('.bg-floor, .bg-streak'), { opacity: 0.35, duration: 0.6 }, 0.2)
          .set({}, {}, 1)

        // Pillar labels: revealed top→bottom once the bars have separated.
        // Rule draws out from the bar edge, numeral + dash fade in, title rises
        // through its mask. Fully scrubbed, so it reverses on scroll-up.
        q('.bar-label').forEach((label, i) => {
          const at = 0.6 + i * 0.07
          const el = (s) => label.querySelector(s)
          story
            .fromTo(el('.bl-rule'), { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.1, ease: 'power2.out' }, at)
            .fromTo(el('.bl-num'), { opacity: 0, x: 10 }, { opacity: 1, x: 0, duration: 0.1, ease: 'power2.out' }, at + 0.03)
            .fromTo(el('.bl-dash'), { opacity: 0 }, { opacity: 1, duration: 0.08 }, at + 0.05)
            .fromTo(
              el('.bl-title-inner'),
              { opacity: 0, yPercent: 110 },
              { opacity: 1, yPercent: 0, duration: 0.12, ease: 'power3.out' },
              at + 0.05,
            )
        })

        // ---------------- Departure → Section 02 ----------------
        // Story is complete; Section 02 slides over the pinned hero while the
        // hero recedes (scale + dim) and its camera settles.
        const gapEl = document.getElementById('execution-gap')
        gsap
          .timeline({
            defaults: { ease: 'none' },
            scrollTrigger: { trigger: gapEl, start: 'top bottom', end: 'top top', scrub: 0.8 },
            onUpdate: requestRender,
          })
          .to(motion, { depart: 1, duration: 1 }, 0)
          .to(q('.hero-stage'), { scale: 0.94, yPercent: -3, duration: 1 }, 0)
          .to(q('.hero-dim'), { opacity: 0.55, duration: 1 }, 0)

        // hero canvas stops rendering once fully covered
        ScrollTrigger.create({
          trigger: heroEl,
          start: 'top bottom',
          end: 'bottom bottom',
          onToggle: (self) => {
            motion.heroActive = self.isActive
            if (self.isActive) requestRender()
          },
        })

        ScrollTrigger.refresh()
      })
    })

    return () => {
      cancelled = true
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('blur', onLeave)
      ctx.revert()
      motion.intro = [0, 0, 0, 0]
      motion.light = 0
      motion.scroll = 0
      motion.depart = 0
      motion.heroActive = true
    }
  }, [reduced])

  return (
    <div ref={root} className={`app ${reduced ? 'reduced' : 'preintro'}`}>
      <section className="hero-scroll" aria-label="SCAS Advisory introduction">
        <div className="hero-stage">
          <Background />

          {webgl ? (
            <div className={`scene-layer${sceneReady ? ' is-ready' : ''}`} aria-hidden="true">
              <Suspense fallback={null}>
                <Scene onReady={() => setSceneReady(true)} onFail={() => setWebgl(false)} labelEls={labelEls} />
              </Suspense>
              {PILLARS.map((p, i) => (
                <div key={p.n} className="bar-anchor" ref={(el) => (labelEls.current[i] = el)}>
                  <div className="bar-label">
                    <span className="bl-num">{p.n}</span>
                    <span className="bl-dash">—</span>
                    <span className="bl-title">
                      <span className="bl-title-inner">{p.label}</span>
                    </span>
                    <span className="bl-rule" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="fallback-bars" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </div>
          )}

          <Nav onNavigate={navigate} contactHref={CONTACT_MAIL} />
          <HeroCopy onExplore={navigate('expertise')} contactHref={CONTACT_MAIL} />

          <div className="scroll-hint-wrap">
            <div className="scroll-hint" data-intro>
              <span className="track" />
              Scroll
            </div>
          </div>

          <div className="hero-dim" aria-hidden="true" />
        </div>
      </section>

      <GapSection reduced={reduced} webgl={gapWebgl} onSceneFail={() => setGapWebgl(false)} />
    </div>
  )
}
