import { useRef } from 'react'
import { gsap, EASE, useReveal } from '../lib/motion'

export default function PageHeader({ eyebrow, title, intro }) {
  const ref = useRef(null)
  useReveal(
    ref,
    (root) => {
      gsap.from(root.querySelectorAll('[data-ph]'), {
        y: 32,
        autoAlpha: 0,
        duration: 0.8,
        ease: EASE,
        stagger: 0.1,
        scrollTrigger: { trigger: root, start: 'top bottom', once: true },
      })
    },
    [title]
  )

  return (
    <header ref={ref} className="wrap grid gap-8 pb-14 pt-16 md:grid-cols-12 md:pb-20 md:pt-24">
      <div className="md:col-span-8">
        <p className="eyebrow" data-ph>
          {eyebrow}
        </p>
        <h1 className="mt-5 text-section lg:text-[clamp(4rem,2rem+3vw,5rem)]" data-ph>
          {title}
        </h1>
      </div>
      {intro && (
        <p className="self-end text-ink/75 md:col-span-4" data-ph>
          {intro}
        </p>
      )}
    </header>
  )
}
