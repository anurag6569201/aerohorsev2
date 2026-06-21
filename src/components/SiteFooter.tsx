import { Link } from 'react-router-dom'
import { SECTIONS } from '../content/sections'
import './SiteFooter.css'

const SOCIAL_LINKS = [
  { label: 'LinkedIn', href: 'https://linkedin.com' },
  { label: 'X', href: 'https://x.com' },
  { label: 'YouTube', href: 'https://youtube.com' },
] as const

export default function SiteFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className="site-footer" id={SECTIONS.footer.id}>
      <div className="site-footer__inner">
        <Link className="site-footer__brand" to="/" aria-label="Aerohorse Technologies home">
          <img className="site-footer__logo" src="/navbar_logo.png" alt="" loading="lazy" decoding="async" />
        </Link>

        <div className="site-footer__center">
          <p className="site-footer__tagline">
            Building India&apos;s autonomous infrastructure layer.
          </p>
          <Link className="site-footer__cta" to={SECTIONS.contact.href}>
            Get in Touch
          </Link>
        </div>

        <div className="site-footer__end" id={SECTIONS.contact.id}>
          <p className="site-footer__copyright">
            &copy; {year} Aerohorse Technologies. All rights reserved.
          </p>

          <nav className="site-footer__social" aria-label="Social links">
            <ul className="site-footer__social-list">
              {SOCIAL_LINKS.map(({ label, href }) => (
                <li key={label}>
                  <a
                    className="site-footer__social-link"
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  )
}
