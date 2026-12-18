import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './work.css'

gsap.registerPlugin(ScrollTrigger)

const pad = (i) => String(i + 1).padStart(2, '0')

// Hold the book at rest near each title; turn it in the middle of the gap.
const turn = (q) => {
  const k = Math.floor(q)
  const t = q - k
  const u = Math.min(1, Math.max(0, (t - 0.22) / 0.56))
  return k + u * u * (3 - 2 * u) // smoothstep
}

function Face({ book, side }) {
  return (
    <div className={`wk-face wk-${side}`}>
      <img src={book.img} alt="" loading="lazy" decoding="async" />
      <div className="wk-face-copy">
        <span className="wk-face-by">Malik Wilson</span>
        <span className="wk-face-title">{book.title}</span>
      </div>
    </div>
  )
}

/**
 * Work — "Chapter Three".
 * A typographic index scrolls past a sticky CSS book. Scroll turns the book
 * over on its axis, landing on each title's cover in turn; the active entry
 * opens to show its excerpt and the room behind takes on that cover's tone.
 */
export default function Work({ books }) {
  const root = useRef(null)
  const n = books.length
  // Defer the blurred room-tone images until the section is about a screen away
  const [near, setNear] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect() } }, { rootMargin: '120% 0px' })
    io.observe(root.current)
    return () => io.disconnect()
  }, [])

  useLayoutEffect(() => {
    const el = root.current
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const book = el.querySelector('.wk-book')
    const shadow = el.querySelector('.wk-shadow')
    const front = el.querySelector('.wk-front')
    const back = el.querySelector('.wk-back')
    const rows = [...el.querySelectorAll('.wk-row')]
    const bgs = [...el.querySelectorAll('.wk-bg-img')]
    const link = el.querySelector('.wk-book-link')

    const setFace = (face, i) => {
      if (face.dataset.i === String(i)) return
      face.dataset.i = String(i)
      face.querySelector('img').src = books[i].img
      face.querySelector('.wk-face-title').textContent = books[i].title
    }

    let active = -1
    const setActive = (i) => {
      if (i === active) return
      active = i
      rows.forEach((r, k) => r.classList.toggle('on', k === i))
      bgs.forEach((b, k) => b.classList.toggle('on', k === i))
      link.href = books[i].href
      link.setAttribute('aria-label', `${books[i].title} (opens in a new tab)`)
    }

    // q: continuous position along the index (0 → n-1)
    const render = (q) => {
      const r = reduce ? Math.round(q) : turn(q)
      const deg = r * 180
      // the face pointing at the reader shows the nearest even/odd title
      setFace(front, Math.min(n - 1, 2 * Math.round(r / 2)))
      setFace(back, Math.min(n - 1, Math.max(0, 2 * Math.round((r - 1) / 2) + 1)))
      const edge = Math.abs(Math.sin((deg * Math.PI) / 180)) // 1 when edge-on
      book.style.transform = `rotateY(${-deg}deg) translateZ(${edge * 40}px) scale(${1 - edge * 0.05})`
      shadow.style.transform = `scaleX(${1 - edge * 0.72})`
      shadow.style.opacity = String(0.55 - edge * 0.25)
      setActive(Math.round(q))
    }
    render(0)

    const ctx = gsap.context(() => {
      // Heading: letters gather from wide tracking
      if (!reduce) {
        gsap.fromTo('.wk-title', { letterSpacing: '0.6em', opacity: 0 }, {
          letterSpacing: '-0.03em', opacity: 1, ease: 'power2.out',
          scrollTrigger: { trigger: '.wk-head', start: 'top 90%', end: 'top 35%', scrub: 0.6 },
        })
        gsap.from('.wk-kicker, .wk-head-note', {
          opacity: 0, y: 14, ease: 'none', stagger: 0.1,
          scrollTrigger: { trigger: '.wk-head', start: 'top 85%', end: 'top 45%', scrub: 0.6 },
        })
        gsap.from('.wk-stage', {
          y: 120, rotationX: 18, opacity: 0, transformPerspective: 1200, ease: 'none',
          scrollTrigger: { trigger: '.wk-body', start: 'top bottom', end: 'top 30%', scrub: 0.8 },
        })
      }

      // Index drives the book: centre of first row → centre of last row
      const state = { q: 0 }
      const rowH = () => rows[0].offsetHeight
      const anchor = () => (window.innerWidth < 810 ? '72%' : 'center')
      gsap.to(state, {
        q: n - 1, ease: 'none',
        onUpdate: () => render(state.q),
        scrollTrigger: {
          trigger: '.wk-list',
          start: () => `top+=${rowH() / 2} ${anchor()}`,
          end: () => `bottom-=${rowH() / 2} ${anchor()}`,
          scrub: reduce ? true : 0.9,
          invalidateOnRefresh: true,
        },
      })

      // Pointer: the book leans toward the cursor
      if (!reduce && window.matchMedia('(pointer: fine)').matches) {
        const rx = gsap.quickTo('.wk-tilt', 'rotationX', { duration: 1.2, ease: 'power3.out' })
        const ry = gsap.quickTo('.wk-tilt', 'rotationY', { duration: 1.2, ease: 'power3.out' })
        const onMove = (e) => {
          const b = el.querySelector('.wk-stage').getBoundingClientRect()
          const nx = ((e.clientX - (b.left + b.width / 2)) / window.innerWidth) * 2
          const ny = ((e.clientY - (b.top + b.height / 2)) / window.innerHeight) * 2
          ry(Math.max(-1, Math.min(1, nx)) * 14)
          rx(Math.max(-1, Math.min(1, ny)) * -8)
        }
        el.addEventListener('pointermove', onMove, { passive: true })
        return () => el.removeEventListener('pointermove', onMove)
      }
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <section className="wk" id="work" ref={root} style={{ '--n': n }}>
      <div className="wk-bg" aria-hidden="true">
        {books.map((b, i) => <div key={b.href} className={`wk-bg-img${i === 0 ? ' on' : ''}`} style={near ? { backgroundImage: `url(${b.img})` } : undefined} />)}
      </div>

      <div className="wk-inner">
        <header className="wk-head">
          <p className="wk-kicker"><span>03</span> Chapter Three</p>
          <h2 className="wk-title">Work</h2>
          <p className="wk-head-note">Scroll to turn the pages</p>
        </header>

        <div className="wk-body">
          <ol className="wk-list">
            {books.map((b, i) => (
              <li className={`wk-row${i === 0 ? ' on' : ''}`} key={b.href}>
                <a href={b.href} target="_blank" rel="noreferrer">
                  <span className="wk-row-num">{pad(i)}</span>
                  <span className="wk-row-main">
                    <span className="wk-row-title">{b.title}<i aria-hidden="true">↗</i></span>
                    <span className="wk-row-tag">{b.tag}</span>
                    <span className="wk-row-ex"><span><em>“{b.excerpt}”</em></span></span>
                  </span>
                </a>
              </li>
            ))}
          </ol>

          <div className="wk-aside">
            <div className="wk-stage">
              <a className="wk-book-link" href={books[0].href} target="_blank" rel="noreferrer">
                <div className="wk-tilt">
                  <div className="wk-book">
                    <Face book={books[0]} side="front" />
                    <Face book={books[1] || books[0]} side="back" />
                    <div className="wk-spine"><span>Malik Wilson</span></div>
                    <div className="wk-pages" />
                  </div>
                </div>
              </a>
              <div className="wk-shadow" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
