import { useEffect, useState } from 'react'
import { isMobileExperience, MOBILE_BREAKPOINT } from '../lib/device'

export function useIsMobileExperience() {
  const [isMobile, setIsMobile] = useState(isMobileExperience)

  useEffect(() => {
    const viewportQuery = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`)
    const pointerQuery = window.matchMedia('(pointer: coarse)')

    const update = () => setIsMobile(isMobileExperience())
    update()

    viewportQuery.addEventListener('change', update)
    pointerQuery.addEventListener('change', update)

    return () => {
      viewportQuery.removeEventListener('change', update)
      pointerQuery.removeEventListener('change', update)
    }
  }, [])

  return isMobile
}
