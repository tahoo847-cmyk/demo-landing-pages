import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { waitForFonts } from '../motion'
import { pillarMotion, renderPillar, renderPillars } from '../scene/pillars/pillarMotion'

if (import.meta.env.DEV && typeof window !== 'undefined') window.__pillars = pillarMotion // read by scripts/validate-pillars.mjs

const PillarCanvas = lazy(() => import('../scene/pillars/PillarCanvas'))

const PILLARS = [
  {
    n: '01',
    title: 'Operating Model Design',
    text: 'Align people, processes, technology and governance through clearly defined operating models built for sustainable performance.',
    camera: { pos: [0, 4.6, 10.5], look: [0, 1.2, 0] },
  },
  {
    n: '02',
    title: 'Transformation & Execution',
    text: 'Translate strategy into coordinated transformation programs, operational improvements and effective organizational change.',
    camera: { pos: [0, 2.2, 10.5], look: [0, 0.75, 0] },
  },
  {
    n: '03',
    title: 'Performance & Intelligence',
    text: 'Use analytics, automation, AI and performance management to strengthen decision-making, productivity and operational control.',
    camera: { pos: [0, 4.4, 10], look: [0, 0.7, 0] },
  },
]

// Sticky sequence map (fraction of the pinned scroll distance)
const T = {
  s1: [0.0, 0.28], // pillar 01 composition
  t12: 0.3, // hand-over 01 → 02
  s2: [0.36, 0.62],
  t23: 0.62,
  s3: [0.68, 0.88],
  exit: 0.88, // closing frame: all three in a row
}
// slot geometry in viewport units (u)
const SLOT = { side: 27, row: 28.4 }
const SCALE = { active: 1, idle: 0.78, row: 0.86, hidden: 0.7 }

