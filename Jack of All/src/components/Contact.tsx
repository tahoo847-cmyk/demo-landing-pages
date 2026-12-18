import { useRef } from 'react'
import type { MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from 'react'
import { LINKS } from '../lib/content'
import { gsap, prefersReducedMotion, scrollToHash, useGSAP } from '../lib/motion'

const LINES = ["Let's", 'make AI', 'work.']

export default function Contact() {
  const root = useRef<HTMLElement>(null)
  const btn = useRef<HTMLAnchorElement>(null)

  useGSAP(
    () => {
      const el = root.current!
      const q = gsap.utils.selector(el)
      if (prefersReducedMotion()) return
      gsap.from(q('.ct__line > span'), { yPercent: 105, duration: 1.6, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: q('.ct__title')[0], start: 'top 80%' } })
      q('.ct__line').forEach((l, i) =>
        gsap.fromTo(l, { xPercent: [-6, 8, -3][i] }, { xPercent: [3, -4, 6][i], ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom bottom', scrub: true } }),
      )
      gsap.from(q('[data-ct-fade]'), { y: 30, autoAlpha: 0, duration: 1.1, stagger: 0.1, scrollTrigger: { trigger: q('.ct__actions')[0], start: 'top 92%' } })
      gsap.from(q('.ct__rule'), { scaleX: 0, transformOrigin: 'left', duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: q('.ct__foot')[0], start: 'top 98%' } })
    },
    { scope: root },
  )

  // Pointer-responsive primary CTA.
  const onMove = (e: ReactPointerEvent<HTMLAnchorElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - r.left - r.width / 2
    const y = e.clientY - r.top - r.height / 2
    gsap.to(e.currentTarget, { x: x * 0.3, y: y * 0.3, duration: 0.6, ease: 'power3.out' })
    gsap.to(e.currentTarget.querySelector('.ct__btn-label'), { x: x * 0.12, y: y * 0.12, duration: 0.6, ease: 'power3.out' })
  }
  const onLeave = (e: ReactPointerEvent<HTMLAnchorElement>) => {
    gsap.to(e.currentTarget, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, 0.4)' })
    gsap.to(e.currentTarget.querySelector('.ct__btn-label'), { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, 0.4)' })
  }
  const toTop = (e: ReactMouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    scrollToHash('#top')
  }

  return (
    <section id="contact" ref={root} className="ct" data-nav-tone="dark" aria-labelledby="ct-title">
      <h2 id="ct-title" className="ct__title">
        {LINES.map((l, i) => (
          <span key={l} className={`ct__line ct__line--${i}`}>
            <span>{l}</span>
          </span>
        ))}
      </h2>

      <div className="ct__actions">
        <p className="ct__copy" data-ct-fade>
          Book an initial consultation to discuss your objectives, commercial challenges and where Jack of all AI may be able to add value.
          <span className="mono">30 minutes · Online consultation</span>
        </p>
        <a
          ref={btn}
          className="ct__btn"
          href={LINKS.book}
          target="_blank"
          rel="noopener noreferrer"
          onPointerMove={onMove}
          onPointerLeave={onLeave}
          data-ct-fade
        >
          <span className="ct__btn-label">
            Book an Advisory Call <span aria-hidden>↗</span>
          </span>
        </a>
        <a className="ct__link" href={LINKS.email} data-ct-fade>
          <span className="mono">Get in touch</span>
          <span className="ct__link-text">{LINKS.emailLabel}</span>
        </a>
      </div>

      <footer className="ct__foot">
        <span className="ct__rule" aria-hidden />
        <p className="ct__brand">
          Jack of all <b>AI</b>
        </p>
        <ul className="ct__links">
          <li>
            <a href={LINKS.linkedinJack} target="_blank" rel="noopener noreferrer">
              Jack on LinkedIn
            </a>
          </li>
          <li>
            <a href={LINKS.linkedinCompany} target="_blank" rel="noopener noreferrer">
              Company LinkedIn
            </a>
          </li>
          <li>
            <a href={LINKS.email}>Email</a>
          </li>
          <li>
            <a href={LINKS.privacy} target="_blank" rel="noopener noreferrer">
              Privacy
            </a>
          </li>
        </ul>
        <p className="ct__legal mono">© {new Date().getFullYear()} Jack of all AI</p>
        <a className="ct__top mono" href="#top" onClick={toTop}>
          Back to top ↑
        </a>
      </footer>
    </section>
  )
}
