import type { ReactNode } from 'react'
import type { SectionDefinition } from '../../content/sections'
import './SectionShell.css'

type SectionShellProps = {
  section: SectionDefinition
  children: ReactNode
  className?: string
  variant?: 'default' | 'dark' | 'purple' | 'blue'
  minHeight?: boolean
}

export default function SectionShell({
  section,
  children,
  className = '',
  variant = 'default',
  minHeight = true,
}: SectionShellProps) {
  return (
    <section
      id={section.id}
      className={`section-shell section-shell--${variant}${minHeight ? ' section-shell--full' : ''}${className ? ` ${className}` : ''}`}
      aria-label={section.shortLabel}
      data-section={section.number}
    >
      <div className="section-shell__gradient" aria-hidden="true" />
      <div className="section-shell__inner">{children}</div>
    </section>
  )
}
