import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { waitForFonts } from '../fonts'

// Section 02 — The Execution Gap. Cinematic editorial chapters: an intro
// spread, then four challenges, each with its own art-directed plate and
// image treatment inside one framed "window" on the right.
// Plates are original, generated placeholders (scripts/plates) — replace
// public/plates/*.webp with licensed photography using the same filenames.

const CHAPTERS = [
  { n: '01', lines: ['Disconnected', 'Operations'], title: 'Disconnected Operations', plate: '/plates/facade.webp' },
  { n: '02', lines: ['Fragmented', 'Accountability'], title: 'Fragmented Accountability', plate: '/plates/atrium.webp' },
  { n: '03', lines: ['Data Without', 'Decisions'], title: 'Data Without Decisions', plate: '/plates/ledger.webp' },
  { n: '04', lines: ['Regulatory', 'Complexity'], title: 'Regulatory Complexity', plate: '/plates/colonnade.webp' },
]

// Sticky sequence map (fraction of the pinned scroll distance)
const OPEN = 0.06 // intro → chapter 01
const CH = [0.12, 0.33, 0.54, 0.75] // chapter windows start
const CH_END = [0.33, 0.54, 0.75, 0.96]
const SWAP = 0.07 // chapter-to-chapter transition length
const STRIPS = 5
const HIDE = 140 // % a masked line travels to be fully hidden (clears descenders + mask padding)

