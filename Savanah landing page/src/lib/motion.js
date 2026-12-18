import { useLayoutEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export { gsap, ScrollTrigger }

export const EASE = 'power3.out'

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Runs viewport-triggered entrance animations inside a scoped, auto-reverted GSAP context. */
export function useReveal(scope, setup, deps = []) {
  useLayoutEffect(() => {
    if (!scope.current || reducedMotion()) return
    const ctx = gsap.context(() => setup(scope.current), scope)
    return () => ctx.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

/** Fades up every [data-reveal] element as it enters the viewport. */
export function fadeUpEach(root) {
  root.querySelectorAll('[data-reveal]').forEach((el) => {
    gsap.from(el, {
      y: 28,
      autoAlpha: 0,
      duration: 0.8,
      ease: EASE,
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    })
  })
}
