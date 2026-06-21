import { useEffect, useState } from 'react'
import { NAV_RAIL_SECTIONS } from '../../content/sections'
import { ScrollTrigger } from '../../lib/gsap'
import { useScrollEngine } from '../../hooks/useScrollEngine'
import './SectionNavRail.css'

type SectionNavRailProps = {
  visible?: boolean
}

export default function SectionNavRail({ visible = true }: SectionNavRailProps) {
  const { scrollTo } = useScrollEngine()
  const [activeId, setActiveId] = useState('')

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id)
          }
        })
      },
      {
        root: null,
        rootMargin: '-40% 0px -40% 0px', // triggers when the section crosses the middle 20% of the screen
        threshold: 0,
      }
    )

    NAV_RAIL_SECTIONS.forEach((section) => {
      const element = document.getElementById(section.id)
      if (element) {
        observer.observe(element)
      }
    })

    return () => {
      observer.disconnect()
    }
  }, [])

  const handleNavigate = (href: string, id: string) => {
    setActiveId(id)
    scrollTo(href, { offset: 0 })
  }

  if (!visible) return null

  return (
    <nav className="section-nav-rail" aria-label="Section navigation">
      <ol className="section-nav-rail__list">
        {NAV_RAIL_SECTIONS.map((section) => {
          const isActive = section.id === activeId

          return (
            <li key={section.id} className="section-nav-rail__item">
              <button
                type="button"
                className={`section-nav-rail__button${isActive ? ' section-nav-rail__button--active' : ''}`}
                aria-current={isActive ? 'true' : undefined}
                aria-label={`Go to ${section.shortLabel}`}
                onClick={() => handleNavigate(section.href, section.id)}
              >
                <span className="section-nav-rail__number">{section.number}</span>
                <span className="section-nav-rail__label">{section.navLabel}</span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
