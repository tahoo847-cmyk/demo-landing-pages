const LINKS = [
  { id: 'about', label: 'About' },
  { id: 'expertise', label: 'Expertise' },
  { id: 'approach', label: 'Approach' },
  { id: 'contact', label: 'Contact' },
]

export default function Nav({ onNavigate, contactHref }) {
  return (
    <header className="nav">
      <a className="nav-logo" href="#top" aria-label="SCAS Advisory — home" onClick={onNavigate('about')} data-intro>
        <img src="/scas-logo-reversed.png" alt="SCAS Advisory" width="753" height="327" decoding="async" />
      </a>

      <nav aria-label="Primary">
        <ul className="nav-links">
          {LINKS.map((l) => (
            <li key={l.id} data-intro>
              <a href={l.id === 'contact' ? contactHref : `#${l.id}`} onClick={onNavigate(l.id)}>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <a className="nav-cta" href={contactHref} data-intro>
        Contact Us
      </a>
    </header>
  )
}
