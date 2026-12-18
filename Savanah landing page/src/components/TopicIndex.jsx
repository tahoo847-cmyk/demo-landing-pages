import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { contentForTopic, images, topics } from '../data/content'
import { gsap, EASE, useReveal } from '../lib/motion'

/* Editorial mosaic: each slot sets its span and tone. Hairlines come from the 1px grid gap. */
const mosaic = [
  { span: 'lg:col-span-2', tone: 'dark', image: images.glowBook, alt: 'An open book glowing with warm light' },
  { span: '', tone: 'blush' },
  { span: '', tone: 'light' },
  { span: '', tone: 'sand' },
  { span: '', tone: 'light' },
  { span: 'sm:col-span-2 lg:col-span-3', tone: 'terracotta', wide: true },
]

const tones = {
  dark: 'bg-ink text-cream',
  terracotta: 'bg-terracotta text-cream',
  blush: 'bg-[#F3D9D2] text-ink',
  sand: 'bg-sand text-ink',
  light: 'bg-cream text-ink',
}

function Tile({ topic, slot, headingLevel }) {
  const H = `h${headingLevel}`
  const n = String(topics.indexOf(topic) + 1).padStart(2, '0')
  const inverse = slot.tone === 'dark' || slot.tone === 'terracotta'
  const count = contentForTopic(topic.slug).length
  const muted = slot.tone === 'terracotta' ? 'text-cream/90' : inverse ? 'text-cream/75' : 'text-ink/70'
  const accent = slot.tone === 'dark' ? 'text-grapefruit' : inverse ? 'text-cream' : 'text-terracotta'

  return (
    <li data-topic className={`${slot.span} ${tones[slot.tone]}`}>
      <Link
        to={`/topics/${topic.slug}`}
        className={`group relative flex h-full min-h-[300px] flex-col overflow-hidden p-7 sm:p-9 ${
          slot.wide ? 'lg:min-h-0 lg:flex-row lg:items-center lg:gap-16 lg:py-12' : 'lg:min-h-[360px]'
        }`}
      >
        {slot.image && (
          <div className="absolute inset-y-0 right-0 hidden w-1/2 sm:block" aria-hidden>
            <img
              src={slot.image(900)}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover opacity-70 transition-transform duration-[900ms] ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/40 to-transparent" />
          </div>
        )}

        {/* Top row: number + verse */}
        <div data-tin className={`relative flex items-baseline justify-between gap-4 ${slot.wide ? 'lg:w-56 lg:shrink-0 lg:flex-col lg:items-start lg:justify-center lg:gap-3' : ''}`}>
          <span className={`font-serif text-[3.25rem] italic leading-none ${slot.wide ? 'lg:text-[5rem]' : ''} ${accent}`}>{n}</span>
          <span className={`text-[0.7rem] font-medium uppercase tracking-[0.2em] ${muted}`}>{topic.verse}</span>
        </div>

        {/* Body */}
        <div data-tin className={`relative pb-8 pt-12 ${slot.image ? 'sm:max-w-[48%]' : ''} ${slot.wide ? 'lg:flex-1 lg:py-0' : ''}`}>
          <H className={`font-serif leading-[1.1] ${slot.image || slot.wide ? 'text-sub' : 'text-[clamp(1.6rem,1.4rem+0.6vw,2rem)]'}`}>
            {topic.title}
          </H>
          <p className={`mt-3 max-w-md text-[0.975rem] leading-[1.65] ${muted}`}>{topic.description}</p>
        </div>

        {/* Footer */}
        <div
          data-tin
          className={`relative mt-auto flex items-center justify-between border-t pt-5 ${inverse ? 'border-cream/20' : 'border-ink/15'} ${
            slot.image ? 'sm:max-w-[48%]' : ''
          } ${slot.wide ? 'lg:mt-0 lg:w-64 lg:shrink-0 lg:flex-col lg:items-start lg:gap-4 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0' : ''}`}
        >
          <span className={`text-[0.75rem] font-medium uppercase tracking-[0.16em] ${muted}`}>
            {count ? `${count} ${count === 1 ? 'reading' : 'readings'}` : 'Coming soon'}
          </span>
          <span className={`inline-flex items-center gap-2 text-ui font-medium uppercase ${accent}`}>
            Explore
            <ArrowRight size={16} strokeWidth={1.5} className="transition-transform duration-300 group-hover:translate-x-1.5" />
          </span>
        </div>
      </Link>
    </li>
  )
}

/** Topic index. Full set renders as an editorial mosaic; filtered sets use light tiles. */
export default function TopicIndex({ exclude, headingLevel = 3 }) {
  const ref = useRef(null)
  const list = exclude ? topics.filter((t) => t.slug !== exclude) : topics

  useReveal(
    ref,
    (root) => {
      gsap.from(root.querySelectorAll("[data-tin]"), {
        y: 28,
        autoAlpha: 0,
        duration: 0.8,
        ease: EASE,
        stagger: 0.05,
        scrollTrigger: { trigger: root, start: 'top 82%', once: true },
      })
    },
    [exclude]
  )

  return (
    <ul ref={ref} className="grid gap-px border border-ink/15 bg-ink/15 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((t, i) => (
        <Tile
          key={t.slug}
          topic={t}
          headingLevel={headingLevel}
          slot={exclude ? { span: i === list.length - 1 ? 'sm:col-span-2' : '', tone: i % 2 ? 'sand' : 'light' } : mosaic[i]}
        />
      ))}
    </ul>
  )
}
