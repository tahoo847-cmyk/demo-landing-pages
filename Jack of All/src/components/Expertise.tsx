import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react'
import { EXPERTISE, LINKS } from '../lib/content'
import { gsap, prefersReducedMotion, useGSAP } from '../lib/motion'
import SplitWords from './SplitWords'

const canHover = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches

export default function Expertise() {
  const root = useRef<HTMLElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  // Hover previews a row; a click / keyboard selection is the only state that persists.
  const [hovered, setHovered] = useState<number | null>(null)
  const [selected, setSelected] = useState<number | null>(null)
  const active = hovered ?? selected

  // Reserve room for one open row so expanding never changes page height (keeps pins below exact).
  useEffect(() => {
    const list = listRef.current!
    const fit = () => {
      const rows = [...list.querySelectorAll<HTMLElement>('.xp__trigger')].reduce((h, t) => h + t.offsetHeight + 1, 0)
      const panel = Math.max(...[...list.querySelectorAll<HTMLElement>('.xp__panel-inner')].map((p) => p.scrollHeight))
      list.style.minHeight = `${rows + panel + 1}px`
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(list)
    return () => ro.disconnect()
  }, [])

  useGSAP(
    () => {
      const el = root.current!
      const q = gsap.utils.selector(el)
      // 3 → 4: the light corridor world closes into a dark stage that grows to full bleed.
      gsap.fromTo(
        q('.xp__stage'),
        { clipPath: 'inset(9% 7% 0% 7% round 28px)' },
        { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 10%', scrub: true } },
      )
      // 4 → 5: the stage recedes as the white editorial section rises over it.
      gsap.to(q('.xp__stage-inner'), {
        scale: 0.94,
        opacity: 0.4,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'bottom bottom', end: 'bottom top', scrub: true },
      })
      if (prefersReducedMotion()) return
      gsap.from(q('.xp__statement .w > span'), {
        yPercent: 110,
        duration: 1.4,
        stagger: 0.07,
        scrollTrigger: { trigger: q('.xp__statement')[0], start: 'top 80%' },
      })
      gsap.fromTo(q('.xp__statement-b'), { xPercent: 12 }, { xPercent: -4, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'center top', scrub: true } })
      gsap.from(q('.xp__row'), {
        y: 60,
        autoAlpha: 0,
        duration: 1.1,
        stagger: 0.08,
        scrollTrigger: { trigger: q('.xp__list')[0], start: 'top 85%' },
      })
    },
    { scope: root },
  )

  // Pointer depth on the active visual.
  const onMove = useCallback((e: ReactPointerEvent<HTMLElement>) => {
    if (!canHover()) return
    const img = e.currentTarget.querySelector<HTMLElement>('.xp__row.is-active .xp__media img')
    if (!img) return
    const r = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    gsap.to(img, { xPercent: x * -4, yPercent: y * -4, duration: 0.9, ease: 'power3.out', overwrite: 'auto' })
  }, [])

  // Magnetic CTA.
  const onMagnet = (e: ReactPointerEvent<HTMLAnchorElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    gsap.to(e.currentTarget, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.5, ease: 'power3.out' })
  }
  const onMagnetOut = (e: ReactPointerEvent<HTMLAnchorElement>) => gsap.to(e.currentTarget, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.45)' })

  const accent = active === null ? '#2f6bff' : EXPERTISE[active].accent

  return (
    <section id="expertise" ref={root} className="xp" data-nav-tone="dark" aria-labelledby="xp-title">
      <div className="xp__stage" style={{ '--accent': accent } as CSSProperties}>
        <div className="xp__stage-inner">
          <span className="xp__glow" aria-hidden />
          <h2 id="xp-title" className="xp__statement">
            <span className="xp__statement-a">
              <SplitWords text="Complexity" />
            </span>
            <span className="xp__statement-b">
              <span className="xp__into">into</span> <SplitWords text="clarity." />
            </span>
          </h2>
          <div className="xp__intro">
            <p className="label">Advisory practices</p>
            <p>Interconnected practices, designed around commercial outcomes rather than isolated technology decisions.</p>
          </div>

          <ul ref={listRef} className="xp__list" onPointerMove={onMove} onPointerLeave={() => setHovered(null)}>
            {EXPERTISE.map((s, i) => {
              const open = i === active
              return (
                <li
                  key={s.name}
                  className={`xp__row${open ? ' is-active' : ''}`}
                  style={{ '--row-accent': s.accent } as CSSProperties}
                  onPointerEnter={() => canHover() && setHovered(i)}
                  onPointerLeave={() => setHovered((cur) => (cur === i ? null : cur))}
                >
                  <h3 className="xp__h">
                    <button
                      type="button"
                      className="xp__trigger"
                      aria-expanded={open}
                      aria-controls={`xp-panel-${i}`}
                      id={`xp-tab-${i}`}
                      onClick={() => setSelected((cur) => (cur === i ? null : i))}
                    >
                      <span className="xp__num mono">0{i + 1}</span>
                      <span className="xp__name">{s.name}</span>
                      <span className="xp__cat mono">{s.category}</span>
                      <span className="xp__plus" aria-hidden />
                    </button>
                  </h3>
                  <div className="xp__panel" id={`xp-panel-${i}`} role="region" aria-labelledby={`xp-tab-${i}`}>
                    <div className="xp__panel-inner">
                      <div className="xp__copy">
                        <p className="xp__body">{s.body}</p>
                        <ul className="xp__points">
                          {s.points.map((p) => (
                            <li key={p}>{p}</li>
                          ))}
                        </ul>
                        <a
                          className="xp__cta"
                          href={LINKS.book}
                          target="_blank"
                          rel="noopener noreferrer"
                          tabIndex={open ? 0 : -1}
                          onPointerMove={onMagnet}
                          onPointerLeave={onMagnetOut}
                        >
                          Discuss this practice <span aria-hidden>↗</span>
                        </a>
                      </div>
                      <figure className="xp__media">
                        <img src={s.image} alt={s.alt} loading="lazy" decoding="async" draggable={false} />
                        <figcaption className="mono">
                          ( 0{i + 1} ) {s.category}
                        </figcaption>
                      </figure>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}
