import { useEffect, useRef } from 'react'
import type { MouseEvent as ReactMouseEvent } from 'react'
import { LINKS } from '../lib/content'
import { gsap, prefersReducedMotion, scrollToHash, useGSAP } from '../lib/motion'
import SplitWords from './SplitWords'
import { HERO_DELAY } from './Loader'

export default function Hero() {
  const root = useRef<HTMLElement>(null)
  const canvasHost = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)

  // Gentle pointer depth on the photograph (fine pointers only).
  useEffect(() => {
    if (prefersReducedMotion() || !matchMedia('(pointer: fine)').matches) return
    const xTo = gsap.quickTo(imgRef.current, 'xPercent', { duration: 1.6, ease: 'power3.out' })
    const yTo = gsap.quickTo(imgRef.current, 'yPercent', { duration: 1.6, ease: 'power3.out' })
    const onMove = (e: PointerEvent) => {
      xTo((e.clientX / innerWidth - 0.5) * -1.6)
      yTo((e.clientY / innerHeight - 0.5) * -1.2)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  useGSAP(
    () => {
      const reduced = prefersReducedMotion()
      const q = gsap.utils.selector(root)
      if (!reduced) {
        const tl = gsap.timeline({ delay: HERO_DELAY })
        tl.from(q('.hero__rule'), { scaleX: 0, transformOrigin: 'left', duration: 1.6, ease: 'expo.inOut', stagger: 0.1 })
          .from(q('.hero__title .w > span'), { yPercent: 110, rotate: 4, duration: 1.4, stagger: 0.06 }, 0.25)
          .from(q('[data-hero-fade]'), { y: 24, autoAlpha: 0, duration: 1.1, stagger: 0.08 }, 0.9)
          .from(canvasHost.current, { autoAlpha: 0, scale: 1.12, duration: 2.6, ease: 'power3.out' }, 0)
      }
      // Exit: content lifts and dims, stack recedes — hands off to About.
      gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
        defaults: { ease: 'none' },
      })
        .to(q('.hero__inner'), { yPercent: reduced ? 0 : -18, autoAlpha: 0.15 }, 0)
        .to(canvasHost.current, { yPercent: reduced ? 0 : 18, scale: 1.08, autoAlpha: 0.35 }, 0)
    },
    { scope: root },
  )

  const go = (e: ReactMouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    scrollToHash('#expertise')
  }

  return (
    <section id="top" ref={root} className="hero" data-nav-tone="dark" aria-labelledby="hero-title">
      <div ref={canvasHost} className="hero__canvas" aria-hidden>
        <img
          ref={imgRef}
          src="https://images.unsplash.com/photo-1672679121182-539a127122d0?auto=format&fit=crop&w=2200&q=78"
          srcSet="https://images.unsplash.com/photo-1672679121182-539a127122d0?auto=format&fit=crop&w=1100&q=75 1100w, https://images.unsplash.com/photo-1672679121182-539a127122d0?auto=format&fit=crop&w=2200&q=78 2200w"
          sizes="100vw"
          alt=""
          fetchPriority="high"
          decoding="async"
        />
      </div>
      <div className="hero__vignette" aria-hidden />

      <div className="hero__inner">
        <div className="hero__top">
          <span className="hero__rule" aria-hidden />
          <p className="label hero__top-right" data-hero-fade>
            Independent AI Technology Advisory
          </p>
        </div>

        <h1 id="hero-title" className="hero__title">
          <SplitWords text="Turning AI ambition into business reality" trail={<span className="hero__dot">.</span>} />
        </h1>

        <div className="hero__foot">
          <span className="hero__rule" aria-hidden />
          <p className="hero__who" data-hero-fade>
            <strong>Jack Watts</strong>
            <span>Independent AI Technology Adviser</span>
          </p>
          <p className="hero__copy" data-hero-fade>
            Independent AI technology advisory connecting strategy, infrastructure, and practical business outcomes.
          </p>
          <div className="hero__ctas" data-hero-fade>
            <a className="btn btn--ghost" href="#expertise" onClick={go}>
              Explore My Expertise <span aria-hidden>↓</span>
            </a>
            <a className="btn btn--solid" href={LINKS.book} target="_blank" rel="noopener noreferrer">
              Book an Advisory Call <span aria-hidden>↗</span>
            </a>
          </div>
        </div>
      </div>

      <div className="hero__scroll label" aria-hidden data-hero-fade>
        <span>Scroll</span>
        <i />
      </div>
    </section>
  )
}

