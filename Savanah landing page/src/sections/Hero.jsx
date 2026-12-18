import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowDown } from 'lucide-react'
import { images, site } from '../data/content'
import { gsap, EASE, useReveal } from '../lib/motion'

export default function Hero() {
  const ref = useRef(null)

  useReveal(ref, (root) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: root, start: 'top bottom', once: true } })
    tl.from(root.querySelector('[data-bg]'), { scale: 1.12, duration: 1.6, ease: 'power2.out' })
      .from(root.querySelectorAll('[data-line] > span'), { yPercent: 110, duration: 1, ease: 'power4.out', stagger: 0.12 }, 0.2)
      .from(root.querySelectorAll('[data-fade]'), { y: 18, autoAlpha: 0, duration: 0.7, ease: EASE, stagger: 0.08 }, '-=0.55')
  })

  return (
    <section
      ref={ref}
      aria-labelledby="hero-title"
      className="relative -mt-20 flex min-h-[640px] flex-col overflow-hidden bg-ink pt-20 text-cream sm:min-h-[100svh]"
    >
      {/* Full-bleed photograph */}
      <div className="absolute inset-0" aria-hidden>
        <img
          src={images.grapefruit(2400)}
          srcSet={`${images.grapefruit(900)} 900w, ${images.grapefruit(1600)} 1600w, ${images.grapefruit(2400)} 2400w`}
          sizes="100vw"
          alt=""
          className="h-full w-full object-cover object-center"
          fetchpriority="high"
          data-bg
        />
        {/* Readability scrims: strong on the text side, light on the fruit */}
        <div className="absolute inset-0 bg-[linear-gradient(100deg,rgba(41,40,34,0.95)_0%,rgba(41,40,34,0.86)_42%,rgba(41,40,34,0.35)_75%,rgba(41,40,34,0.15)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(41,40,34,0.85)_0%,rgba(41,40,34,0)_35%)]" />
        <div className="absolute inset-x-0 top-0 h-40 bg-[linear-gradient(to_bottom,rgba(41,40,34,0.6)_0%,rgba(41,40,34,0)_100%)]" />
      </div>

      <div className="wrap relative flex flex-1 flex-col">
        <div className="flex flex-1 flex-col justify-center py-16 lg:py-20">
          <p className="eyebrow flex items-center gap-3 !text-grapefruit" data-fade>
            <span className="h-px w-10 bg-grapefruit/70" aria-hidden />
            A Christian Publication
          </p>

          <h1 id="hero-title" className="mt-8 max-w-[14ch] text-hero text-cream lg:mt-10">
            <span className="line-mask" data-line>
              <span>The Gospel</span>
            </span>
            <span className="line-mask" data-line>
              <span>Doesn&rsquo;t Need</span>
            </span>
            <span className="line-mask" data-line>
              <span className="text-[1.12em] italic leading-[1] text-grapefruit">Sugar.</span>
            </span>
          </h1>

          <p className="mt-8 max-w-md text-[clamp(1.05rem,0.98rem+0.3vw,1.25rem)] leading-[1.65] text-cream/85 lg:mt-10" data-fade>
            An educational resource for those seeking to understand Scripture, explore difficult questions, and discover the depth of God&rsquo;s grace.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5" data-fade>
            <Link
              to="/topics"
              className="inline-flex items-center gap-3 bg-grapefruit px-8 py-4 text-ui font-medium uppercase text-ink transition-colors duration-300 hover:bg-cream"
            >
              Explore Scripture <ArrowRight size={16} strokeWidth={1.5} />
            </Link>
            <a
              href="#philosophy"
              className="inline-flex items-center gap-2 border-b border-cream/50 pb-1 text-ui font-medium uppercase text-cream transition-colors hover:border-grapefruit hover:text-grapefruit"
            >
              Our Philosophy
            </a>
          </div>
        </div>

        {/* Bottom rail */}
        <div className="flex items-end justify-between gap-6 border-t border-cream/20 py-6" data-fade>
          <p className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-4">
            <span className="font-serif text-[1.1rem] italic text-cream/90">&ldquo;{site.verse.text}&rdquo;</span>
            <span className="text-[0.75rem] font-medium uppercase tracking-[0.16em] text-grapefruit">{site.verse.ref}</span>
          </p>
          <a href="#philosophy" className="hidden items-center gap-2 text-[0.75rem] font-medium uppercase tracking-[0.18em] text-cream/80 hover:text-grapefruit sm:inline-flex">
            Scroll <ArrowDown size={14} strokeWidth={1.5} />
          </a>
        </div>
      </div>
    </section>
  )
}
