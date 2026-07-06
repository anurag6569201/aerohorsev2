import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { resetWindowScroll } from '../lib/scrollReset'
import { ScrollTrigger } from '../lib/gsap'

/** Keeps every route navigation starting at the top of the page. */
export default function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual'
    }
  }, [])

  useEffect(() => {
    resetWindowScroll()
    ScrollTrigger.clearScrollMemory()
    requestAnimationFrame(() => {
      resetWindowScroll()
      ScrollTrigger.refresh()
    })
  }, [pathname])

  return null
}
