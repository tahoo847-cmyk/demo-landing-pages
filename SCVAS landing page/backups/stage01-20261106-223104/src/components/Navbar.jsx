import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { NAV_LINKS, CONTACT_HREF, CONTACT_EMAIL, handleAnchorClick } from '../lib/navigation.js'
import { reducedMotion } from '../lib/motion.js'
import ArrowIcon from './ArrowIcon.jsx'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const navRef = useRef(null)
  const menuRef = useRef(null)
  const toggleRef = useRef(null)

  // Entrance
  useLayoutEffect(() => {
    if (reducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-nav-item]',
        { y: -18, autoAlpha: 0, filter: 'blur(6px)' },
        {
          y: 0,
          autoAlpha: 1,
          filter: 'blur(0px)',
          duration: 1.1,
          ease: 'power3.out',
          stagger: 0.07,
          delay: 0.15,
          clearProps: 'filter,transform',
        },
      )
    }, navRef)
    return () => ctx.revert()
  }, [])

  // Solid background once the page has moved
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Mobile menu: scroll lock, Escape, close on resize to desktop
  useEffect(() => {
    if (!open) return
    document.documentElement.classList.add('is-locked')
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        toggleRef.current?.focus()
      }
    }
    const mq = window.matchMedia('(min-width: 992px)')
    const onMq = (e) => e.matches && setOpen(false)
    window.addEventListener('keydown', onKey)
    mq.addEventListener('change', onMq)
    menuRef.current?.querySelector('a')?.focus({ preventScroll: true })
    return () => {
      document.documentElement.classList.remove('is-locked')
      window.removeEventListener('keydown', onKey)
      mq.removeEventListener('change', onMq)
    }
  }, [open])

  // Menu link stagger
  useLayoutEffect(() => {
    if (!open || reducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-menu-item]',
        { y: 28, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.7, ease: 'power3.out', stagger: 0.06, delay: 0.12 },
      )
    }, menuRef)
    return () => ctx.revert()
  }, [open])

  const close = () => setOpen(false)

  return (
    <header ref={navRef} className={`nav${scrolled ? ' is-scrolled' : ''}${open ? ' is-open' : ''}`}>
      <div className="nav__inner">
        <a
          href="#top"
          className="nav__brand"
          data-nav-item
          aria-label="SCAS Advisory — home"
          onClick={(e) => handleAnchorClick(e, '#top', close)}
        >
          <img
            src="/brand/scas-logo-light.png"
            alt="SCAS Advisory"
            width="752"
            height="325"
            className="nav__logo"
          />
        </a>

        <nav className="nav__links" aria-label="Primary">
          {NAV_LINKS.map((l) => (
            <a
              key={l.label}
              href={l.href}
              className="nav__link"
              data-nav-item
              onClick={(e) => handleAnchorClick(e, l.href)}
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="nav__actions">
          <a href={CONTACT_HREF} className="btn-nav" data-nav-item>
            <span>Contact Us</span>
          </a>
          <button
            ref={toggleRef}
            type="button"
            className="nav__toggle"
            data-nav-item
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="nav__toggle-bar" />
            <span className="nav__toggle-bar" />
            <span className="nav__toggle-bar" />
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        ref={menuRef}
        className="menu"
        hidden={!open}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
      >
        <nav className="menu__links" aria-label="Mobile">
          {NAV_LINKS.map((l, i) => (
            <a
              key={l.label}
              href={l.href}
              className="menu__link"
              data-menu-item
              onClick={(e) => handleAnchorClick(e, l.href, close)}
            >
              <span className="menu__index">0{i + 1}</span>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="menu__footer" data-menu-item>
          <span className="menu__label">Get in touch</span>
          <a href={CONTACT_HREF} className="menu__contact">
            {CONTACT_EMAIL}
          </a>
          <span className="menu__meta">Dubai, United Arab Emirates</span>
          <a href={CONTACT_HREF} className="btn-primary menu__cta" onClick={close}>
            <span className="btn-primary__label">Contact Us</span>
            <span className="btn-primary__icon" aria-hidden="true">
              <ArrowIcon />
            </span>
          </a>
        </div>
      </div>
    </header>
  )
}
