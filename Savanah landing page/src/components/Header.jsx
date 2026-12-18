import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { nav } from '../data/content'

export function Wordmark({ light = false }) {
  return (
    <Link to="/" className="group inline-flex flex-col leading-none" aria-label="The Sugar-Free Christian, home">
      <span className={`text-[0.65rem] font-medium uppercase tracking-[0.32em] ${light ? 'text-cream/60' : 'text-olive'}`}>
        The
      </span>
      <span className="mt-1 font-serif text-[1.35rem] tracking-tight sm:text-[1.5rem]">
        Sugar
        <span className={`italic transition-colors ${light ? 'text-grapefruit' : 'text-terracotta'}`}>-Free</span> Christian
      </span>
    </Link>
  )
}

export default function Header() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    setOpen(false)
  }, [pathname])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  // Transparent over the full-screen homepage hero until the user scrolls.
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  const overlay = pathname === '/' && !scrolled && !open

  const linkCls = ({ isActive }) =>
    `relative py-1 text-ui font-medium uppercase transition-colors ${
      overlay ? 'hover:text-grapefruit' : 'hover:text-terracotta'
    } ${
      isActive
        ? overlay
          ? 'text-grapefruit after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:bg-grapefruit'
          : 'text-terracotta after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:bg-terracotta'
        : ''
    }`

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors duration-500 ${
        overlay ? 'border-cream/15 bg-transparent text-cream' : 'border-ink/10 bg-cream/95 text-ink backdrop-blur-sm'
      }`}
    >
      <div className="wrap flex h-20 items-center justify-between">
        <Wordmark light={overlay} />
        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-7 xl:gap-9">
            {nav.map((n) => (
              <li key={n.to}>
                <NavLink to={n.to} end={n.to === '/'} className={linkCls}>
                  {n.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <button
          type="button"
          className="-mr-2 p-2 lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={24} strokeWidth={1.5} /> : <Menu size={24} strokeWidth={1.5} />}
        </button>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="fixed inset-x-0 bottom-0 top-20 z-40 overflow-y-auto bg-cream lg:hidden">
          <ul className="wrap flex flex-col pt-6">
            {nav.map((n, i) => (
              <li key={n.to} className="border-b border-ink/10">
                <NavLink
                  to={n.to}
                  end={n.to === '/'}
                  className={({ isActive }) =>
                    `flex items-baseline gap-4 py-5 font-serif text-[2rem] leading-tight ${isActive ? 'italic text-terracotta' : ''}`
                  }
                >
                  <span className="font-sans text-ui text-olive">0{i + 1}</span>
                  {n.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  )
}
