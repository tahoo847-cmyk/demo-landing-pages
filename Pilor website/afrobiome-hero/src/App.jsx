import { useEffect, useRef, useState } from 'react'
import { useProgress } from '@react-three/drei'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import Scene from './components/Scene'
import { motion, ui } from './state'

gsap.registerPlugin(ScrollTrigger)

const AfricaMark = () => (
  <svg className="logo__mark" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
    {/* stylised continent outline */}
    <path d="M22 6c4-1 8 1 12 0 3 0 5 2 8 2 3 1 4 4 7 5 3 2 4 5 6 8 1 2 0 4-2 5-2 2-3 5-2 8 1 2 0 4-2 6-2 3-3 6-5 9-2 2-2 5-3 7-1 3-4 4-6 3-2-1-2-4-2-6 0-3-2-5-2-8 0-2-2-4-4-5-2-1-3-3-3-6 0-2-2-3-4-3-3 0-5-1-7-3-2-2-4-4-4-7 0-3 2-5 4-7 2-3 3-6 5-8 1-2 2-4 4-5z" />
    {/* gut swirl inside */}
    <path d="M27 20c4-2 9 0 9 4s-5 4-7 2 0-5 3-4M24 30c3 2 8 2 11 0M30 33c0 4-2 7-1 11" />
  </svg>
)

function Loader({ hidden }) {
  const { progress } = useProgress()
  return (
    <div className={`loader ${hidden ? 'is-hidden' : ''}`}>
      <div className="loader__mark">
        <AfricaMark />
      </div>
      <div className="loader__bar">
        <span style={{ transform: `scaleX(${progress / 100})` }} />
      </div>
      <p className="loader__pct">{Math.round(progress)}%</p>
    </div>
  )
}

