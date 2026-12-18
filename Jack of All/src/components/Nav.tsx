import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from 'react'
import { LINKS, NAV } from '../lib/content'
import { gsap, ScrollTrigger, scrollToHash } from '../lib/motion'

type Tone = 'dark' | 'light'

export default function Nav() {
  const navRef = useRef<HTMLElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const pillRef = useRef<HTMLSpanElement>(null)
  const menuBtnRef = useRef<HTMLButtonElement>(null)
  const [tone, setTone] = useState<Tone>('dark')
  const [active, setActive] = useState<string | null>(null)
  const [hovered, setHovered] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const [compact, setCompact] = useState(false)

  // Contrast + active section tracking.
  useEffect(() => {
    const triggers: ScrollTrigger[] = []
    document.querySelectorAll<HTMLElement>('[data-nav-tone]').forEach((el) => {
      triggers.push(
        ScrollTrigger.create({
          trigger: el,
          start: 'top 44px',
          end: 'bottom 44px',
          refreshPriority: -1,
          onToggle: (s) => s.isActive && setTone(el.dataset.navTone as Tone),
        }),
      )
      if (el.id && el.id !== 'top') {
        triggers.push(
          ScrollTrigger.create({
            trigger: el,
            start: 'top 55%',
            refreshPriority: -1,
            end: 'bottom 55%',
            onToggle: (s) => setActive((cur) => (s.isActive ? `#${el.id}` : cur === `#${el.id}` ? null : cur)),
          }),
        )
      }
    })
    triggers.push(ScrollTrigger.create({ start: 48, end: 'max', onToggle: (s) => setCompact(s.isActive) }))
    return () => triggers.forEach((t) => t.kill())
  }, [])

  // Sliding liquid indicator follows hover, falls back to the active section.
  useLayoutEffect(() => {
    const pill = pillRef.current
    const list = listRef.current
    if (!pill || !list) return
    const key = hovered ?? active
    const target = key ? list.querySelector<HTMLElement>(`[data-key="${CSS.escape(key)}"]`) : null
    if (!target) {
      gsap.to(pill, { opacity: 0, scaleX: 0.6, duration: 0.5, ease: 'power3.out' })
      return
    }
    const l = list.getBoundingClientRect()
    const r = target.getBoundingClientRect()
    gsap.to(pill, {
      x: r.left - l.left,
      width: r.width,
      opacity: 1,
      scaleX: 1,
      duration: 0.7,
      ease: 'elastic.out(1, 0.75)',
    })
  }, [hovered, active, compact])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        menuBtnRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const onPointerMove = useCallback((e: ReactPointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`)
    e.currentTarget.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`)
  }, [])

  const onAnchor = (e: ReactMouseEvent<HTMLAnchorElement>, href: string) => {
    setOpen(false)
    if (!href.startsWith('#')) return
    e.preventDefault()
    scrollToHash(href)
  }

  const linkProps = (href: string, external?: boolean) =>
    external
      ? { href, target: '_blank', rel: 'noopener noreferrer' }
      : { href, onClick: (e: ReactMouseEvent<HTMLAnchorElement>) => onAnchor(e, href) }

  return (
    <header className={`nav nav--${tone}${compact ? ' is-compact' : ''}${open ? ' is-open' : ''}`}>
      <nav ref={navRef} className="nav__glass" aria-label="Primary" onPointerMove={onPointerMove}>
        <span className="nav__sheen" aria-hidden />
        <a className="nav__brand" href="#top" onClick={(e) => onAnchor(e, '#top')} aria-label="Jack of all AI — back to top">
          <span className="nav__word">
            Jack of all <b>AI</b>
          </span>
        </a>

        <ul ref={listRef} className="nav__links" onMouseLeave={() => setHovered(null)}>
          <span ref={pillRef} className="nav__pill" aria-hidden />
          {NAV.map((item) => (
            <li key={item.label}>
              <a
                data-key={item.href}
                className={active === item.href ? 'is-active' : undefined}
                aria-current={active === item.href ? 'location' : undefined}
                onMouseEnter={() => setHovered(item.href)}
                onFocus={() => setHovered(item.href)}
                onBlur={() => setHovered(null)}
                {...linkProps(item.href, item.external)}
              >
                {item.label}
                {item.external && <span className="sr-only"> (opens jackofallai.co.uk in a new tab)</span>}
              </a>
            </li>
          ))}
        </ul>

        <a className="nav__cta" href={LINKS.book} target="_blank" rel="noopener noreferrer">
          <span>Book an Advisory Call</span>
          <span className="nav__cta-dot" aria-hidden />
        </a>

        <button
          ref={menuBtnRef}
          type="button"
          className="nav__menu"
          aria-expanded={open}
          aria-controls="nav-sheet"
          onClick={() => setOpen((o) => !o)}
        >
          <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
          <i aria-hidden />
          <i aria-hidden />
        </button>
      </nav>

      <div id="nav-sheet" className="nav__sheet" hidden={!open}>
        <ul>
          {NAV.map((item, i) => (
            <li key={item.label} style={{ ['--i' as string]: i }}>
              <a {...linkProps(item.href, item.external)}>
                <span className="mono">0{i + 1}</span>
                {item.label}
              </a>
            </li>
          ))}
        </ul>
        <a className="nav__sheet-cta" href={LINKS.book} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>
          Book an Advisory Call <span aria-hidden>↗</span>
        </a>
      </div>
    </header>
  )
}
