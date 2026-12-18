import { useRef } from 'react'
import { PROCESS } from '../lib/content'
import { gsap, useGSAP } from '../lib/motion'
import SplitWords from './SplitWords'

/*
 * One system, three states:
 * 01 scattered, unlabelled-by-role concerns (uncertainty)
 * 02 concerns cluster into four tiers around strategic hubs (direction)
 * 03 tiers resolve into a single flow with data moving through it (action)
 */
type XY = [number, number]
const ROW = [80, 230, 380, 530]
const TIERS = ['Business needs', 'AI strategy', 'Infrastructure & technology', 'Business outcomes']

const NODES: { label: string; tier: number; s1: XY; s2: XY; s3: XY; late?: boolean }[] = [
  { label: 'Challenges', tier: 0, s1: [120, 150], s2: [175, ROW[0]], s3: [222, ROW[0]] },
  { label: 'Constraints', tier: 0, s1: [380, 470], s2: [425, ROW[0]], s3: [378, ROW[0]] },
  { label: 'Opportunities', tier: 1, s1: [215, 335], s2: [175, ROW[1]], s3: [222, ROW[1]] },
  { label: 'Priorities', tier: 1, s1: [110, 505], s2: [425, ROW[1]], s3: [378, ROW[1]] },
  { label: 'Data', tier: 2, s1: [445, 95], s2: [175, ROW[2]], s3: [222, ROW[2]] },
  { label: 'Infrastructure', tier: 2, s1: [480, 290], s2: [425, ROW[2]], s3: [378, ROW[2]] },
  { label: 'Efficiency', tier: 3, s1: [175, ROW[3]], s2: [175, ROW[3]], s3: [222, ROW[3]], late: true },
  { label: 'Growth', tier: 3, s1: [425, ROW[3]], s2: [425, ROW[3]], s3: [378, ROW[3]], late: true },
]
const HUB_X = 300

