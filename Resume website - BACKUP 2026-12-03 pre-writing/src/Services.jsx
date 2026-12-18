import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './services.css'

gsap.registerPlugin(ScrollTrigger)

const pad = (i) => String(i + 1).padStart(2, '0')

/**
 * Services — "Chapter Two".
 * A sticky stage whose vertical scroll drives a horizontal run of five tall
 * "pages". The centred page is the active one: it faces the reader, warms to
 * the leather tone and its numeral fills; neighbours bend away in perspective.
 */
export default function Services({ services, email }) {
  const root = useRef(null)
  const n = services.length

  useLayoutEffect(() => {
    const el = root.current
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const track = el.querySelector('.sv-track')
    const pages = [...el.querySelectorAll('.sv-page')]
    const inners = pages.map((p) => p.querySelector('.sv-page-in'))
    const counter = el.querySelector('.sv-count-now')
    let last = -1

    // step = distance between page centres, read from layout
    const step = () => (pages[1] ? pages[1].offsetLeft - pages[0].offsetLeft : 1)
    const runway = () => step() * (n - 1)

    // Pose every page from the track's progress (p: 0 → 1)
    const pose = (p) => {
      const pos = p * (n - 1)
      const small = window.innerWidth < 810
      pages.forEach((pg, i) => {
        const d = Math.max(-2, Math.min(2, i - pos))        // signed distance from centre, in pages
        const a = Math.max(0, 1 - Math.abs(d))               // 1 when centred
        const rot = d * (small ? -8 : -16)
        const z = -Math.abs(d) * (small ? 60 : 140)
        pg.style.transform = `translate3d(0,0,${z}px) rotateY(${rot}deg)`
        pg.style.opacity = String(1 - Math.abs(d) * 0.3)
        pg.style.setProperty('--a', a.toFixed(3))
        inners[i].style.transform = `translateX(${d * (small ? -10 : -36)}px)` // content lags the page: depth
      })
      const idx = Math.round(pos)
      if (idx !== last) {
        last = idx
        counter.textContent = pad(idx)
        el.querySelectorAll('.sv-dot').forEach((d, i) => d.classList.toggle('on', i === idx))
      }
    }

    const ctx = gsap.context(() => {
      // Arrival: heading wipes in, pages slide in from the right
      gsap.fromTo('.sv-title-in', { clipPath: 'inset(0% 100% 0% 0%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 75%', end: 'top 15%', scrub: 0.6 },
      })
      gsap.from('.sv-kicker, .sv-head .pill, .sv-meta', {
        opacity: 0, x: -24, ease: 'none', stagger: 0.1,
        scrollTrigger: { trigger: el, start: 'top 70%', end: 'top 20%', scrub: 0.6 },
      })
      gsap.from('.sv-rail', {
        xPercent: 55, ease: 'power1.out',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'top top', scrub: 0.8 },
      })
      gsap.from('.sv-line i', {
        scaleX: 0, transformOrigin: 'left center', ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 60%', end: 'bottom bottom', scrub: 0.6 },
      })

      // The run
      const run = gsap.to(track, {
        x: () => -runway(), ease: 'none',
        scrollTrigger: {
          trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.7,
          invalidateOnRefresh: true,
        },
        onUpdate: () => pose(runway() ? -gsap.getProperty(track, 'x') / runway() : 0),
      })
      pose(0)

      // Click a page (or dot) to bring it to the centre
      const st = run.scrollTrigger
      const goTo = (i) => {
        if (!st) return
        window.scrollTo({ top: st.start + (st.end - st.start) * (i / (n - 1)), behavior: 'smooth' })
      }
      pages.forEach((pg, i) => pg.addEventListener('click', () => goTo(i)))
      el.querySelectorAll('.sv-dot').forEach((d, i) => d.addEventListener('click', () => goTo(i)))

      // Gentle tilt of the whole rail with the pointer
      if (window.matchMedia('(pointer: fine)').matches) {
        gsap.set('.sv-rail-tilt', { transformPerspective: 1600 })
        const rx = gsap.quickTo('.sv-rail-tilt', 'rotationX', { duration: 1.4, ease: 'power3.out' })
        const ry = gsap.quickTo('.sv-rail-tilt', 'rotationY', { duration: 1.4, ease: 'power3.out' })
        const onMove = (e) => {
          ry(((e.clientX / window.innerWidth) * 2 - 1) * 3)
          rx(((e.clientY / window.innerHeight) * 2 - 1) * -2.5)
        }
        el.addEventListener('pointermove', onMove, { passive: true })
        return () => el.removeEventListener('pointermove', onMove)
      }
    }, el)

    const onResize = () => pose(runway() ? -gsap.getProperty(track, 'x') / runway() : 0)
    window.addEventListener('resize', onResize)
    return () => { window.removeEventListener('resize', onResize); ctx.revert() }
  }, [])

  return (
    <section className="sv" id="services" ref={root} style={{ '--n': n }}>
      <div className="sv-stage">
        <header className="sv-head">
          <p className="sv-kicker"><span>02</span> Chapter Two</p>
          <h2 className="sv-title"><span className="sv-title-in">Services</span></h2>
          <a className="pill" href={`mailto:${email}`}>Hire Me</a>
        </header>

        <div className="sv-rail">
          <div className="sv-rail-tilt">
            <ol className="sv-track">
              {services.map((s, i) => (
                <li className="sv-page" key={s.title} style={{ '--a': i === 0 ? 1 : 0 }}>
                  <div className="sv-page-in">
                    <p className="sv-page-num">{pad(i)} <span>/ {pad(n - 1)}</span></p>
                    <h3>{s.title}</h3>
                    <p className="sv-page-text">{s.text}</p>
                    <span className="sv-numeral" aria-hidden="true">{pad(i)}</span>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="sv-meta" aria-hidden="true">
          <p className="sv-count"><span className="sv-count-now">01</span> / {pad(n - 1)}</p>
          <div className="sv-line"><i /></div>
          <div className="sv-dots">
            {services.map((s, i) => <button type="button" tabIndex={-1} className={`sv-dot${i === 0 ? ' on' : ''}`} key={s.title} />)}
          </div>
        </div>
      </div>
    </section>
  )
}
