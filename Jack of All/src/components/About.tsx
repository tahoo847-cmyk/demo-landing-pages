import { useRef } from 'react'
import { gsap, prefersReducedMotion, useGSAP } from '../lib/motion'
import SplitWords from './SplitWords'

const EXPERIENCE = [
  { name: 'NVIDIA', note: 'Accelerated computing' },
  { name: 'Oracle', note: 'Enterprise technology & cloud' },
  { name: 'NetApp', note: 'Data infrastructure' },
]

const MARKETS = ['AI Startups & Scaleups', 'Neoclouds & Data Centre Operators', 'Technology Vendors & ISVs']

export default function About() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const el = root.current!
      const q = gsap.utils.selector(el)
      // Dark → warm-white hand-off from the hero.
      gsap.fromTo(
        el,
        { backgroundColor: '#0a0a0b', color: '#f4f4f2' },
        {
          backgroundColor: '#f2efe9',
          color: '#0a0a0b',
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top 85%', end: 'top 15%', scrub: true },
        },
      )
      if (prefersReducedMotion()) return

      gsap.from(q('.about__statement .w > span'), {
        yPercent: 110,
        duration: 1.3,
        stagger: 0.035,
        scrollTrigger: { trigger: q('.about__statement')[0], start: 'top 75%' },
      })
      q('[data-line]').forEach((line) =>
        gsap.from(line, { scaleX: 0, transformOrigin: 'left', duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: line, start: 'top 90%' } }),
      )
      gsap.from(q('.about__bio > *'), {
        y: 28,
        autoAlpha: 0,
        stagger: 0.09,
        scrollTrigger: { trigger: q('.about__bio')[0], start: 'top 80%' },
      })
      // Opposing column drift.
      gsap.fromTo(q('.about__statement'), { y: 60 }, { y: -60, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } })
      gsap.fromTo(q('.about__bio'), { y: -20 }, { y: 50, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } })

      q('.exp__row').forEach((row) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 88%' } })
        tl.from(row.querySelector('.exp__name > span'), { yPercent: 105, duration: 1.3 })
          .from(row.querySelectorAll('.exp__meta > *'), { y: 14, autoAlpha: 0, stagger: 0.08, duration: 0.9 }, 0.2)
      })
      // Composition shift: the names track sideways as you scroll past.
      q('.exp__name').forEach((n, i) =>
        gsap.fromTo(n, { xPercent: i % 2 ? 6 : -2 }, { xPercent: i % 2 ? -2 : 6, ease: 'none', scrollTrigger: { trigger: n, start: 'top bottom', end: 'bottom top', scrub: true } }),
      )
    },
    { scope: root },
  )

  return (
    <section id="about" ref={root} className="about" data-nav-tone="light" aria-labelledby="about-title">
      <div className="about__head">
        <span className="rule" data-line aria-hidden />
        <p className="label about__head-right">Founder &amp; Lead Strategic Adviser</p>
      </div>

      <div className="about__grid">
        <h2 id="about-title" className="about__statement">
          <SplitWords text="Technical understanding." />{' '}
          <span className="about__muted">
            <SplitWords text="Commercial experience." />
          </span>{' '}
          <SplitWords text="Industry perspective." />
        </h2>

        <div className="about__bio">
          <p className="about__name">Jack Watts</p>
          <p className="about__lede">
            An independent strategic adviser specialising in AI infrastructure, commercial strategy and ecosystem development.
          </p>
          <p>
            With a career spanning enterprise technology, accelerated computing, AI infrastructure and cloud services, Jack brings together
            technical understanding and commercial experience across the organisations building and commercialising AI.
          </p>
          <p>
            Through Jack of all AI, he supports founders, infrastructure operators and technology businesses in navigating an increasingly complex
            AI supply chain.
          </p>
          <div className="about__markets">
            <p className="label">Advises across</p>
            <ul>
              {MARKETS.map((m, i) => (
                <li key={m}>
                  <span className="mono">0{i + 1}</span>
                  {m}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="exp" aria-labelledby="exp-title">
        <div className="exp__head">
          <p id="exp-title" className="label">
            Previous career experience
          </p>
          <p className="label exp__disclaimer">Past roles — not clients or partnerships</p>
        </div>
        <ul className="exp__list">
          {EXPERIENCE.map((e, i) => (
            <li key={e.name} className="exp__row">
              <span className="rule" data-line aria-hidden />
              <span className="exp__name">
                <span>{e.name}</span>
              </span>
              <span className="exp__meta">
                <span className="mono">( 0{i + 1} )</span>
                <span>{e.note}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="exp__also">
          <span className="label">Also</span> Aethir · NexGen Cloud · SCC · independent advisory engagements
        </p>
      </div>
    </section>
  )
}
