import { useEffect, useRef, useState, type RefObject } from 'react'
import { CLIP_SHAPES } from '../../content/clipShapes'
import { INDUSTRY_PANELS, type IndustryIcon, type IndustryPanel } from '../../content/industries'
import { SECTIONS } from '../../content/sections'
import { useClipPathMorph } from '../../hooks/useClipPathMorph'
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
const MOBILE_BREAKPOINT = 768

type IndustryPanelCardProps = {
  panel: IndustryPanel
  index: number
  isActive: boolean
  activeIndexRef: RefObject<number>
  simplified: boolean
}

function IndustryPanelCard({
  panel,
  index,
  isActive,
  activeIndexRef,
  simplified,
}: IndustryPanelCardProps) {
  const panelRef = useRef<HTMLElement>(null)
  const revealRef = useRef<HTMLDivElement>(null)
  const { morphTo, morphFrom, kill } = useClipPathMorph(revealRef, {
    fromPath: CLIP_SHAPES.panelRevealStart,
    toPath: CLIP_SHAPES.panelRevealEnd,
    simplified,
  })

  useEffect(() => {
    const panelEl = panelRef.current
    if (!panelEl || simplified) return

    const onEnter = () => {
      gsap.to(panelEl, {
        scale: 1.012,
        filter: 'brightness(1.1)',
        duration: 0.4,
        ease: 'power2.out',
        overwrite: 'auto',
      })
      morphTo()
    }

    const onLeave = () => {
      const isActivePanel = index === activeIndexRef.current
      gsap.to(panelEl, {
        scale: 1,
        filter: isActivePanel ? 'brightness(1.04)' : 'brightness(0.88)',
        duration: 0.35,
        ease: 'power2.out',
        overwrite: 'auto',
      })
      morphFrom()
    }

    panelEl.addEventListener('mouseenter', onEnter)
    panelEl.addEventListener('mouseleave', onLeave)

    return () => {
      panelEl.removeEventListener('mouseenter', onEnter)
      panelEl.removeEventListener('mouseleave', onLeave)
      kill()
    }
  }, [activeIndexRef, index, kill, morphFrom, morphTo, simplified])

  useEffect(() => {
    const panelEl = panelRef.current
    if (!panelEl || !simplified) return

    const onEnter = () => {
      gsap.to(panelEl, { scale: 1.02, opacity: 1, duration: 0.3, ease: 'power2.out', overwrite: 'auto' })
    }

    const onLeave = () => {
      const isActivePanel = index === activeIndexRef.current
      gsap.to(panelEl, {
        scale: 1,
        opacity: isActivePanel ? 1 : INACTIVE_OPACITY,
        duration: 0.3,
        ease: 'power2.out',
        overwrite: 'auto',
      })
    }

    panelEl.addEventListener('mouseenter', onEnter)
    panelEl.addEventListener('mouseleave', onLeave)

    return () => {
      panelEl.removeEventListener('mouseenter', onEnter)
      panelEl.removeEventListener('mouseleave', onLeave)
    }
  }, [activeIndexRef, index, simplified])

  return (
    <article
      ref={panelRef}
      className={`industries__panel${isActive ? ' industries__panel--active' : ''}`}
      data-cursor-video=""
    >
      <div ref={revealRef} className="industries__panel-reveal" aria-hidden="true" />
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
  )
}

type IndustriesSectionProps = {
  enabled?: boolean
}

export default function IndustriesSection({ enabled = true }: IndustriesSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const panelsRef = useRef<HTMLDivElement>(null)
  const activeIndexRef = useRef(0)
  const [activeIndex, setActiveIndex] = useState(0)
  const [simplified, setSimplified] = useState(false)

  activeIndexRef.current = activeIndex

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
            <IndustryPanelCard
              key={panel.id}
              panel={panel}
              index={index}
              isActive={index === activeIndex}
              activeIndexRef={activeIndexRef}
              simplified={simplified}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
