import { useLayoutEffect, useRef, useState } from 'react'
import { gsap, prefersReducedMotion, setScrollLocked } from '../lib/motion'

/** Total loader time (incl. exit). Hero intro is timed against this. */
export const LOADER_MS = 3000
export const LOADER_ACTIVE = typeof window !== 'undefined' && !prefersReducedMotion()
/** When the hero should begin its entrance (seconds after mount). */
export const HERO_DELAY = LOADER_ACTIVE ? 2.45 : 0.15

const WORDS = [
  { t: 'Jack', cls: '' },
  { t: 'of all', cls: 'ld__w--small' },
  { t: 'AI', cls: 'ld__w--ai' },
]

export default function Loader() {
  const root = useRef<HTMLDivElement>(null)
  const [done, setDone] = useState(!LOADER_ACTIVE)

  useLayoutEffect(() => {
    if (!LOADER_ACTIVE) return
    const el = root.current!
    const q = gsap.utils.selector(el)
    setScrollLocked(true)
    const finish = () => {
      setScrollLocked(false)
      setDone(true)
    }
    const hardCap = window.setTimeout(finish, LOADER_MS + 50) // never longer than 3s

    const tl = gsap.timeline({ onComplete: finish })
    // 0.0–0.7 masked reveal
    tl.from(q('.ld__char'), { yPercent: 45, autoAlpha: 0, filter: 'blur(10px)', duration: 0.6, stagger: 0.025, ease: 'power3.out', clearProps: 'filter' }, 0)
      .from(q('.ld__rule'), { scaleX: 0, duration: 0.7, ease: 'expo.inOut' }, 0)
      .from(q('.ld__meta'), { autoAlpha: 0, y: 10, duration: 0.5, stagger: 0.08, ease: 'power2.out' }, 0.25)
      // 0.7–1.7 letters transform
      .to(q('.ld__w:not(.ld__w--ai) .ld__mask'), { yPercent: -7, duration: 0.42, stagger: { each: 0.04, from: 'start' }, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0.7)
      .fromTo(q('.ld__w--ai'), { letterSpacing: '0.1em' }, { letterSpacing: '-0.06em', duration: 1, ease: 'expo.inOut' }, 0.7)
      .to(q('.ld__w--ai'), { color: '#2f6bff', duration: 0.4 }, 1.1)
      .fromTo(q('.ld__dot'), { scale: 0 }, { scale: 1, duration: 0.5, ease: 'back.out(3)' }, 1.3)
      // 1.7–2.3 settle
      .to(q('.ld__word'), { scale: 0.96, duration: 0.6, ease: 'power2.inOut' }, 1.7)
      .to(q('.ld__rule i'), { scaleX: 1, duration: 0.6, ease: 'power2.inOut' }, 1.7)
      // 2.3–3.0 cinematic exit
      .to(q('.ld__word'), { yPercent: -40, autoAlpha: 0, duration: 0.55, ease: 'power3.in' }, 2.3)
      .to(q('.ld__meta, .ld__rule'), { autoAlpha: 0, duration: 0.3 }, 2.3)
      .to(el, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.65, ease: 'expo.inOut' }, 2.35)
    return () => {
      window.clearTimeout(hardCap)
      tl.kill()
      setScrollLocked(false)
    }
  }, [])

  if (done) return null
  return (
    <div ref={root} className="ld" aria-hidden="true">
      <p className="ld__meta ld__meta--tl mono">Independent AI technology advisory</p>
      <p className="ld__meta ld__meta--tr mono">Jack Watts</p>
      <h2 className="ld__word">
        {WORDS.map((w) => (
          <span key={w.t} className={`ld__w ${w.cls}`}>
            {w.t.split('').map((c, i) => (
              <span key={i} className="ld__mask">
                <span className="ld__char">{c === ' ' ? ' ' : c}</span>
              </span>
            ))}
            {w.cls === 'ld__w--ai' && <span className="ld__dot" />}
          </span>
        ))}
      </h2>
      <div className="ld__rule">
        <i />
      </div>
      <p className="ld__meta ld__meta--bl mono">Strategy · Infrastructure · Ecosystem</p>
      <p className="ld__meta ld__meta--br mono">jackofallai.co.uk</p>
    </div>
  )
}
