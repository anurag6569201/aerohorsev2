import { useEffect, useRef, type CSSProperties } from 'react'
import { SECTIONS } from '../../content/sections'
import { gsap } from '../../lib/gsap'
import '../HeroTypography.css'
import './VisionSection.css'

const VISION_BG_SRC = '/sections/vision-mountain.png'

type VisionSectionProps = {
  enabled?: boolean
}

export default function VisionSection({ enabled = true }: VisionSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const copyRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!enabled) return

    const section = sectionRef.current
    const copy = copyRef.current
    if (!section || !copy) return

    const lines = copy.querySelectorAll<HTMLElement>('.vision__reveal')
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const cleanupFns: Array<() => void> = []

    if (prefersReducedMotion) {
      gsap.set(lines, { opacity: 1, y: 0, filter: 'blur(0px)' })
    } else {
      gsap.set(lines, { opacity: 0, y: 32, filter: 'blur(10px)' })

      const tween = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 70%',
          end: 'top 35%',
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      })

      tween.to(lines, {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        stagger: 0.1,
        duration: 0.5,
        ease: 'power3.out',
      })

      cleanupFns.push(() => {
        tween.scrollTrigger?.kill()
        tween.kill()
      })
    }

    return () => {
      cleanupFns.forEach((fn) => fn())
    }
  }, [enabled])

  return (
    <section
      ref={sectionRef}
      id={SECTIONS.vision.id}
      className="vision"
      aria-label={SECTIONS.vision.shortLabel}
      data-section={SECTIONS.vision.number}
    >
      <div className="vision__media" aria-hidden="true">
        <div
          className="vision__bg vision__bg--fallback"
          style={{ '--section-bg-image': `url(${VISION_BG_SRC})` } as CSSProperties}
        />
      </div>

      <div className="vision__vignette" aria-hidden="true" />
      <div className="vision__grain" aria-hidden="true" />

      <div className="vision__stage">
        <div ref={copyRef} className="vision__copy">
          <p className="vision__eyebrow vision__reveal">Our Vision</p>
          <p className="hero-typography__line hero-typography__line--headline vision__reveal">
            <span className="hero-typography__word hero-typography__word--solid">
              We&apos;re Not Building Products.
            </span>
          </p>
          <p className="hero-typography__line hero-typography__line--sub vision__reveal">
            <span className="hero-typography__word hero-typography__word--outline">
              We&apos;re Building Infrastructure
            </span>
          </p>
          <p className="hero-typography__line hero-typography__line--headline vision__reveal">
            <span className="hero-typography__word hero-typography__word--solid">for the Future.</span>
          </p>
        </div>
      </div>
    </section>
  )
}