export default function App() {
  const [ready, setReady] = useState(false)
  const heroRef = useRef()

  // Lenis + ScrollTrigger + pointer
  useEffect(() => {
    const lenis = new Lenis({ duration: 1.25, smoothWheel: true, easing: (t) => 1 - Math.pow(1 - t, 4) })
    lenis.on('scroll', ScrollTrigger.update)
    const raf = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)

    const onMove = (e) => {
      gsap.to(motion, {
        mx: (e.clientX / window.innerWidth) * 2 - 1,
        my: (e.clientY / window.innerHeight) * 2 - 1,
        duration: 1.2,
        ease: 'power3.out',
        overwrite: true,
      })
    }
    window.addEventListener('pointermove', onMove)

    // measure where the copy and nav sit so the stacked 3D layout fits above the copy
    const measure = () => {
      const copy = document.querySelector('.hero__copy')
      const nav = document.querySelector('.nav')
      if (copy) {
        ui.copyTop = copy.offsetTop
        // widest line of copy (title lines, lead, buttons) — the 3D column starts right of it
        // measure the text itself (block elements span the full column), so use Ranges for text and rects for buttons
        const range = document.createRange()
        const textRight = [...copy.querySelectorAll('.hero__eyebrow, .line, .hero__lead')].map((el) => {
          range.selectNodeContents(el)
          return range.getBoundingClientRect().right
        })
        const btnRight = [...copy.querySelectorAll('.hero__actions > *')].map((el) => el.getBoundingClientRect().right)
        ui.copyRight = Math.max(...textRight, ...btnRight)
      }
      if (nav) ui.navBottom = nav.offsetHeight
      const pill = document.querySelector('.glass-pill')
      if (pill) ui.pill = pill.offsetWidth
    }
    const ro = new ResizeObserver(measure)
    ro.observe(document.querySelector('.hero__copy'))
    ro.observe(document.querySelector('.hero'))
    measure()
    document.fonts?.ready.then(measure)
    const late = setTimeout(measure, 2500) // pills mount after the models load
    return () => {
      clearTimeout(late)
      ro.disconnect()
      gsap.ticker.remove(raf)
      lenis.destroy()
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  // Intro + scroll choreography once the scene is ready
  useEffect(() => {
    if (!ready) return
    const ctx = gsap.context(() => {
      const intro = gsap.timeline({ defaults: { ease: 'power3.out' } })
      intro
        .to(motion, { intro: 1, duration: 2.6, ease: 'power2.inOut' }, 0)
        .from('.nav > *', { y: -24, opacity: 0, duration: 1, stagger: 0.08 }, 0.4)
        .from('.hero__eyebrow', { y: 20, opacity: 0, duration: 1 }, 0.7)
        .from('.hero__title .line', { yPercent: 110, opacity: 0, duration: 1.2, stagger: 0.12 }, 0.8)
        .from('.hero__lead', { y: 24, opacity: 0, duration: 1 }, 1.1)
        .from('.hero__actions > *', { y: 24, opacity: 0, duration: 1, stagger: 0.1 }, 1.25)
        .from('.scroll-cue', { opacity: 0, y: 10, duration: 1 }, 1.6)
        .fromTo('.glass-pill', { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.2, stagger: 0.12, ease: 'back.out(1.6)', clearProps: 'transform' }, 1.0)

      const tl = gsap.timeline({
        scrollTrigger: { trigger: heroRef.current, start: 'top top', end: '+=120%', scrub: 1.2, pin: true },
      })
      tl.to(motion, { scroll: 1, ease: 'none' }, 0)
        .to('.hero__copy', { y: -120, opacity: 0, ease: 'power1.in' }, 0)
        .to('.scroll-cue', { opacity: 0, y: 20 }, 0)
        .to('.pill-anchor', { opacity: 0, ease: 'power1.in' }, 0.35)
    }, heroRef)
    return () => ctx.revert()
  }, [ready])

  return (
    <>
      <Loader hidden={ready} />
      <header className="nav">
        <a className="logo" href="#">
          <AfricaMark />
          <span className="logo__text">
            <span className="logo__name">
              Afro<b>Biome</b>
            </span>
            <span className="logo__tag">Gut health for our communities</span>
          </span>
        </a>
        <nav className="nav__links">
          <a className="is-active" href="#">Home</a>
          <a href="#">About</a>
          <a href="#">Services</a>
          <a href="#">Community</a>
          <a href="#">Resources</a>
        </nav>
        <a className="btn btn--outline" href="#">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="3.5" y="5" width="17" height="15" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4M8 14h2M12 14h2M16 14h0" /></svg>
          <span className="btn__long">Book a Consultation</span>
          <span className="btn__short">Book</span>
          <Arrow />
        </a>
      </header>

      <section className="hero" ref={heroRef}>
        <Scene onReady={() => setReady(true)} />
        <div className="hero__pattern" aria-hidden />
        <div className="hero__copy">
          <p className="hero__eyebrow">Gut Health · Nutrition · Community</p>
          <h1 className="hero__title">
            <span className="mask"><span className="line">Healthier Guts,</span></span>
            <span className="mask"><span className="line gold">Stronger Lives</span></span>
          </h1>
          <p className="hero__lead">
            Personalised nutrition, microbiome testing, and expert coaching for the health and wellbeing of Black African and
            African-Caribbean communities.
          </p>
          <div className="hero__actions">
            <a className="btn btn--gold" href="#">
              Book Your Gut Health Consultation <Arrow />
            </a>
            <button className="play">
              <span className="play__ring">
                <svg viewBox="0 0 24 24"><path d="M9 7l8 5-8 5z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>
              </span>
              Watch How It Works
            </button>
          </div>
        </div>
        <div className="scroll-cue">
          <span>Scroll to explore</span>
          <i className="mouse"><i /></i>
          <i className="scroll-cue__line" />
        </div>
      </section>
      <section className="after">
        <p className="credits">
          3D models (CC BY 4.0):{' '}
          <a href="https://sketchfab.com/3d-models/small-and-large-intestine-8a1ca8e3ca224cdeb9264674416bde38" target="_blank" rel="noreferrer">“Small and large intestine”</a> by{' '}
          <a href="https://sketchfab.com/antonia.sundberg" target="_blank" rel="noreferrer">antonia.sundberg</a> ·{' '}
          <a href="https://sketchfab.com/3d-models/bacterium-75ae189551e94d59aedce00104217533" target="_blank" rel="noreferrer">“Bacterium”</a> by{' '}
          <a href="https://sketchfab.com/andrewfrueh" target="_blank" rel="noreferrer">andrewfrueh</a> ·{' '}
          <a href="https://sketchfab.com/3d-models/microbe-61fe04a75c1647138399d19f0da98630" target="_blank" rel="noreferrer">“microbe”</a> by{' '}
          <a href="https://sketchfab.com/asarin" target="_blank" rel="noreferrer">asarin</a> — licensed under{' '}
          <a href="http://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>. HDRI: Poly Haven (CC0).
        </p>
      </section>
    </>
  )
}

function Arrow() {
  return (
    <svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 12h15M13 6l6 6-6 6" />
    </svg>
  )
}
