export type HardwareProduct = {
  id: string
  name: string
  tagline: string
  imageSrc: string
}

export const HARDWARE_PRODUCTS: HardwareProduct[] = [
  {
    id: 'delivery-drone',
    name: 'Delivery Drone',
    tagline: 'Autonomous last mile delivery at scale.',
    imageSrc: '/crousal_drones/delivery_drone.png',
  },
  {
    id: 'surveillance-drone',
    name: 'Surveillance Drone',
    tagline: 'Persistent aerial awareness.',
    imageSrc: '/crousal_drones/surviallance_drone.png',
  },
  {
    id: 'fixed-wing',
    name: 'Fixed Wing',
    tagline: 'Long-range autonomous flight.',
    imageSrc: '/crousal_drones/fixed_wing.png',
  },
  {
    id: 'beach-safety-drone',
    name: 'Beach Safety Drone',
    tagline: 'Coastal monitoring and response.',
    imageSrc: '/crousal_drones/beach_drone.png',
  },
  {
    id: 'delivery-pod',
    name: 'Delivery Pod',
    tagline: 'Ground-based autonomous logistics.',
    imageSrc: '/crousal_drones/delivery_pod.png',
  },
  {
    id: 'skydock',
    name: 'Skydock',
    tagline: 'Autonomous drone docking and charging.',
    imageSrc: '/crousal_drones/skydock.png',
  },
]
