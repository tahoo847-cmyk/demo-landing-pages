import { useRef } from 'react'
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from '../lib/motion'
import SplitWords from './SplitWords'

const CHAPTERS = [
  {
    title: 'The Foundation',
    keys: ['NVIDIA', 'Oracle', 'NetApp'],
    body: [
      'Jack Watts has built his career at the intersection of enterprise technology, AI infrastructure and commercial strategy.',
      'With professional experience spanning NVIDIA, Oracle and NetApp, his perspective has been shaped by different layers of the technology ecosystem — from the infrastructure powering AI to the businesses bringing it to market.',
    ],
  },
  {
    title: 'The Perspective',
    keys: ['AI Infrastructure', 'Commercial Strategy', 'Technology Ecosystems'],
    body: [
      'His approach connects technical understanding with commercial direction, helping businesses assess opportunities, understand constraints and make more informed decisions about their next steps.',
    ],
  },
  {
    title: 'The Next Chapter',
    keys: ['Jack of all AI'],
    body: [
      'Today, through Jack of all AI, he brings that experience together to support founders, infrastructure operators and technology vendors navigating complex decisions.',
    ],
  },
]

export default function Story() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const el = root.current!
      const q = gsap.utils.selector(el)
      const chapters = q<HTMLElement>('.st__chapter')
      const badge = q<HTMLElement>('.st__badge-text')[0]
      const setChapter = (i: number) => {
        chapters.forEach((c, k) => c.classList.toggle('is-active', k === i))
        el.dataset.chapter = String(i)
        if (badge) badge.textContent = i >= 0 ? `0${i + 1} — ${CHAPTERS[i].title}` : 'Professional background'
      }
      let current = -2
      const pick = () => {
        const line = innerHeight * 0.6
        let idx = -1
        chapters.forEach((c, i) => {
          if (c.getBoundingClientRect().top <= line) idx = i
        })
        if (idx !== current) {
          current = idx
          setChapter(idx)
        }
      }
      ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onUpdate: pick, onRefresh: pick })

      // Charcoal (from reviews) → off-white for the story → ink into the final CTA.
      gsap.fromTo(el, { backgroundColor: '#0d0e12', color: '#f4f4f2' }, {
        backgroundColor: '#f2efe9', color: '#0a0a0b', ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 75%', end: 'top 5%', scrub: true },
      })
      gsap.to(el, {
        backgroundColor: '#0a0a0b', color: '#f4f4f2', ease: 'none', immediateRender: false,
        scrollTrigger: { trigger: el, start: 'bottom 85%', end: 'bottom 30%', scrub: true },
      })
      // Progress line connecting the chapters.
      gsap.fromTo(q('.st__line i'), { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: q('.st__chapters')[0], start: 'top 60%', end: 'bottom 60%', scrub: true } })

      if (prefersReducedMotion()) return
      gsap.fromTo(q('.st__mask'), { clipPath: 'circle(8% at 50% 55%)' }, { clipPath: 'circle(50% at 50% 50%)', duration: 1.8, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 55%' } })
      gsap.fromTo(q('.st__mask img'), { yPercent: 8, scale: 1.12 }, { yPercent: -6, scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } })
      gsap.to(q('.st__ring'), { rotate: 200, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } })
      gsap.from(q('.st__statement .w > span'), { yPercent: 110, duration: 1.4, stagger: 0.07, scrollTrigger: { trigger: q('.st__statement')[0], start: 'top 80%' } })
      gsap.from(q('.st__intro > *'), { y: 28, autoAlpha: 0, stagger: 0.1, duration: 1, scrollTrigger: { trigger: q('.st__intro')[0], start: 'top 85%' } })
      gsap.from(q('.st__close .w > span'), { yPercent: 110, duration: 1.3, stagger: 0.05, scrollTrigger: { trigger: q('.st__close')[0], start: 'top 85%' } })
    },
    { scope: root },
  )

  return (
    <section id="story" ref={root} className="st" data-nav-tone="light" aria-labelledby="st-title">
      <div className="st__grid">
        <div className="st__visual">
          <div className="st__sticky">
            <div className="st__portrait">
              <svg className="st__ring" viewBox="0 0 100 100" aria-hidden>
                <circle cx="50" cy="50" r="49" pathLength={100} />
              </svg>
              <div className="st__mask">
                <img src="/img/jack-watts.webp" alt="Jack Watts, founder of Jack of all AI" width={1100} height={1100} loading="lazy" decoding="async" />
              </div>
              <span className="st__dot st__dot--a" aria-hidden />
              <span className="st__dot st__dot--b" aria-hidden />
            </div>
            <p className="st__badge mono" aria-hidden>
              <i />
              <span className="st__badge-text">Professional background</span>
            </p>
          </div>
        </div>

        <div className="st__content">
          <h2 id="st-title" className="st__statement">
            <SplitWords text="From experience" />{' '}
            <span className="st__accent">
              <SplitWords text="to impact." />
            </span>
          </h2>
          <div className="st__intro">
            <p className="st__lede">Technology changes quickly. Understanding what makes it commercially valuable takes experience.</p>
            <p className="label">Jack Watts — professional background</p>
          </div>

          <ol className="st__chapters">
            <span className="st__line" aria-hidden>
              <i />
            </span>
            {CHAPTERS.map((c, i) => (
              <li key={c.title} className="st__chapter">
                <span className="st__node" aria-hidden />
                <p className="mono st__idx">0{i + 1}</p>
                <h3 className="st__title">{c.title}</h3>
                <p className="st__keys">
                  {c.keys.map((k, j) => (
                    <span key={k}>
                      {k}
                      {j < c.keys.length - 1 && <em aria-hidden> / </em>}
                    </span>
                  ))}
                </p>
                {c.body.map((b) => (
                  <p key={b.slice(0, 20)} className="st__body">
                    {b}
                  </p>
                ))}
              </li>
            ))}
          </ol>

          <p className="st__close">
            <SplitWords text="Deep technical understanding." />{' '}
            <span className="st__accent">
              <SplitWords text="Clear commercial thinking." />
            </span>
          </p>
        </div>
      </div>
    </section>
  )
}
