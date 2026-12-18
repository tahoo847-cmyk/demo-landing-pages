import { useRef } from 'react'
import { AUDIENCES } from '../lib/content'
import { gsap, prefersReducedMotion, useGSAP } from '../lib/motion'
import SplitWords from './SplitWords'

export default function Advises() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const el = root.current!
      const q = gsap.utils.selector(el)
      if (prefersReducedMotion()) return

      q('.ad__card').forEach((card) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: card, start: 'top 85%' } })
        tl.fromTo(card.querySelector('.ad__media'), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut' })
          .from(card.querySelector('.ad__media img'), { scale: 1.35, duration: 1.8, ease: 'expo.out' }, 0.2)
          .from(card.querySelectorAll('.ad__meta > *'), { y: 24, autoAlpha: 0, stagger: 0.08, duration: 0.9 }, 0.6)
      })
      // Opposing columns drift at different speeds.
      q<HTMLElement>('[data-speed]').forEach((n) => {
        const s = Number(n.dataset.speed)
        gsap.fromTo(n, { y: 80 * s }, { y: -80 * s, ease: 'none', scrollTrigger: { trigger: n, start: 'top bottom', end: 'bottom top', scrub: true } })
      })
      q('.ad__line').forEach((line, i) => {
        gsap.from(line.querySelectorAll('.w > span'), { yPercent: 110, duration: 1.3, stagger: 0.06, scrollTrigger: { trigger: line, start: 'top 85%' } })
        gsap.fromTo(line, { xPercent: i ? 8 : -6 }, { xPercent: i ? -4 : 4, ease: 'none', scrollTrigger: { trigger: line, start: 'top bottom', end: 'bottom top', scrub: true } })
      })
    },
    { scope: root },
  )

  const card = (i: number, cls: string, speed: number) => {
    const a = AUDIENCES[i]
    return (
      <article className={`ad__card ${cls}`} data-speed={speed}>
        <figure className="ad__media">
          <img src={a.image} alt={a.alt} loading="lazy" decoding="async" draggable={false} />
        </figure>
        <div className="ad__meta">
          <p className="mono ad__idx">( 0{i + 1} )</p>
          <h3 className="ad__title">{a.title}</h3>
          <p className="ad__body">{a.body}</p>
          <p className="mono ad__who">{a.who}</p>
        </div>
      </article>
    )
  }

  return (
    <section id="advises" ref={root} className="ad" data-nav-tone="light" aria-labelledby="ad-title">
      <h2 id="ad-title" className="sr-only">
        The right technology. The right direction. Who Jack advises.
      </h2>
      <div className="ad__top">
        <p className="label">Who Jack advises</p>
        <p className="label ad__note">Advisory audiences — not a client list</p>
      </div>

      <div className="ad__grid">
        <p className="ad__line ad__line--a" aria-hidden>
          <SplitWords text="The right technology." />
        </p>
        {card(0, 'ad__card--a', 0.4)}
        {card(1, 'ad__card--b', 1.1)}
        {card(2, 'ad__card--c', 0.6)}
        {card(3, 'ad__card--d', 1.2)}
        <p className="ad__line ad__line--b" aria-hidden>
          <SplitWords text="The right direction." />
        </p>
      </div>
    </section>
  )
}
