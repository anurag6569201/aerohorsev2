import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { CLIP_SHAPES } from '../../content/clipShapes'
import { SECTIONS } from '../../content/sections'
import {
  LIVING_NETWORK_CAPTION,
  LIVING_NETWORK_CONNECTIONS,
  LIVING_NETWORK_HOTSPOTS,
  LIVING_NETWORK_MAP_SRC,
  type LivingNetworkHotspot,
} from '../../content/hotspots'
import { useClipPathMorph } from '../../hooks/useClipPathMorph'
import { gsap } from '../../lib/gsap'
import '../HeroTypography.css'
import './LivingNetworkSection.css'

const SCROLL_DISTANCE = () => Math.round(window.innerHeight * 1.15)
const MOBILE_BREAKPOINT = 768

type LivingNetworkHotspotNodeProps = {
  hotspot: LivingNetworkHotspot
  simplified: boolean
}

function LivingNetworkHotspotNode({ hotspot, simplified }: LivingNetworkHotspotNodeProps) {
  const hotspotRef = useRef<HTMLDivElement>(null)
  const shieldRef = useRef<HTMLDivElement>(null)
  const { morphTo, morphFrom, kill } = useClipPathMorph(shieldRef, {
    fromPath: CLIP_SHAPES.hotspotIdle,
    toPath: CLIP_SHAPES.hotspotExpanded,
    duration: 0.4,
    simplified,
  })

  useEffect(() => {
    const hotspotEl = hotspotRef.current
    if (!hotspotEl) return

    const onEnter = () => {
      morphTo()
      if (simplified) {
        gsap.to(hotspotEl, { scale: 1.08, duration: 0.3, ease: 'power2.out', overwrite: 'auto' })
      }
    }

    const onLeave = () => {
      morphFrom()
      if (simplified) {
        gsap.to(hotspotEl, { scale: 1, duration: 0.3, ease: 'power2.out', overwrite: 'auto' })
      }
    }

    hotspotEl.addEventListener('mouseenter', onEnter)
    hotspotEl.addEventListener('mouseleave', onLeave)

    return () => {
      hotspotEl.removeEventListener('mouseenter', onEnter)
      hotspotEl.removeEventListener('mouseleave', onLeave)
      kill()
    }
  }, [kill, morphFrom, morphTo, simplified])

  return (
    <div
      ref={hotspotRef}
      className="living-network__hotspot"
      style={{ left: `${hotspot.x}%`, top: `${hotspot.y}%` }}
    >
      <div ref={shieldRef} className="living-network__hotspot-shield" aria-hidden="true" />
      <span className="living-network__hotspot-pulse" />
      <span className="living-network__hotspot-core" />
      <span className="living-network__hotspot-label">{hotspot.label}</span>
    </div>
  )
}

type LivingNetworkSectionProps = {
  enabled?: boolean
}

