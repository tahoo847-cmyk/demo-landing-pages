import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import useMeta from '../lib/useMeta'

export default function NotFound() {
  useMeta('Page not found')
  return (
    <section className="wrap py-28 md:py-40">
      <p className="eyebrow">404</p>
      <h1 className="mt-5 max-w-3xl text-section">
        This page has been <em className="text-terracotta">peeled away.</em>
      </h1>
      <p className="mt-6 max-w-md text-ink/75">The page you were looking for doesn&rsquo;t exist or has moved.</p>
      <Link to="/" className="btn mt-10">
        Return home <ArrowRight size={16} strokeWidth={1.5} />
      </Link>
    </section>
  )
}
