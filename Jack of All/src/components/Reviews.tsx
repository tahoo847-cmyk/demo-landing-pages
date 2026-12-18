import { useRef } from 'react'
import { REVIEWS } from '../lib/content'
import type { Review } from '../lib/content'
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from '../lib/motion'
import SplitWords from './SplitWords'

function ReviewCard({ r, i }: { r: Review; i: number }) {
  const pending = !r.quote
  return (
    <article className={`rv__card${pending ? ' is-pending' : ''}`} aria-label={pending ? `Testimonial ${i + 1}: pending client approval` : `Testimonial from ${r.name}`}>
      <div className="rv__card-top">
        <span className="mono rv__idx">( 0{i + 1} )</span>
        {pending && <span className="mono rv__badge">Client testimonial — pending approval</span>}
      </div>
      {pending ? (
        <div className="rv__ghost" aria-hidden>
          <span className="rv__qmark">“</span>
          <i style={{ width: '94%' }} />
          <i style={{ width: '88%' }} />
          <i style={{ width: '72%' }} />
          <i style={{ width: '40%' }} />
        </div>
      ) : (
        <blockquote className="rv__quote">“{r.quote}”</blockquote>
      )}
      <footer className="rv__who">
        <span className="rv__avatar" aria-hidden />
        <span>
          <strong>{r.name ?? 'Name — to be confirmed'}</strong>
          <em>{r.role && r.company ? `${r.role}, ${r.company}` : 'Role & organisation — to be confirmed'}</em>
        </span>
      </footer>
    </article>
  )
}

export default function Reviews() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const el = root.current!
      const q = gsap.utils.selector(el)
      // 6 → 7: soft grey resolves into the deep blue atmosphere.
      gsap.fromTo(el, { backgroundColor: '#e9eaee' }, { backgroundColor: '#060912', ease: 'none', scrollTrigger: { trigger: el, start: 'top 90%', end: 'top 20%', scrub: true } })
      // Atmosphere drifts as you read through the cards.
      gsap.fromTo(q('.rv__atmos'), { '--gx': '20%', '--gy': '20%' }, { '--gx': '70%', '--gy': '85%', ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: true } })
      // 7 → 8: the blue settles into black.
      gsap.to(q('.rv__atmos'), { opacity: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'bottom 80%', end: 'bottom top', scrub: true } })

      const cards = q<HTMLElement>('.rv__card')
      cards.forEach((c) =>
        ScrollTrigger.create({
          trigger: c,
          start: 'top 62%',
          end: 'bottom 38%',
          onToggle: (s) => c.classList.toggle('is-active', s.isActive),
          onLeave: () => c.classList.add('is-past'),
          onEnterBack: () => c.classList.remove('is-past'),
        }),
      )
      if (prefersReducedMotion()) return
      gsap.from(q('.rv__statement .w > span'), { yPercent: 110, duration: 1.4, stagger: 0.06, scrollTrigger: { trigger: el, start: 'top 60%' } })
      cards.forEach((c) =>
        gsap.fromTo(c, { rotateX: 8, y: 80 }, { rotateX: 0, y: 0, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'top 55%', scrub: true } }),
      )
    },
    { scope: root },
  )

  return (
    <section id="reviews" ref={root} className="rv" data-nav-tone="dark" aria-labelledby="rv-title">
      <span className="rv__atmos" aria-hidden />
      <div className="rv__grid">
        <div className="rv__sticky">
          <p className="label">Client perspectives</p>
          <h2 id="rv-title" className="rv__statement">
            <SplitWords text="Trust is earned" />{' '}
            <span className="rv__dim">
              <SplitWords text="through experience." />
            </span>
          </h2>
          <p className="rv__note">Testimonials will be published here once approved by the clients concerned.</p>
        </div>
        <div className="rv__cards">
          {REVIEWS.map((r, i) => (
            <ReviewCard key={i} r={r} i={i} />
          ))}
        </div>
      </div>
    </section>
  )
}
