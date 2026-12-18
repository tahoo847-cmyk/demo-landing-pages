import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import SectionHead from '../components/SectionHead'
import TopicIndex from '../components/TopicIndex'
import { gsap, EASE, useReveal } from '../lib/motion'

export default function Topics() {
  const ref = useRef(null)
  useReveal(ref, (root) => {
    gsap.from(root.querySelectorAll('[data-head], [data-copy]'), {
      y: 28,
      autoAlpha: 0,
      duration: 0.8,
      ease: EASE,
      stagger: 0.08,
      scrollTrigger: { trigger: root, start: 'top 78%', once: true },
    })
  })

  return (
    <section ref={ref} aria-label="Explore Scripture" className="py-24 md:py-32">
      <div className="wrap">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <SectionHead index="03" label="Explore Scripture" className="lg:col-span-7">
            Understand What <em className="text-terracotta">You</em> Believe.
          </SectionHead>
          <div className="lg:col-span-4 lg:col-start-9" data-copy>
            <p className="text-ink/80">
              Six foundational subjects, each approached directly from Scripture. Begin wherever your questions are
              most pressing.
            </p>
            <Link to="/topics" className="link-line mt-6">
              All topics <ArrowRight size={16} strokeWidth={1.5} />
            </Link>
          </div>
        </div>
        <div className="mt-16">
          <TopicIndex />
        </div>
      </div>
    </section>
  )
}
