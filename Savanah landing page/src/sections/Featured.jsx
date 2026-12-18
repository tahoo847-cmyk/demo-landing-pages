import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import SectionHead from '../components/SectionHead'
import EntryCard from '../components/EntryCard'
import { featuredSlugs, getArticle } from '../data/content'
import { gsap, EASE, useReveal } from '../lib/motion'

export default function Featured() {
  const ref = useRef(null)
  const [lead, ...rest] = featuredSlugs.map(getArticle)

  useReveal(ref, (root) => {
    gsap.from(root.querySelectorAll('[data-head], [data-copy]'), {
      y: 28,
      autoAlpha: 0,
      duration: 0.8,
      ease: EASE,
      stagger: 0.08,
      scrollTrigger: { trigger: root, start: 'top 78%', once: true },
    })
    root.querySelectorAll('article').forEach((card) => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: card, start: 'top 82%', once: true } })
      tl.from(card.querySelector('[data-card-img]'), { clipPath: 'inset(0% 100% 0% 0%)', duration: 0.9, ease: 'power3.inOut' })
        .from(card.querySelector('[data-card-img] img'), { scale: 1.12, duration: 0.9, ease: EASE }, '<')
        .from(card.querySelector('[data-card-text]').children, { y: 20, autoAlpha: 0, duration: 0.6, ease: EASE, stagger: 0.07 }, '-=0.35')
    })
  })

  return (
    <section ref={ref} aria-label="Articles and Bible studies" className="border-t border-ink/10 py-24 md:py-32">
      <div className="wrap">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <SectionHead index="04" label="Articles & Bible Studies">
            Go Deeper Into <em className="text-terracotta">Scripture.</em>
          </SectionHead>
          <Link to="/articles" className="btn self-start md:self-auto" data-copy>
            Explore All Articles <ArrowRight size={16} strokeWidth={1.5} />
          </Link>
        </div>

        <div className="mt-16 grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <EntryCard entry={lead} variant="lead" />
          </div>
          <div className="flex flex-col gap-12 lg:col-span-5 lg:border-l lg:border-ink/15 lg:pl-10">
            {rest.map((a, i) => (
              <div key={a.slug} className={i > 0 ? 'border-t border-ink/15 pt-12' : ''}>
                <EntryCard entry={a} variant="row" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
