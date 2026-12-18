import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { waitForFonts } from '../motion'

// Section 05 — Risk, Governance & Regulatory.
// "The Governance Framework": an engineered control architecture built with
// CSS 3D (no extra WebGL canvas). Three interlocking parts —
//   Oversight (canopy) · Control (load-bearing blades) · Execution (plinth)
// joined by a luminous governance axis. Scroll drives the story; hovering a
// capability temporarily emphasises its part without touching scroll state.

const CAPS = [
  {
    n: '01',
    part: 'Oversight',
    title: 'Governance & Accountability',
    text: 'Establish clear responsibilities, decision rights and oversight structures that support effective execution.',
  },
  {
    n: '02',
    part: 'Control',
    title: 'Risk & Control Alignment',
    text: 'Integrate risk awareness and control responsibilities into operating models and transformation initiatives.',
  },
  {
    n: '03',
    part: 'Execution',
    title: 'Regulatory Execution',
    text: 'Translate regulatory priorities into coordinated actions, governance processes and operational readiness.',
  },
]
const PARTS = ['canopy', 'blades', 'plinth'] // index-aligned with CAPS

// a CSS-3D cuboid: footprint w×d on the floor plane, height h (z up)
function Box({ className = '', style }) {
  return (
    <div className={`gb ${className}`} style={style}>
      <i className="f f-top" />
      <i className="f f-bot" />
      <i className="f f-s" />
      <i className="f f-n" />
      <i className="f f-e" />
      <i className="f f-w" />
    </div>
  )
}

