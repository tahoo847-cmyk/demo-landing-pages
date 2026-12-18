import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { waitForFonts } from '../motion'

// Section 06 — Industries We Serve.
// A Reify-style "portfolio" showcase rebuilt for SCAS: a dimensional panel of
// three photographic slices (CSS 3D, no WebGL) floating over a luminous
// contour. Scroll walks the four industries; the selector jumps the scroll to
// an industry, so scroll position is always the single source of truth.
// Photography: Unsplash License (see CREDITS.md) — generic architecture, not
// SCAS offices, clients or projects.

const INDUSTRIES = [
  {
    n: '01',
    title: 'Insurance',
    text: 'Helping insurers strengthen underwriting and claims operations, improve productivity, and execute complex organizational and operational transformations.',
    img: '/industries/insurance.webp',
    alt: 'Looking up through a multi-storey office atrium',
    focus: '50% 50%',
  },
  {
    n: '02',
    title: 'Reinsurance',
    text: 'Supporting reinsurers with operating model design, governance, transformation execution, and improved operational performance.',
    img: '/industries/reinsurance.webp',
    alt: 'A financial-district skyline at dusk',
    focus: '64% 50%',
  },
  {
    n: '03',
    title: 'Insurance Broking',
    text: 'Helping insurance and reinsurance brokers improve placement workflows, operational coordination, process efficiency, and accountability.',
    img: '/industries/broking.webp',
    alt: 'An office façade at dusk with one lit floor of workspaces',
    focus: '52% 54%',
  },
  {
    n: '04',
    title: 'Regulated Financial Services',
    text: 'Supporting financial-services organizations with governance, risk-aligned operating models, analytics enablement, and enterprise transformation.',
    img: '/industries/regulated.webp',
    alt: 'A colonnaded institutional portico lit at night',
    focus: '46% 46%',
  },
]

// scroll map (fraction of the pinned distance): one segment per industry, then closing
const SEG = [0, 0.21, 0.42, 0.63, 0.84, 1]
// composition per state (index 4 = closing): panel tilt, slice offsets (u), glow, contour
const COMP = [
  // Insurance — enterprise structure: an ordered, level arrangement
  { rx: 5, ry: -13, y: [0, 0, 0], z: [0, 0, 0], glow: [62, 40, 0.5] },
  // Reinsurance — scale and interconnected markets: slices step up and recede
  { rx: 7, ry: -21, y: [2, 0.8, -0.6], z: [-3, -1.2, 0.8], glow: [76, 30, 0.6] },
  // Insurance Broking — coordination: the centre slice steps forward
  { rx: 3, ry: -9, y: [1.2, -0.8, 1.2], z: [-1.6, 2.4, -1.6], glow: [66, 52, 0.55] },
  // Regulated Financial Services — institutional symmetry: outer slices frame the centre
  { rx: 6, ry: -16, y: [-0.6, 1, -0.6], z: [1.4, -1.4, 1.4], glow: [58, 36, 0.5] },
  // Closing — resolved, even
  { rx: 4, ry: -12, y: [0, 0, 0], z: [0, 0, 0], glow: [66, 42, 0.45] },
]

// luminous contour (Reify's rising line), one shape per state; identical command structure so GSAP can morph it
// it stays low beneath the copy column and only rises behind the panel
const CONTOUR = [
  [862, 852, 838, 818, 765, 645, 545, 445, 385],
  [872, 862, 846, 822, 742, 600, 470, 362, 282],
  [858, 852, 834, 806, 776, 640, 610, 530, 468],
  [866, 852, 832, 808, 752, 652, 522, 422, 342],
  [862, 850, 834, 812, 758, 632, 528, 432, 362],
]
const contourPath = (ys) => {
  const pts = ys.map((y, i) => [(1600 / (ys.length - 1)) * i, y])
  let d = `M${pts[0][0]},${pts[0][1]}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)]
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0]},${p2[1]}`
  }
  return d
}
const fillPath = (ys) => `${contourPath(ys)} L1600,900 L0,900 Z`
const stateAt = (p) => (p >= SEG[4] ? 4 : p >= SEG[3] ? 3 : p >= SEG[2] ? 2 : p >= SEG[1] ? 1 : 0)
const clamp01 = (v) => Math.min(1, Math.max(0, v))

