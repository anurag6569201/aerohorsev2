import { Factory, Building2, ShieldCheck, Anchor, Radar } from 'lucide-react'
import type React from 'react'

export type LivingNetworkHotspot = {
  id: string
  label: string
  coordinates: [number, number]
  type: 'icon' | 'dot'
  Icon?: React.ElementType
}

export const LIVING_NETWORK_CAPTION =
  'A UNIFIED INTELLIGENCE LAYER CONNECTING PORTS, INDUSTRIES, CITIES, COASTLINES AND CRITICAL INFRASTRUCTURE.'

export const LIVING_NETWORK_HOTSPOTS: LivingNetworkHotspot[] = [
  // Icons in different states across India
  { id: 'ind', label: 'INDUSTRIES', coordinates: [71.5, 23.0], type: 'icon', Icon: Factory }, // Gujarat
  { id: 'ports', label: 'PORTS', coordinates: [73.5, 16.0], type: 'icon', Icon: Anchor }, // Maharashtra/Goa
  { id: 'cities', label: 'CITIES', coordinates: [78.0, 27.5], type: 'icon', Icon: Building2 }, // UP
  { id: 'safety', label: 'SAFETY', coordinates: [87.5, 23.5], type: 'icon', Icon: ShieldCheck }, // West Bengal
  { id: 'coast', label: 'COASTS', coordinates: [77.0, 10.0], type: 'icon', Icon: Radar }, // Kerala/TN

  // Internal City Dots (Major Indian Cities)
  { id: 'c1', label: 'Delhi', coordinates: [77.2, 28.6], type: 'dot' },
  { id: 'c2', label: 'Mumbai', coordinates: [72.8, 19.0], type: 'dot' },
  { id: 'c3', label: 'Bengaluru', coordinates: [77.5, 12.9], type: 'dot' },
  { id: 'c4', label: 'Kolkata', coordinates: [88.3, 22.5], type: 'dot' },
  { id: 'c5', label: 'Chennai', coordinates: [80.2, 13.0], type: 'dot' },
  { id: 'c6', label: 'Hyderabad', coordinates: [78.4, 17.3], type: 'dot' },
  { id: 'c7', label: 'Ahmedabad', coordinates: [72.5, 23.0], type: 'dot' },
  { id: 'c8', label: 'Pune', coordinates: [73.8, 18.5], type: 'dot' },
  { id: 'c9', label: 'Jaipur', coordinates: [75.7, 26.9], type: 'dot' },
  { id: 'c10', label: 'Lucknow', coordinates: [80.9, 26.8], type: 'dot' },
  { id: 'c11', label: 'Patna', coordinates: [85.1, 25.6], type: 'dot' },
  { id: 'c12', label: 'Bhopal', coordinates: [77.4, 23.2], type: 'dot' },
  { id: 'c13', label: 'Nagpur', coordinates: [79.0, 21.1], type: 'dot' },
  { id: 'c14', label: 'Visakhapatnam', coordinates: [83.2, 17.6], type: 'dot' },
  { id: 'c15', label: 'Kochi', coordinates: [76.2, 9.9], type: 'dot' },
]

export const LIVING_NETWORK_MAP_SRC = '/sections/world-map.png'

export type LivingNetworkConnection = {
  id: string
  from: string
  to: string
}

export const LIVING_NETWORK_CONNECTIONS: LivingNetworkConnection[] = [
  // Connect city dots to form a mesh
  { id: 'm1', from: 'c1', to: 'c9' },
  { id: 'm2', from: 'c1', to: 'c10' },
  { id: 'm3', from: 'c9', to: 'c7' },
  { id: 'm4', from: 'c7', to: 'c2' },
  { id: 'm5', from: 'c2', to: 'c8' },
  { id: 'm6', from: 'c8', to: 'c6' },
  { id: 'm7', from: 'c6', to: 'c3' },
  { id: 'm8', from: 'c3', to: 'c5' },
  { id: 'm9', from: 'c5', to: 'c14' },
  { id: 'm10', from: 'c14', to: 'c4' },
  { id: 'm11', from: 'c4', to: 'c11' },
  { id: 'm12', from: 'c11', to: 'c10' },
  { id: 'm13', from: 'c1', to: 'c12' },
  { id: 'm14', from: 'c12', to: 'c13' },
  { id: 'm15', from: 'c13', to: 'c6' },
  { id: 'm16', from: 'c7', to: 'c12' },
  { id: 'm17', from: 'c10', to: 'c12' },
  { id: 'm18', from: 'c13', to: 'c4' },
  { id: 'm19', from: 'c14', to: 'c6' },
  { id: 'm20', from: 'c8', to: 'c3' },
  { id: 'm21', from: 'c3', to: 'c15' },
  { id: 'm22', from: 'c5', to: 'c15' },
]