export default function GovernanceSection({ reduced }) {
  const root = useRef(null)
  const [hover, setHover] = useState(-1)

  useLayoutEffect(() => {
    let cancelled = false
    const ctx = gsap.context(() => {}, root)

    waitForFonts().then(() => {
      if (cancelled) return
      ctx.add(() => {
        const q = gsap.utils.selector(root)
        const section = root.current
        const world = q('.gf-world')[0]
        const parts = PARTS.map((p) => q(`.gf-${p}`)[0])
        const caps = q('.gv-cap')

        if (reduced) {
          gsap.set(parts, { '--hl': 1, '--dim': 0 })
          gsap.set(caps, { '--on': 1 })
          return
        }

        // ---------- State 01: introduction ----------
        gsap
          .timeline({
            defaults: { ease: 'power3.out' },
            scrollTrigger: { trigger: section, start: 'top 85%', end: 'top top', scrub: 0.8 },
          })
          .fromTo(q('.gv-atmo'), { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'none' }, 0)
          .fromTo(q('.gv-eyebrow'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3 }, 0.08)
          .fromTo(q('.gv-hl'), { yPercent: 118 }, { yPercent: 0, duration: 0.45, stagger: 0.12 }, 0.14)
          .fromTo(q('.gv-lede'), { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.35 }, 0.42)
          .fromTo(caps, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.3, stagger: 0.06 }, 0.52)
          // the framework emerges from the darker background and assembles
          .fromTo(q('.gf-scene'), { opacity: 0 }, { opacity: 1, duration: 0.45, ease: 'none' }, 0.15)
          .fromTo(world, { '--s': 0.84, '--rx': '66deg', '--rz': '-26deg' }, { '--s': 0.94, '--rx': '60deg', '--rz': '-34deg', duration: 0.9 }, 0.15)
          .fromTo(q('.gf-plinth'), { '--lift': -3 }, { '--lift': 0, duration: 0.5 }, 0.2)
          .fromTo(q('.gf-blade'), { '--grow': 0 }, { '--grow': 1, duration: 0.45, stagger: 0.05 }, 0.4)
          .fromTo(q('.gf-canopy'), { '--drop': 7 }, { '--drop': 0, duration: 0.5, ease: 'power2.out' }, 0.55)

        // ---------- States 02–05: pinned story ----------
        const G = 0.04 // Governance
        const R = 0.3 // Risk
        const X = 0.56 // Regulatory execution
        const C = 0.82 // Closing
        const legend = q('.gf-legend-item')
        const seq = gsap.timeline({
          defaults: { ease: 'power2.inOut' },
          scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 1 },
          onUpdate: () => {
            // legend mirrors the part in focus (all three once resolved)
            const p = seq.progress()
            legend.forEach((el, i) =>
              el.classList.toggle('is-on', p >= C - 0.06 || (i === 0 && p >= G && p < R) || (i === 1 && p >= R && p < X) || (i === 2 && p >= X)),
            )
          },
        })
        const H = 0.07 // hand-over length

        // State 02 — Governance: canopy prominent, light crosses its surface
        seq
          .to(world, { '--rx': '54deg', '--rz': '-30deg', '--s': 0.98, duration: 0.12 }, G)
          .fromTo(parts[0], { '--hl': 0 }, { '--hl': 1, duration: H }, G)
          .fromTo(parts.slice(1), { '--dim': 0 }, { '--dim': 1, duration: H }, G)
          .fromTo(parts[0], { '--sweep': 0 }, { '--sweep': 1, duration: R - G, ease: 'none' }, G)
          .fromTo(caps[0], { '--on': 0 }, { '--on': 1, duration: H }, G)
          .fromTo(q('.gf-axis'), { '--axis': 0 }, { '--axis': 0.35, duration: R - G, ease: 'none' }, G)

        // State 03 — Risk: perspective shifts to the control blades
        seq
          .to(world, { '--rx': '66deg', '--rz': '-48deg', '--s': 0.96, duration: 0.14 }, R)
          .to(parts[0], { '--hl': 0, '--dim': 0.5, duration: H }, R)
          .to(parts[1], { '--hl': 1, '--dim': 0, duration: H }, R)
          .fromTo(parts[1], { '--rise': 0 }, { '--rise': 1, duration: X - R, ease: 'none' }, R)
          .to(caps[0], { '--on': 0, duration: H }, R)
          .fromTo(caps[1], { '--on': 0 }, { '--on': 1, duration: H }, R)
          .to(q('.gf-axis'), { '--axis': 0.7, duration: X - R, ease: 'none' }, R)

        // State 04 — Regulation: execution lanes light; everything coordinates
        seq
          .to(world, { '--rx': '58deg', '--rz': '-40deg', '--s': 0.95, duration: 0.14 }, X)
          .to(parts[1], { '--hl': 0, '--dim': 0.5, duration: H }, X)
          .to(parts[2], { '--hl': 1, '--dim': 0, duration: H }, X)
          .fromTo(parts[2], { '--flow': 0 }, { '--flow': 1, duration: C - X - 0.04, ease: 'none' }, X)
          .to(caps[1], { '--on': 0, duration: H }, X)
          .fromTo(caps[2], { '--on': 0 }, { '--on': 1, duration: H }, X)
          .to(q('.gf-axis'), { '--axis': 1, duration: 0.14, ease: 'none' }, X)
          // the composition resolves: all parts lit and in balance
          .to(parts, { '--hl': 1, '--dim': 0, duration: 0.08 }, C - 0.06)

        // State 05 — Closing statement
        seq
          .fromTo(q('.gv-close-rule'), { scaleX: 0 }, { scaleX: 1, duration: 0.08 }, C)
          .fromTo(q('.gv-close-in'), { yPercent: 118 }, { yPercent: 0, duration: 0.08, stagger: 0.03, ease: 'power3.out' }, C + 0.02)
          .to(caps, { '--on': 1, duration: 0.06 }, C + 0.04)
          .to(world, { '--s': 0.92, duration: 0.12 }, C)
          .set({}, {}, 1)

        ScrollTrigger.refresh()
      })
    })

    return () => {
      cancelled = true
      ctx.revert()
    }
  }, [reduced])

  // hover emphasis is purely presentational (CSS), layered over scroll state
  const hoverProps = (i) => ({
    onPointerEnter: () => setHover(i),
    onPointerLeave: () => setHover((h) => (h === i ? -1 : h)),
    onFocus: () => setHover(i),
    onBlur: () => setHover((h) => (h === i ? -1 : h)),
  })

  return (
    <section ref={root} className="gv-scroll" id="governance" aria-labelledby="gv-title">
      <div className="gv-stage">
        <div className="gv-atmo" aria-hidden="true" />

        <div className="gv-copy">
          <p className="gv-eyebrow">
            <span>Risk</span>
            <i>/</i>
            <span>Governance</span>
            <i>/</i>
            <span>Regulatory</span>
          </p>
          <h2 id="gv-title" className="gv-title" aria-label="Confidence Built Into Execution.">
            <span className="gv-mask" aria-hidden="true">
              <span className="gv-hl">Confidence Built</span>
            </span>
            <span className="gv-mask" aria-hidden="true">
              <span className="gv-hl">
                Into <em>Execution.</em>
              </span>
            </span>
          </h2>
          <p className="gv-lede">
            SCAS Advisory helps insurance, reinsurance and regulated financial-services organizations strengthen
            governance, align operational risk controls and translate regulatory requirements into effective execution.
          </p>
          <ol className="gv-caps">
            {CAPS.map((c, i) => (
              <li key={c.n} className={`gv-cap${hover === i ? ' is-hover' : ''}`} tabIndex={0} {...hoverProps(i)}>
                <span className="gv-cap-num">{c.n}</span>
                <div className="gv-cap-body">
                  <h3 className="gv-cap-title">{c.title}</h3>
                  <p className="gv-cap-text">{c.text}</p>
                </div>
                <span className="gv-cap-part">{c.part}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="gf-scene" aria-hidden="true">
          <div className="gf-world" data-hover={hover}>
            <div className="gf-ground" />
            {/* Part 03 — Execution: plinth with action lanes */}
            <div className={`gf-part gf-plinth${hover === 2 ? ' is-hover' : ''}`}>
              <Box className="gb-plinth" />
              <div className="gf-canopy-shadow" />
            </div>
            {/* Part 02 — Control: four load-bearing control blades */}
            <div className={`gf-part gf-blades${hover === 1 ? ' is-hover' : ''}`}>
              {[
                [-1, -1],
                [1, -1],
                [1, 1],
                [-1, 1],
              ].map(([sx, sy], k) => (
                <Box key={k} className="gb-blade gf-blade" style={{ '--sx': sx, '--sy': sy, '--k': k }} />
              ))}
            </div>
            {/* governance axis: oversight → control → execution */}
            <div className="gf-axis">
              <i />
            </div>
            {/* Part 01 — Oversight: canopy with governance grid */}
            <div className={`gf-part gf-canopy${hover === 0 ? ' is-hover' : ''}`}>
              <Box className="gb-canopy" />
            </div>
          </div>
          <div className="gf-legend">
            {CAPS.map((c, i) => (
              <span key={c.n} className={`gf-legend-item${hover === i ? ' is-hover' : ''}`}>
                {c.n} · {c.part}
              </span>
            ))}
          </div>
        </div>

        <p className="gv-close" aria-label="Strong Governance. Clear Accountability. Confident Execution.">
          <span className="gv-close-rule" />
          <span className="gv-mask" aria-hidden="true">
            <span className="gv-close-in">Strong Governance. Clear Accountability.</span>
          </span>
          <span className="gv-mask" aria-hidden="true">
            <span className="gv-close-in">
              Confident <em>Execution.</em>
            </span>
          </span>
        </p>
      </div>
    </section>
  )
}
