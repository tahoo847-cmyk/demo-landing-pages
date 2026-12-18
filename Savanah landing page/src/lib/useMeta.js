import { useEffect } from 'react'
import { site } from '../data/content'

export default function useMeta(title, description = site.description) {
  useEffect(() => {
    document.title = title
      ? `${title} — ${site.name}`
      : `${site.name} — Biblical Truth Without the Sugar`
    document.querySelector('meta[name="description"]')?.setAttribute('content', description)
  }, [title, description])
}
