export type SectionDefinition = {
  id: string
  href: string
  number: string
  shortLabel: string
  navLabel: string
}

export const SECTIONS = {
  hero: {
    id: 'hero',
    href: '#hero',
    number: '01',
    shortLabel: 'Hero',
    navLabel: 'Hero',
  },
  infraAwakens: {
    id: 'infra-awakens',
    href: '#infra-awakens',
    number: '02',
    shortLabel: 'Infra Awakens',
    navLabel: 'Infrastructure',
  },
  livingNetwork: {
    id: 'living-network',
    href: '#living-network',
    number: '03',
    shortLabel: 'Living Network',
    navLabel: 'Network',
  },
  commandLayer: {
    id: 'command-layer',
    href: '#command-layer',
    number: '04',
    shortLabel: 'Command Layer',
    navLabel: 'Command',
  },
  hardwareEcosystem: {
    id: 'hardware-ecosystem',
    href: '#hardware-ecosystem',
    number: '05',
    shortLabel: 'Hardware',
    navLabel: 'Hardware',
  },
  oneEcosystem: {
    id: 'one-ecosystem',
    href: '#one-ecosystem',
    number: '06',
    shortLabel: 'One Ecosystem',
    navLabel: 'Ecosystem',
  },
  industries: {
    id: 'industries',
    href: '#industries',
    number: '07',
    shortLabel: 'Industries',
    navLabel: 'Industries',
  },
  vision: {
    id: 'vision',
    href: '#vision',
    number: '08',
    shortLabel: 'Vision',
    navLabel: 'Vision',
  },
  footer: {
    id: 'footer',
    href: '#footer',
    number: '09',
    shortLabel: 'Footer',
    navLabel: 'Footer',
  },
  contact: {
    id: 'contact',
    href: '#contact',
    number: '09',
    shortLabel: 'Contact',
    navLabel: 'Contact',
  },
} as const satisfies Record<string, SectionDefinition>

export type SectionKey = keyof typeof SECTIONS

/** Sections shown in the side nav rail (excludes hero). */
export const NAV_RAIL_SECTIONS: SectionDefinition[] = [
  SECTIONS.infraAwakens,
  SECTIONS.livingNetwork,
  SECTIONS.commandLayer,
  SECTIONS.hardwareEcosystem,
  SECTIONS.oneEcosystem,
  SECTIONS.industries,
  SECTIONS.vision,
]
