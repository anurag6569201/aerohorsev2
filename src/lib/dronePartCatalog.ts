import type { Mesh } from 'three'
import { getMeshDisplayName, LENS_MATERIAL_NAME } from './droneMeshSelection'

export type DronePartCallout = {
  title: string
  description: string
}

const PART_CATALOG: Record<string, DronePartCallout> = {
  'Material.001': {
    title: 'Brushless Motors',
    description: 'High-efficiency motors for maximum power and stability.',
  },
  'Material.002': {
    title: 'Propellers',
    description: 'Precision-balanced blades for smooth, responsive thrust.',
  },
  'Material.004': {
    title: 'LED Status Ring',
    description: 'Visual flight-state indicators around the airframe.',
  },
  'Material.005': {
    title: 'Carbon Fiber Arms',
    description: 'Lightweight structural arms for rigidity and flight stability.',
  },
  'Material.006': {
    title: 'Top Vent',
    description: 'Thermal venting to keep core systems cool in flight.',
  },
  'Material.007': {
    title: 'Lens Housing',
    description: 'Protective optics enclosure for the imaging payload.',
  },
  'Material.008': {
    title: 'Landing Gear',
    description: 'Impact-absorbing supports for stable takeoff and landing.',
  },
  [LENS_MATERIAL_NAME]: {
    title: '4K Camera & Gimbal',
    description: 'Stabilized imaging payload for cinematic aerial capture.',
  },
  'Material.010': {
    title: 'Obstacle Sensors',
    description: 'Perimeter sensing for safer autonomous navigation.',
  },
  'Material.011': {
    title: 'Frame Shell',
    description: 'Aerodynamic outer shell protecting internal avionics.',
  },
  'Material.012': {
    title: 'Power Module',
    description: 'Integrated power distribution for flight electronics.',
  },
  'Material.013': {
    title: 'Avionics Bay',
    description: 'Central housing for flight control and telemetry systems.',
  },
  'Material.014': {
    title: 'Antenna Array',
    description: 'Long-range command and telemetry link hardware.',
  },
  'Material.015': {
    title: 'Rotor Hub',
    description: 'Motor mount assembly connecting arms to propulsion.',
  },
  'Material.016': {
    title: 'Gimbal Mount',
    description: 'Vibration-isolated platform for steady camera footage.',
  },
}

export function getMeshCalloutInfo(mesh: Mesh): DronePartCallout {
  const material = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material
  const materialName = material && 'name' in material ? material.name : undefined

  if (materialName && PART_CATALOG[materialName]) {
    return PART_CATALOG[materialName]
  }

  return {
    title: getMeshDisplayName(mesh).replace(/\./g, ' ').toUpperCase(),
    description: 'Selected drone component.',
  }
}
