import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './writing.css'

gsap.registerPlugin(ScrollTrigger)

const pad = (i) => String(i + 1).padStart(2, '0')
// Hand-placed pile: small, deterministic rotations and offsets
const ROT = [-2.2, 1.6, -1.1, 2.4, -1.8, 0.9, -2.6, 1.3, -0.7, 2.0, -1.5, 1.1, -2.0]
const OFF = [0, 14, -10, 18, -16, 8, -6, 12, -14, 6, -8, 16, -4]

/**
 * Selected Writing — "Chapter Four".
 * A pinned desk. Each published piece arrives as a newsprint clipping that is
 * laid down onto the pile (tipped back in perspective, then flat); the pile
 * beneath settles and shades, and the publication's name behind the desk
 * wipes over whenever the source changes.
 */
export default function Writing({ clips }) {
  const root = useRef(null)
  const n = clips.length
  const sources = [...new Set(clips.map((c) => c[1]))]

  useLayoutEffect(() => {
    const el = root.current
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const papers = gsap.utils.toArray('.wr-clip', el)
    const shades = papers.map((p) => p.querySelector('.wr-shade'))
    const words = gsap.utils.toArray('.wr-word', el)
    const items = gsap.utils.toArray('.wr-src', el)
    const counter = el.querySelector('.wr-count-now')
    const srcOf = (i) => sources.indexOf(clips[i][1])

    let shown = -1
    const mark = (i) => {
      if (i === shown) return
      shown = i
      counter.textContent = pad(i)
      items.forEach((it, k) => it.classList.toggle('on', k === srcOf(i)))
    }

    const ctx = gsap.context(() => {
      // Heading: the rule draws, the title sets in line by line through a mask
      gsap.from('.wr-title .ln > span', {
        yPercent: 105, rotationX: -50, transformOrigin: '50% 100%', stagger: 0.12, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 80%', end: 'top 20%', scrub: 0.6 },
      })
      gsap.from('.wr-kicker, .wr-srcs, .wr-count', {
        opacity: 0, x: -20, stagger: 0.08, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 70%', end: 'top 15%', scrub: 0.6 },
      })

      // Initial poses: every clipping waits below the desk, tipped back
      papers.forEach((p, i) => gsap.set(p, {
        yPercent: 0, y: () => window.innerHeight * 1.1, rotationX: 58, rotationZ: ROT[i % ROT.length] * 3,
        x: OFF[i % OFF.length], transformPerspective: 1400, transformOrigin: '50% 100%',
      }))
      gsap.set(words, { clipPath: 'inset(100% 0% 0% 0%)' })

      // The first clipping lands as the desk arrives
      const lay = (i) => ({
        y: -i * 3, rotationX: 0, rotationZ: ROT[i % ROT.length], ease: 'power3.out',
      })
      gsap.timeline({
        scrollTrigger: { trigger: el, start: 'top 60%', end: 'top top', scrub: 0.7 },
      })
        .to(papers[0], { ...lay(0), duration: 1 }, 0)
        .to(words[srcOf(0)], { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'power2.out' }, 0.2)
      mark(0)

      // Then one clipping per stretch of scroll
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.7,
          invalidateOnRefresh: true,
        },
        onUpdate: () => mark(Math.max(0, Math.min(n - 1, Math.floor(tl.time() + 0.6)))),
      })
      for (let i = 1; i < n; i++) {
        const at = i - 1
        tl.to(papers[i], { ...lay(i), duration: 0.8 }, at)
        // the pile beneath sinks a touch and darkens under the new sheet
        tl.to(shades[i - 1], { opacity: 0.32, duration: 0.6 }, at + 0.2)
        tl.to(papers.slice(0, i), { scale: '-=0.012', duration: 0.6 }, at + 0.2)
        const a = srcOf(i - 1), b = srcOf(i)
        if (a !== b) {
          tl.to(words[a], { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.5, ease: 'power2.in' }, at)
            .fromTo(words[b], { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, ease: 'power2.out' }, at + 0.3)
        }
      }
      tl.to({}, { duration: 0.4 }) // let the last sheet settle before release

      // Contents: jump to the first clipping from that publication
      const st = tl.scrollTrigger
      items.forEach((it, k) => it.querySelector('button').addEventListener('click', () => {
        const i = clips.findIndex((c) => c[1] === sources[k])
        const t = i === 0 ? 0 : (i - 1 + 0.8) / tl.duration()
        window.scrollTo({ top: st.start + (st.end - st.start) * t, behavior: 'smooth' })
      }))

      // Pointer: the desk tilts under the cursor
      if (window.matchMedia('(pointer: fine)').matches) {
        gsap.set('.wr-desk-tilt', { transformPerspective: 1600 })
        const rx = gsap.quickTo('.wr-desk-tilt', 'rotationX', { duration: 1.3, ease: 'power3.out' })
        const ry = gsap.quickTo('.wr-desk-tilt', 'rotationY', { duration: 1.3, ease: 'power3.out' })
        const bx = gsap.quickTo('.wr-words', 'x', { duration: 1.6, ease: 'power3.out' })
        const onMove = (e) => {
          const nx = (e.clientX / window.innerWidth) * 2 - 1
          const ny = (e.clientY / window.innerHeight) * 2 - 1
          ry(nx * 6); rx(ny * -5); bx(nx * -20)
        }
        el.addEventListener('pointermove', onMove, { passive: true })
        return () => el.removeEventListener('pointermove', onMove)
      }
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <section className="wr" id="writing" ref={root} style={{ '--n': n }}>
      <div className="wr-stage">
        <div className="wr-words" aria-hidden="true">
          {sources.map((s) => <span className="wr-word" key={s}>{s}</span>)}
        </div>

        <aside className="wr-side">
          <p className="wr-kicker"><span>04</span> Chapter Four</p>
          <h2 className="wr-title" aria-label="Selected Writing">
            <span className="ln" aria-hidden="true"><span>Selected</span></span>
            <span className="ln" aria-hidden="true"><span>Writing</span></span>
          </h2>
          <ol className="wr-srcs" aria-label="Publications">
            {sources.map((s, k) => (
              <li className={`wr-src${k === 0 ? ' on' : ''}`} key={s}>
                <button type="button"><i>{pad(k)}</i>{s}</button>
              </li>
            ))}
          </ol>
          <p className="wr-count" aria-hidden="true"><span className="wr-count-now">01</span> / {pad(n - 1)}</p>
        </aside>

        <div className="wr-desk">
          <div className="wr-desk-tilt">
            {clips.map(([t, s, h], i) => (
              <a className="wr-clip" key={h} href={h} target="_blank" rel="noreferrer" style={{ zIndex: i + 1 }}>
                <span className="wr-paper">
                  <span className="wr-mast"><b>{s}</b><i>No. {pad(i)}</i></span>
                  <span className="wr-head">{t}</span>
                  <span className="wr-read">Read the piece <i aria-hidden="true">↗</i></span>
                </span>
                <span className="wr-shade" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
