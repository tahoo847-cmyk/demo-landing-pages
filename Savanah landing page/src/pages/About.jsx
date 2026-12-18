import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import Founder from '../sections/Founder'
import Philosophy from '../sections/Philosophy'
import useMeta from '../lib/useMeta'
import { fadeUpEach, useReveal } from '../lib/motion'

const offerings = [
  { title: 'Articles', to: '/articles', text: 'Clear, careful writing on the questions at the heart of the Christian faith.' },
  { title: 'Bible Studies', to: '/bible-studies', text: 'Guided studies that teach you to observe, interpret and reflect on the text.' },
  { title: 'Topics', to: '/topics', text: 'Foundational doctrines organised so you can study them in depth.' },
]

export default function About() {
  useMeta('About', 'Meet Savanah Galloway and the mission behind The Sugar-Free Christian.')
  const ref = useRef(null)
  useReveal(ref, fadeUpEach)

  return (
    <>
      <PageHeader
        eyebrow="About"
        title={
          <>
            Biblical truth, <em className="text-terracotta">plainly</em> told.
          </>
        }
        intro="The Sugar-Free Christian is an educational publication. It is not a church, a store or a course platform; it exists to help people understand Scripture."
      />
      <Founder index="01" showCta={false} />
      <Philosophy index="02" />
      <section ref={ref} aria-labelledby="offer-title" className="py-24 md:py-32">
        <div className="wrap">
          <h2 id="offer-title" className="max-w-2xl text-sub" data-reveal>
            What you&rsquo;ll find here
          </h2>
          <ul className="mt-12 grid border-t border-ink/15 md:grid-cols-3">
            {offerings.map((o, i) => (
              <li key={o.to} className={`border-b border-ink/15 py-8 md:px-8 md:first:pl-0 ${i < 2 ? 'md:border-r' : ''}`} data-reveal>
                <h3 className="text-title">{o.title}</h3>
                <p className="mt-3 text-ink/75">{o.text}</p>
                <Link to={o.to} className="link-line mt-6">
                  Browse <ArrowRight size={16} strokeWidth={1.5} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}
