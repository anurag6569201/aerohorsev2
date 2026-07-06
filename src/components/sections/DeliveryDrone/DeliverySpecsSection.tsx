import { useEffect, useRef } from 'react'
import { gsap } from '../../../lib/gsap'
import { scrubScrollTrigger } from '../../../lib/scrollTriggerDefaults'
import { useScrollEngine } from '../../../hooks/useScrollEngine'
import {
  BatteryCharging,
  Gauge,
  Package,
  RadioTower,
  Thermometer,
  Timer,
} from 'lucide-react'
import './DeliveryDrone.css'

const specs = [
  {
    label: 'Payload capacity',
    value: 'Up to 15 kg',
    detail: 'Locked, stabilized, and verified before takeoff.',
    meter: 86,
    icon: Package,
  },
  {
    label: 'Max range',
    value: '30 km',
    detail: 'Single-charge route planning with reserve logic.',
    meter: 78,
    icon: RadioTower,
  },
  {
    label: 'Max speed',
    value: '72 km/h',
    detail: 'Fast urban cruise with adaptive route throttling.',
    meter: 72,
    icon: Gauge,
  },
  {
    label: 'Flight time',
    value: 'Up to 45 min',
    detail: 'Mission endurance tuned for last-mile logistics.',
    meter: 82,
    icon: Timer,
  },
  {
    label: 'Operating altitude',
    value: '500 m AGL',
    detail: 'Designed for controlled low-altitude corridors.',
    meter: 68,
    icon: RadioTower,
  },
  {
    label: 'Operating temp.',
    value: '-20°C to 50°C',
    detail: 'Ready for tough conditions, day or night.',
    meter: 88,
    icon: Thermometer,
  },
]

const readiness = [
  { label: 'Battery swap', value: '<2 min', icon: BatteryCharging },
  { label: 'Route lock', value: 'AI verified', icon: RadioTower },
  { label: 'Cargo check', value: 'Tamper aware', icon: Package },
]

export default function DeliverySpecsSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const { lenis, isReady } = useScrollEngine()

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion || !isReady || !lenis) return

    const ctx = gsap.context(() => {
      const section = sectionRef.current
      if (!section) return
      const scrollEnd = 1000 // just enough for the reveal animations

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: `+=${scrollEnd}`,
          pin: true,
          anticipatePin: 1,
          ...scrubScrollTrigger(1.5),
        }
      })

      // Phase 1: Reveal Heading and Console
      tl.fromTo('.delivery-section-heading > *', 
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          stagger: 0.2,
          ease: 'power2.out'
        }, 0)
      
      tl.fromTo('.delivery-spec-console', 
        { opacity: 0, x: -30 },
        {
          opacity: 1,
          x: 0,
          duration: 1.2,
          ease: 'power3.out'
        }, 0.5)

      // Phase 2: Reveal Spec Cards
      tl.fromTo('.delivery-spec-card', 
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 1.2,
          stagger: 0.2,
          ease: 'power3.out'
        }, 1.0)
    }, sectionRef)

    return () => ctx.revert()
  }, [isReady, lenis])

  return (
    <section ref={sectionRef} className="delivery-specs" aria-labelledby="delivery-specs-title">
      <div className="delivery-specs__inner">
        <div className="delivery-section-heading">
          <p className="delivery-eyebrow">Technical specifications</p>
          <h2 id="delivery-specs-title" className="delivery-reveal">Engineered for dependable delivery windows.</h2>
          <span>
            The aircraft blends payload strength, range discipline, and weather resilience into one logistics
            platform.
          </span>
        </div>

        <div className="delivery-specs__layout">
          <div className="delivery-spec-console">
            <div className="delivery-spec-console__airframe" aria-hidden="true">
              <img src="./crousal_drones/delivery_drone.png" alt="delivery drone" />
            </div>

            <div className="delivery-readiness">
              {readiness.map((item) => {
                const ItemIcon = item.icon

                return (
                  <div key={item.label} className="delivery-readiness__item">
                    <ItemIcon size={20} />
                    <span>{item.label}</span>
                    <strong>{item.value}</strong>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="delivery-specs__grid">
            {specs.map((spec) => {
              const SpecIcon = spec.icon

              return (
                <article key={spec.label} className="delivery-spec-card">
                  <div className="delivery-spec-card__icon">
                    <SpecIcon size={24} strokeWidth={2.1} />
                  </div>
                  <span>{spec.label}</span>
                  <strong>{spec.value}</strong>
                  <p>{spec.detail}</p>
                  <div className="delivery-spec-card__meter" aria-hidden="true">
                    <span style={{ width: `${spec.meter}%` }} />
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
