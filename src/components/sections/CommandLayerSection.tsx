import { useEffect, useRef, type CSSProperties } from 'react'
import {
  COMMAND_FEATURES,
  COMMAND_LAYER_BG_SRC,
  COMMAND_LAYER_SUBTITLE,
  type CommandFeatureIcon,
} from '../../content/commandFeatures'
import { SECTIONS } from '../../content/sections'
import { gsap } from '../../lib/gsap'
import ClipPathMouseLayers from '../effects/ClipPathMouseLayers'
import '../HeroTypography.css'
import './CommandLayerSection.css'

function CommandFeatureIconGlyph({ icon }: { icon: CommandFeatureIcon }) {
  switch (icon) {
    case 'awareness':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r="14" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="24" cy="24" r="4" fill="currentColor" />
          <path d="M24 4v8M24 36v8M4 24h8M36 24h8" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      )
    case 'intelligence':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path
            d="M12 32c0-8 4-14 12-18 8 4 12 10 12 18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path d="M8 34h32M16 38h16" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="24" cy="12" r="3" fill="currentColor" />
        </svg>
      )
    case 'autonomous':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <rect x="10" y="18" width="28" height="16" rx="3" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M16 18v-6h16v6M20 34v4h8v-4" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="18" cy="28" r="2" fill="currentColor" />
          <circle cx="30" cy="28" r="2" fill="currentColor" />
        </svg>
      )
    case 'mission':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <rect x="8" y="10" width="32" height="22" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M8 18h32M16 26h8M16 30h12" stroke="currentColor" strokeWidth="1.5" />
          <path d="M20 36h8v4h-8z" fill="currentColor" />
        </svg>
      )
  }
}

type CommandLayerSectionProps = {
  enabled?: boolean
}

export default function CommandLayerSection({ enabled = true }: CommandLayerSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const bgRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const subtitleRef = useRef<HTMLParagraphElement>(null)
  const featuresRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!enabled) return

    const section = sectionRef.current
    const bg = bgRef.current
    const title = titleRef.current
    const subtitle = subtitleRef.current
    const features = featuresRef.current
    if (!section || !bg || !title || !subtitle || !features) return

    const featureCards = features.querySelectorAll<HTMLElement>('.command-layer__feature')
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const cleanupFns: Array<() => void> = []

    if (prefersReducedMotion) {
      gsap.set([title, subtitle, featureCards], { opacity: 1, y: 0 })
      gsap.set(bg, { scale: 1 })
    } else {
      gsap.set(title, { opacity: 0, y: 28 })
      gsap.set(subtitle, { opacity: 0, y: 20 })
      gsap.set(featureCards, { opacity: 0, y: 36 })
      gsap.set(bg, { scale: 1.12 })

      const tween = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 72%',
          end: 'bottom 35%',
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      })

      tween
        .to(bg, { scale: 1, ease: 'none', duration: 1 }, 0)
        .to(title, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' }, 0.15)
        .to(subtitle, { opacity: 1, y: 0, duration: 0.3, ease: 'power3.out' }, 0.28)
        .to(
          featureCards,
          {
            opacity: 1,
            y: 0,
            stagger: 0.08,
            duration: 0.35,
            ease: 'power3.out',
          },
          0.38,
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
      id={SECTIONS.commandLayer.id}
      className="command-layer"
      aria-label={SECTIONS.commandLayer.shortLabel}
      data-section={SECTIONS.commandLayer.number}
    >
      <div className="command-layer__media" aria-hidden="true">
        <ClipPathMouseLayers imageSrc={COMMAND_LAYER_BG_SRC} enabled={enabled} />
        <div
          ref={bgRef}
          className="command-layer__bg command-layer__bg--fallback"
          style={{ '--section-bg-image': `url(${COMMAND_LAYER_BG_SRC})` } as CSSProperties}
        />
      </div>

      <div className="command-layer__vignette" aria-hidden="true" />
      <div className="command-layer__grain" aria-hidden="true" />

      <div className="command-layer__stage">
        <h2 ref={titleRef} className="command-layer__title">
          Command Layer
        </h2>
        <p ref={subtitleRef} className="command-layer__subtitle">
          {COMMAND_LAYER_SUBTITLE}
        </p>

        <div ref={featuresRef} className="command-layer__features">
          {COMMAND_FEATURES.map((feature) => (
            <article key={feature.id} className="command-layer__feature">
              <div className="command-layer__feature-icon">
                <CommandFeatureIconGlyph icon={feature.icon} />
              </div>
              <h3 className="command-layer__feature-title">{feature.title}</h3>
              <p className="command-layer__feature-copy">{feature.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
