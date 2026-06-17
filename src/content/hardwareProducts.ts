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
    imageSrc: '/sections/hardware/delivery-drone.png',
  },
  {
    id: 'surveillance-drone',
    name: 'Surveillance Drone',
    tagline: 'Persistent aerial awareness.',
    imageSrc: '/sections/hardware/surveillance-drone.png',
  },
  {
    id: 'fixed-wing',
    name: 'Fixed Wing',
    tagline: 'Long-range autonomous flight.',
    imageSrc: '/sections/hardware/fixed-wing.png',
  },
  {
    id: 'beach-safety-drone',
    name: 'Beach Safety Drone',
    tagline: 'Coastal monitoring and response.',
    imageSrc: '/sections/hardware/beach-safety-drone.png',
  },
  {
    id: 'delivery-pod',
    name: 'Delivery Pod',
    tagline: 'Ground-based autonomous logistics.',
    imageSrc: '/sections/hardware/delivery-pod.png',
  },
  {
    id: 'skydock',
    name: 'Skydock',
    tagline: 'Autonomous drone docking and charging.',
    imageSrc: '/sections/hardware/skydock.png',
  },
]
