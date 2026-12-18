import { useRef } from 'react'
import { ECOSYSTEM } from '../lib/content'
import { gsap, useGSAP } from '../lib/motion'
import { createTunnel } from '../lib/tunnel'

const WORD = 'ECOSYSTEM'.split('')
const PRESET = 3 // letters already placed when the scene arrives ("ECO…")
const CURSORS = [
  { label: 'Strategy', cls: 'a' },
  { label: 'Infrastructure', cls: 'b' },
  { label: 'Commercial', cls: 'c' },
]

// ── Choreography (timeline units; scrub maps them onto scroll distance) ──
const T_TUNNEL = 2.2 // corridor draws in behind the finished word
const T_FLY = 3.2 // camera flies through the word
const T_TRAVEL = 4.6 // constant travel down the corridor begins
const CAM_FLY = 3 // camera Z after flying through the word
const SPEED = 2.1 // world units per timeline unit while travelling
const Z0 = 9 // depth of the first stage's lead card
const GAP = 5.5 // depth between stages
const FOCUS = 2.2 // card distance at which the last stage rests
const zOf = (i: number) => Z0 + i * GAP
const CAM_END = zOf(ECOSYSTEM.length - 1) - FOCUS - 0.5
const T_END = T_TRAVEL + (CAM_END - CAM_FLY) / SPEED

// Card layout in corridor space (lead + support image).
const CARDS = [
  { w: 0.64, x: 0.2, y: -0.02, dz: 0 },
  { w: 0.34, x: -0.33, y: 0.07, dz: 1.5 },
]
const BASE = 800 // card element's layout width in px; scaled by projection
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/#%&'

function scramble(el: HTMLElement, text: string) {
  const start = performance.now()
  const tick = (now: number) => {
    const p = Math.min(1, (now - start) / 650)
    const done = Math.floor(p * text.length)
    let out = ''
    for (let i = 0; i < text.length; i++) out += i < done || text[i] === ' ' ? text[i] : GLYPHS[(Math.random() * GLYPHS.length) | 0]
    el.textContent = out
    if (p < 1) el.dataset.raf = String(requestAnimationFrame(tick))
  }
  cancelAnimationFrame(Number(el.dataset.raf))
  el.dataset.raf = String(requestAnimationFrame(tick))
}

