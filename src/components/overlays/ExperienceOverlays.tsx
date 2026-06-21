import { useEffect, useRef, useState } from 'react'
import { useScrollEngine } from '../../hooks/useScrollEngine'
import './ExperienceOverlays.css'

const GRAIN_DATA_URI =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"

const HUD_VERSION = '2.0.4'
const MOBILE_BREAKPOINT = 768

type ExperienceOverlaysProps = {
  enabled?: boolean
}

export default function ExperienceOverlays({ enabled = true }: ExperienceOverlaysProps) {
  const { lenis } = useScrollEngine()
  const warpRef = useRef<HTMLDivElement>(null)

  const [isReduced, setIsReduced] = useState(false)

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const mobileQuery = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`)

    const updateReduced = () => {
      setIsReduced(motionQuery.matches || mobileQuery.matches)
    }

    updateReduced()
    motionQuery.addEventListener('change', updateReduced)
    mobileQuery.addEventListener('change', updateReduced)

    return () => {
      motionQuery.removeEventListener('change', updateReduced)
      mobileQuery.removeEventListener('change', updateReduced)
    }
  }, [])

  useEffect(() => {
    if (!enabled || !lenis || isReduced) return

    let frameId = 0
    let lastFrameTime = performance.now()
    let fps = 60

    const update = () => {
      const warp = warpRef.current
      const velocity = lenis.velocity
      const scrollY = lenis.scroll

      if (warp) {
        const tiltX = Math.max(-5.5, Math.min(5.5, velocity * 0.009))
        const skewY = Math.max(-1.4, Math.min(1.4, velocity * 0.0025))
        const scale = 1 + Math.min(0.018, Math.abs(velocity) * 0.00008)
        warp.style.transform = `perspective(1100px) rotateX(${tiltX}deg) skewY(${skewY}deg) scale(${scale})`
      }

      frameId = window.requestAnimationFrame(update)
    }

    frameId = window.requestAnimationFrame(update)

    return () => {
      window.cancelAnimationFrame(frameId)
      if (warpRef.current) {
        warpRef.current.style.transform = ''
      }
    }
  }, [enabled, isReduced, lenis])

  if (!enabled) return null

  return (
    <div
      className={`experience-overlays${isReduced ? ' experience-overlays--reduced' : ''}`}
      aria-hidden="true"
    >
      <div ref={warpRef} className="experience-overlays__warp">
        <div className="experience-overlays__scanlines" />
        <div className="experience-overlays__vignette" />
        <div
          className="experience-overlays__grain"
          style={{ backgroundImage: GRAIN_DATA_URI }}
        />
      </div>

    </div>
  )
}
