import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { SECTIONS } from '../content/sections'
import { useScrollEngine } from '../hooks/useScrollEngine'
import './LandingNavbar.css'

const NAV_ITEMS = [
  { label: 'Ecosystem', href: SECTIONS.oneEcosystem.href },
  { label: 'Skypod', href: SECTIONS.hardwareEcosystem.href },
  { label: 'Command Layer', href: SECTIONS.commandLayer.href },
  { label: 'Industries', href: SECTIONS.industries.href },
  { label: 'Company', href: SECTIONS.vision.href },
  { label: 'Careers', href: SECTIONS.footer.href },
  { label: 'Contact', href: SECTIONS.contact.href },
] as const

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
    const hash = window.location.hash
    const index = NAV_ITEMS.findIndex((item) => item.href === hash)
    if (index >= 0) setActiveIndex(index)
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

      <nav className="landing-navbar" aria-label="Primary">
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
          {NAV_ITEMS.map(({ label, href }, index) => (
            <li key={href}>
              <a
                ref={(element) => {
                  linkRefs.current[index] = element
                }}
                className={`landing-navbar__link${
                  activeIndex !== null && index === activeIndex
                    ? ' landing-navbar__link--active'
                    : ''
                }`}
                href={href}
                aria-current={activeIndex !== null && index === activeIndex ? 'page' : undefined}
                onClick={(event) => handleLinkClick(event, index, href)}
                onMouseEnter={() => setHoverIndex(index)}
                onMouseLeave={() => setHoverIndex(null)}
                onFocus={() => setHoverIndex(index)}
                onBlur={() => setHoverIndex(null)}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
        </div>
      </nav>
    </header>
  )
}
