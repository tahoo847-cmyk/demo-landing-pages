import { useRef } from 'react'
import PageHeader from '../components/PageHeader'
import EntryCard from '../components/EntryCard'
import { articles, studies } from '../data/content'
import useMeta from '../lib/useMeta'
import { fadeUpEach, useReveal } from '../lib/motion'

const config = {
  articles: {
    items: articles,
    eyebrow: 'Articles',
    title: (
      <>
        Go deeper into <em className="text-terracotta">Scripture.</em>
      </>
    ),
    meta: ['Articles', 'Articles on the Gospel, salvation, sin, the attributes of God, the Trinity and apologetics.'],
    intro: 'Careful, honest writing on the questions at the heart of the Christian faith.',
  },
  'bible-studies': {
    items: studies,
    eyebrow: 'Bible Studies',
    title: (
      <>
        Read the text. <em className="text-terracotta">Slowly.</em>
      </>
    ),
    meta: ['Bible Studies', 'Guided Bible studies that help you observe, interpret and reflect on Scripture.'],
    intro: 'Each study walks through a single passage: observe what it says, interpret what it means, reflect on how it applies.',
  },
}

/** Shared listing template for /articles and /bible-studies. */
export default function Listing({ kind }) {
  const c = config[kind]
  const ref = useRef(null)
  useMeta(...c.meta)
  useReveal(ref, fadeUpEach, [kind])
  const [lead, ...rest] = c.items

  return (
    <>
      <PageHeader eyebrow={c.eyebrow} title={c.title} intro={c.intro} />
      <section ref={ref} aria-label={c.eyebrow} className="wrap pb-24 md:pb-32">
        <div className="grid gap-14 border-t border-ink/15 pt-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7" data-reveal>
            <EntryCard entry={lead} kind={kind} variant="lead" headingLevel={2} />
          </div>
          <div className="flex flex-col gap-12 lg:col-span-5 lg:border-l lg:border-ink/15 lg:pl-10">
            {rest.slice(0, 2).map((e, i) => (
              <div key={e.slug} className={i ? 'border-t border-ink/15 pt-12' : ''} data-reveal>
                <EntryCard entry={e} kind={kind} variant="row" headingLevel={2} />
              </div>
            ))}
          </div>
        </div>
        {rest.length > 2 && (
          <div className="mt-20 grid gap-x-10 gap-y-16 border-t border-ink/15 pt-14 md:grid-cols-2 lg:grid-cols-3">
            {rest.slice(2).map((e) => (
              <div key={e.slug} data-reveal>
                <EntryCard entry={e} kind={kind} headingLevel={2} />
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  )
}