export default function Ecosystem() {
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)

  useGSAP(
    () => {
      const section = root.current!
      const q = gsap.utils.selector(section)
      const tunnel = createTunnel(canvas.current!)
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: reduce)', () => {
        section.classList.add('eco--static')
        Object.assign(tunnel.state, { reveal: 1, opacity: 1, camZ: 0.4 })
        tunnel.draw()
        return () => section.classList.remove('eco--static')
      })

      mm.add({ motion: '(prefers-reduced-motion: no-preference)', mobile: '(max-width: 767px)' }, (ctx) => {
        if (!ctx.conditions?.motion) return
        const mobile = Boolean(ctx.conditions?.mobile)
        const chars = q('.eco__char')
        const glyphs = q('.eco__glyph')
        const frames = q('.eco__frame')
        const stages = q<HTMLElement>('.eco__stage')
        const cards = stages.map((s) => [...s.querySelectorAll<HTMLElement>('.eco__card')])
        const titles = stages.map((s) => s.querySelector<HTMLElement>('.eco__name')!)
        const ts = tunnel.state

        // Cards live inside the corridor: same camera, real projection.
        const placeCards = () => {
          const size = mobile ? 2.1 : 1
          const spread = mobile ? 0.3 : 1
          stages.forEach((_, i) => {
            const side = i % 2 ? -1 : 1
            cards[i].forEach((el, c) => {
              const g = CARDS[c]
              const dz = zOf(i) + g.dz - ts.camZ
              if (dz < 0.32 || dz > 15 || ts.opacity < 0.01) {
                el.style.visibility = 'hidden'
                return
              }
              const p = tunnel.project(g.x * side * spread, g.y, dz)
              const wPx = g.w * size * p.k
              const alpha = Math.min(1, (15 - dz) / 4, (dz - 0.36) / 0.9)
              el.style.visibility = 'visible'
              el.style.opacity = String(alpha)
              el.style.zIndex = String(1000 - Math.round(dz * 10))
              el.style.transform = `translate3d(${p.x - wPx / 2}px, ${p.y - wPx * 0.3125}px, 0) scale(${wPx / BASE})`
            })
          })
        }

        let current = -2
        const setStage = (idx: number) => {
          if (idx === current) return
          current = idx
          stages.forEach((s, i) => s.classList.toggle('is-active', i === idx))
          section.classList.toggle('is-tunnel', idx >= 0)
          if (idx >= 0) scramble(titles[idx], ECOSYSTEM[idx].title)
        }
        const activeStage = () => {
          if (ts.camZ < CAM_FLY - 0.4) return -1
          for (let i = 0; i < stages.length; i++) {
            const dz = zOf(i) - ts.camZ
            if (dz > 0.95 && dz < GAP + 1.2) return i
          }
          return stages.length - 1
        }

        // Pre-pin state.
        gsap.set(glyphs, { xPercent: (i) => (i - 4) * (mobile ? 5 : 9) })
        gsap.set(chars.slice(PRESET), { yPercent: 115 })
        gsap.set(frames, { autoAlpha: (i) => (i === PRESET - 1 ? 1 : 0) })
        Object.assign(ts, { camZ: 0, reveal: 0, opacity: 0 })
        tunnel.draw()
        placeCards()

        gsap.from(q('.eco__guide'), {
          scaleX: 0,
          scaleY: 0,
          duration: 1.8,
          ease: 'expo.inOut',
          stagger: 0.08,
          scrollTrigger: { trigger: section, start: 'top 70%', toggleActions: 'play none none reverse' },
        })
        gsap.from(q('.eco__glyph-in'), {
          yPercent: 115,
          duration: 1.4,
          stagger: 0.07,
          scrollTrigger: { trigger: section, start: 'top 65%', toggleActions: 'play none none reverse' },
        })

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          onUpdate: () => {
            tunnel.draw()
            placeCards()
            setStage(activeStage())
          },
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: () => `+=${innerHeight * (mobile ? 7 : 8.5)}`,
            pin: true,
            scrub: 1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        })

        // ── Scene A: letters placed one by one, design-tool style ──
        chars.slice(PRESET).forEach((c, k) => {
          const at = 0.1 + k * 0.18
          tl.to(c, { yPercent: 0, duration: 0.5, ease: 'power3.out' }, at)
            .to(frames[PRESET + k], { autoAlpha: 1, duration: 0.1 }, at)
            .to(frames[PRESET + k - 1], { autoAlpha: 0, duration: 0.2 }, at + 0.14)
        })
        tl.to(q('.eco__cursor--a'), { left: '96%', top: '18%', duration: 1.4, ease: 'power1.inOut' }, 0)
          .to(q('.eco__cursor--b'), { left: '58%', top: '92%', duration: 1.3, ease: 'power1.inOut' }, 0.2)
          .to(q('.eco__cursor--c'), { left: '22%', top: '-8%', duration: 1.4, ease: 'power1.inOut' }, 0.1)
          .to(glyphs, { xPercent: 0, duration: 0.9, ease: 'power3.inOut' }, 1.25)
          .to(frames, { autoAlpha: 0, duration: 0.3 }, 1.5)
          .to(q('.eco__cursor'), { autoAlpha: 0, scale: 0.6, duration: 0.35, stagger: 0.06 }, 1.6)
          .to(q('.eco__guide'), { autoAlpha: 0, duration: 0.5 }, 1.8)
          .fromTo(q('.eco__intro'), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power2.out' }, 1.9)
          .fromTo(q('.eco__accent'), { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: 'power3.inOut' }, 2.0)

        // ── Corridor draws in behind the word ──
        tl.to(ts, { opacity: 1, duration: 0.4 }, T_TUNNEL).to(ts, { reveal: 1, duration: 0.9, ease: 'power2.out' }, T_TUNNEL)

        // ── Camera flies through the typography ──
        const fly = T_TRAVEL - T_FLY
        tl.to(q('.eco__intro'), { autoAlpha: 0, y: 30, duration: 0.35 }, T_FLY)
          .to(ts, { camZ: CAM_FLY, duration: fly, ease: 'power2.in' }, T_FLY)
          .to(q('.eco__word'), { scale: mobile ? 4 : 6, duration: fly, ease: 'power2.in' }, T_FLY)
          .to(q('.eco__word'), { color: '#c9cbd1', duration: 0.5 }, T_FLY)
          .to(q('.eco__word'), { autoAlpha: 0, duration: 0.5 }, T_TRAVEL - 0.55)

        // ── Scene B: constant travel; stages come to meet the camera ──
        tl.to(ts, { camZ: CAM_END, duration: T_END - T_TRAVEL }, T_TRAVEL)

        return () => {
          titles.forEach((t, i) => {
            cancelAnimationFrame(Number(t.dataset.raf))
            t.textContent = ECOSYSTEM[i].title
          })
          cards.flat().forEach((c) => c.removeAttribute('style'))
          setStage(-1)
        }
      })

      return () => {
        mm.revert()
        tunnel.dispose()
      }
    },
    { scope: root },
  )

  return (
    <section id="ecosystem" ref={root} className="eco" data-nav-tone="light" aria-labelledby="eco-title">
      <canvas ref={canvas} className="eco__tunnel" aria-hidden />

      <div className="eco__top">
        <p className="label eco__top-right">Four markets · One independent perspective</p>
      </div>

      <h2 id="eco-title" className="sr-only">
        The AI ecosystem: infrastructure, technology vendors, startups and enterprise adoption
      </h2>

      <div className="eco__word-wrap" aria-hidden>
        <div className="eco__word">
          <span className="eco__guide eco__guide--h eco__guide--cap" />
          <span className="eco__guide eco__guide--h eco__guide--base" />
          <span className="eco__guide eco__guide--v eco__guide--l" />
          <span className="eco__guide eco__guide--v eco__guide--r" />
          {WORD.map((ch, i) => (
            <span key={i} className="eco__glyph">
              <span className="eco__mask">
                <span className="eco__glyph-in">
                  <span className="eco__char">{ch}</span>
                </span>
              </span>
              <i className="eco__frame">
                <b />
                <b />
                <b />
                <b />
              </i>
            </span>
          ))}
          {CURSORS.map((c) => (
            <span key={c.cls} className={`eco__cursor eco__cursor--${c.cls}`}>
              <svg viewBox="0 0 16 16" width="16" height="16">
                <path d="M2 1 L14 8 L8.5 9.2 L6 14.5 Z" />
              </svg>
              <em>{c.label}</em>
            </span>
          ))}
        </div>
        <p className="eco__intro">
          <span className="eco__accent" />
          Jack advises across four interconnected parts of the AI supply chain — where technical capability meets commercial opportunity.
        </p>
      </div>

      <div className="eco__stages">
        {ECOSYSTEM.map((item, k) => (
          <article key={item.id} className={`eco__stage${k % 2 ? ' eco__stage--right' : ''}`} aria-labelledby={`eco-${item.id}`}>
            <figure className="eco__card eco__card--lead">
              <img src={item.image} alt={item.alt} loading="lazy" decoding="async" draggable={false} />
              <figcaption className="eco__cap">
                <span>Fig. 0{k + 1}</span>
                <span>{item.fig}</span>
              </figcaption>
            </figure>
            <figure className="eco__card eco__card--support">
              <img src={item.image2} alt={item.alt2} loading="lazy" decoding="async" draggable={false} />
            </figure>
            <div className="eco__info">
              <p className="eco__num" aria-hidden>
                0{k + 1}
              </p>
              <h3 id={`eco-${item.id}`} className="eco__title" aria-label={item.title}>
                <span className="eco__name" aria-hidden>
                  {item.title}
                </span>
              </h3>
              <p className="eco__meta">
                <span>{item.kicker}</span>
                <span className="eco__slash">/</span>
                <span>
                  0{k + 1} — 0{ECOSYSTEM.length}
                </span>
              </p>
              <p className="eco__lead">{item.lead}</p>
              <ul className="eco__tags">
                {item.tags.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>

    </section>
  )
}
