import { useLayoutEffect, useRef } from 'react'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { useBrandTransition } from '../context/brandTransition'
import { prefersReducedMotion } from '../lib/motion'

const OVERLAY_FADE_START = 0.6

export function useTitleReveal() {
  const { startedAt } = useBrandTransition()
  const startedAtRef = useRef(startedAt)

  useLayoutEffect(() => {
    const root = document.getElementById('main')
    if (!root || prefersReducedMotion()) return undefined

    const heading = root.querySelector('.pp-page-title')
    const sections = Array.from(root.querySelectorAll('.pp-section-title'))
    const elapsed =
      startedAtRef.current === null ? null : (performance.now() - startedAtRef.current) / 1000
    const delay = elapsed === null ? 0.12 : Math.max(0.12, OVERLAY_FADE_START - elapsed)

    const context = gsap.context(() => {
      if (heading) {
        gsap.set(heading, { opacity: 0, y: 16 })
        gsap.to(heading, { opacity: 1, y: 0, duration: 0.5, delay, ease: 'power2.out' })
      }

      if (sections.length > 0) {
        gsap.set(sections, { opacity: 0, y: 16 })
        ScrollTrigger.batch(sections, {
          start: 'top 88%',
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              duration: 0.5,
              delay: 0.12,
              stagger: 0.07,
              ease: 'power2.out',
              overwrite: true,
            }),
        })
      }
    }, root)

    return () => context.revert()
  }, [])
}
