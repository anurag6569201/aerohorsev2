import { useEffect, useRef, type CSSProperties } from 'react'
import { HARDWARE_PRODUCTS } from '../../content/hardwareProducts'
import { SECTIONS } from '../../content/sections'
import { useScrollEngine } from '../../hooks/useScrollEngine'
import { gsap } from '../../lib/gsap'
import './HardwareEcosystemSection.css'

const SCROLL_DISTANCE = () => Math.round(window.innerHeight * 1.8)

type HardwareEcosystemSectionProps = {
  enabled?: boolean
}

export default function HardwareEcosystemSection({ enabled = true }: HardwareEcosystemSectionProps) {
  const { lenis } = useScrollEngine()
  const trackRef = useRef<HTMLElement>(null)
  const stickyRef = useRef<HTMLDivElement>(null)
  const carouselRef = useRef<HTMLDivElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!enabled) return

    const track = trackRef.current
    const sticky = stickyRef.current
    const carousel = carouselRef.current
    if (!track || !sticky || !carousel) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const getScrollDistance = () => SCROLL_DISTANCE()

    const setTrackHeight = () => {
      track.style.height = prefersReducedMotion ? 'auto' : `calc(100svh + ${getScrollDistance()}px)`
    }

    setTrackHeight()

    const cleanupFns: Array<() => void> = []
    const cardElements = carousel.querySelectorAll<HTMLElement>('.hardware-ecosystem__card')

    const applyCardDepth = () => {
      if (prefersReducedMotion) return

      cardElements.forEach((card, index) => {
        const offset = index - (cardElements.length - 1) / 2
        gsap.set(card, {
          rotateY: offset * -3,
          z: 28 - Math.abs(offset) * 10,
          transformPerspective: 1100,
        })
      })
    }

    applyCardDepth()

    const getScrollAmount = () => {
      const maxScroll = carousel.scrollWidth - carousel.clientWidth
      return Math.max(0, maxScroll)
    }

    if (prefersReducedMotion) {
      carousel.style.overflowX = 'auto'
    } else {
      gsap.set(carousel, { x: 0 })

      const tween = gsap.timeline({
        scrollTrigger: {
          trigger: track,
          start: 'top top',
          end: () => `+=${getScrollDistance()}`,
          scrub: 0.8,
          pin: sticky,
          invalidateOnRefresh: true,
        },
      })

      tween.to(carousel, {
        x: () => -getScrollAmount(),
        ease: 'none',
        duration: 1,
      })

      const onResize = () => {
        setTrackHeight()
        applyCardDepth()
        tween.scrollTrigger?.refresh()
      }

      window.addEventListener('resize', onResize)
      cleanupFns.push(() => {
        window.removeEventListener('resize', onResize)
        tween.scrollTrigger?.kill()
        tween.kill()
      })
    }

    const onResizeReduced = () => setTrackHeight()
    if (prefersReducedMotion) {
      window.addEventListener('resize', onResizeReduced)
      cleanupFns.push(() => window.removeEventListener('resize', onResizeReduced))
    }

    return () => {
      cleanupFns.forEach((fn) => fn())
    }
  }, [enabled])

  useEffect(() => {
    if (!enabled || !lenis) return

    const viewport = viewportRef.current
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const mobileQuery = window.matchMedia('(max-width: 768px)')

    if (!viewport || prefersReducedMotion || mobileQuery.matches) return

    let frameId = 0

    const update = () => {
      const velocity = lenis.velocity
      const tiltY = Math.max(-4, Math.min(4, velocity * 0.006))
      const tiltX = Math.max(-1.2, Math.min(1.2, velocity * 0.0015))
      viewport.style.transform = `perspective(1200px) rotateY(${tiltY}deg) rotateX(${tiltX}deg)`
      frameId = window.requestAnimationFrame(update)
    }

    frameId = window.requestAnimationFrame(update)

    return () => {
      window.cancelAnimationFrame(frameId)
      if (viewport) {
        viewport.style.transform = ''
      }
    }
  }, [enabled, lenis])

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
          <p className="hardware-ecosystem__eyebrow">Autonomous Hardware Ecosystem</p>
          <h2 className="hardware-ecosystem__title">Built for Mission-Scale Operations</h2>
        </div>

        <div ref={viewportRef} className="hardware-ecosystem__viewport">
          <div ref={carouselRef} className="hardware-ecosystem__carousel">
            {HARDWARE_PRODUCTS.map((product) => (
              <article key={product.id} className="hardware-ecosystem__card">
                <div
                  className="hardware-ecosystem__card-media hardware-ecosystem__card-media--fallback"
                  style={{ '--section-bg-image': `url(${product.imageSrc})` } as CSSProperties}
                  aria-hidden="true"
                >
                  <span className="hardware-ecosystem__card-placeholder">{product.name}</span>
                </div>
                <div className="hardware-ecosystem__card-body">
                  <h3 className="hardware-ecosystem__card-title">{product.name}</h3>
                  <p className="hardware-ecosystem__card-tagline">{product.tagline}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
