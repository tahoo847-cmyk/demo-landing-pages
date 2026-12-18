import { Link } from 'react-router-dom'
import { nav, site } from '../data/content'
import { Wordmark } from './Header'

export default function Footer() {
  return (
    <footer className="bg-ink text-cream">
      <div className="wrap grid gap-14 py-20 md:grid-cols-12 md:py-24">
        <div className="md:col-span-5">
          <Wordmark light />
          <p className="mt-6 max-w-sm text-cream/70">
            An educational publication communicating biblical truth without the sugar-coating.
          </p>
        </div>
        <nav aria-label="Footer" className="md:col-span-3">
          <p className="eyebrow !text-cream/55">Navigate</p>
          <ul className="mt-5 space-y-3">
            {nav.map((n) => (
              <li key={n.to}>
                <Link to={n.to} className="text-cream/85 transition-colors hover:text-grapefruit">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <blockquote className="md:col-span-4">
          <p className="font-serif text-sub italic text-cream">“{site.verse.text}”</p>
          <cite className="mt-4 block text-ui font-medium uppercase not-italic text-grapefruit">{site.verse.ref}</cite>
        </blockquote>
      </div>
      <div className="wrap flex flex-col gap-2 border-t border-cream/15 py-6 text-[0.8rem] text-cream/60 sm:flex-row sm:justify-between">
        <p>
          © {new Date().getFullYear()} {site.name}. Founded by {site.founder}.
        </p>
        <p>Scripture quotations from the ESV®.</p>
      </div>
    </footer>
  )
}
