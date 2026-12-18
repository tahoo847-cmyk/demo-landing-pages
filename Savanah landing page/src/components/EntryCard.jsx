import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { getTopic } from '../data/content'

/** Editorial preview for an article or Bible study. variant: 'lead' | 'row' | 'grid' */
export default function EntryCard({ entry, kind = 'articles', variant = 'grid', headingLevel = 3 }) {
  const H = `h${headingLevel}`
  const href = `/${kind}/${entry.slug}`
  const isStudy = kind === 'bible-studies'
  const label = isStudy ? 'Bible Study' : getTopic(entry.topic)?.title

  const meta = (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.75rem] font-medium uppercase tracking-[0.14em]">
      <span className="text-terracotta">{label}</span>
      <span className="h-1 w-1 rounded-full bg-olive/60" aria-hidden />
      <span className="text-olive">
        {entry.readTime} min {isStudy ? 'study' : 'read'}
      </span>
    </p>
  )

  const image = (ratio, w) => (
    <div className={`relative overflow-hidden bg-sand ${ratio}`} data-card-img>
      <img
        src={entry.image(w)}
        alt={entry.alt}
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
      />
    </div>
  )

  if (variant === 'row') {
    return (
      <article className="group">
        <Link to={href} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-start gap-5 sm:gap-7">
          {image('aspect-[4/5]', 600)}
          <div data-card-text>
            {meta}
            <H className="mt-3 text-title transition-colors group-hover:text-terracotta">{entry.title}</H>
            <p className="mt-3 hidden text-ink/75 sm:block">{entry.excerpt}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-ui font-medium uppercase">
              Read <ArrowUpRight size={16} strokeWidth={1.5} />
            </span>
          </div>
        </Link>
      </article>
    )
  }

  const lead = variant === 'lead'
  return (
    <article className="group">
      <Link to={href} className="block">
        {image(lead ? 'aspect-[4/5] md:aspect-[5/6]' : 'aspect-[3/2]', lead ? 1400 : 900)}
        <div className="mt-6" data-card-text>
          {meta}
          <H className={`mt-3 transition-colors group-hover:text-terracotta ${lead ? 'text-sub' : 'text-title'}`}>
            {entry.title}
          </H>
          <p className="mt-3 max-w-xl text-ink/75">{entry.excerpt}</p>
          <span className="mt-5 inline-flex items-center gap-1 text-ui font-medium uppercase">
            {isStudy ? 'Begin study' : 'Read article'} <ArrowUpRight size={16} strokeWidth={1.5} />
          </span>
        </div>
      </Link>
    </article>
  )
}
