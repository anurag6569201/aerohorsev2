import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { resetWindowScroll } from '../lib/scrollReset'
import { ScrollTrigger } from '../lib/gsap'
import { syncScrollAnimations } from '../lib/scrollTriggerDefaults'

/** Keeps every route navigation starting at the top of the page. */
export default function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual'
    }

    const onPageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return

      resetWindowScroll()
      ScrollTrigger.clearScrollMemory()
      requestAnimationFrame(() => {
        resetWindowScroll()
        ScrollTrigger.refresh()
        syncScrollAnimations()
      })
    }

    window.addEventListener('pageshow', onPageShow)
    return () => window.removeEventListener('pageshow', onPageShow)
  }, [])

  useEffect(() => {
    resetWindowScroll()
    ScrollTrigger.clearScrollMemory()
    requestAnimationFrame(() => {
      resetWindowScroll()
      ScrollTrigger.refresh()
      syncScrollAnimations()
    })
  }, [pathname])

  return null
}
