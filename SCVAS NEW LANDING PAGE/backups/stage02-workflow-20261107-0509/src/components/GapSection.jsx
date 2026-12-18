import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { waitForFonts } from '../fonts'
import WorkflowDiagram, { cx, LANE_Y } from './WorkflowDiagram'

const CHALLENGES = [
  { n: '01', title: 'Disconnected Operations' },
  { n: '02', title: 'Fragmented Accountability' },
  { n: '03', title: 'Data Without Decisions' },
  { n: '04', title: 'Regulatory Complexity' },
]

// Pinned sequence map (fraction of the sticky scroll distance)
// Each state builds in ~0.1, then holds before handing over.
const S = [0.03, 0.24, 0.45, 0.66] // state starts
const E = [0.22, 0.43, 0.64, 0.86] // state ends
const R = 0.88 // resolution
const IN = 0.06

// Token waypoints (diagram units)
const T = {
  start: { x: cx(0), y: LANE_Y },
  gap: { x: 140, y: LANE_Y },
  p1: { x: cx(1), y: LANE_Y },
  up: { x: cx(1), y: 170 },
  diamond: { x: 302, y: 170 },
  waitDecision: { x: 522, y: LANE_Y }, // on the connector, short of the Decision stage
  decision: { x: cx(3), y: LANE_Y },
}

