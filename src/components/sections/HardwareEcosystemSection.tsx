import { useEffect, useRef } from 'react'
import { HARDWARE_PRODUCTS } from '../../content/hardwareProducts'
import { SECTIONS } from '../../content/sections'
import HyperScrollLane from '../hyper/HyperScrollLane'
import './HardwareEcosystemSection.css'

const SCROLL_DISTANCE = () => Math.round(window.innerHeight * 1.8)

type HardwareEcosystemSectionProps = {
  enabled?: boolean
}

export default function HardwareEcosystemSection({ enabled = true }: HardwareEcosystemSectionProps) {
  const trackRef = useRef<HTMLElement>(null)
  const stickyRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!enabled) return

    const track = trackRef.current
    if (!track) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const compactQuery = window.matchMedia('(max-width: 768px)')

    const setTrackHeight = () => {
      // Phones use a native horizontal scroller (no pin), so the section
      // shouldn't reserve extra vertical scroll distance.
      track.style.height =
        prefersReducedMotion || compactQuery.matches
          ? 'auto'
          : `calc(100svh + ${SCROLL_DISTANCE()}px)`
    }

    setTrackHeight()

    const onResize = () => setTrackHeight()
    window.addEventListener('resize', onResize)

    return () => {
      window.removeEventListener('resize', onResize)
    }
  }, [enabled])

  return (
    <section
      ref={trackRef}
      id={SECTIONS.hardwareEcosystem.id}
      className="hardware-ecosystem"
      aria-label={SECTIONS.hardwareEcosystem.shortLabel}
      data-section={SECTIONS.hardwareEcosystem.number}
    >
      <div ref={stickyRef} className="hardware-ecosystem__sticky">
        <div className="hardware-ecosystem__gradient" aria-hidden="true" />

        <div className="hardware-ecosystem__header">
          <br />
          <p className="hardware-ecosystem__eyebrow">Autonomous Hardware Ecosystem</p>
          <h2 className="hardware-ecosystem__title">Built for Mission-Scale Operations</h2>
        </div>

        <div className="hardware-ecosystem__viewport">
          <HyperScrollLane
            products={HARDWARE_PRODUCTS}
            scrollTrackRef={trackRef}
            stickyRef={stickyRef}
            scrollDistance={SCROLL_DISTANCE}
            enabled={enabled}
          />
        </div>
      </div>
    </section>
  )
}
