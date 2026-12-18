import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './style.css'
import { site, about, services, books, clips, roles, cv } from './data'
import Hero from './Hero'

function Reveal({ as: Tag = 'div', className = '', delay = 0, children, ...rest }) {
  const ref = useRef(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setOn(true), io.disconnect()), { threshold: 0.15 })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  return (
    <Tag ref={ref} className={`reveal ${on ? 'in' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }} {...rest}>
      {children}
    </Tag>
  )
}

function Badge({ text, href = '#top' }) {
  const chars = text.split('')
  return (
    <a className="badge" href={href} aria-label={text}>
      <span className="ring">
        {chars.map((c, i) => (
          <span key={i} style={{ transform: `rotate(${(360 / chars.length) * i}deg)` }}>{c}</span>
        ))}
      </span>
      <span className="badge-core">MW</span>
    </a>
  )
}

function Nav() {
  return (
    <nav className="nav">
      {['About', 'Services', 'Work', 'Contact'].map((l) => (
        <a key={l} href={`#${l.toLowerCase()}`} className="link"><span>{l}</span><span>{l}</span></a>
      ))}
    </nav>
  )
}

function Section({ id, title, aside, children }) {
  return (
    <section className="section" id={id}>
      {title && (
        <div className="sec-head">
          <Reveal as="h2">{title}</Reveal>
          {aside}
        </div>
      )}
      {children}
    </section>
  )
}

function useStackScale() {
  useEffect(() => {
    const cards = [...document.querySelectorAll('#about .acard')]
    let raf = 0
    const update = () => {
      raf = 0
      cards.forEach((c, i) => {
        const next = cards[i + 1]
        if (!c.classList.contains('in')) return
        if (!next) return (c.style.transform = '')
        const top = c.getBoundingClientRect().top
        const nTop = next.getBoundingClientRect().top
        const h = c.offsetHeight || 1
        const p = Math.min(Math.max(1 - (nTop - top) / h, 0), 1)
        c.style.transform = `scale(${1 - p * 0.08})`
        c.style.filter = `brightness(${1 - p * 0.35})`
      })
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    window.addEventListener('scroll', onScroll, { passive: true })
    update()
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf) }
  }, [])
}

// Excerpt of the existing quote, shown on the cover.
const heroQuote = (about.quote.match(/a word, a phrase[^.]*\./) || [about.quote])[0].replace(/^a/, 'A')

function App() {
  useStackScale()
  return (
    <>
      <Hero
        id="top"
        title={site.name}
        badge={site.badge}
        href="#about"
        Badge={Badge}
        Nav={Nav}
        image="/library.webp"
        portrait={site.portrait}
        roles={site.badge.split('✦').map((r) => r.trim()).filter(Boolean).map((r) => r[0] + r.slice(1).toLowerCase())}
        quote={heroQuote}
        quoteSource={about.quoteSource.replace(/^—\s*Malik Wilson,\s*/, '')}
        caption={`Takoma · ${site.address.split(',').slice(1, 3).join(',').replace(/\s*\d{5}$/, '').trim()}`}
      />

      <Section id="about">
        <div className="about">
          <div className="about-left">
            <div className="sec-head"><Reveal as="h2">About Me</Reveal></div>
            <Reveal as="p" className="lead">{about.intro}</Reveal>
            <Reveal as="p" className="quote" delay={100}>{about.quote}<br /><em>{about.quoteSource}</em></Reveal>
          </div>
          <div className="stack">
            {about.cards.map((c, i) => (
              <Reveal key={c.title} className="acard" delay={i * 100}>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </Section>

      <Section id="services" title="Services" aside={<a className="pill" href={`mailto:${site.email}`}>Hire Me</a>}>
        <div className="services">
          {services.map((s, i) => (
            <Reveal key={s.title} className="svc" delay={i * 60}>
              <div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
              <span className="num">{String(i + 1).padStart(2, '0')}</span>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section id="work" title="Work">
        <div className="work">
          {books.map((b, i) => (
            <Reveal as="a" key={b.href} href={b.href} target="_blank" rel="noreferrer" className="wcard" delay={(i % 2) * 120}>
              <div className="cover" style={{ backgroundImage: `linear-gradient(180deg, rgba(28,19,13,.35), rgba(28,19,13,.85)), url(${b.img})` }}><small>“{b.excerpt}”</small><span>{b.title}</span></div>
              <h3>{b.title}</h3>
              <p>{b.tag}</p>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section id="writing" title="Selected Writing">
        <ul className="cv">
          {clips.map(([t, s, h], i) => (
            <Reveal as="li" key={h} delay={(i % 4) * 50}>
              <a href={h} target="_blank" rel="noreferrer" className="clip">{t} ↗</a><span>{s}</span>
            </Reveal>
          ))}
        </ul>
      </Section>

      <Section id="cv"title="Curriculum Vitae" aside={<a className="pill" href="https://malikwilson.org/work" target="_blank" rel="noreferrer">View CV</a>}>
        <div className="roles">
          {roles.map(([r, h]) => <a key={h} href={h} target="_blank" rel="noreferrer" className="chip">{r}</a>)}
        </div>
        <ul className="cv">
          {cv.map(([t, d], i) => (
            <Reveal as="li" key={t} delay={(i % 4) * 50}><span>{t}</span><span>{d}</span></Reveal>
          ))}
        </ul>
      </Section>

      <footer className="hero" id="contact">
        <div className="panel">
          <Badge text="✦ HAVE A ✦ WRITING PROJECT? " href={`mailto:${site.email}`} />
          <nav className="nav">
            <a className="link" href={`mailto:${site.email}`}><span>Email</span><span>Email</span></a>
            <a className="link" href={`tel:${site.phone.replace(/\D/g, '')}`}><span>Phone</span><span>Phone</span></a>
            <a className="link" href="https://malikwilson.org/" target="_blank" rel="noreferrer"><span>Website</span><span>Website</span></a>
          </nav>
          <h2 className="giant"><span>LET'S TALK</span></h2>
          <div className="foot">
            <p>© {new Date().getFullYear()} Malik Wilson. All rights reserved.</p>
            <p>{site.address}</p>
          </div>
        </div>
      </footer>
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)
