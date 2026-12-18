import { useRef } from 'react'
import { images } from '../data/content'
import { gsap, EASE, useReveal } from '../lib/motion'
import SectionHead from '../components/SectionHead'

const layers = [
  { n: 'I', name: 'The Peel', text: 'We name sin plainly, as Scripture does, without softening or euphemism.' },
  { n: 'II', name: 'The Pith', text: 'We do not skip the bitter layers: repentance, holiness and the reality of judgment.' },
  { n: 'III', name: 'The Fruit', text: 'Beneath it all is grace, and it is sweeter than anything sugar could imitate.' },
]

export default function Philosophy({ index = '02' }) {
  const ref = useRef(null)

  useReveal(ref, (root) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: root, start: 'top 70%', once: true } })
    tl.from(root.querySelector('[data-mask]'), { clipPath: 'inset(0% 0% 100% 0%)', duration: 1, ease: 'power3.inOut' })
      .from(root.querySelector('[data-mask-2]'), { clipPath: 'circle(0% at 50% 50%)', duration: 0.9, ease: 'power3.inOut' }, '-=0.5')
    gsap.from(root.querySelectorAll('[data-head], [data-copy]'), {
      y: 28,
      autoAlpha: 0,
      duration: 0.8,
      ease: EASE,
      stagger: 0.08,
      scrollTrigger: { trigger: root, start: 'top 70%', once: true },
    })
    gsap.from(root.querySelectorAll('[data-layer]'), {
      y: 24,
      autoAlpha: 0,
      duration: 0.7,
      ease: EASE,
      stagger: 0.12,
      scrollTrigger: { trigger: root.querySelector('[data-layers]'), start: 'top 85%', once: true },
    })
  })

  return (
    <section ref={ref} id="philosophy" aria-label="Our philosophy" className="scroll-mt-20 bg-sand py-24 md:py-32">
      <div className="wrap grid gap-16 lg:grid-cols-12 lg:gap-8">
        <div className="relative lg:col-span-5">
          <div className="relative aspect-[3/4] w-[85%] overflow-hidden bg-cream" data-mask>
            <img
              src={images.grapefruit(1000)}
              alt="Close view of grapefruit segments, pink flesh beneath a pale pith"
              loading="lazy"
              className="h-full w-full scale-[1.6] object-cover object-[30%_70%]"
            />
          </div>
          <div
            className="absolute -bottom-10 right-0 aspect-square w-[46%] overflow-hidden rounded-full border-[10px] border-sand bg-cream"
            data-mask-2
          >
            <img
              src={images.grapefruit(600)}
              alt=""
              loading="lazy"
              className="h-full w-full scale-[2.2] object-cover object-[75%_20%]"
            />
          </div>
        </div>

        <div className="lg:col-span-6 lg:col-start-7 lg:pt-8">
          <SectionHead index={index} label="Our Philosophy">
            Truth Without <br className="hidden sm:block" />
            the <em className="text-terracotta">Sugar.</em>
          </SectionHead>
          <div className="mt-10 max-w-xl space-y-5 text-ink/80">
            <p data-copy>
              A grapefruit is bitter. Many people try to fix that by burying it in sugar, and in doing so they never
              really taste the fruit. Peel it carefully, layer by layer, and you find something far better than the
              sugar ever offered.
            </p>
            <p data-copy>
              Scripture is like that. When we skip the hard subjects of sin, repentance and judgment, grace becomes a
              vague sentiment. When we take them seriously, we finally understand why God&rsquo;s grace is so
              astonishing, and so sweet.
            </p>
          </div>
          <ol className="mt-14 border-t border-ink/15" data-layers>
            {layers.map((l) => (
              <li key={l.n} className="grid grid-cols-[3rem_minmax(0,1fr)] gap-4 border-b border-ink/15 py-6 sm:grid-cols-[4rem_10rem_minmax(0,1fr)]" data-layer>
                <span className="font-serif text-[1.25rem] italic text-terracotta">{l.n}</span>
                <h3 className="font-serif text-[1.35rem] leading-tight">{l.name}</h3>
                <p className="col-start-2 text-ink/75 sm:col-start-3">{l.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
