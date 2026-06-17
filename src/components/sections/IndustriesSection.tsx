import { useEffect, useRef, useState } from 'react'
import { INDUSTRY_PANELS, type IndustryIcon } from '../../content/industries'
import { SECTIONS } from '../../content/sections'
import { gsap, ScrollTrigger } from '../../lib/gsap'
import './IndustriesSection.css'

function IndustryIconGlyph({ icon }: { icon: IndustryIcon }) {
  switch (icon) {
    case 'ports':
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <path d="M4 24h24M8 20V12h4v8M14 20V8h4v12M20 20V14h4v6" stroke="currentColor" strokeWidth="1.5" fill="none" />
        </svg>
      )
    case 'industry':
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <path d="M6 26V14l6-4v16M14 26V10l6-4v20M22 26V6l4-2v22" stroke="currentColor" strokeWidth="1.5" fill="none" />
        </svg>
      )
    case 'public-safety':
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <path d="M16 4l10 4v8c0 6-4 10-10 12-6-2-10-6-10-12V8l10-4z" stroke="currentColor" strokeWidth="1.5" fill="none" />
        </svg>
      )
    case 'coastline':
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <path d="M4 20c4-4 8 0 12-4s8 0 12-4v10H4z" stroke="currentColor" strokeWidth="1.5" fill="none" />
        </svg>
      )
    case 'smart-cities':
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <rect x="6" y="12" width="8" height="14" stroke="currentColor" strokeWidth="1.5" fill="none" />
          <rect x="18" y="6" width="8" height="20" stroke="currentColor" strokeWidth="1.5" fill="none" />
        </svg>
      )
  }
}

const INACTIVE_OPACITY = 0.28

type IndustriesSectionProps = {
  enabled?: boolean
}

export default function IndustriesSection({ enabled = true }: IndustriesSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const panelsRef = useRef<HTMLDivElement>(null)
  const activeIndexRef = useRef(0)
  const [activeIndex, setActiveIndex] = useState(0)

  activeIndexRef.current = activeIndex

  useEffect(() => {
    if (!enabled) return

    const section = sectionRef.current
    const panels = panelsRef.current
    if (!section || !panels) return

    const panelElements = panels.querySelectorAll<HTMLElement>('.industries__panel')

    const triggers = INDUSTRY_PANELS.map((_, index) => {
      const element = panelElements[index]
      if (!element) return null

      return ScrollTrigger.create({
        trigger: element,
        start: 'top 58%',
        end: 'bottom 42%',
        onEnter: () => setActiveIndex(index),
        onEnterBack: () => setActiveIndex(index),
      })
    }).filter(Boolean)

    return () => {
      triggers.forEach((trigger) => trigger?.kill())
    }
  }, [enabled])

  useEffect(() => {
    if (!enabled) return

    const panels = panelsRef.current
    if (!panels) return

    const panelElements = panels.querySelectorAll<HTMLElement>('.industries__panel')
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return

    const hoverCleanups: Array<() => void> = []

    panelElements.forEach((panel, index) => {
      const reveal = panel.querySelector<HTMLElement>('.industries__panel-reveal')
      gsap.set(reveal, { clipPath: 'polygon(0 0, 0 0, 0 100%, 0 100%)' })

      const onEnter = () => {
        gsap.to(panel, {
          scale: 1.012,
          filter: 'brightness(1.1)',
          duration: 0.4,
          ease: 'power2.out',
          overwrite: 'auto',
        })

        if (reveal) {
          gsap.to(reveal, {
            clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)',
            duration: 0.45,
            ease: 'power3.out',
            overwrite: 'auto',
          })
        }
      }

      const onLeave = () => {
        const isActive = index === activeIndexRef.current
        gsap.to(panel, {
          scale: 1,
          filter: isActive ? 'brightness(1.04)' : 'brightness(0.88)',
          duration: 0.35,
          ease: 'power2.out',
          overwrite: 'auto',
        })

        if (reveal) {
          gsap.to(reveal, {
            clipPath: 'polygon(0 0, 0 0, 0 100%, 0 100%)',
            duration: 0.35,
            ease: 'power2.inOut',
            overwrite: 'auto',
          })
        }
      }

      panel.addEventListener('mouseenter', onEnter)
      panel.addEventListener('mouseleave', onLeave)
      hoverCleanups.push(() => {
        panel.removeEventListener('mouseenter', onEnter)
        panel.removeEventListener('mouseleave', onLeave)
      })
    })

    return () => {
      hoverCleanups.forEach((fn) => fn())
    }
  }, [enabled])

  useEffect(() => {
    const panels = panelsRef.current
    if (!panels) return

    const panelElements = panels.querySelectorAll<HTMLElement>('.industries__panel')
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return

    panelElements.forEach((panel, index) => {
      gsap.to(panel, {
        opacity: index === activeIndex ? 1 : INACTIVE_OPACITY,
        filter: index === activeIndex ? 'brightness(1.04)' : 'brightness(0.88)',
        duration: 0.4,
        ease: 'power2.out',
        overwrite: 'auto',
      })
    })
  }, [activeIndex])

  return (
    <section
      ref={sectionRef}
      id={SECTIONS.industries.id}
      className="industries"
      aria-label={SECTIONS.industries.shortLabel}
      data-section={SECTIONS.industries.number}
    >
      <div className="industries__gradient" aria-hidden="true" />

      <div className="industries__stage">
        <p className="industries__eyebrow">Industries</p>
        <h2 className="industries__title">Mission-Critical Domains</h2>

        <div ref={panelsRef} className="industries__panels">
          {INDUSTRY_PANELS.map((panel, index) => (
            <article
              key={panel.id}
              className={`industries__panel${index === activeIndex ? ' industries__panel--active' : ''}`}
            >
              <div className="industries__panel-reveal" aria-hidden="true" />
              <div className="industries__panel-icon">
                <IndustryIconGlyph icon={panel.icon} />
              </div>
              <div className="industries__panel-body">
                <h3 className="industries__panel-title">{panel.title}</h3>
                <p className="industries__panel-copy">{panel.description}</p>
              </div>
              <span className="industries__panel-arrow" aria-hidden="true">
                →
              </span>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
