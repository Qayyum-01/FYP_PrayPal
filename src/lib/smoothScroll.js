let lenis = null

export function registerLenis(instance) {
  lenis = instance
}

export function releaseLenis(instance) {
  if (lenis === instance) lenis = null
}

export function scrollToTop(immediate = false) {
  if (lenis) {
    lenis.scrollTo(0, { immediate })
    return
  }
  window.scrollTo({ top: 0, behavior: 'auto' })
}

export function lockScroll() {
  lenis?.stop()
  document.documentElement.classList.add('pp-scroll-lock')
}

export function unlockScroll() {
  lenis?.start()
  document.documentElement.classList.remove('pp-scroll-lock')
}
