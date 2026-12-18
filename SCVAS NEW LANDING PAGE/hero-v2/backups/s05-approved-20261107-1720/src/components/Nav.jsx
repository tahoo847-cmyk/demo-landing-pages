// Navigation. Only "Home" (this page) and "Get in Touch" (verified contact
// address from scasadvisory.com) are live. Sections that do not exist yet are
// rendered as non-interactive placeholders, not links.
const PENDING = ['Our Expertise', 'Industries', 'Insights', 'About']
export const CONTACT_HREF = 'mailto:info@scasadvisory.com'

function Arrow() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="ico-arrow">
      <path d="M4.5 11.5 11.5 4.5M6 4.5h5.5V10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function Nav() {
  return (
    <header className="nav">
      <a className="nav-logo" href="#top" aria-label="SCAS Advisory — home" data-intro>
        <img src="/scas-logo-reversed.png" alt="SCAS Advisory" width="753" height="327" decoding="async" />
      </a>

      <nav aria-label="Primary" className="nav-center">
        <ul className="nav-links">
          <li data-intro>
            <a href="#top" className="nav-link is-active" aria-current="page">
              Home
            </a>
          </li>
          {PENDING.map((label) => (
            <li key={label} data-intro>
              <span className="nav-link is-pending" aria-disabled="true" title={`${label} — coming soon`}>
                {label}
              </span>
            </li>
          ))}
        </ul>
      </nav>

      <a className="nav-cta" href={CONTACT_HREF} data-intro>
        Get in Touch
        <Arrow />
      </a>
    </header>
  )
}

export { Arrow }
