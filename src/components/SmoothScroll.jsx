import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import Lenis from 'lenis'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { prefersReducedMotion } from '../lib/motion'
import { registerLenis, releaseLenis, scrollToTop } from '../lib/smoothScroll'

function shouldKeepNativeScroll(node) {
  return (
    node instanceof Element &&
    Boolean(node.closest('[data-lenis-prevent], .pp-rail, .pp-chat-log, .pp-modal'))
  )
}

export function SmoothScroll() {
  const { pathname } = useLocation()

  useEffect(() => {
    if (prefersReducedMotion()) return undefined

    const lenis = new Lenis({
      lerp: 0.1,
      wheelMultiplier: 1,
      smoothWheel: true,
      syncTouch: false,
      prevent: shouldKeepNativeScroll,
    })

    registerLenis(lenis)
    lenis.on('scroll', ScrollTrigger.update)

    const tick = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(tick)
      lenis.off('scroll', ScrollTrigger.update)
      lenis.destroy()
      releaseLenis(lenis)
    }
  }, [])

  useEffect(() => {
    scrollToTop(true)
    ScrollTrigger.refresh()
  }, [pathname])

  return null
}
