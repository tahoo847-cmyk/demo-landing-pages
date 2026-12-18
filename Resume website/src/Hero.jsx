import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './hero.css'

gsap.registerPlugin(ScrollTrigger)

const lerp = (a, b, t) => a + (b - a) * t
const clamp01 = (v) => Math.min(Math.max(v, 0), 1)

/**
 * Editorial cover hero.
 * Layers (back → front): blurred library plate, sharp focal "window" (masked
 * with clip-path), offset print frame, typography. Scroll opens the window to
 * full bleed, lifts the masthead apart and fades the cover into the page.
 */
export default function Hero({ id, title, roles, quote, quoteSource, caption, image, portrait, Badge, Nav, badge, href }) {
  const root = useRef(null)
  const words = title.split(' ')

  useLayoutEffect(() => {
    const el = root.current
    const q = (s) => el.querySelector(s)
    const panel = q('.cover-panel')
    const focus = q('.cover-focus')
    const focusImg = q('.cover-focus img')
    const frame = q('.cover-frame')
    const letters = [...el.querySelectorAll('.ch')]
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // Geometry of the window, read from CSS custom properties per breakpoint.
    const geo = { w: 0, h: 0, pad: 0, t: 0, r: 0, b: 0, l: 0 }
    const readGeo = () => {
      const cs = getComputedStyle(el)
      const n = (v) => parseFloat(cs.getPropertyValue(v)) || 0
      geo.w = panel.clientWidth
      geo.h = panel.clientHeight
      geo.pad = n('--pad')
      const iw = geo.w - geo.pad * 2
      const ih = geo.h - geo.pad * 2
      geo.t = geo.pad + n('--wt') * ih
      geo.b = geo.pad + n('--wb') * ih
      geo.l = geo.pad + n('--wl') * iw
      geo.r = geo.pad + n('--wr') * iw
    }

    // r = intro reveal (0 → 1), s = scroll opening (0 → 1)
    const state = { r: reduce ? 1 : 0, s: 0 }
    const render = () => {
      const { r, s } = state
      const winH = geo.h - geo.t - geo.b
      const top = lerp(geo.t + winH, geo.t, r) // window wipes up from its base
      const rad = ((geo.w - geo.l - geo.r) / 2) * (1 - s)
      focus.style.clipPath = `inset(${lerp(top, 0, s)}px ${lerp(geo.r, 0, s)}px ${lerp(geo.b, 0, s)}px ${lerp(geo.l, 0, s)}px round ${rad}px ${rad}px 0px 0px)`
      panel.style.clipPath = `inset(${geo.pad * (1 - s)}px)`
    }
    const relayout = () => { readGeo(); render() }
    relayout()

    if (reduce) {
      window.addEventListener('resize', relayout)
      return () => window.removeEventListener('resize', relayout)
    }

    const ctx = gsap.context(() => {
      gsap.set(focus, { transformPerspective: 1400 })
      // ── Intro ───────────────────────────────────────────────
      const intro = gsap.timeline({ defaults: { ease: 'expo.out' } })
      intro
        .from('.cover-bg-in', { scale: 1.32, opacity: 0, duration: 2.2 }, 0)
        .to(state, { r: 1, duration: 1.6, ease: 'expo.inOut', onUpdate: render }, 0.25)
        .from('.cover-focus-in', { scale: 1.5, duration: 2.2 }, 0.25)
        .from('.ch-in', { yPercent: 110, duration: 1.3, stagger: 0.045 }, 0.7)
        .from('.cover-frame-in', { opacity: 0, scale: 1.06, duration: 1.4 }, 1.1)
        .from('.cover-meta-in > *, .cover-caption, .cover-cue', { opacity: 0, y: 24, duration: 1.2, stagger: 0.08 }, 1.2)
        .from('.cover-chrome > *', { opacity: 0, duration: 1.2, stagger: 0.1 }, 1.0)

      // ── Scroll sequence ────────────────────────────────────
      const mid = (letters.length - 1) / 2
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.9,
          invalidateOnRefresh: true,
          onRefresh: relayout,
        },
      })
      tl.to(state, { s: 1, duration: 0.6, ease: 'power2.inOut', onUpdate: render }, 0)
        .to(focusImg, { scale: 1.02, duration: 0.7, ease: 'power1.inOut' }, 0)
        .to('.cover-bg', { scale: 1.02, duration: 0.6 }, 0)
        .to(frame, { opacity: 0, scale: 1.12, duration: 0.3 }, 0)
        .to('.cover-meta', { y: -80, opacity: 0, duration: 0.3 }, 0)
        .to('.cover-aux', { opacity: 0, duration: 0.2 }, 0)
        .to('.cover-chrome', { opacity: 0, y: -30, duration: 0.3 }, 0.15)
        .to(letters, {
          y: (i) => -(window.innerHeight * (0.1 + Math.abs(i - mid) / mid * 0.08)),
          x: (i) => (window.innerWidth < 810 ? 0 : (i - mid) * window.innerWidth * 0.006),
          duration: 0.75,
          ease: 'power1.in',
        }, 0.1)
        .to('.cover-name', { opacity: 0.1, duration: 0.32, ease: 'power1.in' }, 0.66)
        .to('.cover-shade', { opacity: 1, duration: 0.4, ease: 'power1.in' }, 0.6)
        .to(focusImg, { filter: 'brightness(.55) saturate(.8)', duration: 0.4 }, 0.6)

      // ── Pointer parallax (fine pointers only) ──────────────
      if (window.matchMedia('(pointer: fine)').matches) {
        const mk = (sel, prop, dur = 1.1) => gsap.quickTo(sel, prop, { duration: dur, ease: 'power3.out' })
        const L = {
          bgX: mk('.cover-bg-in', 'x'), bgY: mk('.cover-bg-in', 'y'),
          fX: mk(focus, 'x'), fY: mk(focus, 'y'),
          fRX: mk(focus, 'rotationX', 1.4), fRY: mk(focus, 'rotationY', 1.4),
          iX: mk('.cover-focus-in', 'x'), iY: mk('.cover-focus-in', 'y'),
          frX: mk('.cover-frame-in', 'x'), frY: mk('.cover-frame-in', 'y'),
          nX: mk('.cover-name-in', 'x'), nY: mk('.cover-name-in', 'y'),
          mX: mk('.cover-meta-in', 'x'), mY: mk('.cover-meta-in', 'y'),
        }
        const move = (nx, ny) => {
          const k = 1 - state.s // depth collapses as the window opens to full bleed
          L.bgX(nx * -14); L.bgY(ny * -10)
          L.fX(nx * 16 * k); L.fY(ny * 12 * k)
          L.fRY(nx * 3 * k); L.fRX(ny * -2.5 * k)
          L.iX(nx * -22 * k); L.iY(ny * -16 * k)
          L.frX(nx * 28 * k); L.frY(ny * 22 * k)
          L.nX(nx * 10); L.nY(ny * 6)
          L.mX(nx * 6); L.mY(ny * 5)
        }
        const onMove = (e) => {
          const b = el.getBoundingClientRect()
          if (b.bottom < 0) return
          move((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1)
        }
        const onLeave = () => move(0, 0)
        window.addEventListener('pointermove', onMove, { passive: true })
        document.documentElement.addEventListener('pointerleave', onLeave)
        return () => {
          window.removeEventListener('pointermove', onMove)
          document.documentElement.removeEventListener('pointerleave', onLeave)
        }
      }
    }, el)

    window.addEventListener('resize', relayout)
    return () => { window.removeEventListener('resize', relayout); ctx.revert() }
  }, [])

  return (
    <header className="hero hero-cover" id={id} ref={root}>
      <div className="cover-stage">
        <div className="panel cover-panel">
          <div className="cover-bg" aria-hidden="true">
            <div className="cover-bg-in" style={{ backgroundImage: `url(${image})` }} />
          </div>

          <div className="cover-focus" aria-hidden="true">
            <div className="cover-focus-in">
              <img src={portrait || image} alt="" decoding="async" fetchpriority="high" />
            </div>
          </div>

          <div className="cover-frame" aria-hidden="true"><div className="cover-frame-in" /></div>
          <div className="cover-aux" aria-hidden="true">
            <p className="cover-caption">{caption}</p>
            <div className="cover-cue"><span>Scroll</span><i /></div>
          </div>

          <div className="cover-meta"><div className="cover-meta-in">
            <p className="cover-kicker">
              {roles.map((r, i) => <span key={r}>{i > 0 && <i>✦</i>}{r}</span>)}
            </p>
            {quote && <blockquote className="cover-quote">“{quote}”<cite>{quoteSource}</cite></blockquote>}
          </div></div>

          <h1 className="cover-name" aria-label={title}>
            <span className="cover-name-in" aria-hidden="true">
              {words.map((w) => (
                <span className="word" key={w}>
                  {w.split('').map((c, i) => (
                    <span className="ch" key={i}><span className="ch-in"><span className="ch-h">{c}</span></span></span>
                  ))}
                </span>
              ))}
            </span>
          </h1>

          <div className="cover-shade" aria-hidden="true" />

          <div className="cover-chrome">
            <Badge text={badge} href={href} />
            <Nav />
          </div>
        </div>
      </div>
    </header>
  )
}
