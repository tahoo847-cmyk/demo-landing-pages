import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { gapMotion, requestGapRender } from '../motion'
import { waitForFonts } from '../fonts'

const GapScene = lazy(() => import('../scene/GapScene'))

const CHALLENGES = [
  { n: '01', title: 'Disconnected Operations' },
  { n: '02', title: 'Fragmented Accountability' },
  { n: '03', title: 'Data Without Decisions' },
  { n: '04', title: 'Regulatory Complexity' },
]

// Scroll map for the pinned challenge sequence (0..1 of the sticky distance)
const STEP_START = 0.06
const STEP_LEN = 0.19
const RESOLVE_AT = STEP_START + STEP_LEN * 4 // 0.82

export default function GapSection({ reduced, webgl, onSceneFail }) {
  const root = useRef(null)
  const tagEls = useRef([])
  const counterRef = useRef(null)
  const [mountScene, setMountScene] = useState(false)
  const [sceneReady, setSceneReady] = useState(false)

  // Mount the second WebGL scene only as the section approaches.
  useEffect(() => {
    if (!webgl) return
    const io = new IntersectionObserver(
      (entries) => entries.some((e) => e.isIntersecting) && setMountScene(true),
      { rootMargin: '150% 0px' },
    )
    io.observe(root.current)
    return () => io.disconnect()
  }, [webgl])

  useEffect(() => {
    if (sceneReady) {
      requestGapRender()
      ScrollTrigger.refresh()
    }
  }, [sceneReady])

  useLayoutEffect(() => {
    let cancelled = false
    const ctx = gsap.context(() => {}, root)

    waitForFonts().then(() => {
      if (cancelled) return
      ctx.add(() => {
        const q = gsap.utils.selector(root)
        const section = root.current
        const u = () => Math.min(window.innerWidth / 100, (window.innerHeight * 1.7778) / 100)

        // canvas renders only while the section is on screen
        ScrollTrigger.create({
          trigger: section,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: (self) => {
            gapMotion.active = self.isActive
            if (self.isActive) requestGapRender()
          },
        })

        if (reduced) {
          gapMotion.enter = 1
          gapMotion.align = 1
          gapMotion.active = true
          requestGapRender()
          return
        }

        // ---------- B: heading reveal as the panel arrives ----------
        const enter = gsap.timeline({
          defaults: { ease: 'power3.out' },
          scrollTrigger: { trigger: section, start: 'top 82%', end: 'top 8%', scrub: 0.8 },
          onUpdate: requestGapRender,
        })
        enter
          .fromTo(q('.gap-eyebrow-line'), { scaleX: 0 }, { scaleX: 1, duration: 0.2 }, 0)
          .fromTo(q('.gap-eyebrow-text'), { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.25 }, 0.05)
          .fromTo(q('.gap-title .gl-in'), { yPercent: 110 }, { yPercent: 0, duration: 0.45, stagger: 0.12 }, 0.1)
          .fromTo(q('.gap-lede'), { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.35 }, 0.42)
          .fromTo(q('.gap-list-wrap'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35 }, 0.52)
          .fromTo(q('.gap-counter'), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.6)
          .fromTo(gapMotion, { enter: 0 }, { enter: 1, duration: 0.75, ease: 'none' }, 0.25)

        // subtle parallax on the architectural background
        gsap.fromTo(
          q('.gap-bg-drift'),
          { yPercent: 6 },
          { yPercent: -6, ease: 'none', scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom bottom', scrub: true } },
        )

        // ---------- C: pinned challenge sequence ----------
        const rows = q('.gap-item')
        const ws = [0, 1, 2, 3].map(() => ({ v: 0 }))
        const al = { v: 0 }
        let shown = -1
        const seq = gsap.timeline({
          defaults: { ease: 'power2.inOut' },
          scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 1 },
          onUpdate: () => {
            ws.forEach((w, i) => (gapMotion.w[i] = w.v))
            gapMotion.align = al.v
            // editorial counter follows the challenge in focus
            let idx = -1
            let best = 0.5
            ws.forEach((w, i) => w.v > best && ((best = w.v), (idx = i)))
            if (al.v > 0.5) idx = 3
            if (idx !== shown && counterRef.current) {
              shown = idx
              counterRef.current.textContent = CHALLENGES[Math.max(0, idx)].n
            }
            requestGapRender()
          },
        })

        rows.forEach((row, i) => {
          const s = STEP_START + i * STEP_LEN
          const out = i < 3 ? s + STEP_LEN : RESOLVE_AT
          const ind = row.querySelector('.gi-ind')
          const title = row.querySelector('.gi-title')
          seq
            .fromTo(row, { opacity: 0.32 }, { opacity: 1, duration: 0.05 }, s)
            .fromTo(title, { x: 0 }, { x: () => u() * 0.9, duration: 0.05 }, s)
            .fromTo(ind, { scaleX: 0 }, { scaleX: 1, duration: 0.05 }, s)
            .fromTo(ws[i], { v: 0 }, { v: 1, duration: 0.06 }, s)
          if (i < 3) {
            seq
              .to(row, { opacity: 0.32, duration: 0.05 }, out)
              .to(title, { x: 0, duration: 0.05 }, out)
              .to(ind, { scaleX: 0, duration: 0.05 }, out)
              .to(ws[i], { v: 0, duration: 0.06 }, out)
          }
        })

        // Resolution: bars align, all challenges addressed, closing statement
        const r = RESOLVE_AT
        seq
          .to(ws[3], { v: 0, duration: 0.06 }, r)
          .to(rows[3].querySelector('.gi-title'), { x: 0, duration: 0.05 }, r)
          .to(rows[3].querySelector('.gi-ind'), { scaleX: 0, duration: 0.05 }, r)
          .to(al, { v: 1, duration: 0.12 }, r)
          .to(rows, { opacity: 1, duration: 0.06 }, r + 0.02)
          .to(q('.gap-list'), { '--resolved': 1, duration: 0.06 }, r + 0.02)
          .to(q('.gap-lede'), { opacity: 0, y: -18, duration: 0.05, ease: 'power2.in' }, r)
          .fromTo(q('.gap-closing'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.07, ease: 'power3.out' }, r + 0.05)
          .set({}, {}, 1)

        ScrollTrigger.refresh()
      })
    })

    return () => {
      cancelled = true
      ctx.revert()
      gapMotion.enter = 0
      gapMotion.align = 0
      gapMotion.w = [0, 0, 0, 0]
      gapMotion.active = false
    }
  }, [reduced])

  return (
    <section ref={root} className="gap-scroll" id="execution-gap" aria-labelledby="gap-title">
      <div className="gap-stage">
        <div className="gap-bg" aria-hidden="true">
          <div className="gap-bg-drift">
            <span className="gap-guide gv1" />
            <span className="gap-guide gv2" />
            <span className="gap-guide gh1" />
            <span className="gap-cross gc1" />
            <span className="gap-cross gc2" />
            <div className="gap-dots" />
          </div>
          <div className="gap-floor" />
        </div>

        {webgl ? (
          <div className={`gap-scene-layer${sceneReady ? ' is-ready' : ''}`} aria-hidden="true">
            {mountScene && (
              <Suspense fallback={null}>
                <GapScene onReady={() => setSceneReady(true)} onFail={onSceneFail} tagEls={tagEls} />
              </Suspense>
            )}
            {CHALLENGES.map((c, i) => (
              <div key={c.n} className="gap-tag" ref={(el) => (tagEls.current[i] = el)}>
                <span className="gap-tag-in">
                  <b>{c.n}</b>
                  <i />
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="fallback-bars gap-fallback" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </div>
        )}

        <div className="gap-content">
          <header className="gap-head">
            <p className="gap-eyebrow">
              <span className="gap-eyebrow-line" />
              <span className="gap-eyebrow-text">The Execution Gap</span>
            </p>
            <h2 id="gap-title" className="gap-title">
              <span className="gl">
                <span className="gl-in">The Challenge Isn’t Strategy.</span>
              </span>
              <span className="gl">
                <span className="gl-in gl-accent">It’s Execution.</span>
              </span>
            </h2>
          </header>

          <div className="gap-body">
            <div className="gap-copy">
              <p className="gap-lede">
                Across insurance, reinsurance, and regulated financial services, even strong strategies can stall when
                operating models, governance, data, and teams don’t move together.
              </p>
              <p className="gap-closing">
                SCAS Advisory helps organizations move beyond these challenges by turning strategic priorities into
                coordinated, practical execution.
              </p>
            </div>

            <div className="gap-list-wrap">
              <ol className="gap-list">
                {CHALLENGES.map((c) => (
                  <li key={c.n} className="gap-item">
                    <span className="gi-ind" aria-hidden="true" />
                    <span className="gi-num">{c.n}</span>
                    <span className="gi-dash" aria-hidden="true">
                      —
                    </span>
                    <span className="gi-title">{c.title}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="gap-counter" aria-hidden="true">
            <span className="gc-cur" ref={counterRef}>
              01
            </span>
            <span className="gc-sep" />
            <span className="gc-total">04</span>
          </div>
        </div>
      </div>
    </section>
  )
}
