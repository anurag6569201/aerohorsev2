export type IndustryIcon = 'ports' | 'industry' | 'public-safety' | 'coastline' | 'smart-cities'

export type IndustryPanel = {
  id: string
  title: string
  description: string
  icon: IndustryIcon
}

export const INDUSTRY_PANELS: IndustryPanel[] = [
  {
    id: 'ports',
    title: 'Ports',
    description: 'Autonomous logistics and surveillance across maritime gateways.',
    icon: 'ports',
  },
  {
    id: 'industry',
    title: 'Industry',
    description: 'Industrial zone monitoring, inspection, and last-mile delivery.',
    icon: 'industry',
  },
  {
    id: 'public-safety',
    title: 'Public Safety',
    description: 'Rapid aerial response and persistent urban awareness.',
    icon: 'public-safety',
  },
  {
    id: 'coastline',
    title: 'Coastline',
    description: 'Coastal patrol, beach safety, and shoreline infrastructure.',
    icon: 'coastline',
  },
  {
    id: 'smart-cities',
    title: 'Smart Cities',
    description: 'Integrated autonomous systems for connected urban environments.',
    icon: 'smart-cities',
  },
]
