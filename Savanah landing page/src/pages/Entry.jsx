import { useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import EntryCard from '../components/EntryCard'
import NotFound from './NotFound'
import { articles, getArticle, getStudy, getTopic, studies } from '../data/content'
import useMeta from '../lib/useMeta'
import { gsap, EASE, fadeUpEach, useReveal } from '../lib/motion'

function Block({ block }) {
  if (block.type === 'h2') return <h2 className="mb-5 mt-14 font-serif text-[clamp(1.6rem,1.4rem+0.8vw,2rem)] leading-[1.15]">{block.text}</h2>
  if (block.type === 'quote')
    return (
      <blockquote className="my-12 border-l-2 border-grapefruit pl-6 sm:pl-8">
        <p className="font-serif text-[clamp(1.35rem,1.2rem+0.7vw,1.75rem)] italic leading-[1.4] text-ink">&ldquo;{block.text}&rdquo;</p>
        <cite className="mt-4 block text-ui font-medium uppercase not-italic text-terracotta">{block.cite}</cite>
      </blockquote>
    )
  return <p className="mb-6">{block.text}</p>
}

/** Shared reading template for /articles/:slug and /bible-studies/:slug. */
export default function Entry({ kind }) {
  const { slug } = useParams()
  const isStudy = kind === 'bible-studies'
  const entry = isStudy ? getStudy(slug) : getArticle(slug)
  const ref = useRef(null)
  useMeta(entry?.title ?? 'Not found', entry?.excerpt)

  useReveal(
    ref,
    (root) => {
      gsap.from(root.querySelectorAll('[data-eh]'), {
        y: 28,
        autoAlpha: 0,
        duration: 0.8,
        ease: EASE,
        stagger: 0.09,
        scrollTrigger: { trigger: root, start: 'top bottom', once: true },
      })
      gsap.from(root.querySelector('[data-cover]'), {
        clipPath: 'inset(0% 0% 100% 0%)',
        duration: 1,
        ease: 'power3.inOut',
        delay: 0.3,
        scrollTrigger: { trigger: root, start: 'top bottom', once: true },
      })
      fadeUpEach(root)
    },
    [slug]
  )

  if (!entry) return <NotFound />

  const topic = getTopic(entry.topic)
  const pool = isStudy ? studies : articles
  const related = [
    ...pool.filter((e) => e.slug !== slug && e.topic === entry.topic),
    ...pool.filter((e) => e.slug !== slug && e.topic !== entry.topic),
  ].slice(0, 3)
  const listLabel = isStudy ? 'Bible Studies' : 'Articles'

  return (
    <article ref={ref}>
      <header className="wrap pt-10 md:pt-14">
        <Link to={`/${kind}`} className="inline-flex items-center gap-2 text-ui font-medium uppercase text-ink/75 hover:text-terracotta" data-eh>
          <ArrowLeft size={16} strokeWidth={1.5} /> All {listLabel}
        </Link>
        <div className="mx-auto mt-12 max-w-4xl text-center md:mt-16">
          <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[0.75rem] font-medium uppercase tracking-[0.16em]" data-eh>
            <Link to={`/topics/${topic.slug}`} className="text-terracotta hover:underline">
              {topic.title}
            </Link>
            <span className="h-1 w-1 rounded-full bg-olive/60" aria-hidden />
            <span className="text-olive">
              {entry.readTime} min {isStudy ? 'study' : 'read'}
            </span>
          </p>
          <h1 className="mt-6 text-section" data-eh>
            {entry.title}
          </h1>
          <p className="mx-auto mt-6 max-w-2xl font-serif text-[clamp(1.15rem,1.05rem+0.4vw,1.35rem)] italic leading-[1.5] text-ink/75" data-eh>
            {entry.excerpt}
          </p>
        </div>
        <div className="mt-12 aspect-[16/10] overflow-hidden bg-sand md:mt-16 md:aspect-[21/9]" data-cover>
          <img src={entry.image(2000)} alt={entry.alt} className="h-full w-full object-cover" />
        </div>
      </header>

      <div className="wrap py-16 md:py-24">
        <div className="mx-auto max-w-prose text-ink/90">
          {isStudy && (
            <aside className="mb-12 border-y border-ink/15 py-6" aria-label="Passage">
              <p className="eyebrow">Passage</p>
              <p className="mt-2 font-serif text-title">{entry.passage}</p>
              <p className="mt-2 text-ink/70">Read the passage in full before working through each section below.</p>
            </aside>
          )}
          <div className="first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-serif first-letter:text-[4.25rem] first-letter:leading-[0.85] first-letter:text-terracotta">
            {entry.body.map((b, i) => (
              <Block key={i} block={b} />
            ))}
          </div>
          <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-ink/15 pt-8">
            <p className="text-ui uppercase text-olive">Filed under</p>
            <Link to={`/topics/${topic.slug}`} className="link-line">
              {topic.title} <ArrowRight size={16} strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="bg-sand py-20 md:py-28">
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <h2 id="related-title" className="text-sub" data-reveal>
                Keep reading
              </h2>
              <Link to={`/${kind}`} className="link-line" data-reveal>
                All {listLabel} <ArrowRight size={16} strokeWidth={1.5} />
              </Link>
            </div>
            <div className="mt-12 grid gap-x-10 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
              {related.map((e) => (
                <div key={e.slug} data-reveal>
                  <EntryCard entry={e} kind={kind} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  )
}
