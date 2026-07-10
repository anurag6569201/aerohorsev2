import { useEffect, useRef, type CSSProperties } from 'react'
import { SECTIONS } from '../../content/sections'
import { isMobileExperience } from '../../lib/device'
import { scrubScrollTrigger } from '../../lib/scrollTriggerDefaults'
import { gsap } from '../../lib/gsap'
import '../HeroTypography.css'
import './VisionSection.css'

const VISION_BG_SRC = '/last.webp'
const VISION_FG_SRC = '/last_man.webp'

type VisionSectionProps = {
  enabled?: boolean
}

export default function VisionSection({ enabled = true }: VisionSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const copyRef = useRef<HTMLDivElement>(null)
  const bgRef = useRef<HTMLDivElement>(null)
  const fgRef = useRef<HTMLDivElement>(null)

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
      gsap.set(lines, { opacity: 0, y: 40, filter: 'blur(12px)' })

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: isMobileExperience() ? '+=140%' : '+=250%',
          pin: true,
          ...scrubScrollTrigger(1),
        },
      })

      const bg = bgRef.current
      const fg = fgRef.current

      if (bg && fg) {
        tl.to(bg, { yPercent: 5, scale: 0.9, duration: 1, ease: 'power1.inOut' }, 0)
        tl.fromTo(
          fg,
          { yPercent: 10, scale: 0.6 },
          { yPercent: -5, scale:0.9, duration: 1, ease: 'power1.inOut' },
          0
        )
      }

      tl.to(
        lines,
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          stagger: 0.35,
          duration: 0.8,
          ease: 'power3.out',
        },
        0.7
      )

      tl.to(
        copy,
        {
          y: '-20vh',
          duration: 1.2,
          ease: 'power2.inOut',
        },
        '>+0.5'
      )

      cleanupFns.push(() => {
        tl.scrollTrigger?.kill()
        tl.kill()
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
          ref={bgRef}
          className="vision__bg vision__bg--fallback"
          style={{ '--section-bg-image': `url(${VISION_BG_SRC})` } as CSSProperties}
        />
        <div
          ref={fgRef}
          className="vision__fg"
          style={{ '--section-fg-image': `url(${VISION_FG_SRC})` } as CSSProperties}
        />
      </div>

      <div className="vision__vignette" aria-hidden="true" />
      <div className="vision__grain" aria-hidden="true" />

      <div className="vision__stage">
        <div ref={copyRef} className="vision__copy">
          <p className="hero-typography__line hero-typography__line--headline vision__reveal">
            <span className="hero-typography__word hero-typography__word--solid">
              We&apos;re Not Building Products
            </span>
          </p>
          <p className="hero-typography__line hero-typography__line--headline vision__reveal" style={{zIndex:1000}}>
            <span className="hero-typography__word hero-typography__word--solid">
              We&apos;re Building Infrastructure
            </span>
          </p>
          <p className="hero-typography__line hero-typography__line--headline vision__reveal" style={{zIndex:1000}}>
            <span className="hero-typography__word hero-typography__word--solid">for the Future</span>
          </p>
        </div>
      </div>
    </section>
  )
}
