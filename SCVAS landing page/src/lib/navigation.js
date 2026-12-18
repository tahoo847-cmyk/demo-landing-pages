export const CONTACT_EMAIL = 'info@scasadvisory.com'
export const CONTACT_HREF = `mailto:${CONTACT_EMAIL}`

export const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Expertise', href: '#expertise' },
  { label: 'Approach', href: '#approach' },
  { label: 'Contact', href: CONTACT_HREF },
]

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * In-page anchors point at sections that will be built in later stages.
 * If the target exists we scroll to it; if it doesn't exist yet we keep the
 * user on the hero (smoothly returning to the top) instead of a dead jump.
 */
export function handleAnchorClick(event, href, onDone) {
  if (!href || !href.startsWith('#')) {
    onDone?.()
    return
  }
  event.preventDefault()
  const target = document.getElementById(href.slice(1))
  const behavior = prefersReducedMotion() ? 'auto' : 'smooth'
  if (target) {
    target.scrollIntoView({ behavior, block: 'start' })
    history.replaceState(null, '', href)
  } else {
    window.scrollTo({ top: 0, behavior })
  }
  onDone?.()
}
