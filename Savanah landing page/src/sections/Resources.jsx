import { useRef } from 'react'
import SectionHead from '../components/SectionHead'
import { fadeUpEach, useReveal } from '../lib/motion'

// Preview only: these resources are planned, not yet built.
const items = [
  { title: 'Book Recommendations', text: 'Trusted Christian books, chosen for their faithfulness to Scripture and clarity of thought.' },
  { title: 'Theological Reading Lists', text: 'Guided reading paths, from first steps in doctrine to deeper theological study.' },
  { title: 'Bible Study Materials', text: 'Downloadable guides and worksheets for personal or group study of Scripture.' },
]

export default function Resources() {
  const ref = useRef(null)
  useReveal(ref, fadeUpEach)

  return (
    <section ref={ref} aria-label="Resources" className="bg-ink py-24 text-cream md:py-32">
      <div className="wrap">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7 [&_h2]:text-cream [&_p]:!text-cream/60" data-reveal>
            <SectionHead index="05" label="Resources">
              Tools for the <em className="text-grapefruit">Journey.</em>
            </SectionHead>
          </div>
          <p className="text-cream/75 lg:col-span-4 lg:col-start-9" data-reveal>
            A growing library of resources to support your study of Scripture. These are in preparation and will be
            available soon.
          </p>
        </div>

        <ul className="mt-16 grid border-t border-cream/15 md:grid-cols-3">
          {items.map((r, i) => (
            <li
              key={r.title}
              className={`border-b border-cream/15 py-10 md:border-b-0 md:px-8 md:first:pl-0 md:last:pr-0 ${i ? 'md:border-l' : ''}`}
              data-reveal
            >
              <div className="flex items-baseline justify-between">
                <span className="font-serif text-[2.5rem] italic leading-none text-grapefruit">0{i + 1}</span>
                <span className="border border-cream/25 px-3 py-1 text-[0.7rem] font-medium uppercase tracking-[0.18em] text-cream/70">
                  Coming soon
                </span>
              </div>
              <h3 className="mt-10 text-title">{r.title}</h3>
              <p className="mt-3 text-cream/70">{r.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
