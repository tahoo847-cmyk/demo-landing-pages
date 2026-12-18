import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { hasWebGL, waitForFonts } from '../motion'
import { engineMotion, renderEngine } from '../scene/engine/engineMotion'

const IntelligenceEngine = lazy(() => import('../scene/engine/IntelligenceEngine'))

if (import.meta.env.DEV && typeof window !== 'undefined') window.__engine = engineMotion // scripts/validate-intelligence.mjs

const CAPS = [
  {
    n: '01',
    title: 'Operational Intelligence',
    text: 'Improve visibility into business performance, operational processes, and management priorities.',
  },
  {
    n: '02',
    title: 'Analytics & AI Enablement',
    text: 'Use data analytics, automation, and AI to support better decisions and greater operational efficiency.',
  },
  {
    n: '03',
    title: 'Performance Management',
    text: 'Strengthen reporting, accountability, and performance measurement to support sustainable business improvement.',
  },
]
// pinned narrative: which capability is active per scroll progress
const ACTIVE_AT = [0, 0.34, 0.66]
const STATE_LABEL = ['Complex information', 'Structured intelligence', 'Decision enablement']

export default function IntelligenceSection({ reduced }) {
  const root = useRef(null)
  const [mount3d, setMount3d] = useState(false)
  const [webgl, setWebgl] = useState(() => hasWebGL())

  useEffect(() => {
    const io = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && setMount3d(true), { rootMargin: '120% 0px' })
    io.observe(root.current)
    return () => io.disconnect()
  }, [])

  useLayoutEffect(() => {
    let cancelled = false
    const cleanups = []
    const ctx = gsap.context(() => {}, root)

    waitForFonts().then(() => {
      if (cancelled) return
      ctx.add(() => {
        const q = gsap.utils.selector(root)
        const section = root.current
        const caps = q('.ie-cap')
        const states = q('.ie-state-label')

        // pointer parallax for the engine camera (only while on screen)
        const onMove = (e) => {
          const r = section.getBoundingClientRect()
          if (r.bottom < 0 || r.top > innerHeight) return
          engineMotion.pointer.x = (e.clientX / innerWidth) * 2 - 1
          engineMotion.pointer.y = -((e.clientY / innerHeight) * 2 - 1)
          renderEngine()
        }
        addEventListener('pointermove', onMove, { passive: true })
        cleanups.push(() => removeEventListener('pointermove', onMove))

        if (reduced) {
          engineMotion.enter = 1
          engineMotion.p = 1
          gsap.set(caps, { '--on': 1 })
          renderEngine()
          return
        }

        // ---------- introduction (as the section arrives) ----------
        const enter = { v: 0 }
        gsap
          .timeline({
            defaults: { ease: 'power3.out' },
            scrollTrigger: { trigger: section, start: 'top 85%', end: 'top top', scrub: 0.8 },
            onUpdate: () => {
              engineMotion.enter = enter.v
              renderEngine()
            },
          })
          .fromTo(q('.ie-eyebrow'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3 }, 0.05)
          .fromTo(q('.ie-hl'), { yPercent: 118 }, { yPercent: 0, duration: 0.45, stagger: 0.1 }, 0.12)
          .fromTo(q('.ie-lede'), { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.35 }, 0.42)
          .fromTo(caps, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.3, stagger: 0.06 }, 0.55)
          .fromTo(q('.ie-glow'), { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'none' }, 0.2)
          .to(enter, { v: 1, duration: 0.8, ease: 'power2.out' }, 0.15)

        // ---------- pinned narrative: three transformation states ----------
        const st = { p: 0 }
        const seq = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 1 },
          onUpdate: () => {
            engineMotion.p = st.p
            renderEngine()
            const a = st.p >= ACTIVE_AT[2] ? 2 : st.p >= ACTIVE_AT[1] ? 1 : 0
            states.forEach((s, i) => s.classList.toggle('is-on', i === a))
          },
        })
        seq.to(st, { p: 1, duration: 1 }, 0)
        // capability emphasis follows the state (crossfaded, no layout change)
        caps.forEach((c, i) => {
          if (i === 0) seq.fromTo(c, { '--on': 1 }, { '--on': 1, duration: 0.001 }, 0)
          else seq.fromTo(c, { '--on': 0 }, { '--on': 1, duration: 0.06, ease: 'power2.inOut' }, ACTIVE_AT[i] - 0.03)
          if (i < 2) seq.to(c, { '--on': 0, duration: 0.06, ease: 'power2.inOut' }, ACTIVE_AT[i + 1] - 0.03)
        })
        seq
          .fromTo(q('.ie-close-line'), { yPercent: 118 }, { yPercent: 0, duration: 0.08, stagger: 0.04, ease: 'power3.out' }, 0.8)
          .fromTo(q('.ie-close-rule'), { scaleX: 0 }, { scaleX: 1, duration: 0.1, ease: 'power2.inOut' }, 0.78)
          // exit: everything settles; capabilities return to an even, calm state
          .to(caps, { '--on': 1, duration: 0.05 }, 0.95)

        ScrollTrigger.refresh()
      })
    })

    return () => {
      cancelled = true
      cleanups.forEach((f) => f())
      ctx.revert()
      engineMotion.enter = 0
      engineMotion.p = 0
    }
  }, [reduced])

  return (
    <section ref={root} className="ie-scroll" id="intelligence" aria-labelledby="ie-title">
      <div className="ie-stage">
        <div className="ie-bg" aria-hidden="true">
          <div className="ie-glow" />
        </div>

        <div className="ie-copy">
          <p className="ie-eyebrow">Data, Analytics &amp; AI</p>
          <h2 id="ie-title" className="ie-title" aria-label="Intelligence That Drives Better Decisions.">
            <span className="ie-mask" aria-hidden="true">
              <span className="ie-hl">Intelligence That</span>
            </span>
            <span className="ie-mask" aria-hidden="true">
              <span className="ie-hl">Drives Better</span>
            </span>
            <span className="ie-mask" aria-hidden="true">
              <span className="ie-hl">
                <em>Decisions.</em>
              </span>
            </span>
          </h2>
          <p className="ie-lede">
            SCAS Advisory helps insurance, reinsurance, and financial-services organizations turn complex data into
            actionable intelligence through analytics, automation, and AI-enabled transformation.
          </p>

          <ol className="ie-caps">
            {CAPS.map((c) => (
              <li key={c.n} className="ie-cap">
                <span className="ie-cap-num">{c.n}</span>
                <div>
                  <h3 className="ie-cap-title">{c.title}</h3>
                  <p className="ie-cap-text">{c.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="ie-visual" aria-hidden="true">
          {webgl ? (
            mount3d && (
              <Suspense fallback={null}>
                <IntelligenceEngine onFail={() => setWebgl(false)} />
              </Suspense>
            )
          ) : (
            <div className="ie-fallback" />
          )}
          <div className="ie-states">
            {STATE_LABEL.map((s, i) => (
              <span key={s} className={`ie-state-label${i === 0 ? ' is-on' : ''}`}>
                <i />
                {s}
              </span>
            ))}
          </div>
          <p className="ie-close" aria-label="From Information to Intelligence. From Intelligence to Impact.">
            <span className="ie-close-rule" />
            <span className="ie-mask" aria-hidden="true">
              <span className="ie-close-line">From Information to Intelligence.</span>
            </span>
            <span className="ie-mask" aria-hidden="true">
              <span className="ie-close-line">
                From Intelligence to <em>Impact.</em>
              </span>
            </span>
          </p>
        </div>
      </div>
    </section>
  )
}
