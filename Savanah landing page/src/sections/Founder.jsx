import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import SectionHead from '../components/SectionHead'
import Portrait from '../components/Portrait'
import { site } from '../data/content'
import { gsap, EASE, useReveal } from '../lib/motion'

const journey = [
  { step: 'Inherited', text: 'A faith received from family and church, familiar in words but largely unexamined.' },
  { step: 'Questioned', text: 'Honest questions that sent her back to Scripture itself, and to its hardest passages.' },
  { step: 'Convinced', text: 'Reformed Baptist convictions, and a deeper wonder at the grace of God.' },
]

export default function Founder({ index = '05', showCta = true }) {
  const ref = useRef(null)

  useReveal(ref, (root) => {
    const st = { trigger: root, start: 'top 72%', once: true }
    const tl = gsap.timeline({ scrollTrigger: st })
    tl.from(root.querySelector('[data-backdrop]'), { autoAlpha: 0, x: -24, y: -24, duration: 0.9, ease: EASE })
      .from(root.querySelector('[data-portrait]'), { clipPath: 'inset(0% 0% 100% 0%)', duration: 1, ease: 'power3.inOut' }, '<0.1')
      .from(root.querySelector('[data-portrait] img'), { scale: 1.12, duration: 1.1, ease: EASE }, '<')
      .from(root.querySelector('[data-namecard]'), { autoAlpha: 0, y: 24, duration: 0.7, ease: EASE }, '-=0.4')
    gsap.from(root.querySelectorAll('[data-head], [data-copy]'), {
      y: 26,
      autoAlpha: 0,
      duration: 0.8,
      ease: EASE,
      stagger: 0.08,
      delay: 0.2,
      scrollTrigger: st,
    })
  })

  return (
    <section ref={ref} aria-label="Meet Savanah" className="overflow-hidden bg-sand py-24 md:py-32">
      <div className="wrap grid gap-16 lg:grid-cols-12 lg:gap-8">
        {/* Portrait composition */}
        <div className="relative lg:col-span-5">
          <div className="relative mx-auto max-w-md pb-14 pl-6 pt-6 sm:pl-10 sm:pt-10 lg:mx-0 lg:max-w-none">
            <div className="absolute bottom-24 left-0 right-12 top-0 bg-grapefruit/30" data-backdrop aria-hidden />
            <figure className="relative">
              <div className="relative aspect-[4/5] overflow-hidden bg-cream" data-portrait>
                <Portrait />
              </div>
              <figcaption
                className="absolute -bottom-14 right-0 w-[78%] bg-ink px-6 py-5 text-cream sm:w-[68%] sm:px-7 sm:py-6"
                data-namecard
              >
                <span className="block text-[0.7rem] font-medium uppercase tracking-[0.24em] text-grapefruit">
                  Founder &amp; Writer
                </span>
                <span className="mt-2 block font-serif text-[1.6rem] leading-tight sm:text-[1.85rem]">{site.founder}</span>
              </figcaption>
            </figure>
          </div>
        </div>

        {/* Story */}
        <div className="lg:col-span-6 lg:col-start-7 lg:pt-6">
          <SectionHead index={index} label="Meet Savanah">
            A Journey Toward <em className="text-terracotta">Truth.</em>
          </SectionHead>

          <p className="mt-10 max-w-xl font-serif text-[clamp(1.25rem,1.1rem+0.5vw,1.5rem)] leading-[1.5] text-ink" data-copy>
            Savanah grew up with Christian beliefs she had inherited rather than examined. She knew the vocabulary of
            faith long before she understood its substance.
          </p>
          <p className="mt-6 max-w-xl text-ink/80" data-copy>
            What she found in Scripture was harder than the faith she had been handed, and far sweeter. The Sugar-Free Christian was born from that journey, with a simple purpose: helping others examine
            Scripture, understand Christian doctrine, and discover why the truths of the gospel matter.
          </p>

          <ol className="mt-12 grid border-t border-ink/15 sm:grid-cols-3">
            {journey.map((j, i) => (
              <li
                key={j.step}
                className={`border-b border-ink/15 py-6 sm:border-b-0 sm:py-7 ${i ? 'sm:border-l sm:pl-6' : ''} ${i < 2 ? 'sm:pr-6' : ''}`}
                data-copy
              >
                <span className="font-serif text-[0.95rem] italic text-terracotta">0{i + 1}</span>
                <h3 className="mt-2 font-serif text-[1.35rem] leading-tight">{j.step}</h3>
                <p className="mt-2 text-[0.95rem] leading-[1.65] text-ink/75">{j.text}</p>
              </li>
            ))}
          </ol>

          {showCta && (
            <div className="mt-10 border-t border-ink/15 pt-10 sm:mt-0" data-copy>
              <Link to="/about" className="btn">
                Read My Story <ArrowRight size={16} strokeWidth={1.5} />
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
