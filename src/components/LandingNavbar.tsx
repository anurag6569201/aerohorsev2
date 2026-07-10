import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { HARDWARE_PRODUCTS } from '../content/hardwareProducts'
import { useScrollEngine } from '../hooks/useScrollEngine'
import './LandingNavbar.css'

const NAV_ITEMS = [
  { 
    label: 'Products', 
    subItems: HARDWARE_PRODUCTS.map((p) => ({ label: p.name, href: p.href }))
  },
  { label: 'Contact', href: '/contact' },
]

type IndicatorState = {
  x: number
  width: number
  ready: boolean
}

// The dropdown menu is centered via translateX(-50%) and is at least 200px
// wide (see CSS min-width). Keep its center far enough from both viewport
// edges that the menu always stays fully on-screen.
const DROPDOWN_MIN_WIDTH = 200
const DROPDOWN_GUTTER = 12

function clampDropdownLeft(center: number) {
  const half = DROPDOWN_MIN_WIDTH / 2
  const min = half + DROPDOWN_GUTTER
  const max = window.innerWidth - half - DROPDOWN_GUTTER
  return Math.min(Math.max(center, min), Math.max(min, max))
}

type LandingNavbarProps = {
  visible: boolean
}

export default function LandingNavbar({ visible }: LandingNavbarProps) {
  const { scrollTo } = useScrollEngine()
  const navigate = useNavigate()
  const listRef = useRef<HTMLUListElement>(null)
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([])
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const [hoverIndex, setHoverIndex] = useState<number | null>(null)
  const [openDropdownIndex, setOpenDropdownIndex] = useState<number | null>(null)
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
    if (openDropdownIndex !== null && NAV_ITEMS[openDropdownIndex].subItems) {
      const link = linkRefs.current[openDropdownIndex]
      if (link) {
        const linkRect = link.getBoundingClientRect()
        // Position it in the center of the link, nicely below it —
        // clamped so the menu never overflows the viewport on small screens.
        setDropdownPos({
          left: clampDropdownLeft(linkRect.left + linkRect.width / 2),
          top: linkRect.bottom + 16,
        })
      }
    }
  }, [openDropdownIndex])

  useEffect(() => {
    const hash = window.location.hash
    const initialIndex = NAV_ITEMS.findIndex((item) => item.href && item.href === hash)
    if (initialIndex >= 0) setActiveIndex(initialIndex)

    // Auto-scroll to the hash if present on mount
    if (hash && window.location.pathname === '/') {
      setTimeout(() => {
        scrollTo(hash, { offset: 0 })
      }, 500) // slight delay to allow rendering and Lenis initialization
    }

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
      if (!item.href || item.href === '#') return
      const id = item.href.replace('#', '')
      const element = document.getElementById(id)
      if (element) {
        observer.observe(element)
      }
    })

    return () => {
      observer.disconnect()
    }
  }, [scrollTo])

  useEffect(() => {
    if (!visible) return

    const handleResize = () => {
      measureIndicator(highlightedIndex)
      if (openDropdownIndex !== null) {
        const link = linkRefs.current[openDropdownIndex]
        if (link) {
          const linkRect = link.getBoundingClientRect()
          setDropdownPos({
            left: clampDropdownLeft(linkRect.left + linkRect.width / 2),
            top: linkRect.bottom + 16,
          })
        }
      }
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [highlightedIndex, measureIndicator, visible, openDropdownIndex])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const headerElement = document.querySelector('.landing-header')
      if (headerElement && !headerElement.contains(event.target as Node)) {
        setOpenDropdownIndex(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLinkClick = (event: React.MouseEvent<HTMLAnchorElement>, index: number, href: string) => {
    event.preventDefault()
    setActiveIndex(index)
    if (href.startsWith('/')) {
      navigate(href)
    } else {
      if (window.location.pathname !== '/') {
        // If not on the homepage, navigate to the homepage with the hash
        navigate(`/${href}`)
      } else {
        // If already on the homepage, just scroll to the section
        window.history.replaceState(null, '', href)
        scrollTo(href, { offset: 0 })
      }
    }
  }

  return (
    <header className={`landing-header${visible ? ' landing-header--visible' : ''}`}>
      <a 
        className="landing-header__brand" 
        href="/" 
        aria-label="Aerohorse Technologies home" 
        onClick={(e) => { 
          e.preventDefault()
          navigate('/')
        }}
      >
        <img className="landing-header__logo" src="/navbar_logo.webp" alt="" loading="lazy" decoding="async" />
      </a>

      <nav className="landing-navbar__island" aria-label="Primary" onMouseLeave={() => setHoverIndex(null)}>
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
                  (activeIndex !== null && index === activeIndex) ? ' landing-navbar__link--active' : ''
                }${openDropdownIndex === index ? ' landing-navbar__link--open' : ''}`}
                href={item.href || '#'}
                aria-current={activeIndex !== null && index === activeIndex ? 'page' : undefined}
                onClick={(event) => {
                  if (item.subItems) {
                    event.preventDefault()
                    setOpenDropdownIndex(openDropdownIndex === index ? null : index)
                  } else {
                    handleLinkClick(event, index, item.href)
                    setOpenDropdownIndex(null)
                  }
                }}
                onFocus={() => setHoverIndex(index)}
                onBlur={() => setHoverIndex(null)}
              >
                {item.label}
                {item.subItems && (
                  <svg className="landing-navbar__chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                )}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div 
        className={`landing-navbar__dropdown-menu${openDropdownIndex !== null ? ' landing-navbar__dropdown-menu--open' : ''}`}
        style={{
          left: dropdownPos ? `${dropdownPos.left}px` : '-9999px',
          top: dropdownPos ? `${dropdownPos.top}px` : '-9999px',
        }}
      >
        {openDropdownIndex !== null && NAV_ITEMS[openDropdownIndex].subItems?.map((subItem) => (
          <a
            key={subItem.label}
            className="landing-navbar__dropdown-link"
            href={subItem.href}
            onClick={(event) => {
              handleLinkClick(event, openDropdownIndex, subItem.href)
              setOpenDropdownIndex(null)
            }}
          >
            {subItem.label}
          </a>
        ))}
      </div>
    </header>
  )
}
