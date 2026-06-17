export type LivingNetworkHotspot = {
  id: string
  label: string
  /** Horizontal position as percentage of map width */
  x: number
  /** Vertical position as percentage of map height */
  y: number
}

export const LIVING_NETWORK_CAPTION =
  'A continuously learning network connecting autonomous assets, command systems, and mission data into one adaptive intelligence layer for national-scale infrastructure.'

export const LIVING_NETWORK_HOTSPOTS: LivingNetworkHotspot[] = [
  { id: 'industrial-zones', label: 'Industrial Zones', x: 32, y: 38 },
  { id: 'ports-logistics', label: 'Ports & Logistics', x: 22, y: 58 },
  { id: 'smart-cities', label: 'Smart Cities', x: 48, y: 32 },
  { id: 'public-safety', label: 'Public Safety', x: 58, y: 48 },
  { id: 'coastlines', label: 'Coastlines', x: 72, y: 62 },
]

export const LIVING_NETWORK_MAP_SRC = '/sections/india-map.png'

export type LivingNetworkConnection = {
  id: string
  from: string
  to: string
}

export const LIVING_NETWORK_CONNECTIONS: LivingNetworkConnection[] = [
  { id: 'hub-industrial', from: 'smart-cities', to: 'industrial-zones' },
  { id: 'hub-public', from: 'smart-cities', to: 'public-safety' },
  { id: 'industrial-ports', from: 'industrial-zones', to: 'ports-logistics' },
  { id: 'public-coast', from: 'public-safety', to: 'coastlines' },
  { id: 'ports-coast', from: 'ports-logistics', to: 'coastlines' },
  { id: 'hub-ports', from: 'smart-cities', to: 'ports-logistics' },
]