export default function Process() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const el = root.current!
      const q = gsap.utils.selector(el)
      const stages = q<HTMLElement>('.pr__stage')
      const bar = q<HTMLElement>('.pr__bar i')[0]
      let current = -1
      const setStage = (idx: number) => {
        if (idx === current) return
        current = idx
        stages.forEach((s, i) => s.classList.toggle('is-active', i === idx))
        el.dataset.stage = String(idx)
      }

      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: reduce)', () => {
        el.classList.add('pr--static')
        setStage(2)
        stages.forEach((s) => s.classList.add('is-active'))
        return () => el.classList.remove('pr--static')
      })
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const nodes = q<SVGGElement>('.pv__node')
        const links = q<SVGLineElement>('.pv__link')
        // Stage 1 starting state.
        nodes.forEach((n, i) => gsap.set(n, { x: NODES[i].s1[0], y: NODES[i].s1[1], autoAlpha: NODES[i].late ? 0 : 1 }))
        links.forEach((l, i) => gsap.set(l, { attr: { x1: NODES[i].s1[0], y1: NODES[i].s1[1], x2: NODES[i].s1[0], y2: NODES[i].s1[1] }, autoAlpha: 0 }))
        gsap.set(q('.pv__hub'), { scale: 0, transformOrigin: '50% 50%' })
        gsap.set(q('.pv__tier, .pv__hub-label'), { autoAlpha: 0 })
        gsap.set(q('.pv__flow'), { strokeDashoffset: 1 })
        gsap.set(q('.pv__arrow, .pv__pulses'), { autoAlpha: 0 })
        gsap.set(q('.pv__visual-3d'), { rotateX: 28, rotateZ: -6, scale: 0.92 })

        const tl = gsap.timeline({
          defaults: { ease: 'power2.inOut' },
          onUpdate: () => {
            const t = tl.time()
            setStage(t < 1.0 ? 0 : t < 2.35 ? 1 : 2)
            if (bar) bar.style.transform = `scaleY(${tl.progress()})`
          },
          scrollTrigger: { trigger: el, start: 'top top', end: () => `+=${innerHeight * 3}`, pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true },
        })

        // ── 01 → 02: concerns organise into tiers around strategic hubs ──
        const A = 0.4
        nodes.forEach((n, i) => {
          if (NODES[i].late) return
          tl.to(n, { x: NODES[i].s2[0], y: NODES[i].s2[1], duration: 1 }, A + i * 0.03)
          tl.to(links[i], { attr: { x1: NODES[i].s2[0], y1: NODES[i].s2[1], x2: HUB_X, y2: ROW[NODES[i].tier] }, duration: 1 }, A + i * 0.03)
          tl.to(links[i], { autoAlpha: 1, duration: 0.4 }, A + 0.6)
        })
        tl.to(q('.pv__hub'), { scale: 1, duration: 0.6, stagger: 0.08, ease: 'back.out(2)' }, A + 0.5)
          .to(q('.pv__tier'), { autoAlpha: 1, duration: 0.5, stagger: 0.08 }, A + 0.55)
          .to(q('.pv__node:not(.is-late)'), { '--c': 1, duration: 0.6 }, A + 0.4)
          .to(q('.pv__visual-3d'), { rotateX: 0, rotateZ: 0, scale: 1, duration: 1.4, ease: 'power1.inOut' }, 0.1)

        // ── 02 → 03: tiers resolve into one flow; outcomes emerge; data moves ──
        const B = 1.85
        nodes.forEach((n, i) => {
          const d = NODES[i]
          if (d.late) {
            tl.to(n, { autoAlpha: 1, x: d.s3[0], y: d.s3[1], duration: 0.6 }, B + 0.7)
            tl.set(links[i], { attr: { x1: d.s3[0], y1: d.s3[1], x2: d.s3[0], y2: d.s3[1] } }, B)
            tl.to(links[i], { attr: { x2: HUB_X, y2: ROW[3] }, autoAlpha: 1, duration: 0.5 }, B + 0.8)
            return
          }
          tl.to(n, { x: d.s3[0], y: d.s3[1], duration: 0.9 }, B)
          tl.to(links[i], { attr: { x1: d.s3[0], y1: d.s3[1] }, duration: 0.9 }, B)
        })
        tl.to(q('.pv__flow'), { strokeDashoffset: 0, duration: 0.9, stagger: 0.18, ease: 'none' }, B + 0.2)
          .to(q('.pv__arrow'), { autoAlpha: 1, duration: 0.2, stagger: 0.18 }, B + 0.6)
          .to(q('.pv__hub'), { '--h': 1, duration: 0.5, stagger: 0.12 }, B + 0.2)
          .to(q('.pv__hub-label'), { autoAlpha: 1, duration: 0.4, stagger: 0.1 }, B + 0.5)
          .to(q('.pv__tier'), { '--t': 1, duration: 0.6 }, B)
          .to(q('.pv__pulses'), { autoAlpha: 1, duration: 0.3 }, B + 1.1)
          .to({}, { duration: 0.5 }, B + 1.4)

        gsap.from(q('.pr__statement .w > span'), { yPercent: 110, duration: 1.3, stagger: 0.07, scrollTrigger: { trigger: el, start: 'top 75%' } })
        gsap.fromTo(q('.pr__statement'), { x: () => innerWidth * 0.08 }, { x: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top top', scrub: true } })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section id="process" ref={root} className="pr" data-nav-tone="light" aria-labelledby="pr-title">
      <h2 id="pr-title" className="pr__statement">
        <SplitWords text="From ambition" />
        <br />
        <span className="pr__muted">
          <SplitWords text="to execution." />
        </span>
      </h2>

      <div className="pr__visual">
        <div className="pv__visual-3d">
          <svg viewBox="0 0 600 610" role="img" aria-label="Business needs flow into AI strategy, then infrastructure and technology, producing business outcomes">
            <defs>
              <marker id="pv-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                <path d="M0 0 L10 5 L0 10 z" fill="#2f6bff" />
              </marker>
            </defs>
            {TIERS.map((t, i) => (
              <g key={t} className="pv__tier">
                <rect x="8" y={ROW[i] - 52} width="584" height="104" rx="10" />
                <text x="22" y={ROW[i] - 34}>
                  0{i + 1} · {t}
                </text>
              </g>
            ))}
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <line className="pv__flow" pathLength={1} x1={HUB_X} y1={ROW[i] + 16} x2={HUB_X} y2={ROW[i + 1] - 18} />
                <line className="pv__arrow" x1={HUB_X} y1={ROW[i + 1] - 24} x2={HUB_X} y2={ROW[i + 1] - 19} markerEnd="url(#pv-arrow)" />
              </g>
            ))}
            {NODES.map((n) => (
              <line key={n.label} className="pv__link" x1={n.s3[0]} y1={n.s3[1]} x2={HUB_X} y2={ROW[n.tier]} />
            ))}
            <g className="pv__pulses">
              {[0, 1, 2].map((i) => (
                <circle key={i} className="pv__pulse" cx={HUB_X} cy={ROW[0]} r="4" style={{ animationDelay: `${i * 0.9}s` }} />
              ))}
            </g>
            {ROW.map((y, i) => (
              <g key={i}>
                <circle className="pv__hub" cx={HUB_X} cy={y} r={i === 1 ? 16 : 13} />
                <text className="pv__hub-label" x={HUB_X + 24} y={y + 4}>
                  {['Needs', 'Strategy', 'Platform', 'Outcomes'][i]}
                </text>
              </g>
            ))}
            {NODES.map((n) => (
              <g key={n.label} className={`pv__node${n.late ? ' is-late' : ''}`} transform={`translate(${n.s3[0]} ${n.s3[1]})`}>
                <circle r={n.late ? 7 : 6} />
                <text y="24" textAnchor="middle">
                  {n.label}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>

      <div className="pr__content">
        <div className="pr__bar" aria-hidden>
          <i />
        </div>
        <ol className="pr__stages">
          {PROCESS.map((s, i) => (
            <li key={s.title} className="pr__stage">
              <p className="pr__num">0{i + 1}</p>
              <h3 className="pr__title">{s.title}</h3>
              <p className="pr__body">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
