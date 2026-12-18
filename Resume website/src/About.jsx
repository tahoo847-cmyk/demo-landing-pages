import { Fragment, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './about.css'

gsap.registerPlugin(ScrollTrigger)

const Words = ({ text, className = 'w' }) =>
  text.split(' ').map((w, i) => (
    <Fragment key={i}><span className={className}><span>{w}</span></span>{' '}</Fragment>
  ))

/**
 * About — "Chapter One".
 * Part 1: the intro is read into place word by word while two masked
 *         photographs drift past at different depths.
 * Part 2: a sticky stage; an arched image (echoing the hero window) wipes
 *         through Writer → Editor → Researcher while a giant outlined ribbon
 *         drifts behind and the role card changes in front.
 */
export default function About({ about, images }) {
  const root = useRef(null)
  const roles = about.cards

  useLayoutEffect(() => {
    const el = root.current
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      // ── Part 1 ─────────────────────────────────────────────
      gsap.from('.ab-title .ab-ch', {
        yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.04,
        scrollTrigger: { trigger: '.ab-head', start: 'top 85%' },
      })
      gsap.from('.ab-rule', {
        scaleX: 0, transformOrigin: 'left center', duration: 1.6, ease: 'expo.inOut',
        scrollTrigger: { trigger: '.ab-head', start: 'top 85%' },
      })
      gsap.from('.ab-head .ab-kicker', {
        opacity: 0, y: 16, duration: 1, ease: 'power3.out', delay: 0.3,
        scrollTrigger: { trigger: '.ab-head', start: 'top 85%' },
      })

      // Statement: each word brightens as it is "read"
      gsap.fromTo('.ab-statement .w > span',
        { opacity: 0.14 },
        {
          opacity: 1, ease: 'none', stagger: 0.1,
          scrollTrigger: { trigger: '.ab-statement', start: 'top 78%', end: 'bottom 45%', scrub: 0.6 },
        })

      // Photographs: masked reveal + scale settle + depth drift
      gsap.utils.toArray('.ab-photo').forEach((fig) => {
        const img = fig.querySelector('img')
        const speed = (parseFloat(fig.dataset.speed) || 0) * (window.innerWidth < 810 ? 0.35 : 1)
        gsap.fromTo(fig, { clipPath: 'inset(100% 0% 0% 0%)' }, {
          clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.out',
          scrollTrigger: { trigger: fig, start: 'top 92%', end: 'top 45%', scrub: 0.8 },
        })
        gsap.fromTo(img, { scale: 1.35 }, {
          scale: 1.05, ease: 'none',
          scrollTrigger: { trigger: fig, start: 'top bottom', end: 'bottom top', scrub: true },
        })
        gsap.to(fig.parentElement, {
          yPercent: -speed * 100, ease: 'none',
          scrollTrigger: { trigger: '.ab-open', start: 'top bottom', end: 'bottom top', scrub: true },
        })
      })

      // Quote: words rise through a mask
      gsap.from('.ab-quote .q > span', {
        yPercent: 105, duration: 1, ease: 'expo.out', stagger: 0.018,
        scrollTrigger: { trigger: '.ab-quote', start: 'top 80%' },
      })
      gsap.from('.ab-quote-mark, .ab-quote cite', {
        opacity: 0, y: 20, duration: 1.2, ease: 'power3.out', stagger: 0.15, delay: 0.2,
        scrollTrigger: { trigger: '.ab-quote', start: 'top 80%' },
      })

      // ── Part 2: roles stage ────────────────────────────────
      const media = gsap.utils.toArray('.ab-arch-img')
      const cards = gsap.utils.toArray('.ab-card')
      const n = roles.length

      // Arch opens as the stage arrives
      gsap.fromTo('.ab-arch', { clipPath: 'inset(35% 12% 0% 12% round 999px 999px 0px 0px)' }, {
        clipPath: 'inset(0% 0% 0% 0% round 999px 999px 0px 0px)', ease: 'none',
        scrollTrigger: { trigger: '.ab-roles', start: 'top bottom', end: 'top top', scrub: 0.6 },
      })
      gsap.from('.ab-arch-frame', {
        opacity: 0, scale: 0.85, transformOrigin: '50% 100%', ease: 'none',
        scrollTrigger: { trigger: '.ab-roles', start: 'top 60%', end: 'top top', scrub: 0.6 },
      })
      gsap.from('.ab-card-wrap, .ab-index', {
        y: 80, opacity: 0, ease: 'none',
        scrollTrigger: { trigger: '.ab-roles', start: 'top 70%', end: 'top 10%', scrub: 0.6 },
      })

      gsap.set(media.slice(1), { clipPath: 'inset(100% 0% 0% 0%)' })
      gsap.set(cards.slice(1), { autoAlpha: 0, y: 60 })

      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: {
          trigger: '.ab-roles', start: 'top top', end: 'bottom bottom', scrub: 0.8,
        },
      })
      // ribbon drifts across the whole stage
      tl.to('.ab-ribbon-track', {
        xPercent: -50, ease: 'none', duration: n,
      }, 0)

      for (let i = 1; i < n; i++) {
        const at = i - 0.55
        tl.to(media[i], { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.55 }, at)
          .fromTo(media[i].querySelector('img'), { scale: 1.3, yPercent: 8 }, { scale: 1.08, yPercent: 0, duration: 0.7 }, at)
          .to(media[i - 1].querySelector('img'), { scale: 1.18, yPercent: -6, filter: 'brightness(.5)', duration: 0.55 }, at)
          .to(cards[i - 1], { autoAlpha: 0, y: -50, duration: 0.3, ease: 'power2.in' }, at)
          .to(cards[i], { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power3.out' }, at + 0.25)
          .to('.ab-num-track', { yPercent: -(100 / n) * i, duration: 0.5 }, at + 0.05)
          .to(`.ab-step:nth-child(${i + 1})`, { color: '#f3e6d3', duration: 0.2 }, at + 0.2)
          .to(`.ab-step:nth-child(${i})`, { color: 'rgba(243,230,211,.35)', duration: 0.2 }, at + 0.2)
      }
      tl.to({}, { duration: 0.3 }) // short hold on the last role

      // Index labels jump to their step
      const st = tl.scrollTrigger
      el.querySelectorAll('.ab-step').forEach((b, i) => {
        b.addEventListener('click', () => {
          const y = st.start + (st.end - st.start) * (i === 0 ? 0 : Math.min(i + 0.1, tl.duration()) / tl.duration())
          window.scrollTo({ top: y, behavior: 'smooth' })
        })
      })

      // ── Pointer depth on the stage (fine pointers only) ───
      if (window.matchMedia('(pointer: fine)').matches) {
        const q = (s, p, d = 1.2) => gsap.quickTo(s, p, { duration: d, ease: 'power3.out' })
        gsap.set('.ab-arch-tilt', { transformPerspective: 1200 })
        const m = {
          aRX: q('.ab-arch-tilt', 'rotationX', 1.5), aRY: q('.ab-arch-tilt', 'rotationY', 1.5),
          cX: q('.ab-card-wrap', 'x'), cY: q('.ab-card-wrap', 'y'),
          rX: q('.ab-ribbon', 'x', 1.6),
          pX: q('.ab-photo-depth', 'x', 1.4), pY: q('.ab-photo-depth', 'y', 1.4),
        }
        const onMove = (e) => {
          const nx = (e.clientX / window.innerWidth) * 2 - 1
          const ny = (e.clientY / window.innerHeight) * 2 - 1
          m.aRY(nx * 4); m.aRX(ny * -3)
          m.cX(nx * 18); m.cY(ny * 12)
          m.rX(nx * -24)
          m.pX(nx * 14); m.pY(ny * 10)
        }
        el.addEventListener('pointermove', onMove, { passive: true })
        return () => el.removeEventListener('pointermove', onMove)
      }
    }, el)
    return () => ctx.revert()
  }, [])

  const ribbon = roles.map((r) => r.title.toUpperCase())

  return (
    <section className="ab" id="about" ref={root}>
      {/* Part 1 — opening */}
      <div className="ab-open">
        <header className="ab-head">
          <p className="ab-kicker"><span>01</span> Chapter One</p>
          <h2 className="ab-title" aria-label="About Me">
            {'About Me'.split('').map((c, i) => (
              <span className="ch-mask" key={i} aria-hidden="true"><span className="ab-ch">{c === ' ' ? ' ' : c}</span></span>
            ))}
          </h2>
          <span className="ab-rule" aria-hidden="true" />
        </header>

        <div className="ab-photo-slot ab-photo-a" aria-hidden="true">
          <div className="ab-photo-depth">
            <figure className="ab-photo" data-speed="0.35"><img src={images.collage[0]} alt="" loading="lazy" decoding="async" /></figure>
          </div>
        </div>

        <p className="ab-statement"><Words text={about.intro} /></p>

        <div className="ab-photo-slot ab-photo-b" aria-hidden="true">
          <div className="ab-photo-depth">
            <figure className="ab-photo" data-speed="0.6"><img src={images.collage[1]} alt="" loading="lazy" decoding="async" /></figure>
          </div>
        </div>

        <blockquote className="ab-quote">
          <span className="ab-quote-mark" aria-hidden="true">“</span>
          <p><Words text={about.quote.replace(/^"|"$/g, '')} className="q" /></p>
          <cite>{about.quoteSource}</cite>
        </blockquote>
      </div>

      {/* Part 2 — roles stage */}
      <div className="ab-roles" style={{ '--n': roles.length }}>
        <div className="ab-stage">
          <div className="ab-ribbon" aria-hidden="true">
            <div className="ab-ribbon-track">
              {[0, 1].map((k) => (
                <span key={k}>{ribbon.map((r) => <b key={r}>{r}<i>✦</i></b>)}</span>
              ))}
            </div>
          </div>

          <nav className="ab-index" aria-label="Roles">
            <div className="ab-num" aria-hidden="true">
              <div className="ab-num-track">
                {roles.map((_, i) => <span key={i}>{String(i + 1).padStart(2, '0')}</span>)}
              </div>
            </div>
            <ol>
              {roles.map((r) => <li key={r.title} className="ab-step"><button type="button">{r.title}</button></li>)}
            </ol>
          </nav>

          <div className="ab-arch-wrap">
            <div className="ab-arch-tilt">
              <div className="ab-arch">
                {roles.map((r) => (
                  <div className="ab-arch-img" key={r.title}>
                    <img src={images.roles[r.title]} alt="" loading="lazy" decoding="async" />
                  </div>
                ))}
              </div>
              <span className="ab-arch-frame" aria-hidden="true" />
            </div>
          </div>

          <div className="ab-card-wrap">
            {roles.map((r, i) => (
              <article className="ab-card" key={r.title}>
                <div className="ab-card-in">
                  <p className="ab-card-num">{String(i + 1).padStart(2, '0')} / {String(roles.length).padStart(2, '0')}</p>
                  <h3>{r.title}</h3>
                  <p>{r.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