export default function GapSection({ reduced }) {
  const root = useRef(null)
  const capRef = useRef(null)

  useLayoutEffect(() => {
    let cancelled = false
    let cleanupPointer = () => {}
    const ctx = gsap.context(() => {}, root)

    waitForFonts().then(() => {
      if (cancelled) return
      ctx.add(() => {
        const q = gsap.utils.selector(root)
        const section = root.current
        const chaps = q('.ch-chap')
        const plates = q('.ch-plate')
        const rows = q('.ch-row')

        if (reduced) {
          gsap.set(q('.ch-window'), { clipPath: 'inset(0% 0% 0% 0%)' })
          return
        }

        // ---------- initial states ----------
        gsap.set(q('.ch-window'), { clipPath: 'inset(0% 0% 0% 100%)' })
        gsap.set(q('.ch-cap'), { opacity: 0 })
        gsap.set(plates.slice(1), { clipPath: 'inset(100% 0% 0% 0%)' })
        gsap.set(q('.ch-chap .gl-in, .ch-chap .ch-num-in'), { yPercent: HIDE })
        gsap.set(q('.ch-chap .ch-meta'), { opacity: 0 })
        gsap.set(q('.ch-row-fill'), { scaleX: 0, transformOrigin: '0% 50%' })

        // ---------- intro: reveal while the panel arrives over the hero ----------
        gsap
          .timeline({
            defaults: { ease: 'power3.out' },
            scrollTrigger: { trigger: section, start: 'top 80%', end: 'top 4%', scrub: 0.8 },
          })
          .fromTo(q('.gap-eyebrow-line'), { scaleX: 0 }, { scaleX: 1, duration: 0.2 }, 0)
          .fromTo(q('.gap-eyebrow-text'), { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.25 }, 0.05)
          .fromTo(q('.ch-title .gl-in'), { yPercent: HIDE }, { yPercent: 0, duration: 0.45, stagger: 0.12 }, 0.1)
          .fromTo(q('.ch-lede-rule'), { scaleX: 0 }, { scaleX: 1, duration: 0.35, ease: 'power2.inOut' }, 0.35)
          .fromTo(q('.ch-lede p'), { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.35 }, 0.42)
          .fromTo(q('.ch-index'), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.35 }, 0.5)
          // a sliver of the first plate — the window is about to open
          .to(q('.ch-window'), { clipPath: 'inset(0% 0% 0% 93%)', duration: 0.4, ease: 'power2.inOut' }, 0.55)

        // ---------- depth parallax ----------
        gsap.fromTo(
          q('.ch-parallax'),
          { yPercent: -3 },
          { yPercent: 3, ease: 'none', scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: true } },
        )
        const px = gsap.quickTo(q('.ch-frame-inner')[0], 'x', { duration: 1.1, ease: 'power3.out' })
        const py = gsap.quickTo(q('.ch-frame-inner')[0], 'y', { duration: 1.1, ease: 'power3.out' })
        const onMove = (e) => {
          const r = section.getBoundingClientRect()
          if (r.bottom < 0 || r.top > window.innerHeight) return
          px(((e.clientX / window.innerWidth) * 2 - 1) * -10)
          py(((e.clientY / window.innerHeight) * 2 - 1) * -7)
        }
        window.addEventListener('pointermove', onMove, { passive: true })
        cleanupPointer = () => window.removeEventListener('pointermove', onMove)

        // ---------- pinned chapter sequence ----------
        const seq = gsap.timeline({
          defaults: { ease: 'power3.inOut' },
          scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 1.1 },
        })
        let shownCap = ''
        seq.eventCallback('onUpdate', () => {
          const p = seq.progress()
          const i = p >= CH[3] ? 3 : p >= CH[2] ? 2 : p >= CH[1] ? 1 : 0
          const label = `Plate ${CHAPTERS[i].n} / 04`
          if (label !== shownCap && capRef.current) capRef.current.textContent = shownCap = label
        })

        // intro → chapter 01: heading lifts away, window opens fully
        seq
          .to(q('.ch-title .gl-in'), { yPercent: -HIDE, duration: 0.05, stagger: 0.012, ease: 'power3.in' }, OPEN)
          .to(q('.ch-lede'), { opacity: 0, y: -24, duration: 0.04, ease: 'power2.in' }, OPEN)
          .to(q('.ch-window'), { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.07 }, OPEN + 0.01)
          .to(q('.ch-cap'), { opacity: 1, duration: 0.03 }, OPEN + 0.06)
          .fromTo(q('.ch-plate-0 .ch-zoom'), { scale: 1.22 }, { scale: 1.04, duration: 0.09, ease: 'power2.out' }, OPEN + 0.01)

        // chapter text + index progression
        // strictly sequential: a heading is fully gone before the next rises
        chaps.forEach((chap, i) => {
          const tIn = i === 0 ? OPEN + 0.055 : CH[i] - 0.006
          seq
            .to(chap.querySelector('.ch-meta'), { opacity: 1, duration: 0.03, ease: 'power2.out' }, tIn)
            .to(chap.querySelector('.ch-num-in'), { yPercent: 0, duration: 0.05, ease: 'power3.out' }, tIn)
            .to(chap.querySelectorAll('.gl-in'), { yPercent: 0, duration: 0.05, stagger: 0.012, ease: 'power3.out' }, tIn + 0.01)
          if (i < 3) {
            const tOut = CH_END[i] - 0.046
            seq
              .to(chap.querySelector('.ch-meta'), { opacity: 0, duration: 0.02, ease: 'power2.in' }, tOut)
              .to(chap.querySelector('.ch-num-in'), { yPercent: -HIDE, duration: 0.03, ease: 'power3.in' }, tOut)
              .to(chap.querySelectorAll('.gl-in'), { yPercent: -HIDE, duration: 0.03, stagger: 0.006, ease: 'power3.in' }, tOut)
          }
          // index: active row emphasis + progress fill across its window
          seq
            .to(rows[i], { '--active': 1, duration: 0.03 }, Math.max(OPEN, CH[i] - SWAP * 0.3))
            .fromTo(rows[i].querySelector('.ch-row-fill'), { scaleX: 0 }, { scaleX: 1, duration: CH_END[i] - CH[i], ease: 'none' }, CH[i])
          if (i < 3) seq.to(rows[i], { '--active': 0, duration: 0.03 }, CH_END[i] - SWAP * 0.3)
        })

        // plate-to-plate: next image wipes up over the previous, which recedes
        for (let i = 1; i < 4; i++) {
          const t = CH[i] - SWAP
          seq
            .to(plates[i], { clipPath: 'inset(0% 0% 0% 0%)', duration: SWAP }, t)
            .fromTo(plates[i].querySelector('.ch-zoom'), { scale: 1.25, yPercent: 6 }, { scale: 1.06, yPercent: 0, duration: SWAP * 1.4, ease: 'power2.out' }, t)
            .to(plates[i - 1].querySelector('.ch-zoom'), { scale: '+=0.08', duration: SWAP }, t)
            .to(plates[i - 1].querySelector('.ch-veil'), { opacity: 0.55, duration: SWAP }, t)
        }

        // ---- 01 · Disconnected Operations: the façade splits out of register
        const strips = q('.ch-strip')
        const off = [-6, 4, -2.5, 7, -4.5]
        const w0 = CH[0]
        const w1 = CH_END[0] - SWAP
        strips.forEach((s, k) => {
          seq.fromTo(
            s,
            { yPercent: 0, clipPath: 'inset(0% 0% 0% 0%)' },
            { yPercent: off[k], clipPath: 'inset(0% 0.9% 0% 0.9%)', duration: w1 - w0, ease: 'power2.inOut' },
            w0 + k * 0.006,
          )
        })
        seq.fromTo(q('.ch-plate-0 .ch-pan'), { xPercent: 2 }, { xPercent: -2, duration: CH_END[0] - OPEN, ease: 'none' }, OPEN)

        // ---- 02 · Fragmented Accountability: competing focal windows
        const c2 = CH[1]
        const d2 = CH_END[1] - CH[1] - SWAP
        seq
          .fromTo(q('.ch-plate-1 .ch-dim'), { opacity: 0 }, { opacity: 0.5, duration: 0.05 }, c2 + 0.01)
          .fromTo(q('.ch-win-a'), { clipPath: 'inset(50% 72% 50% 28%)' }, { clipPath: 'inset(9% 50% 40% 7%)', duration: 0.06 }, c2 + 0.02)
          .fromTo(q('.ch-win-b'), { clipPath: 'inset(70% 28% 30% 72%)' }, { clipPath: 'inset(44% 7% 9% 45%)', duration: 0.06 }, c2 + 0.035)
          .fromTo(q('.ch-outline'), { opacity: 0 }, { opacity: 1, duration: 0.03, stagger: 0.015 }, c2 + 0.05)
          .fromTo(q('.ch-win-a img'), { scale: 1.35, xPercent: -4, yPercent: 3 }, { scale: 1.35, xPercent: 5, yPercent: -3, duration: d2, ease: 'none' }, c2)
          .fromTo(q('.ch-win-b img'), { scale: 1.5, xPercent: 4, yPercent: -3 }, { scale: 1.5, xPercent: -5, yPercent: 4, duration: d2, ease: 'none' }, c2)
          .fromTo(q('.ch-plate-1 .ch-pan'), { xPercent: 0 }, { xPercent: -2, duration: d2, ease: 'none' }, c2)

        // ---- 03 · Data Without Decisions: dense texture, focus never settles
        const c3 = CH[2]
        const d3 = CH_END[2] - CH[2] - SWAP
        seq
          .fromTo(q('.ch-plate-2 .ch-pan'), { scale: 1, xPercent: 0, yPercent: 0 }, { scale: 1.22, xPercent: -5, yPercent: 3, duration: d3, ease: 'none' }, c3)
          .fromTo(q('.ch-rules'), { opacity: 0, backgroundPositionY: '0px' }, { opacity: 1, backgroundPositionY: '160px', duration: d3, ease: 'none' }, c3)
          .fromTo(q('.ch-focus'), { opacity: 0 }, { opacity: 1, duration: 0.03 }, c3 + 0.02)
          .fromTo(
            q('.ch-focus'),
            { left: '14%', top: '58%' },
            {
              keyframes: [
                { left: '52%', top: '30%', duration: d3 * 0.33 },
                { left: '28%', top: '20%', duration: d3 * 0.33 },
                { left: '60%', top: '54%', duration: d3 * 0.34 },
              ],
              ease: 'none',
            },
            c3,
          )

        // ---- 04 · Regulatory Complexity: nested, controlled frames
        const c4 = CH[3]
        seq
          .fromTo(q('.ch-plate-3 .ch-pan'), { scale: 1, yPercent: 0 }, { scale: 1.12, yPercent: -2, duration: CH_END[3] - c4, ease: 'none' }, c4)
          .fromTo(q('.ch-nest'), { opacity: 0, scale: 1.08 }, { opacity: 1, scale: 1, duration: 0.05, stagger: 0.025, ease: 'power3.out' }, c4 + 0.02)
          .fromTo(q('.ch-plate-3 .ch-dim'), { opacity: 0 }, { opacity: 0.22, duration: 0.05 }, c4 + 0.02)
          .set({}, {}, 1)

        ScrollTrigger.refresh()
      })
    })

    return () => {
      cancelled = true
      cleanupPointer()
      ctx.revert()
    }
  }, [reduced])

  return (
    <section ref={root} className="gap-scroll" id="execution-gap" aria-labelledby="gap-title">
      <div className="gap-stage">
        <div className="ch-guides" aria-hidden="true">
          <span className="ch-guide g1" />
          <span className="ch-guide g2" />
        </div>

        <p className="gap-eyebrow">
          <span className="gap-eyebrow-line" />
          <span className="gap-eyebrow-text">The Execution Gap</span>
        </p>

        {/* intro spread */}
        <div className="ch-intro">
          <h2 id="gap-title" className="ch-title" aria-label="The Challenge Isn’t Strategy. It’s Execution.">
            <span className="gl" aria-hidden="true">
              <span className="gl-in">The Challenge Isn’t Strategy.</span>
            </span>
            <span className="gl" aria-hidden="true">
              <span className="gl-in gl-accent">It’s Execution.</span>
            </span>
          </h2>
          <div className="ch-lede">
            <span className="ch-lede-rule" />
            <p>
              Across insurance, reinsurance, and regulated financial services, even strong strategies can stall when
              operating models, governance, data, and teams don't move together.
            </p>
          </div>
        </div>

        {/* chapter headings (stacked; one visible at a time) */}
        <div className="ch-chapters">
          {CHAPTERS.map((c) => (
            <article key={c.n} className="ch-chap" aria-label={`Challenge ${c.n}: ${c.title}`}>
              <p className="ch-meta">
                <span>Challenge</span>
                <span className="ch-meta-rule" />
                <b>{c.n}</b>
                <span className="ch-meta-total">/ 04</span>
              </p>
              <div className="ch-num" aria-hidden="true">
                <span className="ch-num-in">{c.n}</span>
              </div>
              <h3 className="ch-name" aria-hidden="true">
                {c.lines.map((l) => (
                  <span key={l} className="gl">
                    <span className="gl-in">{l}</span>
                  </span>
                ))}
              </h3>
            </article>
          ))}
        </div>

        {/* index: the four challenges and their progression */}
        <ol className="ch-index">
          {CHAPTERS.map((c) => (
            <li key={c.n} className="ch-row">
              <span className="ch-row-num">{c.n}</span>
              <span className="ch-row-title">{c.title}</span>
              <span className="ch-row-track" aria-hidden="true">
                <span className="ch-row-fill" />
              </span>
            </li>
          ))}
        </ol>

        {/* the framed visual window */}
        <figure className="ch-frame" aria-hidden="true">
          <div className="ch-window">
          <div className="ch-frame-inner">
            <div className="ch-parallax">
              {/* 01 — façade sliced into strips */}
              <div className="ch-plate ch-plate-0">
                <div className="ch-zoom">
                  <div className="ch-pan">
                    {Array.from({ length: STRIPS }, (_, k) => (
                      <div key={k} className="ch-strip" style={{ left: `${(k * 100) / STRIPS}%`, width: `${100 / STRIPS}%` }}>
                        <img
                          src={CHAPTERS[0].plate}
                          alt=""
                          loading="eager" fetchPriority="low"
                          decoding="async"
                          style={{ width: `${STRIPS * 100}%`, left: `${-k * 100}%` }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="ch-veil" />
              </div>

              {/* 02 — atrium with competing focal windows */}
              <div className="ch-plate ch-plate-1">
                <div className="ch-zoom">
                  <div className="ch-pan">
                    <img src={CHAPTERS[1].plate} alt="" loading="eager" fetchPriority="low" decoding="async" />
                  </div>
                </div>
                <div className="ch-dim" />
                <div className="ch-win ch-win-a">
                  <img src={CHAPTERS[1].plate} alt="" loading="eager" fetchPriority="low" decoding="async" />
                </div>
                <div className="ch-win ch-win-b">
                  <img src={CHAPTERS[1].plate} alt="" loading="eager" fetchPriority="low" decoding="async" />
                </div>
                <span className="ch-outline o-a" />
                <span className="ch-outline o-b" />
                <div className="ch-veil" />
              </div>

              {/* 03 — data ledger, roaming focus */}
              <div className="ch-plate ch-plate-2">
                <div className="ch-zoom">
                  <div className="ch-pan">
                    <img src={CHAPTERS[2].plate} alt="" loading="eager" fetchPriority="low" decoding="async" />
                  </div>
                </div>
                <div className="ch-rules" />
                <div className="ch-focus">
                  <i />
                  <i />
                  <i />
                  <i />
                </div>
                <div className="ch-veil" />
              </div>

              {/* 04 — colonnade, nested governance frames */}
              <div className="ch-plate ch-plate-3">
                <div className="ch-zoom">
                  <div className="ch-pan">
                    <img src={CHAPTERS[3].plate} alt="" loading="eager" fetchPriority="low" decoding="async" />
                  </div>
                </div>
                <div className="ch-dim" />
                <span className="ch-nest n1" />
                <span className="ch-nest n2" />
                <span className="ch-nest n3" />
                <div className="ch-veil" />
              </div>
            </div>
          </div>
          </div>
          <figcaption className="ch-cap">
            <span ref={capRef}>Plate 01 / 04</span>
            <span className="ch-cap-note">Illustrative imagery</span>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