export default function PillarsSection({ reduced }) {
  const root = useRef(null)
  const [mount3d, setMount3d] = useState(false)

  // mount the three small WebGL scenes only as the section approaches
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
        const cards = q('.pl-card')
        const drawers = q('.pl-drawer-in')
        const u = () => Math.min(innerWidth / 100, (innerHeight * 1.7778) / 100)
        const X = (v) => () => u() * v

        // ---------- hover: tilt the card + its 3D content ----------
        q('.pl-tilt').forEach((el, i) => {
          const rx = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3.out' })
          const ry = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3.out' })
          const move = (e) => {
            const r = el.getBoundingClientRect()
            const nx = ((e.clientX - r.left) / r.width) * 2 - 1
            const ny = ((e.clientY - r.top) / r.height) * 2 - 1
            ry(nx * 6)
            rx(-ny * 4.5)
            pillarMotion.tilt[i].x = nx
            pillarMotion.tilt[i].y = ny
            renderPillar(i)
          }
          const leave = () => {
            rx(0)
            ry(0)
            pillarMotion.tilt[i].x = 0
            pillarMotion.tilt[i].y = 0
            renderPillar(i)
          }
          el.addEventListener('pointermove', move)
          el.addEventListener('pointerleave', leave)
          cleanups.push(() => (el.removeEventListener('pointermove', move), el.removeEventListener('pointerleave', leave)))
        })

        if (reduced) {
          pillarMotion.p = [1, 1, 1]
          pillarMotion.focus = [0.6, 0.6, 0.6]
          cards.forEach((c, i) => gsap.set(c, { x: X(SLOT.row * (i - 1)), scale: SCALE.row, opacity: 1 }))
          gsap.set(drawers, { yPercent: 0 })
          renderPillars()
          return
        }

        // ---------- initial stacking (Reify: cards wait behind the first) ----------
        gsap.set(cards, { xPercent: -50, transformOrigin: '50% 0%' })
        gsap.set(cards[0], { zIndex: 3 })
        gsap.set(cards.slice(1), { x: 0, scale: SCALE.hidden, opacity: 0, zIndex: 1 })
        gsap.set(drawers, { yPercent: -101 })

        // ---------- arrival: heading + first card rises and flattens ----------
        gsap
          .timeline({
            defaults: { ease: 'power3.out' },
            scrollTrigger: { trigger: section, start: 'top 85%', end: 'top top', scrub: 0.8 },
          })
          .fromTo(q('.pl-bg'), { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'none' }, 0)
          .fromTo(q('.pl-eyebrow'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3 }, 0.1)
          .fromTo(q('.pl-hl'), { yPercent: 115 }, { yPercent: 0, duration: 0.45 }, 0.15)
          .fromTo(q('.pl-lede'), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.35 }, 0.35)
          .fromTo(
            cards[0],
            { y: () => innerHeight * 0.35, rotationX: 64, rotationZ: -9, opacity: 0 },
            { y: 0, rotationX: 0, rotationZ: 0, opacity: 1, duration: 0.75, ease: 'power2.out' },
            0.2,
          )
          // Stage 05 fix: the entrance scales the inner wrapper so the pinned
          // story stays the sole owner of the card's scale (a jump-scroll past
          // the section previously left pillar 01 oversized in the closing row)
          .fromTo(cards[0].querySelector('.pl-tilt'), { scale: 0.72 }, { scale: 1, duration: 0.75, ease: 'power2.out' }, 0.2)

        // ---------- pinned narrative ----------
        const st = { p0: 0, p1: 0, p2: 0, f0: 0, f1: 0, f2: 0 }
        // only re-render the compositions whose state actually changed
        const sync = () => {
          const next = [
            [st.p0, st.f0],
            [st.p1, st.f1],
            [st.p2, st.f2],
          ]
          next.forEach(([p, f], i) => {
            if (p !== pillarMotion.p[i] || f !== pillarMotion.focus[i]) {
              pillarMotion.p[i] = p
              pillarMotion.focus[i] = f
              renderPillar(i)
            }
          })
        }
        const seq = gsap.timeline({
          defaults: { ease: 'power2.inOut' },
          scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 1, invalidateOnRefresh: true },
          onUpdate: sync,
        })
        const D = 0.06 // hand-over duration

        // State 01 — Operating Model Design
        seq
          .to(drawers[0], { yPercent: 0, duration: 0.05, ease: 'power3.out' }, 0.0)
          .to(st, { f0: 1, duration: 0.04 }, 0)
          .to(st, { p0: 1, duration: T.s1[1] - T.s1[0], ease: 'none' }, T.s1[0])

        // Hand-over 01 → 02: 01 recedes left, 02 slides out from behind
        seq
          .to(drawers[0], { yPercent: -101, duration: 0.035, ease: 'power2.in' }, T.t12)
          .to(cards[0], { x: X(-SLOT.side), scale: SCALE.idle, '--dim': 0.5, zIndex: 2, duration: D }, T.t12)
          .to(cards[1], { x: 0, scale: SCALE.active, opacity: 1, zIndex: 3, duration: D }, T.t12 + 0.01)
          .to(st, { f0: 0, f1: 1, duration: D }, T.t12)
          .to(drawers[1], { yPercent: 0, duration: 0.05, ease: 'power3.out' }, T.t12 + D + 0.005)
          .to(st, { p1: 1, duration: T.s2[1] - T.s2[0], ease: 'none' }, T.s2[0])

        // Hand-over 02 → 03: 02 recedes, 03 slides out to the right and takes focus
        seq
          .to(drawers[1], { yPercent: -101, duration: 0.035, ease: 'power2.in' }, T.t23)
          .to(cards[1], { scale: SCALE.idle, '--dim': 0.5, zIndex: 2, duration: D }, T.t23)
          .to(cards[2], { x: X(SLOT.side), scale: SCALE.active, opacity: 1, zIndex: 3, duration: D }, T.t23 + 0.01)
          .to(st, { f1: 0, f2: 1, duration: D }, T.t23)
          .to(drawers[2], { yPercent: 0, duration: 0.05, ease: 'power3.out' }, T.t23 + D + 0.005)
          .to(st, { p2: 1, duration: T.s3[1] - T.s3[0], ease: 'none' }, T.s3[0])

        // Exit — closing frame: an even row, every drawer open (Reify's final fan)
        cards.forEach((c, i) =>
          seq.to(c, { x: X(SLOT.row * (i - 1)), scale: SCALE.row, '--dim': 0, zIndex: 3, duration: 0.07 }, T.exit),
        )
        seq
          .to(drawers.slice(0, 2), { yPercent: 0, duration: 0.05, stagger: 0.015, ease: 'power3.out' }, T.exit + 0.04)
          .to(st, { f0: 0.6, f1: 0.6, f2: 0.6, duration: 0.06 }, T.exit)
          .to(q('.pl-progress'), { opacity: 0, duration: 0.04 }, T.exit)
          .set({}, {}, 1)

        // progress rail: which pillar is in focus
        const ticks = q('.pl-tick')
        seq.eventCallback('onUpdate', () => {
          sync()
          const p = seq.progress()
          const a = p < T.t12 + 0.03 ? 0 : p < T.t23 + 0.03 ? 1 : 2
          ticks.forEach((t, i) => t.classList.toggle('is-on', i === a))
        })

        ScrollTrigger.refresh()
      })
    })

    return () => {
      cancelled = true
      cleanups.forEach((f) => f())
      ctx.revert()
      pillarMotion.p = [0, 0, 0]
      pillarMotion.focus = [0, 0, 0]
    }
  }, [reduced])

  return (
    <section ref={root} className="pl-scroll" id="capabilities" aria-labelledby="pl-title">
      <div className="pl-stage">
        <div className="pl-bg" aria-hidden="true" />

        <header className="pl-head">
          <p className="pl-eyebrow">Our Transformation Capabilities</p>
          <h2 id="pl-title" className="pl-title">
            <span className="pl-mask">
              <span className="pl-hl">Three Pillars. One Execution Focus.</span>
            </span>
          </h2>
          <p className="pl-lede">
            SCAS Advisory brings together operating model design, transformation execution and data-driven intelligence
            to help insurance, reinsurance and financial-services organizations deliver measurable outcomes.
          </p>
        </header>

        <div className="pl-deck">
          {PILLARS.map((p, i) => (
            <article key={p.n} className="pl-card" aria-labelledby={`pl-t-${p.n}`}>
              <div className="pl-tilt">
                <div className="pl-panel">
                  <div className="pl-visual" aria-hidden="true">
                    {mount3d && (
                      <Suspense fallback={null}>
                        <PillarCanvas index={i} camera={p.camera} />
                      </Suspense>
                    )}
                  </div>
                  <div className="pl-panel-head">
                    <span className="pl-num">{p.n}</span>
                    <h3 id={`pl-t-${p.n}`} className="pl-name">
                      {p.title}
                    </h3>
                  </div>
                  <div className="pl-dim" aria-hidden="true" />
                </div>
                <div className="pl-drawer">
                  <div className="pl-drawer-in">
                    <p>{p.text}</p>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="pl-progress" aria-hidden="true">
          {PILLARS.map((p) => (
            <span key={p.n} className="pl-tick">
              <i />
              {p.n}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