export default function LivingNetworkSection({ enabled = true }: LivingNetworkSectionProps) {
  const trackRef = useRef<HTMLElement>(null)
  const stickyRef = useRef<HTMLDivElement>(null)
  const meshRef = useRef<SVGSVGElement>(null)
  const hotspotsRef = useRef<HTMLDivElement>(null)
  const [simplified, setSimplified] = useState(false)

  const hotspotMap = useMemo(
    () => new Map(LIVING_NETWORK_HOTSPOTS.map((hotspot) => [hotspot.id, hotspot])),
    [],
  )

  const meshPaths = useMemo(
    () =>
      LIVING_NETWORK_CONNECTIONS.map((connection) => {
        const from = hotspotMap.get(connection.from)
        const to = hotspotMap.get(connection.to)
        if (!from || !to) return null

        return {
          id: connection.id,
          d: `M ${from.x} ${from.y} L ${to.x} ${to.y}`,
        }
      }).filter(Boolean) as Array<{ id: string; d: string }>,
    [hotspotMap],
  )

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const touchQuery = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px), (pointer: coarse)`)

    const update = () => setSimplified(motionQuery.matches || touchQuery.matches)
    update()

    motionQuery.addEventListener('change', update)
    touchQuery.addEventListener('change', update)

    return () => {
      motionQuery.removeEventListener('change', update)
      touchQuery.removeEventListener('change', update)
    }
  }, [])

  useEffect(() => {
    if (!enabled) return

    const track = trackRef.current
    const sticky = stickyRef.current
    const mesh = meshRef.current
    const hotspots = hotspotsRef.current
    if (!track || !sticky || !mesh || !hotspots) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const getScrollDistance = () => SCROLL_DISTANCE()

    const setTrackHeight = () => {
      track.style.height = prefersReducedMotion ? 'auto' : `calc(100svh + ${getScrollDistance()}px)`
    }

    setTrackHeight()

    const lineElements = mesh.querySelectorAll<SVGPathElement>('.living-network__mesh-line')
    const hotspotElements = hotspots.querySelectorAll<HTMLElement>('.living-network__hotspot')
    const cleanupFns: Array<() => void> = []

    if (prefersReducedMotion) {
      gsap.set(lineElements, { strokeDashoffset: 0, opacity: 0.75 })
      gsap.set(hotspotElements, { opacity: 1, y: 0, scale: 1, xPercent: -50, yPercent: -50 })
    } else {
      lineElements.forEach((line) => {
        const length = line.getTotalLength()
        gsap.set(line, {
          strokeDasharray: length,
          strokeDashoffset: length,
          opacity: 0.35,
        })
      })
      gsap.set(hotspotElements, { opacity: 0, y: 12, scale: 0.88, xPercent: -50, yPercent: -50 })

      const tween = gsap.timeline({
        scrollTrigger: {
          trigger: track,
          start: 'top top',
          end: () => `+=${getScrollDistance()}`,
          scrub: 0.85,
          pin: sticky,
          invalidateOnRefresh: true,
        },
      })

      tween
        .to(
          lineElements,
          {
            strokeDashoffset: 0,
            opacity: 0.85,
            stagger: 0.06,
            duration: 0.55,
            ease: 'none',
          },
          0,
        )
        .to(
          hotspotElements,
          {
            opacity: 1,
            y: 0,
            scale: 1,
            stagger: 0.08,
            duration: 0.35,
            ease: 'power2.out',
          },
          0.28,
        )

      cleanupFns.push(() => {
        tween.scrollTrigger?.kill()
        tween.kill()
      })
    }

    const onResize = () => {
      setTrackHeight()
      if (!prefersReducedMotion) {
        lineElements.forEach((line) => {
          const length = line.getTotalLength()
          gsap.set(line, { strokeDasharray: length })
        })
      }
    }

    window.addEventListener('resize', onResize)
    cleanupFns.push(() => window.removeEventListener('resize', onResize))

    return () => {
      cleanupFns.forEach((fn) => fn())
    }
  }, [enabled])

  return (
    <section
      ref={trackRef}
      id={SECTIONS.livingNetwork.id}
      className="living-network"
      aria-label={SECTIONS.livingNetwork.shortLabel}
      data-section={SECTIONS.livingNetwork.number}
    >
      <div ref={stickyRef} className="living-network__sticky">
        <div className="living-network__media" aria-hidden="true">
          <div
            className="living-network__map living-network__map--fallback"
            style={{ '--section-bg-image': `url(${LIVING_NETWORK_MAP_SRC})` } as CSSProperties}
          />
        </div>

        <div className="living-network__vignette" aria-hidden="true" />
        <div className="living-network__grain" aria-hidden="true" />

        <div className="living-network__stage">
          <p className="living-network__eyebrow">A Living Network</p>

          <div className="living-network__map-stage" aria-hidden="true">
            <svg
              ref={meshRef}
              className="living-network__mesh"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              {meshPaths.map((path) => (
                <path
                  key={path.id}
                  className="living-network__mesh-line"
                  d={path.d}
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </svg>

            <div ref={hotspotsRef} className="living-network__hotspots">
              {LIVING_NETWORK_HOTSPOTS.map((hotspot) => (
                <LivingNetworkHotspotNode key={hotspot.id} hotspot={hotspot} simplified={simplified} />
              ))}
            </div>
          </div>

          <p className="living-network__caption">{LIVING_NETWORK_CAPTION}</p>
        </div>
      </div>
    </section>
  )
}
