import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motion, requestRender, prefersReducedMotion, hasWebGL, waitForFonts } from './motion'
import Nav from './components/Nav'
import HeroCopy from './components/HeroCopy'
import Atmosphere from './components/Atmosphere'
import { MODEL_CREDIT } from './model'
import PillarsSection from './components/PillarsSection'
import ExpertiseSection from './components/ExpertiseSection'
import IntelligenceSection from './components/IntelligenceSection'
import GovernanceSection from './components/GovernanceSection'
import IndustriesSection from './components/IndustriesSection'
import LeadershipSection from './components/LeadershipSection'
import ConsultationSection from './components/ConsultationSection'

gsap.registerPlugin(ScrollTrigger)
if (import.meta.env.DEV) {
  window.ScrollTrigger = ScrollTrigger
  window.__scasMotion = motion
}

const Scene = lazy(() => import('./scene/Scene'))

export default function App() {
  const root = useRef(null)
  const [reduced] = useState(prefersReducedMotion)
  const [webgl, setWebgl] = useState(() => hasWebGL())
  const [ready, setReady] = useState(false)
  motion.reduced = reduced

  // "Explore Our Expertise": the expertise section is not built yet, so the
  // CTA plays the hero's scroll story to its closing frame.
  const onExplore = (e) => {
    e.preventDefault()
    const el = root.current?.querySelector('.hero-scroll')
    if (!el) return
    window.scrollTo({ top: el.offsetTop + el.offsetHeight - window.innerHeight, behavior: reduced ? 'auto' : 'smooth' })
  }

  // Stage 04 shared correction: pause hero re-renders while it is off screen
  useEffect(() => {
    const el = root.current?.querySelector('.hero-scroll')
    if (!el) return
    const io = new IntersectionObserver(([e]) => {
      motion.heroVisible = e.isIntersecting
      if (e.isIntersecting) requestRender()
    })
    io.observe(el)
    return () => {
      io.disconnect()
      motion.heroVisible = true
    }
  }, [])

  useLayoutEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    let cancelled = false
    let cleanupPointer = () => {}
    const ctx = gsap.context(() => {}, root)

    waitForFonts().then(() => {
      if (cancelled) return
      ctx.add(() => {
        const q = gsap.utils.selector(root)

        if (reduced) {
          root.current.classList.remove('preintro')
          motion.intro = 1
          motion.light = 1
          gsap.set(q('.arc-line, .arc-glow'), { strokeDashoffset: 0 })
          requestRender()
          return
        }

        // ---------- pointer parallax ----------
        const layers = q('[data-depth]').map((el) => ({
          k: parseFloat(el.dataset.depth),
          x: gsap.quickTo(el, 'x', { duration: 1.2, ease: 'power3.out' }),
          y: gsap.quickTo(el, 'y', { duration: 1.2, ease: 'power3.out' }),
        }))
        const onMove = (e) => {
          const nx = (e.clientX / innerWidth) * 2 - 1
          const ny = (e.clientY / innerHeight) * 2 - 1
          motion.pointer.x = nx
          motion.pointer.y = -ny
          layers.forEach((l) => {
            l.x(-nx * 18 * l.k)
            l.y(-ny * 10 * l.k)
          })
          requestRender()
        }
        const onLeave = () => {
          motion.pointer.x = 0
          motion.pointer.y = 0
          layers.forEach((l) => {
            l.x(0)
            l.y(0)
          })
          requestRender()
        }
        window.addEventListener('pointermove', onMove, { passive: true })
        document.documentElement.addEventListener('pointerleave', onLeave)
        window.addEventListener('blur', onLeave)
        cleanupPointer = () => {
          window.removeEventListener('pointermove', onMove)
          document.documentElement.removeEventListener('pointerleave', onLeave)
          window.removeEventListener('blur', onLeave)
        }

        // ---------- cinematic entrance ----------
        const intro = { v: 0 }
        gsap
          .timeline({
            defaults: { ease: 'power3.out' },
            onUpdate: requestRender,
            onComplete: () => root.current?.classList.remove('preintro'),
          })
          .fromTo(q('.atmo'), { opacity: 0 }, { opacity: 1, duration: 1.4, ease: 'power2.out' }, 0)
          .fromTo(q('.arc-line, .arc-glow'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2.4, ease: 'power2.inOut' }, 0.2)
          .fromTo(q('.arc-fill'), { opacity: 0 }, { opacity: 1, duration: 2 }, 0.6)
          .fromTo(q('.nav [data-intro]'), { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.06 }, 0.3)
          .fromTo(q('.eyebrow'), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.8 }, 0.75)
          // y:0 clears the CSS pre-hide offset so only yPercent drives the reveal
          .fromTo(q('.hl-line'), { y: 0, yPercent: 115 }, { y: 0, yPercent: 0, duration: 1.15, stagger: 0.14, ease: 'power4.out' }, 0.9)
          .fromTo(q('.lede'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.9 }, 1.35)
          .fromTo(q('.cta'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.8 }, 1.6)
          .to(intro, { v: 1, duration: 2.6, ease: 'power2.inOut', onUpdate: () => (motion.intro = intro.v) }, 0.35)
          .to(motion, { light: 1, duration: 2.2, ease: 'power2.inOut' }, 1.2)
          .fromTo(q('.scene-layer'), { opacity: 0 }, { opacity: 1, duration: 1.6, ease: 'power2.out' }, 0.4)

        // ---------- scroll story (scrubbed) ----------
        gsap
          .timeline({
            defaults: { ease: 'none' },
            scrollTrigger: { trigger: q('.hero-scroll')[0], start: 'top top', end: 'bottom bottom', scrub: 1 },
            onUpdate: requestRender,
          })
          .to(motion, { scroll: 1, duration: 1 }, 0)
          .to(q('.copy'), { opacity: 0, y: -60, duration: 0.38, ease: 'power2.in' }, 0.04)
          .to(q('.atmo-arc'), { yPercent: -6, scale: 1.06, transformOrigin: '70% 40%', duration: 1 }, 0)
          .fromTo(q('.closing-veil'), { opacity: 0 }, { opacity: 1, duration: 0.45 }, 0.55)

        ScrollTrigger.refresh()
      })
    })

    return () => {
      cancelled = true
      cleanupPointer()
      ctx.revert()
      motion.intro = 0
      motion.light = 0
      motion.scroll = 0
    }
  }, [reduced])

  return (
    <div ref={root} id="top" className={`app ${reduced ? 'reduced' : 'preintro'}`}>
      <section className="hero-scroll" aria-label="SCAS Advisory introduction">
        <div className="stage">
          <Atmosphere />
          {webgl ? (
            <div className="scene-layer" data-ready={ready} aria-hidden="true">
              <Suspense fallback={null}>
                <Scene onReady={() => setReady(true)} onFail={() => setWebgl(false)} />
              </Suspense>
            </div>
          ) : (
            <div className="fallback-still" aria-hidden="true" />
          )}
          <div className="water-fade" aria-hidden="true" />
          <Nav />
          <HeroCopy onExplore={onExplore} />
          <div className="closing-veil" aria-hidden="true" />
          {/* CC BY 4.0 attribution for the 3D model (required) */}
          <p className="model-credit">
            3D model:{' '}
            <a href={MODEL_CREDIT.source} target="_blank" rel="noopener noreferrer">
              “{MODEL_CREDIT.title}”
            </a>{' '}
            by {MODEL_CREDIT.author} ·{' '}
            <a href={MODEL_CREDIT.licenseUrl} target="_blank" rel="noopener noreferrer">
              {MODEL_CREDIT.license}
            </a>
          </p>
        </div>
      </section>

      <PillarsSection reduced={reduced} />
      <ExpertiseSection reduced={reduced} />
      <IntelligenceSection reduced={reduced} />
      <GovernanceSection reduced={reduced} />
      <IndustriesSection reduced={reduced} />
      <LeadershipSection reduced={reduced} />
      <ConsultationSection reduced={reduced} />
    </div>
  )
}
