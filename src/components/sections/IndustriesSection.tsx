import { useRef } from 'react'
import { SECTIONS } from '../../content/sections'
import { INDUSTRY_PANELS, type IndustryIcon } from '../../content/industries'
import CinematicCarousel from './Carousel/Carousel'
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

const baseImages = [
  "/industry/ports.webp",
  "/industry/industry.webp",
  "/industry/public_safety.webp",
  "/industry/costline.webp",
  "/industry/smart_city.webp"
]
const industryImages = [...baseImages, ...baseImages]

type IndustriesSectionProps = {
  enabled?: boolean
}

export default function IndustriesSection({ enabled = true }: IndustriesSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const shouldAnimate = enabled

  const overlays = [...INDUSTRY_PANELS, ...INDUSTRY_PANELS].map((panel, idx) => (
    <div key={idx} style={{ position: 'absolute', bottom: '4rem', left: '50%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', textShadow: '0 2px 10px rgba(0,0,0,0.8)' }}>
      <div style={{ width: '4rem', height: '4rem', color: 'rgba(255,255,255,0.9)' }}>
        <IndustryIconGlyph icon={panel.icon} />
      </div>
      <h3 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.25rem', letterSpacing: '0.15em', fontWeight: 700, color: '#ffffff', textTransform: 'uppercase' }}>
        {panel.title}
      </h3>
      <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', color: 'rgba(255,255,255,0.6)' }}>
        →
      </span>
    </div>
  ))

  return (
    <section
      ref={sectionRef}
      id={SECTIONS.industries.id}
      className="industries"
      aria-label={SECTIONS.industries.shortLabel}
      data-section={SECTIONS.industries.number}
      style={{ overflow: 'hidden', paddingBottom: '4rem' }}
    >
      <div className="industries__gradient" aria-hidden="true" />

      <div className="industries__stage" style={{ minHeight: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ textAlign: 'center', marginBottom: '4rem', zIndex: 10 }}>
          <p className="industries__eyebrow">Industries</p>
          <h2 className="industries__title" style={{ margin: 0 }}>Mission-Critical Domains</h2>
        </div>

        <div style={{ position: 'relative', width: '100%', height: '50vh', margin: '2rem 0' }}>
          <CinematicCarousel
            images={industryImages}
            overlays={overlays}
            totalWidth={560}
            bannerHeight={500}
            radius={700}
            segments={40}
            carouselRadius={900}
            scale={0.9}
            designWidth={620}
            showControls={shouldAnimate}
            enableCursorLens={shouldAnimate}
          />
        </div>
      </div>
    </section>
  )
}
