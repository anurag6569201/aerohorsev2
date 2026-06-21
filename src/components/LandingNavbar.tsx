import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { SECTIONS } from '../content/sections'
import { HARDWARE_PRODUCTS } from '../content/hardwareProducts'
import { useScrollEngine } from '../hooks/useScrollEngine'
import './LandingNavbar.css'

const NAV_ITEMS = [
  { label: 'Ecosystem', href: SECTIONS.oneEcosystem.href },
  { 
    label: 'Products', 
    href: SECTIONS.hardwareEcosystem.href,
    subItems: HARDWARE_PRODUCTS.map((p) => ({ label: p.name, href: SECTIONS.hardwareEcosystem.href }))
  },
  { label: 'Industries', href: SECTIONS.industries.href },
  { label: 'Company', href: SECTIONS.vision.href },
  { label: 'Careers', href: SECTIONS.footer.href },
  { label: 'Contact', href: SECTIONS.contact.href },
]

type IndicatorState = {
  x: number
  width: number
  ready: boolean
}

type LandingNavbarProps = {
  visible: boolean
}

export default function LandingNavbar({ visible }: LandingNavbarProps) {
  const { scrollTo } = useScrollEngine()
  const listRef = useRef<HTMLUListElement>(null)
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([])
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const [hoverIndex, setHoverIndex] = useState<number | null>(null)
  const [indicator, setIndicator] = useState<IndicatorState>({ x: 0, width: 0, ready: false })
  const [dropdownPos, setDropdownPos] = useState<{ left: number, top: number } | null>(null)

  const measureIndicator = useCallback((index: number | null) => {
    if (index === null) {
      setIndicator((current) => ({ ...current, ready: false }))
      return
    }

    const link = linkRefs.current[index]
    const list = listRef.current
    if (!link || !list) return

    const listRect = list.getBoundingClientRect()
    const linkRect = link.getBoundingClientRect()

    setIndicator({
      x: linkRect.left - listRect.left,
      width: linkRect.width,
      ready: true,
    })
  }, [])

  const highlightedIndex = hoverIndex ?? activeIndex

  useLayoutEffect(() => {
    if (!visible) return
    measureIndicator(highlightedIndex)
  }, [highlightedIndex, visible, measureIndicator])

  useEffect(() => {
    if (hoverIndex !== null && NAV_ITEMS[hoverIndex].subItems) {
      const link = linkRefs.current[hoverIndex]
      if (link) {
        const linkRect = link.getBoundingClientRect()
        setDropdownPos({ left: linkRect.left + linkRect.width / 2, top: linkRect.bottom + 10 })
      }
    } else {
      setDropdownPos(null)
    }
  }, [hoverIndex])

  useEffect(() => {
    const hash = window.location.hash
    const initialIndex = NAV_ITEMS.findIndex((item) => item.href === hash)
    if (initialIndex >= 0) setActiveIndex(initialIndex)

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id
            const index = NAV_ITEMS.findIndex((item) => item.href === `#${id}`)
            if (index >= 0) setActiveIndex(index)
          }
        })
      },
      {
        root: null,
        rootMargin: '-40% 0px -40% 0px',
        threshold: 0,
      }
    )

    NAV_ITEMS.forEach((item) => {
      const id = item.href.replace('#', '')
      const element = document.getElementById(id)
      if (element) {
        observer.observe(element)
      }
    })

    return () => {
      observer.disconnect()
    }
  }, [])

  useEffect(() => {
    if (!visible) return

    const handleResize = () => measureIndicator(highlightedIndex)
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [highlightedIndex, measureIndicator, visible])

  const handleLinkClick = (event: React.MouseEvent<HTMLAnchorElement>, index: number, href: string) => {
    event.preventDefault()
    setActiveIndex(index)
    window.history.replaceState(null, '', href)
    scrollTo(href, { offset: 0 })
  }

  return (
    <header
      className={`landing-header${visible ? ' landing-header--visible' : ''}`}
    >
      <a className="landing-header__brand" href="/" aria-label="Aerohorse Technologies home">
        <img className="landing-header__logo" src="/navbar_logo.png" alt="" loading="lazy" decoding="async" />
      </a>

      <nav className="landing-navbar" aria-label="Primary" onMouseLeave={() => setHoverIndex(null)}>
        <div className="landing-navbar__capsule">
          <div className="landing-navbar__shine" aria-hidden="true" />
          <ul ref={listRef} className="landing-navbar__list">
          <span
            className={`landing-navbar__anchor${indicator.ready ? ' landing-navbar__anchor--ready' : ''}`}
            style={{
              width: `${indicator.width}px`,
              transform: `translateX(${indicator.x}px)`,
            }}
            aria-hidden="true"
          />
          {NAV_ITEMS.map((item, index) => (
            <li key={item.label} onMouseEnter={() => setHoverIndex(index)}>
              <a
                ref={(element) => {
                  linkRefs.current[index] = element
                }}
                className={`landing-navbar__link${
                  activeIndex !== null && index === activeIndex
                    ? ' landing-navbar__link--active'
                    : ''
                }`}
                href={item.href}
                aria-current={activeIndex !== null && index === activeIndex ? 'page' : undefined}
                onClick={(event) => handleLinkClick(event, index, item.href)}
                onFocus={() => setHoverIndex(index)}
                onBlur={() => setHoverIndex(null)}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
        </div>
        
        {dropdownPos && hoverIndex !== null && NAV_ITEMS[hoverIndex].subItems && (
          <div 
            className="landing-navbar__dropdown-menu"
            style={{
              position: 'fixed',
              left: `${dropdownPos.left}px`,
              top: `${dropdownPos.top}px`,
              opacity: 1,
              pointerEvents: 'auto',
              transform: 'translateX(-50%) translateY(0)'
            }}
            onMouseEnter={() => setHoverIndex(hoverIndex)}
          >
            {NAV_ITEMS[hoverIndex].subItems?.map((subItem) => (
              <a
                key={subItem.label}
                className="landing-navbar__dropdown-link"
                href={subItem.href}
                onClick={(event) => {
                  handleLinkClick(event, hoverIndex, subItem.href)
                  setHoverIndex(null)
                }}
              >
                {subItem.label}
              </a>
            ))}
          </div>
        )}
      </nav>
    </header>
  )
}
