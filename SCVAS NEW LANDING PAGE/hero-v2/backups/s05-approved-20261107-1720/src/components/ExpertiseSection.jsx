import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { waitForFonts } from '../motion'

// Section 03 — Our Expertise. Five editorial service rows; hovering (or
// focusing) a row expands its description and reveals that service's own
// visual in a media frame that follows the cursor with parallax depth.
// Imagery: original generated duotone plates (public/expertise) + one SVG
// composition. No 3D in this section.
const SERVICES = [
  {
    n: '01',
    title: 'Strategy-to-Execution Alignment',
    text: 'Translate strategic priorities into actionable roadmaps, clear accountability, and structured execution governance.',
    visual: 'align',
  },
  {
    n: '02',
    title: 'Target Operating Model Design',
    text: 'Design effective operating models that align people, processes, technology, and governance to business objectives.',
    visual: 'plan',
    img: '/expertise/atrium.webp',
  },
  {
    n: '03',
    title: 'Enterprise Transformation & Change',
    text: 'Deliver complex transformation initiatives, organizational change, and sustainable operational improvements.',
    visual: 'strips',
    img: '/expertise/facade.webp',
  },
  {
    n: '04',
    title: 'Data, Analytics & AI Enablement',
    text: 'Use analytics, automation, and AI to strengthen decision-making, productivity, and performance management.',
    visual: 'scan',
    img: '/expertise/ledger.webp',
  },
  {
    n: '05',
    title: 'Risk & Regulatory Transformation',
    text: 'Strengthen governance frameworks, operational risk management, regulatory readiness, and organizational accountability.',
    visual: 'frames',
    img: '/expertise/colonnade.webp',
  },
]