export default function GapSection({ reduced }) {
  const root = useRef(null)
  const counterRef = useRef(null)

  useLayoutEffect(() => {
    let cancelled = false
    const ctx = gsap.context(() => {}, root)
    let cleanupPointer = () => {}

    waitForFonts().then(() => {
      if (cancelled) return
      ctx.add(() => {
        const q = gsap.utils.selector(root)
        const section = root.current
        const one = (sel) => q(sel)[0]

        const setResolved = () => {
          gsap.set(q('.wf-ok-line'), { strokeDashoffset: 0, opacity: 1 })
          gsap.set(q('.wf-trk-fill-g'), { scaleX: 1 })
          gsap.set(q('.wf-done'), { opacity: 1 })
          gsap.set(q('.wf-token'), { x: T.decision.x, y: T.decision.y, opacity: 0 })
          gsap.set(q('.wf-cap-4'), { opacity: 1, y: 0 })
          gsap.set(q('.gap-item'), { opacity: 1, y: 0 })
          gsap.set(q('.gp-fill'), { scaleX: 1 })
          if (counterRef.current) counterRef.current.textContent = '04'
        }

        if (reduced) {
          setResolved()
          return
        }

        // ---------- shared initial states ----------
        gsap.set(q('.wf-trk-fill-g'), { scaleX: 0, transformOrigin: '0% 50%' })
        gsap.set(q('.wf-seg-a'), { transformOrigin: '0% 50%' })
        gsap.set(q('.wf-seg-b'), { transformOrigin: '100% 50%' })
        gsap.set(q('.wf-loop-spin'), { transformOrigin: '50% 50%' })
        gsap.set(q('.wf-token'), { x: T.start.x, y: T.start.y, opacity: 0 })
        gsap.set(q('.gp-fill'), { scaleX: 0, transformOrigin: '0% 50%' })
        gsap.set(q('.gi-ind'), { scaleX: 0 })

        // ---------- B: arrival — headline + schematic assemble ----------
        gsap
          .timeline({
            defaults: { ease: 'power3.out' },
            scrollTrigger: { trigger: section, start: 'top 82%', end: 'top 6%', scrub: 0.8 },
          })
          .fromTo(q('.gap-eyebrow-line'), { scaleX: 0 }, { scaleX: 1, duration: 0.2 }, 0)
          .fromTo(q('.gap-eyebrow-text'), { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.25 }, 0.05)
          .fromTo(q('.gap-title .gl-in'), { yPercent: 112 }, { yPercent: 0, duration: 0.42, stagger: 0.09 }, 0.1)
          .fromTo(q('.gap-lede'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.32 }, 0.4)
          .fromTo(q('.gap-progress'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3 }, 0.5)
          .fromTo(q('.wf-head'), { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.3 }, 0.2)
          .fromTo(q('.wf-grid'), { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0.2)
          .fromTo(q('.wf-crop'), { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.04 }, 0.35)
          .fromTo(q('.wf-panel-in'), { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.36, stagger: 0.07 }, 0.3)
          .fromTo(q('.wf-conn'), { opacity: 0 }, { opacity: 1, duration: 0.25, stagger: 0.07 }, 0.48)
          .fromTo(q('.wf-caption'), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.6)

        // ---------- depth parallax ----------
        // scroll: back grid and lane drift at different rates
        gsap.fromTo(
          q('.wf-l-back'),
          { y: 14 },
          { y: -14, ease: 'none', scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom bottom', scrub: true } },
        )
        gsap.fromTo(
          q('.gap-visual'),
          { yPercent: 2.5 },
          { yPercent: -2.5, ease: 'none', scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: true } },
        )
        // pointer: layered offsets (back < lane < overlay)
        const layers = [
          ['.wf-l-back', 3],
          ['.wf-l-lane', 6],
          ['.wf-l-over', 9],
        ].map(([sel, k]) => ({
          k,
          x: gsap.quickTo(one(sel), 'x', { duration: 0.9, ease: 'power3.out' }),
          y: gsap.quickTo(one(sel), 'y', { duration: 0.9, ease: 'power3.out' }),
        }))
        // .wf-l-back's y is scroll-driven; give pointer y to an inner wrapper instead
        const onMove = (e) => {
          const r = section.getBoundingClientRect()
          if (r.bottom < 0 || r.top > window.innerHeight) return
          const nx = (e.clientX / window.innerWidth) * 2 - 1
          const ny = (e.clientY / window.innerHeight) * 2 - 1
          layers.forEach((l, k) => {
            l.x(nx * l.k)
            if (k > 0) l.y(ny * l.k * 0.6)
          })
        }
        window.addEventListener('pointermove', onMove, { passive: true })
        cleanupPointer = () => window.removeEventListener('pointermove', onMove)

        // ---------- C: pinned four-state sequence ----------
        const seq = gsap.timeline({
          defaults: { ease: 'power2.inOut' },
          scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 1 },
        })
        let shown = ''
        seq.eventCallback('onUpdate', () => {
          const p = seq.progress()
          const idx = p >= S[3] ? 3 : p >= S[2] ? 2 : p >= S[1] ? 1 : 0
          const label = CHALLENGES[idx].n
          if (label !== shown && counterRef.current) counterRef.current.textContent = shown = label
        })

        const items = q('.gap-item')
        const caps = q('.wf-cap')
        // left column: sequential reveal + active emphasis + progress, per state
        items.forEach((item, i) => {
          seq
            .fromTo(item, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.04, ease: 'power3.out' }, S[i])
            .fromTo(item.querySelector('.gi-ind'), { scaleX: 0 }, { scaleX: 1, duration: 0.04 }, S[i])
            .to(item.querySelector('.gi-title'), { x: 10, duration: 0.04 }, S[i])
            .to(item, { opacity: 0.38, duration: 0.03 }, E[i])
            .to(item.querySelector('.gi-ind'), { scaleX: 0, duration: 0.03 }, E[i])
            .to(item.querySelector('.gi-title'), { x: 0, duration: 0.03 }, E[i])
            .fromTo(q('.gp-fill')[i], { scaleX: 0 }, { scaleX: 1, duration: E[i] - S[i], ease: 'none' }, S[i])
          // captions: strictly sequential (out completes before next in)
          seq
            .fromTo(caps[i], { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.025, ease: 'power2.out' }, S[i] + 0.012)
            .to(caps[i], { opacity: 0, y: -8, duration: 0.018, ease: 'power2.in' }, E[i] - 0.004)
        })

        // ---- State 01 · Disconnected Operations: stages drift apart, handoffs break
        const offs = [-22, 16, -10, 20]
        q('.wf-panel').forEach((p, i) => {
          seq.to(p, { y: offs[i], duration: IN }, S[0]).to(p, { y: 0, duration: IN }, E[0])
        })
        seq
          .to(q('.wf-seg-a, .wf-seg-b'), { scaleX: 0.42, duration: IN }, S[0])
          .fromTo(q('.wf-brk'), { opacity: 0 }, { opacity: 1, duration: 0.04 }, S[0] + 0.03)
          .fromTo(q('.wf-loop'), { opacity: 0 }, { opacity: 1, duration: 0.04 }, S[0] + 0.02)
          .fromTo(q('.wf-loop-spin'), { rotation: 0 }, { rotation: 540, duration: E[0] - S[0], ease: 'none' }, S[0])
          .fromTo(q('.wf-ov1'), { opacity: 0 }, { opacity: 1, duration: 0.04 }, S[0] + 0.05)
          .to(q('.wf-token'), { opacity: 1, duration: 0.03 }, S[0])
          .to(q('.wf-token'), { x: T.gap.x, y: T.gap.y, duration: 0.1 }, S[0] + 0.04)
          .fromTo(q('.wf-panel-0 .wf-trk-fill-g'), { scaleX: 0 }, { scaleX: 0.7, duration: 0.1 }, S[0] + 0.02)
          .fromTo(q('.wf-panel-1 .wf-trk-fill-g'), { scaleX: 0 }, { scaleX: 0.35, duration: 0.1 }, S[0] + 0.05)
          // exit
          .to(q('.wf-seg-a, .wf-seg-b'), { scaleX: 1, duration: IN }, E[0])
          .to(q('.wf-brk, .wf-loop, .wf-ov1'), { opacity: 0, duration: 0.03 }, E[0])

        // ---- State 02 · Fragmented Accountability: approval branches, stalls
        seq
          .fromTo(q('.wf-ov2'), { opacity: 0 }, { opacity: 1, duration: 0.03 }, S[1])
          .fromTo(q('.wf-ov2 .wf-path-in, .wf-ov2 .wf-arrow'), { opacity: 0 }, { opacity: 1, duration: 0.03 }, S[1] + 0.01)
          .fromTo(q('.wf-diamond, .wf-diamond-text'), { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.04, ease: 'back.out(1.6)' }, S[1] + 0.03)
          .fromTo(q('.wf-branch'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.05, stagger: 0.012 }, S[1] + 0.05)
          .fromTo(q('.wf-chip'), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.04, stagger: 0.012 }, S[1] + 0.07)
          .fromTo(q('.wf-ov2 .wf-path-stall, .wf-ov2 .wf-open'), { opacity: 0 }, { opacity: 1, duration: 0.03 }, S[1] + 0.07)
          .fromTo(q('.wf-stall'), { opacity: 0, x: -6 }, { opacity: 1, x: 0, duration: 0.03 }, S[1] + 0.08)
          .to(q('.wf-token'), { x: T.p1.x, y: T.p1.y, duration: 0.04 }, S[1] + 0.01)
          .to(q('.wf-token'), { x: T.up.x, y: T.up.y, duration: 0.03 }, S[1] + 0.05)
          .to(q('.wf-token'), { x: T.diamond.x, y: T.diamond.y, duration: 0.03 }, S[1] + 0.08)
          .to(q('.wf-panel-1 .wf-trk-fill-g'), { scaleX: 1, duration: 0.05 }, S[1] + 0.02)
          .to(q('.wf-ov2'), { opacity: 0, duration: 0.04 }, E[1])

        // ---- State 03 · Data Without Decisions: data piles up, never arrives
        seq
          .fromTo(q('.wf-ov3'), { opacity: 0 }, { opacity: 1, duration: 0.02 }, S[2])
          .fromTo(q('.wf-cell'), { opacity: 0, scale: 0.3, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.02, stagger: { each: 0.0032, from: 'start' } }, S[2] + 0.01)
          .fromTo(q('.wf-tick'), { opacity: 0 }, { opacity: 1, duration: 0.02 }, S[2] + 0.04)
          .fromTo(q('.wf-bus'), { opacity: 0, scaleX: 0, transformOrigin: '0% 50%' }, { opacity: 1, scaleX: 1, duration: 0.07 }, S[2] + 0.05)
          .fromTo(q('.wf-nopath'), { opacity: 0 }, { opacity: 1, duration: 0.03 }, S[2] + 0.11)
          .to(q('.wf-panel-3 .wf-panel-in'), { opacity: 0.42, duration: 0.04 }, S[2] + 0.04)
          .to(q('.wf-token'), { x: cx(2), y: LANE_Y, duration: 0.05 }, S[2])
          .to(q('.wf-token'), { x: T.waitDecision.x, y: T.waitDecision.y, duration: 0.05 }, S[2] + 0.06)
          .to(q('.wf-panel-2 .wf-trk-fill-g'), { scaleX: 0.6, duration: 0.05 }, S[2] + 0.02)
          .to(q('.wf-ov3'), { opacity: 0, duration: 0.04 }, E[2])

        // ---- State 04 · Regulatory Complexity: one checkpoint, every stage
        seq
          .fromTo(q('.wf-ov4'), { opacity: 0 }, { opacity: 1, duration: 0.02 }, S[3])
          .fromTo(q('.wf-gate'), { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.04, ease: 'power3.out' }, S[3] + 0.01)
          .fromTo(q('.wf-focus-comp'), { opacity: 0 }, { opacity: 1, duration: 0.04 }, S[3] + 0.02)
        ;[2, 1, 3, 0].forEach((i, k) => {
          const at = S[3] + 0.03 + k * 0.016
          seq
            .fromTo(q(`.wf-link-${i}`), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.03 }, at)
            .fromTo(
              q(`.wf-ldot-${i}`),
              { scale: 0.4, fill: '#ffffff', transformOrigin: '50% 50%' },
              { scale: 1, fill: '#007bff', duration: 0.02 },
              at + 0.025,
            )
        })
        seq
          .to(q('.wf-panel-2 .wf-trk-fill-g'), { scaleX: 1, duration: 0.06 }, S[3] + 0.06)
          .to(q('.wf-ov4, .wf-focus-comp'), { opacity: 0, duration: 0.04 }, E[3])

        // ---- Resolution: connected flow, decision reached, closing statement
        seq
          .fromTo(q('.wf-ok-line'), { strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, duration: 0.03, stagger: 0.02 }, R)
          .to(q('.wf-trk-fill-g'), { scaleX: 1, duration: 0.05, stagger: 0.015 }, R)
          .to(q('.wf-panel-3 .wf-panel-in'), { opacity: 1, duration: 0.03 }, R)
          .to(q('.wf-token'), { x: T.decision.x, y: T.decision.y, duration: 0.05 }, R + 0.02)
          .to(q('.wf-token'), { opacity: 0, scale: 1.6, transformOrigin: '50% 50%', duration: 0.03 }, R + 0.07)
          .fromTo(q('.wf-done'), { opacity: 0 }, { opacity: 1, duration: 0.03 }, R + 0.07)
          .fromTo(caps[4], { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.03 }, R + 0.03)
          .to(items, { opacity: 1, duration: 0.03 }, R)
          .to(q('.gap-lede'), { opacity: 0, y: -16, duration: 0.03, ease: 'power2.in' }, R)
          .fromTo(q('.gap-closing'), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.05, ease: 'power3.out' }, R + 0.03)
          .set({}, {}, 1)

        ScrollTrigger.refresh()
      })
    })

    return () => {
      cancelled = true
      cleanupPointer()
      ctx.revert()
    }
  }, [reduced])

  return (
    <section ref={root} className="gap-scroll" id="execution-gap" aria-labelledby="gap-title">
      <div className="gap-stage">
        <div className="gap-bg" aria-hidden="true">
          <span className="gap-guide gv1" />
          <span className="gap-guide gv2" />
        </div>

        <div className="gap-left">
          <p className="gap-eyebrow">
            <span className="gap-eyebrow-line" />
            <span className="gap-eyebrow-text">The Execution Gap</span>
          </p>
          <h2 id="gap-title" className="gap-title" aria-label="The Challenge Isn’t Strategy. It’s Execution.">
            <span className="gl" aria-hidden="true">
              <span className="gl-in">The Challenge</span>
            </span>
            <span className="gl" aria-hidden="true">
              <span className="gl-in">Isn’t Strategy.</span>
            </span>
            <span className="gl" aria-hidden="true">
              <span className="gl-in gl-accent">It’s Execution.</span>
            </span>
          </h2>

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

          <div className="gap-progress" aria-hidden="true">
            <span className="gp-count">
              <span ref={counterRef}>01</span>
              <span className="gp-total"> / 04</span>
            </span>
            <span className="gp-track">
              {CHALLENGES.map((c) => (
                <span key={c.n} className="gp-seg">
                  <span className="gp-fill" />
                </span>
              ))}
            </span>
          </div>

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

        <div className="gap-visual">
          <WorkflowDiagram />
        </div>
      </div>
    </section>
  )
}
