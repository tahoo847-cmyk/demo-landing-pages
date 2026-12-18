import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { waitForFonts } from '../motion'

// Section 07 — Experience & Leadership.
// Editorial composition (no WebGL): Reify's luminous hairline grid frames a
// tall leadership plate, the 20+ years figure and three advisory principles.
//
// PORTRAIT: no verified, cleared photograph of Sameer Chougule (SCAS Advisory)
// is available yet — the official SCAS site carries none and the LinkedIn
// profile is behind sign-in (and its photo is not licensed for this site).
// The plate therefore uses a typographic composition. Once an approved
// portrait is supplied, set PORTRAIT to its path (e.g. '/leadership/sameer.webp')
// and the plate switches to the masked photographic treatment.
// Never substitute another person's image or an AI likeness.
const PORTRAIT = null

const LINKEDIN = 'https://www.linkedin.com/in/sameerchougule/'

const PRINCIPLES = [
  { n: '01', title: 'Clarity', text: 'Establish clear priorities, roles, decision rights and organizational direction.' },
  { n: '02', title: 'Discipline', text: 'Apply structured governance, accountability and execution management.' },
  { n: '03', title: 'Outcomes', text: 'Focus transformation efforts on measurable business performance and sustainable results.' },
]

export default function LeadershipSection({ reduced }) {
  const root = useRef(null)

  useLayoutEffect(() => {
    let cancelled = false
    const cleanups = []
    const ctx = gsap.context(() => {}, root)

    waitForFonts().then(() => {
      if (cancelled) return
      ctx.add(() => {
        const q = gsap.utils.selector(root)
        const section = root.current
        const stage = q('.ld-stage')[0]
        const plate = q('.ld-plate')[0]
        const rows = q('.ld-pr')

        // subtle pointer depth on the plate only
        const mx = gsap.quickTo(stage, '--mx', { duration: 1, ease: 'power3.out' })
        const my = gsap.quickTo(stage, '--my', { duration: 1, ease: 'power3.out' })
        const move = (e) => (mx((e.clientX / innerWidth) * 2 - 1), my((e.clientY / innerHeight) * 2 - 1))
        const leave = () => (mx(0), my(0))
        if (!reduced) {
          stage.addEventListener('pointermove', move)
          stage.addEventListener('pointerleave', leave)
          cleanups.push(() => (stage.removeEventListener('pointermove', move), stage.removeEventListener('pointerleave', leave)))
        }

        if (reduced) {
          gsap.set(rows, { '--on': 1 })
          return
        }

        // ---------- State 01: introduction ----------
        gsap
          .timeline({
            defaults: { ease: 'power3.out' },
            scrollTrigger: { trigger: section, start: 'top 85%', end: 'top top', scrub: 0.8 },
          })
          .fromTo(q('.ld-atmo'), { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'none' }, 0)
          .fromTo(q('.ld-grid-h'), { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: 'power2.inOut', stagger: 0.08 }, 0.05)
          .fromTo(q('.ld-grid-v'), { scaleY: 0 }, { scaleY: 1, duration: 0.7, ease: 'power2.inOut', stagger: 0.08 }, 0.12)
          .fromTo(q('.ld-eyebrow'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3 }, 0.12)
          .fromTo(q('.ld-hl'), { yPercent: 118 }, { yPercent: 0, duration: 0.45, stagger: 0.12 }, 0.18)
          .fromTo(q('.ld-lede'), { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.35 }, 0.46)
          // the leadership plate is unveiled upward through a mask, then its name settles
          .fromTo(plate, { '--reveal': 0 }, { '--reveal': 1, duration: 0.75, ease: 'power2.inOut' }, 0.25)
          .fromTo(q('.ld-plate-art'), { yPercent: 8, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.8 }, 0.3)
          .fromTo(q('.ld-name-in'), { yPercent: 118 }, { yPercent: 0, duration: 0.4, stagger: 0.08 }, 0.6)
          .fromTo(q('.ld-role'), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.72)
          .fromTo(q('.ld-region'), { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0.7)

        // ---------- States 02–06: pinned narrative ----------
        const E = 0.04 // experience
        const P = [0.28, 0.47, 0.64] // clarity, discipline, outcomes
        const S = 0.78 // principles settle together
        const C = 0.84 // closing
        const H = 0.06
        const seq = gsap.timeline({
          defaults: { ease: 'power2.inOut' },
          scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.8 },
        })

        // State 02 — Experience: the plate moves through depth, light shifts, 20+ reveals
        seq
          .to(plate, { '--depth': 1, duration: P[0] - E, ease: 'none' }, E)
          .fromTo(plate, { '--lx': 22, '--ly': 12 }, { '--lx': 70, '--ly': 26, duration: P[0] - E, ease: 'none' }, E)
          .fromTo(q('.ld-xp-rule'), { scaleX: 0 }, { scaleX: 1, duration: 0.06 }, E + 0.01)
          .fromTo(q('.ld-xp-kicker'), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.05 }, E + 0.02)
          .fromTo(q('.ld-xp-num-in'), { yPercent: 105 }, { yPercent: 0, duration: 0.09, ease: 'power3.out' }, E + 0.03)
          .fromTo(q('.ld-xp-label-in'), { yPercent: 118 }, { yPercent: 0, duration: 0.07, ease: 'power3.out' }, E + 0.06)
          .fromTo(q('.ld-xp-text'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.07 }, E + 0.08)

        // States 03–05 — principles: introduced through a horizontal mask, then one leads at a time
        seq
          .fromTo(q('.ld-pr-wrap'), { '--wipe': 0 }, { '--wipe': 1, duration: 0.08, ease: 'power2.out' }, P[0] - 0.03)
          .fromTo(rows, { x: () => -innerWidth * 0.012, opacity: 0 }, { x: 0, opacity: 1, duration: 0.06, stagger: 0.015, ease: 'power2.out' }, P[0] - 0.03)
        P.forEach((t, i) => {
          seq.fromTo(rows[i], { '--on': 0 }, { '--on': 1, duration: H }, t)
          if (i > 0) seq.to(rows[i - 1], { '--on': 0.18, duration: H }, t)
        })
        seq
          .fromTo(q('.ld-pr-progress'), { scaleY: 0 }, { scaleY: 1, duration: S - P[0], ease: 'none' }, P[0])
          .to(plate, { '--lx': 40, '--ly': 70, duration: S - P[0], ease: 'none' }, P[0])
          // the three settle into a coordinated composition
          .to(rows, { '--on': 0.82, duration: H }, S)
          .to(plate, { '--depth': 0.4, duration: 0.12 }, S)

        // State 06 — Closing + CTA
        seq
          .fromTo(q('.ld-close-rule'), { scaleX: 0 }, { scaleX: 1, duration: 0.06 }, C)
          .fromTo(q('.ld-close-in'), { yPercent: 118 }, { yPercent: 0, duration: 0.07, stagger: 0.03, ease: 'power3.out' }, C + 0.01)
          .fromTo(q('.ld-cta'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.06, ease: 'power3.out' }, C + 0.06)
          .set({}, {}, 1)

        // keep the CTA out of the tab order until it has revealed
        const cta = q('.ld-cta')[0]
        const gate = () => (seq.progress() < C + 0.05 ? cta.setAttribute('inert', '') : cta.removeAttribute('inert'))
        seq.eventCallback('onUpdate', gate)
        gate()
        cleanups.push(() => cta.removeAttribute('inert'))

        ScrollTrigger.refresh()
      })
    })

    return () => {
      cancelled = true
      cleanups.forEach((f) => f())
      ctx.revert()
    }
  }, [reduced])

  return (
    <section ref={root} className="ld-scroll" id="leadership" aria-labelledby="ld-title">
      <div className="ld-stage">
        <div className="ld-atmo" aria-hidden="true" />

        {/* Reify-style luminous hairline grid framing the composition */}
        <div className="ld-grid" aria-hidden="true">
          <i className="ld-grid-h ld-grid-h1" />
          <i className="ld-grid-h ld-grid-h2" />
          <i className="ld-grid-v ld-grid-v1" />
          <i className="ld-grid-v ld-grid-v2" />
        </div>

        <div className="ld-copy">
          <p className="ld-eyebrow">Experience &amp; Leadership</p>
          <h2 id="ld-title" className="ld-title" aria-label="Experience That Informs Execution.">
            <span className="ld-mask" aria-hidden="true">
              <span className="ld-hl">Experience That</span>
            </span>
            <span className="ld-mask" aria-hidden="true">
              <span className="ld-hl">
                Informs <em>Execution.</em>
              </span>
            </span>
          </h2>
          <p className="ld-lede">
            SCAS Advisory brings deep industry understanding and hands-on transformation leadership to complex business
            challenges across insurance, reinsurance and regulated financial services.
          </p>

          <div className="ld-pr-wrap">
            <p className="ld-pr-head">Advisory Principles</p>
            <ol className="ld-prs">
              <i className="ld-pr-progress" aria-hidden="true" />
              {PRINCIPLES.map((p) => (
                <li key={p.n} className="ld-pr">
                  <span className="ld-pr-num">{p.n}</span>
                  <div>
                    <h3 className="ld-pr-title">{p.title}</h3>
                    <p className="ld-pr-text">{p.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <figure className={`ld-plate${PORTRAIT ? ' has-portrait' : ''}`} aria-label="Sameer Chougule, Founder and Principal Consultant, SCAS Advisory">
          <div className="ld-plate-in">
            <div className="ld-plate-light" aria-hidden="true" />
            {PORTRAIT ? (
              <img className="ld-plate-art ld-portrait" src={PORTRAIT} alt="Sameer Chougule" decoding="async" />
            ) : (
              <div className="ld-plate-art ld-monogram" aria-hidden="true">
                <span>S</span>
                <span>C</span>
              </div>
            )}
            <div className="ld-plate-fade" aria-hidden="true" />
            <figcaption className="ld-plate-cap">
              <span className="ld-role">Featured Leader</span>
              <span className="ld-name">
                <span className="ld-mask">
                  <span className="ld-name-in">Sameer</span>
                </span>{' '}
                <span className="ld-mask">
                  <span className="ld-name-in">Chougule</span>
                </span>
              </span>
              <span className="ld-role ld-role-title">Founder &amp; Principal Consultant</span>
              <span className="ld-role ld-role-org">SCAS Advisory</span>
            </figcaption>
          </div>
          <p className="ld-region" aria-label="Based in Dubai, supporting organisations across the Middle East and global markets">
            Dubai <i>·</i> Middle East <i>·</i> Global Markets
          </p>
        </figure>

        {/* the experience figure belongs to the leader: professional experience, not company age */}
        <div className="ld-xp">
          <span className="ld-xp-rule" aria-hidden="true" />
          <p className="ld-xp-kicker">Professional Experience</p>
          <p className="ld-xp-fig">
            <span className="ld-mask ld-xp-num">
              <span className="ld-xp-num-in">
                20<em>+</em>
              </span>
            </span>
            <span className="ld-mask">
              <span className="ld-xp-label-in">Years of Experience</span>
            </span>
          </p>
          <p className="ld-xp-text">
            Transformation and operations leadership across complex business environments, with expertise in operating
            models, governance and execution.
          </p>
        </div>

        <div className="ld-close">
          <p className="ld-close-line" aria-label="Leadership Grounded in Experience. Advisory Focused on Results.">
            <span className="ld-close-rule" aria-hidden="true" />
            <span className="ld-mask" aria-hidden="true">
              <span className="ld-close-in">Leadership Grounded in Experience.</span>
            </span>
            <span className="ld-mask" aria-hidden="true">
              <span className="ld-close-in">
                Advisory Focused on <em>Results.</em>
              </span>
            </span>
          </p>
          <a className="ld-cta" href={LINKEDIN} target="_blank" rel="noopener noreferrer">
            <span>Connect With Sameer</span>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M4 12 12 4M6 4h6v6" fill="none" stroke="currentColor" strokeWidth="1.4" />
            </svg>
            <span className="ld-sr"> (LinkedIn, opens in a new tab)</span>
          </a>
        </div>
      </div>
    </section>
  )
}