function Arrow() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M4.5 11.5 11.5 4.5M6 4.5h5.5V10" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// 01: misaligned strokes that fall into parallel alignment toward a target
function AlignVisual() {
  const lines = [
    [12, -14],
    [26, 9],
    [40, -6],
    [54, 12],
    [68, -10],
    [82, 7],
    [96, -12],
    [110, 5],
  ]
  return (
    <svg className="xv-align" viewBox="0 0 320 220" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="xvAlignBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0d2a55" />
          <stop offset="1" stopColor="#051229" />
        </linearGradient>
        {/* userSpaceOnUse: horizontal lines have a zero-height bbox */}
        <linearGradient id="xvAlignStroke" x1="40" y1="0" x2="230" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#66d9ef" stopOpacity="0" />
          <stop offset="0.5" stopColor="#66d9ef" />
          <stop offset="1" stopColor="#e9fbff" />
        </linearGradient>
      </defs>
      <rect width="320" height="220" fill="url(#xvAlignBg)" />
      {lines.map(([y, skew], i) => (
        <line
          key={i}
          className="xv-stroke"
          style={{ '--skew': `${skew}deg`, '--d': `${i * 45}ms` }}
          x1="40"
          y1={y + 50}
          x2="226"
          y2={y + 50}
          stroke="url(#xvAlignStroke)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      ))}
      <circle className="xv-target" cx="250" cy="111" r="15" fill="none" stroke="#e9fbff" strokeWidth="1.5" />
      <circle className="xv-target" cx="250" cy="111" r="4" fill="#e9fbff" />
    </svg>
  )
}

function Visual({ s }) {
  if (s.visual === 'align') return <AlignVisual />
  return (
    <div className={`xv-photo xv-${s.visual}`}>
      {s.visual === 'strips' ? (
        Array.from({ length: 5 }, (_, k) => (
          <div key={k} className="xv-strip" style={{ '--k': k }}>
            <img src={s.img} alt="" loading="eager" fetchPriority="low" decoding="async" style={{ width: '500%', left: `${-k * 100}%` }} />
          </div>
        ))
      ) : (
        <img className="xv-img" src={s.img} alt="" loading="eager" fetchPriority="low" decoding="async" />
      )}
      {s.visual === 'plan' && <div className="xv-grid" />}
      {s.visual === 'scan' && <div className="xv-scanband" />}
      {s.visual === 'frames' && (
        <>
          <span className="xv-frame f1" />
          <span className="xv-frame f2" />
          <span className="xv-frame f3" />
        </>
      )}
    </div>
  )
}

export default function ExpertiseSection({ reduced }) {
  const root = useRef(null)
  const [active, setActive] = useState(-1)
  const activeRef = useRef(-1)

  const activate = (i) => {
    if (activeRef.current === i) return
    activeRef.current = i
    setActive(i)
  }

  useLayoutEffect(() => {
    let cancelled = false
    const cleanups = []
    const ctx = gsap.context(() => {}, root)

    waitForFonts().then(() => {
      if (cancelled) return
      ctx.add(() => {
        const q = gsap.utils.selector(root)
        const list = q('.ex-list')[0]
        const media = q('.ex-media')[0]

        // reserve room for one expanded row so hovering never shifts the page
        const reserve = () => {
          const rows = q('.ex-row')
          const descs = q('.ex-desc-in')
          const collapsed = rows.reduce((s, r) => s + r.querySelector('.ex-row-head').offsetHeight, 0)
          const pad = rows.length ? parseFloat(getComputedStyle(rows[0]).paddingTop) * 2 * rows.length : 0
          const maxDesc = Math.max(...descs.map((d) => d.scrollHeight))
          list.style.minHeight = `${Math.ceil(collapsed + pad + maxDesc + 2)}px`
        }
        reserve()
        const ro = new ResizeObserver(reserve)
        ro.observe(list)
        cleanups.push(() => ro.disconnect())

        // ---------- media frame follows the cursor (damped, clamped) ----------
        const mx = gsap.quickTo(media, 'x', { duration: 0.7, ease: 'power3.out' })
        const my = gsap.quickTo(media, 'y', { duration: 0.7, ease: 'power3.out' })
        const rot = gsap.quickTo(media, 'rotation', { duration: 0.9, ease: 'power3.out' })
        const layers = q('.ex-media-layer')
        const px = layers.map((l) => gsap.quickTo(l, 'xPercent', { duration: 1, ease: 'power3.out' }))
        const py = layers.map((l) => gsap.quickTo(l, 'yPercent', { duration: 1, ease: 'power3.out' }))
        let lastX = 0
        const onMove = (e) => {
          const r = list.getBoundingClientRect()
          const mw = media.offsetWidth
          const mh = media.offsetHeight
          // stay in the right-hand zone so it never covers the description
          const zoneL = r.width * 0.56
          const zoneR = r.width - mw - r.width * 0.06
          const cx = Math.min(zoneR, Math.max(zoneL, e.clientX - r.left - mw * 0.35))
          const cy = Math.min(r.height - mh, Math.max(0, e.clientY - r.top - mh / 2))
          mx(cx)
          my(cy)
          const v = Math.max(-1, Math.min(1, (e.clientX - lastX) / 40))
          lastX = e.clientX
          rot(v * 2.2)
          // inner parallax: image drifts opposite to the cursor
          const nx = ((e.clientX - r.left) / r.width) * 2 - 1
          const ny = ((e.clientY - r.top) / r.height) * 2 - 1
          px.forEach((f) => f(-nx * 4))
          py.forEach((f) => f(-ny * 4))
        }
        list.addEventListener('pointermove', onMove)
        cleanups.push(() => list.removeEventListener('pointermove', onMove))
        const onLeave = () => {
          activate(-1)
          rot(0)
        }
        list.addEventListener('pointerleave', onLeave)
        cleanups.push(() => list.removeEventListener('pointerleave', onLeave))

        if (reduced) return

        // ---------- scroll: introduction ----------
        gsap
          .timeline({
            defaults: { ease: 'power3.out' },
            scrollTrigger: { trigger: q('.ex-head')[0], start: 'top 88%', end: 'top 40%', scrub: 0.6 },
          })
          .fromTo(q('.ex-eyebrow'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3 }, 0)
          .fromTo(q('.ex-hl'), { yPercent: 118 }, { yPercent: 0, duration: 0.5, stagger: 0.14 }, 0.1)
          .fromTo(q('.ex-lede'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.4 }, 0.45)
          .fromTo(q('.ex-topline'), { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: 'power2.inOut' }, 0.35)

        // ---------- scroll: rows reveal one by one (each scrubbed; any speed, reversible) ----------
        q('.ex-row').forEach((row) => {
          gsap
            .timeline({
              defaults: { ease: 'power3.out' },
              scrollTrigger: { trigger: row, start: 'top 94%', end: 'top 66%', scrub: 0.5 },
            })
            .fromTo(row.querySelector('.ex-rule'), { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: 'power2.inOut' }, 0)
            .fromTo(row.querySelector('.ex-num'), { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.4 }, 0.1)
            .fromTo(row.querySelector('.ex-title-in'), { yPercent: 120 }, { yPercent: 0, duration: 0.6 }, 0.15)
            .fromTo(row.querySelector('.ex-ind'), { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.4 }, 0.35)
        })
        gsap.fromTo(
          q('.ex-cta'),
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, ease: 'power3.out', scrollTrigger: { trigger: q('.ex-cta')[0], start: 'top 96%', end: 'top 80%', scrub: 0.5 } },
        )

        // ---------- exit: layered parallax (heading drifts slower than the rows) ----------
        gsap.fromTo(
          q('.ex-head'),
          { y: 0 },
          {
            y: () => Math.min(innerWidth / 100, (innerHeight * 1.7778) / 100) * 6,
            ease: 'none',
            scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true },
          },
        )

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
    <section ref={root} className="ex" id="expertise" aria-labelledby="ex-title">
      <header className="ex-head">
        <div className="ex-head-l">
          <p className="ex-eyebrow">Our Expertise</p>
          <h2 id="ex-title" className="ex-title" aria-label="Expertise That Turns Strategy Into Results.">
            <span className="ex-mask" aria-hidden="true">
              <span className="ex-hl">Expertise That Turns</span>
            </span>
            <span className="ex-mask" aria-hidden="true">
              <span className="ex-hl">
                Strategy Into <em>Results.</em>
              </span>
            </span>
          </h2>
        </div>
        <p className="ex-lede">
          SCAS Advisory combines deep insurance and financial-services expertise with practical transformation delivery,
          helping organizations strengthen operating models, improve performance, and execute complex change.
        </p>
      </header>

      <span className="ex-topline" aria-hidden="true" />

      <div className={`ex-list${active >= 0 ? ' has-active' : ''}`}>
        <ol className="ex-rows">
          {SERVICES.map((s, i) => (
            <li
              key={s.n}
              className={`ex-row${active === i ? ' is-active' : ''}`}
              tabIndex={0}
              aria-expanded={active === i}
              onPointerEnter={() => activate(i)}
              onFocus={() => activate(i)}
              onBlur={() => activeRef.current === i && activate(-1)}
            >
              <div className="ex-row-head">
                <span className="ex-num">{s.n}</span>
                <h3 className="ex-name">
                  <span className="ex-title-mask">
                    <span className="ex-title-in">{s.title}</span>
                  </span>
                </h3>
                <span className="ex-ind" aria-hidden="true">
                  <Arrow />
                </span>
              </div>
              <div className="ex-desc">
                <div className="ex-desc-in">
                  <p>{s.text}</p>
                </div>
              </div>
              <span className="ex-rule" aria-hidden="true" />
            </li>
          ))}
        </ol>

        {/* cursor-following media frame; one layer per service */}
        <div className="ex-media" aria-hidden="true">
          {SERVICES.map((s, i) => (
            <div key={s.n} className={`ex-media-slot${active === i ? ' is-on' : ''}`}>
              <div className="ex-media-layer">
                <Visual s={s} />
              </div>
              <span className="ex-media-tag">
                {s.n} — {s.title}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="ex-foot">
        {/* the Approach section is not built yet: visible, but not a live link */}
        <span className="ex-cta" aria-disabled="true" title="Our Approach — coming soon">
          Explore Our Approach
          <Arrow />
        </span>
      </div>
    </section>
  )
}
