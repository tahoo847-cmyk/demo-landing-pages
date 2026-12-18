import { useRef } from 'react'
import { useParams } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import EntryCard from '../components/EntryCard'
import TopicIndex from '../components/TopicIndex'
import NotFound from './NotFound'
import { contentForTopic, getTopic, topics } from '../data/content'
import useMeta from '../lib/useMeta'
import { fadeUpEach, useReveal } from '../lib/motion'

export default function TopicDetail() {
  const { slug } = useParams()
  const topic = getTopic(slug)
  const ref = useRef(null)
  useMeta(topic?.title ?? 'Not found', topic?.description)
  useReveal(ref, fadeUpEach, [slug])
  if (!topic) return <NotFound />

  const entries = contentForTopic(slug)
  const n = String(topics.indexOf(topic) + 1).padStart(2, '0')

  return (
    <>
      <PageHeader eyebrow={`Topic ${n}`} title={topic.title} intro={topic.intro} />
      <section ref={ref} aria-label={`Writing on ${topic.title}`} className="wrap pb-24 md:pb-32">
        {entries.length ? (
          <div className="grid gap-x-10 gap-y-16 border-t border-ink/15 pt-14 md:grid-cols-2 lg:grid-cols-3">
            {entries.map((e) => (
              <div key={e.kind + e.slug} data-reveal>
                <EntryCard entry={e} kind={e.kind} headingLevel={2} />
              </div>
            ))}
          </div>
        ) : (
          <p className="border-t border-ink/15 pt-14 font-serif text-sub italic text-ink/70" data-reveal>
            Writing on this topic is forthcoming.
          </p>
        )}
      </section>
      <section aria-labelledby="more-topics" className="bg-sand py-24">
        <div className="wrap">
          <h2 id="more-topics" className="text-sub">
            Other topics
          </h2>
          <div className="mt-10">
            <TopicIndex exclude={slug} />
          </div>
        </div>
      </section>
    </>
  )
}
