import { useEffect, useRef } from 'react'
import { SECTIONS } from '../../content/sections'
import {
  LIVING_NETWORK_CAPTION,
  LIVING_NETWORK_CONNECTIONS,
  LIVING_NETWORK_HOTSPOTS,
} from '../../content/hotspots'
import { getSectionScrollDistance } from '../../lib/device'
import { scrubScrollTrigger } from '../../lib/scrollTriggerDefaults'
import { gsap } from '../../lib/gsap'
import '../HeroTypography.css'
import './LivingNetworkSection.css'
import WorldMap from '../map/WorldMap.jsx'
import IndiaMap from '../map/IndiaMap.jsx'

// Extend scroll distance to give more room for the 3-phase animation
const SCROLL_DISTANCE = (reducedMotion = false) => getSectionScrollDistance(1.8, reducedMotion)

type LivingNetworkSectionProps = {
  enabled?: boolean
}

export default function LivingNetworkSection({ enabled = true }: LivingNetworkSectionProps) {
  const trackRef = useRef<HTMLElement>(null)
  const stickyRef = useRef<HTMLDivElement>(null)
  const worldRef = useRef<HTMLDivElement>(null)
  const indiaRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!enabled) return

    const track = trackRef.current
    const sticky = stickyRef.current
    const worldEl = worldRef.current
    const indiaEl = indiaRef.current
    if (!track || !sticky || !worldEl || !indiaEl) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const getScrollDistance = () => SCROLL_DISTANCE(prefersReducedMotion)

    const setTrackHeight = () => {
      track.style.height = prefersReducedMotion ? 'auto' : `calc(100svh + ${getScrollDistance()}px)`
    }
    setTrackHeight()

    const lineElements = indiaEl.querySelectorAll<SVGPathElement>('.living-network__mesh-line')
    const hotspotElements = indiaEl.querySelectorAll<SVGGElement>('.living-network__hotspot-group')
    const cleanupFns: Array<() => void> = []

    if (prefersReducedMotion) {
      gsap.set(worldEl, { opacity: 0 })
      gsap.set(indiaEl, { opacity: 1 })
      gsap.set(lineElements, { strokeDashoffset: 0, opacity: 0.75 })
      gsap.set(hotspotElements, { opacity: 1, scale: 1 })
    } else {
      // ── Initial states ──────────────────────────────────────────────────────
      // India on the Mercator world map sits at roughly 70% x, 44% y
      gsap.set(worldEl, {
        opacity: 1,
        scale: 1,
        transformOrigin: '70% 49%',   // pinpoint India on the world map
        filter: 'blur(0px)',
      })
      // IndiaMap starts invisible, slightly scaled down, centered
      gsap.set(indiaEl, {
        opacity: 0,
        scale: 0.85,
        transformOrigin: '50% 50%',
        filter: 'blur(12px)',
      })

      // Hide lines and hotspots
      lineElements.forEach((line) => {
        const length = line.getTotalLength?.() ?? 200
        gsap.set(line, { strokeDasharray: length, strokeDashoffset: length, opacity: 0 })
      })
      gsap.set(hotspotElements, { opacity: 0, scale: 0.4, transformOrigin: 'center center' })

      // ── ScrollTrigger timeline ───────────────────────────────────────────────
      const tween = gsap.timeline({
        scrollTrigger: {
          trigger: track,
          start: 'top top',
          end: () => `+=${getScrollDistance()}`,
          pin: sticky,
          ...scrubScrollTrigger(1.2),
        },
      })

      tween
        // ── Phase 1 (0 → 0.45): Zoom world map INTO India + blur out ────────
        .to(
          worldEl,
          {
            scale: 5,           // deep zoom towards India's coords
            opacity: 0,
            filter: 'blur(8px)',
            duration: 0.45,
            ease: 'power2.inOut',
          },
          0,
        )

        // ── Phase 2 (0.3 → 0.65): IndiaMap emerges from the zoom ─────────────
        // Starts slightly before world fully fades — creates a seamless blend
        .to(
          indiaEl,
          {
            opacity: 1,
            scale: 1,
            filter: 'blur(0px)',
            duration: 0.4,
            ease: 'power2.out',
          },
          0.3,                  // overlap with world fade
        )

        // ── Phase 3 (0.55 → 0.95): Draw mesh lines across India ─────────────
        .to(
          lineElements,
          {
            strokeDashoffset: 0,
            opacity: 0.9,
            stagger: { amount: 0.3, from: 'center' },
            duration: 0.4,
            ease: 'none',
          },
          0.55,
        )

        // ── Phase 4 (0.72 → 1.0): Pop up state icons ─────────────────────────
        .to(
          hotspotElements,
          {
            opacity: 1,
            scale: 1,
            stagger: { amount: 0.28, from: 'random' },
            duration: 0.3,
            ease: 'back.out(2)',
          },
          0.72,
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
          const length = line.getTotalLength?.() ?? 200
          gsap.set(line, { strokeDasharray: length })
        })
      }
    }

    window.addEventListener('resize', onResize)
    cleanupFns.push(() => window.removeEventListener('resize', onResize))

    return () => cleanupFns.forEach((fn) => fn())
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
          {/* Layer 1: World Map — shown first, zooms into India & fades out */}
          <div ref={worldRef} className="living-network__map-layer">
            <WorldMap />
          </div>
          {/* Layer 2: India Map — hidden, emerges from zoom blur */}
          <div ref={indiaRef} className="living-network__map-layer">
            <IndiaMap
              hotspots={LIVING_NETWORK_HOTSPOTS}
              connections={LIVING_NETWORK_CONNECTIONS}
            />
          </div>
        </div>

        <div className="living-network__vignette" aria-hidden="true" />
        <div className="living-network__grain" aria-hidden="true" />

        <div className="living-network__stage">
                  <h2 className="command-layer__title" style={{ position: 'relative', zIndex: 103 }}>
          A Living Network
        </h2>
          <p className="living-network__caption">{LIVING_NETWORK_CAPTION}</p>
        </div>
      </div>
    </section>
  )
}
