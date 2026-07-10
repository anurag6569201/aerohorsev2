import { useEffect, useRef, type CSSProperties } from 'react'
import { SECTIONS } from '../../content/sections'
import { isMobileExperience } from '../../lib/device'
import { scrubScrollTrigger } from '../../lib/scrollTriggerDefaults'
import { gsap } from '../../lib/gsap'
import '../HeroTypography.css'
import './OneEcosystemSection.css'

const ROOFTOP_IMAGE_SRC = '/ecosystem.webp'

const ONE_ECOSYSTEM_SUBLINE =
  'Drones, pods, docks, and command — unified into a single autonomous operating layer.'

type OneEcosystemSectionProps = {
  enabled?: boolean
}

export default function OneEcosystemSection({ enabled = true }: OneEcosystemSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const mediaRef = useRef<HTMLDivElement>(null)
  const line1Ref = useRef<HTMLSpanElement>(null)
  const line2Ref = useRef<HTMLSpanElement>(null)
  const sublineRef = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    if (!enabled) return

    const section = sectionRef.current
    const media = mediaRef.current
    const line1 = line1Ref.current
    const line2 = line2Ref.current
    const subline = sublineRef.current
    if (!section || !media || !line1 || !line2 || !subline) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const cleanupFns: Array<() => void> = []

    if (prefersReducedMotion) {
      gsap.set(media, { scale: 1 })
      gsap.set([line1, line2, subline], { opacity: 1, y: 0 })
    } else {
      gsap.set(media, { scale: 1.1 })
      gsap.set([line1, line2, subline], { opacity: 0, y: 30 })

      const tween = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: isMobileExperience() ? '+=90%' : '+=150%',
          pin: true,
          ...scrubScrollTrigger(1),
        },
      })

      tween
        .to(media, { scale: 1, ease: 'none', duration: 1 }, 0)
        .to(
          [line1, line2, subline],
          { opacity: 1, y: 0, stagger: 0.2, duration: 0.5, ease: 'power2.out' },
          0.5
        )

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
      id={SECTIONS.oneEcosystem.id}
      className="one-ecosystem"
      aria-label={SECTIONS.oneEcosystem.shortLabel}
      data-section={SECTIONS.oneEcosystem.number}
    >
      <div className="one-ecosystem__media" aria-hidden="true">
        <div
          ref={mediaRef}
          className="one-ecosystem__image one-ecosystem__image--fallback"
          style={{ '--section-bg-image': `url(${ROOFTOP_IMAGE_SRC})` } as CSSProperties}
        />
      </div>

      <div className="one-ecosystem__vignette" aria-hidden="true" />

      <div className="one-ecosystem__stage">
        <div className="one-ecosystem__copy">
          <p className="hero-typography__line hero-typography__line--headline one-ecosystem__headline">
            <span ref={line1Ref} className="hero-typography__word hero-typography__word--solid" style={{ display: 'inline-block' }}>
              ONE ECOSYSTEM
            </span>
            <br />
            <span ref={line2Ref} className="hero-typography__word hero-typography__word--solid" style={{ display: 'inline-block' }}>
              MULTIPLE MISSIONS
            </span>
          </p>
          <p ref={sublineRef} className="one-ecosystem__subline">{ONE_ECOSYSTEM_SUBLINE}</p>
        </div>
      </div>
    </section>
  )
}
