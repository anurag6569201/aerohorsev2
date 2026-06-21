import { useEffect, useMemo, useRef, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import type { HardwareProduct } from '../../content/hardwareProducts'
import { useScrollEngine } from '../../hooks/useScrollEngine'
import { gsap } from '../../lib/gsap'
import './HyperScrollLane.css'

const MOBILE_BREAKPOINT = 768
const MAX_CARDS = 8
const CARD_SPACING = 320
const DEPTH_SPREAD = 340

type HyperScrollLaneProps = {
  products: HardwareProduct[]
  scrollTrackRef: React.RefObject<HTMLElement | null>
  stickyRef: React.RefObject<HTMLElement | null>
  scrollDistance: () => number
  enabled?: boolean
}

type LaneCard = HardwareProduct & { laneIndex: number }

export default function HyperScrollLane({
  products,
  scrollTrackRef,
  stickyRef,
  scrollDistance,
  enabled = true,
}: HyperScrollLaneProps) {
  const { lenis } = useScrollEngine()
  const sceneRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<Array<HTMLElement | null>>([])

  const displayProducts = useMemo(
    () => products.slice(0, MAX_CARDS),
    [products],
  )

  const loopCards = useMemo<LaneCard[]>(
    () => [
      ...displayProducts.map((product, index) => ({ ...product, laneIndex: index })),
      ...displayProducts.map((product, index) => ({ ...product, laneIndex: index + displayProducts.length })),
    ],
    [displayProducts],
  )

  const cardCount = displayProducts.length

  useEffect(() => {
    if (!enabled) return

    const track = scrollTrackRef.current
    const sticky = stickyRef.current
    const scene = sceneRef.current
    const laneTrack = trackRef.current
    if (!track || !sticky || !scene || !laneTrack) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const mobileQuery = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`)
    const isMobileFallback = mobileQuery.matches || prefersReducedMotion

    if (isMobileFallback) {
      gsap.set(laneTrack, { x: 0 })

      if (prefersReducedMotion) return

      const getScrollAmount = () => Math.max(0, laneTrack.scrollWidth - laneTrack.clientWidth)

      const tween = gsap.timeline({
        scrollTrigger: {
          trigger: track,
          start: 'top top',
          end: () => `+=${scrollDistance()}`,
          scrub: 0.8,
          pin: sticky,
          invalidateOnRefresh: true,
        },
      })

      tween.to(laneTrack, {
        x: () => -getScrollAmount(),
        ease: 'none',
        duration: 1,
      })

      const onResize = () => tween.scrollTrigger?.refresh()
      window.addEventListener('resize', onResize)

      return () => {
        window.removeEventListener('resize', onResize)
        tween.scrollTrigger?.kill()
        tween.kill()
      }
    }

    const loopLength = cardCount * CARD_SPACING
    const scrollState = { progress: 0 }

    const layoutCards = (offset: number) => {
      cardRefs.current.forEach((card, index) => {
        if (!card) return

        const baseIndex = index % cardCount
        let x = baseIndex * CARD_SPACING - offset
        const halfLoop = loopLength / 2

        if (x < -halfLoop) x += loopLength
        if (x > halfLoop) x -= loopLength

        const normalized = x / (cardCount * CARD_SPACING * 0.5)
        const z = -Math.abs(normalized) * DEPTH_SPREAD
        const rotateY = normalized * -38
        const rotateX = normalized * normalized * 6
        const scale = 1 - Math.abs(normalized) * 0.18

        gsap.set(card, {
          x,
          z,
          rotateY,
          rotateX,
          scale,
          transformPerspective: 1400,
        })
      })
    }

    layoutCards(0)

    const tween = gsap.to(scrollState, {
      progress: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: track,
        start: 'top top',
        end: () => `+=${scrollDistance()}`,
        scrub: 0.85,
        pin: sticky,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const offset = self.progress * loopLength
          layoutCards(offset)
        },
      },
    })

    const onResize = () => tween.scrollTrigger?.refresh()
    window.addEventListener('resize', onResize)

    return () => {
      window.removeEventListener('resize', onResize)
      tween.scrollTrigger?.kill()
      tween.kill()
      cardRefs.current.forEach((card) => {
        if (card) gsap.set(card, { clearProps: 'transform' })
      })
    }
  }, [cardCount, enabled, scrollDistance, scrollTrackRef, stickyRef])

  useEffect(() => {
    if (!enabled || !lenis) return

    const scene = sceneRef.current
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const mobileQuery = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`)

    if (!scene || prefersReducedMotion || mobileQuery.matches) return

    let frameId = 0

    const update = () => {
      const velocity = lenis.velocity
      const rotateX = Math.max(-12, Math.min(12, velocity * 0.018))
      const skewY = Math.max(-2.5, Math.min(2.5, velocity * 0.004))
      const perspective = 1100 + Math.abs(velocity) * 1.2
      scene.style.transform = `perspective(${perspective}px) rotateX(${rotateX}deg) skewY(${skewY}deg)`
      frameId = window.requestAnimationFrame(update)
    }

    frameId = window.requestAnimationFrame(update)

    return () => {
      window.cancelAnimationFrame(frameId)
      scene.style.transform = ''
    }
  }, [enabled, lenis])

  return (
    <div className="hyper-scroll-lane">
      <div ref={sceneRef} className="hyper-scroll-lane__scene">
        <div ref={trackRef} className="hyper-scroll-lane__track">
          {loopCards.map((product, index) => (
            <Link
              key={`${product.id}-${index}`}
              ref={(node) => {
                cardRefs.current[index] = node
              }}
              className="hyper-scroll-lane__card"
              data-cursor-image={product.imageSrc}
              to={product.href}
              aria-label={`Open ${product.name} product page`}
            >
              <div
                className="hyper-scroll-lane__card-media hyper-scroll-lane__card-media--fallback"
                style={{ '--section-bg-image': `url(${product.imageSrc})` } as CSSProperties}
                aria-hidden="true"
              >
              </div>
              <div className="hyper-scroll-lane__card-body">
                <h3 className="hyper-scroll-lane__card-title">{product.name}</h3>
                <p className="hyper-scroll-lane__card-tagline">{product.tagline}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