export default function IndustriesSection({ reduced }) {
  const root = useRef(null)
  const api = useRef({ select: () => {} })
  const [near, setNear] = useState(false)
  const [active, setActive] = useState(0)

  // load the photography only as the section approaches (then all four, so switches never wait)
  useEffect(() => {
    const io = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && setNear(true), { rootMargin: '150% 0px' })
    io.observe(root.current)
    return () => io.disconnect()
  }, [])

  useLayoutEffect(() => {
    let cancelled = false
    const cleanups = []
    const ctx = gsap.context(() => {}, root)

    waitForFonts().then(() => {
      if (cancelled) return
      ctx.add(() => {
        const q = gsap.utils.selector(root)
        const section = root.current
        const stage = q('.in-stage')[0]
        const panel = q('.in-panel')[0]
        const slices = q('.in-slice')
        const inds = q('.in-ind')
        const tabs = q('.in-tab')
        const glow = q('.in-glow')[0]
        const line = q('.in-contour-line')[0]
        const fill = q('.in-contour-fill')[0]
        const layersOf = (i) => slices.map((s) => s.querySelectorAll('.in-layer')[i])

        // ---------- state machine: image + text + composition ----------
        let cur = -1 // composition state 0..4
        let img = -1 // industry shown 0..3
        const HIDDEN = 'inset(100% 0% 0% 0%)'
        const SHOWN = 'inset(0% 0% 0% 0%)'

        const showIndustry = (i, instant) => {
          if (i === img) return
          const prev = img
          img = i
          setActive(i)
          // text: outgoing lifts away, incoming rises in
          inds.forEach((el, k) => {
            gsap.killTweensOf(el)
            gsap.killTweensOf(el.querySelector('.in-ind-hl'))
            if (k === i) {
              if (instant) gsap.set(el, { autoAlpha: 1, y: 0 })
              else {
                gsap.fromTo(el, { autoAlpha: 0, y: () => innerHeight * 0.018 }, { autoAlpha: 1, y: 0, duration: 0.7, delay: 0.18, ease: 'power3.out' })
                gsap.fromTo(el.querySelector('.in-ind-hl'), { yPercent: 110 }, { yPercent: 0, duration: 0.8, delay: 0.18, ease: 'power3.out' })
              }
            } else if (k === prev && !instant) {
              gsap.to(el, { autoAlpha: 0, y: () => -innerHeight * 0.012, duration: 0.35, ease: 'power2.in' })
            } else gsap.set(el, { autoAlpha: 0 })
          })
          // image: the new photograph rises through each slice in turn (no hard cut)
          const all = slices.flatMap((s) => [...s.querySelectorAll('.in-layer')])
          gsap.killTweensOf(all)
          INDUSTRIES.forEach((_, k) => {
            const ls = layersOf(k)
            if (k === i) {
              gsap.set(ls, { zIndex: 2 })
              if (instant) gsap.set(ls, { clipPath: SHOWN })
              else {
                gsap.fromTo(ls, { clipPath: HIDDEN }, { clipPath: SHOWN, duration: 1.05, ease: 'power3.inOut', stagger: 0.09 })
                gsap.fromTo(ls, { '--zoom': 1.08 }, { '--zoom': 1, duration: 1.5, ease: 'power3.out', stagger: 0.09 })
              }
            } else if (k === prev && !instant) {
              // the previous image stays beneath until covered, then hides
              gsap.set(ls, { zIndex: 1, clipPath: SHOWN })
              gsap.set(ls, { clipPath: HIDDEN, delay: 1.35 })
            } else gsap.set(ls, { zIndex: 0, clipPath: HIDDEN })
          })
        }

        const compose = (s, instant) => {
          if (s === cur) return
          cur = s
          const c = COMP[s]
          const d = instant ? 0 : 1.3
          stage.dataset.state = String(s)
          gsap.to(panel, { '--rx': c.rx, '--ry': c.ry, duration: d, ease: 'power3.inOut', overwrite: 'auto' })
          slices.forEach((el, k) => gsap.to(el, { '--y': c.y[k], '--z': c.z[k], duration: d, ease: 'power3.inOut', delay: instant ? 0 : k * 0.05, overwrite: 'auto' }))
          gsap.to(glow, { '--gx': `${c.glow[0]}%`, '--gy': `${c.glow[1]}%`, '--ga': c.glow[2], duration: d * 1.2, ease: 'power2.inOut', overwrite: 'auto' })
          gsap.to(line, { attr: { d: contourPath(CONTOUR[s]) }, duration: d * 1.3, ease: 'power3.inOut', overwrite: 'auto' })
          gsap.to(fill, { attr: { d: fillPath(CONTOUR[s]) }, duration: d * 1.3, ease: 'power3.inOut', overwrite: 'auto' })
          showIndustry(Math.min(s, 3), instant)
        }

        // ---------- pointer depth (subtle) ----------
        const mx = gsap.quickTo(stage, '--mx', { duration: 0.9, ease: 'power3.out' })
        const my = gsap.quickTo(stage, '--my', { duration: 0.9, ease: 'power3.out' })
        const move = (e) => {
          mx((e.clientX / innerWidth) * 2 - 1)
          my((e.clientY / innerHeight) * 2 - 1)
        }
        const leave = () => (mx(0), my(0))
        if (!reduced) {
          stage.addEventListener('pointermove', move)
          stage.addEventListener('pointerleave', leave)
          cleanups.push(() => (stage.removeEventListener('pointermove', move), stage.removeEventListener('pointerleave', leave)))
        }

        if (reduced) {
          gsap.set(slices, { '--e': 1 })
          compose(0, true)
          api.current.select = (i) => compose(i, true)
          return
        }

        // initial state: Insurance
        gsap.set(slices, { '--e': 0 })
        compose(0, true)

        // ---------- State 01: introduction (scrubbed) ----------
        gsap
          .timeline({
            defaults: { ease: 'power3.out' },
            scrollTrigger: { trigger: section, start: 'top 85%', end: 'top top', scrub: 0.8 },
          })
          .fromTo(q('.in-atmo'), { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'none' }, 0)
          .fromTo(q('.in-eyebrow'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3 }, 0.08)
          .fromTo(q('.in-hl'), { yPercent: 118 }, { yPercent: 0, duration: 0.45, stagger: 0.1 }, 0.14)
          .fromTo(q('.in-lede'), { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.35 }, 0.42)
          .fromTo(q('.in-active'), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.35 }, 0.52)
          .fromTo(q('.in-tabs'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3 }, 0.6)
          // the showcase emerges through depth: the panel swings up out of the dark and slices rise in turn
          .fromTo(q('.in-visual'), { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'none' }, 0.12)
          .fromTo(q('.in-tilt'), { '--ix': 22, '--iz': -10 }, { '--ix': 0, '--iz': 0, duration: 0.85, ease: 'power2.out' }, 0.12)
          .fromTo(slices, { '--e': 0 }, { '--e': 1, duration: 0.55, stagger: 0.08, ease: 'power2.out' }, 0.22)
          .fromTo(line, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.8, ease: 'power1.inOut' }, 0.1)
          .fromTo(fill, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'none' }, 0.3)

        // ---------- States 02–06: pinned narrative ----------
        let locked = false
        const C = SEG[4]
        const seq = gsap.timeline({
          defaults: { ease: 'power2.inOut' },
          scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.6 },
          onUpdate: () => sync(seq.progress()),
        })
        seq
          .fromTo(q('.in-close-rule'), { scaleX: 0 }, { scaleX: 1, duration: 0.06 }, C + 0.01)
          .fromTo(q('.in-close-in'), { yPercent: 118 }, { yPercent: 0, duration: 0.07, stagger: 0.03, ease: 'power3.out' }, C + 0.02)
          .set({}, {}, 1)

        function sync(p) {
          // camera-like drift within the current industry (parallax + slow push-in)
          const s = stateAt(p)
          const lp = s < 4 ? clamp01((p - SEG[s]) / (SEG[s + 1] - SEG[s])) : 1
          stage.style.setProperty('--lp', lp.toFixed(4))
          // progress indicator: each tab fills across its own segment
          tabs.forEach((t, k) => t.style.setProperty('--fill', clamp01((p - SEG[k]) / (SEG[k + 1] - SEG[k])).toFixed(3)))
          if (!locked) compose(s)
        }

        // ---------- selector: jump the scroll to an industry (scroll stays the source of truth) ----------
        const st = seq.scrollTrigger
        let jump = null
        const unlock = () => {
          jump && jump.kill()
          jump = null
          locked = false
          removeEventListener('wheel', interrupt)
          removeEventListener('touchstart', interrupt)
          removeEventListener('keydown', interrupt)
          sync(st.progress)
        }
        const interrupt = () => unlock()
        api.current.select = (i) => {
          const target = st.start + (st.end - st.start) * (SEG[i] + (i === 0 ? 0.02 : 0.05))
          locked = true
          compose(i)
          jump && jump.kill()
          const y = { v: scrollY }
          const dist = Math.abs(target - scrollY)
          jump = gsap.to(y, {
            v: target,
            duration: Math.min(1.6, 0.6 + dist / 3000),
            ease: 'power2.inOut',
            onUpdate: () => scrollTo(0, y.v),
            onComplete: unlock,
          })
          addEventListener('wheel', interrupt, { passive: true })
          addEventListener('touchstart', interrupt, { passive: true })
          addEventListener('keydown', interrupt)
        }
        cleanups.push(() => {
          jump && jump.kill()
          removeEventListener('wheel', interrupt)
          removeEventListener('touchstart', interrupt)
          removeEventListener('keydown', interrupt)
        })

        ScrollTrigger.refresh()
        sync(st.progress)
      })
    })

    return () => {
      cancelled = true
      cleanups.forEach((f) => f())
      ctx.revert()
    }
  }, [reduced])

  return (
    <section ref={root} className="in-scroll" id="industries" aria-labelledby="in-title">
      <div className="in-stage">
        <div className="in-atmo" aria-hidden="true">
          <div className="in-glow" />
        </div>

        <svg className="in-contour" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="in-fill-g" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#1f6fd6" stopOpacity="0.2" />
              <stop offset="0.55" stopColor="#0a2342" stopOpacity="0.08" />
              <stop offset="1" stopColor="#050f22" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="in-line-g" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#007bff" stopOpacity="0" />
              <stop offset="0.3" stopColor="#007bff" stopOpacity="0.25" />
              <stop offset="0.6" stopColor="#3f9bff" stopOpacity="0.75" />
              <stop offset="1" stopColor="#66d9ef" stopOpacity="0.95" />
            </linearGradient>
          </defs>
          <path className="in-contour-fill" d={fillPath(CONTOUR[0])} fill="url(#in-fill-g)" />
          <path className="in-contour-line" d={contourPath(CONTOUR[0])} pathLength="1" fill="none" stroke="url(#in-line-g)" />
        </svg>

        <div className="in-copy">
          <p className="in-eyebrow">Industries We Serve</p>
          <h2 id="in-title" className="in-title" aria-label="Specialized Expertise. Across Complex Industries.">
            <span className="in-mask" aria-hidden="true">
              <span className="in-hl">Specialized Expertise.</span>
            </span>
            <span className="in-mask" aria-hidden="true">
              <span className="in-hl">
                Across <em>Complex</em>
              </span>
            </span>
            <span className="in-mask" aria-hidden="true">
              <span className="in-hl">
                <em>Industries.</em>
              </span>
            </span>
          </h2>
          <p className="in-lede">
            SCAS Advisory combines financial-services domain knowledge with practical transformation expertise to help
            organizations strengthen operations, governance, performance and execution.
          </p>

          <div className="in-active">
            {INDUSTRIES.map((d, i) => (
              <article key={d.n} id={`in-ind-${d.n}`} className="in-ind" role="tabpanel" aria-labelledby={`in-tab-${d.n}`}>
                <p className="in-ind-num">
                  Industry {d.n} <span>/ 04</span>
                </p>
                <h3 className="in-ind-title">
                  <span className="in-mask">
                    <span className="in-ind-hl">{d.title}</span>
                  </span>
                </h3>
                <p className="in-ind-text">{d.text}</p>
              </article>
            ))}
          </div>

          <div className="in-tabs" role="tablist" aria-label="Industries">
            {INDUSTRIES.map((d, i) => (
              <button
                key={d.n}
                id={`in-tab-${d.n}`}
                type="button"
                role="tab"
                className={`in-tab${active === i ? ' is-active' : ''}`}
                aria-selected={active === i}
                aria-controls={`in-ind-${d.n}`}
                onClick={() => api.current.select(i)}
              >
                <span className="in-tab-num">{d.n}</span>
                <span className="in-tab-label">{d.title}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="in-visual" aria-hidden="true">
          <div className="in-floor" />
          <div className="in-tilt">
            <div className="in-panel">
              <div className="in-plate" />
              {[0, 1, 2].map((k) => (
                <div key={k} className="in-slice" style={{ '--k': k }}>
                  {INDUSTRIES.map((d, i) => (
                    <div key={d.n} className="in-layer" data-i={i}>
                      {near && <img src={d.img} alt="" decoding="async" draggable="false" style={{ objectPosition: d.focus }} />}
                    </div>
                  ))}
                  <i className="in-sheen" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* image descriptions for assistive tech (the panel itself is decorative) */}
        <p className="in-sr">{INDUSTRIES[active].alt}</p>

        <p className="in-close" aria-label="Deep Industry Understanding. Practical Execution Expertise.">
          <span className="in-close-rule" />
          <span className="in-mask" aria-hidden="true">
            <span className="in-close-in">Deep Industry Understanding.</span>
          </span>
          <span className="in-mask" aria-hidden="true">
            <span className="in-close-in">
              Practical <em>Execution Expertise.</em>
            </span>
          </span>
        </p>
      </div>
    </section>
  )
}
