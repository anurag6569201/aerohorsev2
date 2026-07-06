import { useEffect, useRef, useMemo, useState, type CSSProperties, type FormEvent } from 'react'
import { gsap } from '../../../lib/gsap'
import { scrubScrollTrigger } from '../../../lib/scrollTriggerDefaults'
import { useScrollEngine } from '../../../hooks/useScrollEngine'
import {
  BatteryCharging,
  Boxes,
  CloudRain,
  Cross,
  Factory,
  Headphones,
  LockKeyhole,
  Navigation,
  Package,
  ShieldCheck,
  ShoppingCart,
  Zap,
} from 'lucide-react'
import './DeliveryDrone.css'

const capabilities = [
  {
    title: 'Autonomous flight',
    desc: 'AI-powered navigation and obstacle avoidance for safe, reliable routes.',
    icon: ShieldCheck,
  },
  {
    title: 'High payload capacity',
    desc: 'Designed to carry up to 15 kg with stability and precision.',
    icon: Package,
  },
  {
    title: 'Long range',
    desc: 'Up to 30 km range on a single charge with smart reserve planning.',
    icon: Navigation,
  },
  {
    title: 'All-weather ready',
    desc: 'Built to perform in tough conditions across day and night operations.',
    icon: CloudRain,
  },
  {
    title: 'Fast charging',
    desc: 'Rapid charge and hot-swap workflows keep the aircraft moving.',
    icon: Zap,
  },
  {
    title: 'Secure operations',
    desc: 'Encrypted telemetry and payload-lock verification protect each mission.',
    icon: LockKeyhole,
  },
]

const missions = [
  {
    title: 'E-commerce',
    tag: 'Last-mile delivery',
    desc: 'Fast and efficient parcel delivery across dense urban routes.',
    icon: ShoppingCart,
    color: '#2bb6ff',
    stats: ['15 kg payload', '30 km route', '45 min window'],
  },
  {
    title: 'Medical supplies',
    tag: 'Time-critical',
    desc: 'Priority delivery for diagnostics, blood samples, medicines, and essentials.',
    icon: Cross,
    color: '#39e6c1',
    stats: ['Secure pod', 'Live ETA', 'Priority corridor'],
  },
  {
    title: 'Industrial logistics',
    tag: 'Remote worksite',
    desc: 'Transport parts, tools, and inspection kits to difficult terrain.',
    icon: Factory,
    color: '#ffb84d',
    stats: ['Rugged bay', '500 m AGL', 'Weather ready'],
  },
  {
    title: 'Disaster response',
    tag: 'Rapid support',
    desc: 'Deliver aid and supplies when roads, bridges, or comms are compromised.',
    icon: Boxes,
    color: '#ff6b6b',
    stats: ['Rapid launch', 'Relief payload', 'Night capable'],
  },
]

export default function DeliveryFeaturesSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const [activeMission, setActiveMission] = useState(0)
  const [payload, setPayload] = useState(9)
  const mission = missions[activeMission]

  const handlePayloadChange = (event: FormEvent<HTMLInputElement>) => {
    setPayload(Number(event.currentTarget.value))
  }

  const planner = useMemo(() => {
    const estimatedRange = Math.max(18, Math.round(34 - payload * 0.34))
    const estimatedFlight = Math.max(30, Math.round(50 - payload * 0.46))
    const chargeReserve = Math.max(22, Math.round(92 - payload * 2.3))

    return { estimatedRange, estimatedFlight, chargeReserve }
  }, [payload])

  const { lenis, isReady } = useScrollEngine()

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion || !isReady || !lenis) return

    const ctx = gsap.context(() => {
      const section = sectionRef.current
      if (!section) return

      const scrollEnd = 1200 // just enough for the reveal animations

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

      // Phase 1: Reveal Heading and Mission Lab
      tl.fromTo('.delivery-section-heading > *', 
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          stagger: 0.2,
          ease: 'power2.out'
        }, 0)
      
      tl.fromTo('.delivery-mission-lab', 
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: 'power2.out'
        }, 0.5)

      // Phase 2: Reveal Bottom Elements
      tl.fromTo('.delivery-planner', 
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: 'power2.out'
        }, 1.0)

      tl.fromTo('.delivery-capability-card', 
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 1.2,
          stagger: 0.15,
          ease: 'power3.out'
        }, 1.4)

    }, sectionRef)

    return () => ctx.revert()
  }, [isReady, lenis])

  const MissionIcon = mission.icon

  return (
    <section ref={sectionRef} style={{paddingBottom:'1rem'}} id="delivery-missions" className="delivery-features" aria-labelledby="delivery-missions-title">
      <div className="delivery-features__inner">
        <div className="delivery-section-heading delivery-section-heading--split">
          <div>
            <p className="delivery-eyebrow">Built for every mission</p>
            <h2 id="delivery-missions-title" className="delivery-reveal">Switch payloads. Keep the route intelligent.</h2>
          </div>
          <p>
            Choose a mission profile below and the interface adapts the route, cargo logic, and operational emphasis.
          </p>
        </div>

        <div className="delivery-mission-lab">
          <div className="delivery-mission-tabs" role="tablist" aria-label="Delivery drone mission profiles">
            {missions.map((item, index) => {
              const ItemIcon = item.icon
              const selected = index === activeMission

              return (
                <button
                  key={item.title}
                  className={`delivery-mission-tab${selected ? ' delivery-mission-tab--active' : ''}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  style={{ '--tab-color': item.color } as CSSProperties}
                  onClick={() => setActiveMission(index)}
                >
                  <ItemIcon size={22} strokeWidth={2.1} />
                  <span>{item.title}</span>
                  <small>{item.tag}</small>
                </button>
              )
            })}
          </div>

          <div
            key={mission.title}
            className="delivery-mission-display"
          >
            <div className="delivery-mission-display__content">
              <p style={{marginTop:'0px'}} className="delivery-eyebrow">{mission.tag}</p>
              <h3>{mission.title}</h3>
              <p>{mission.desc}</p>
              <div className="delivery-mission-display__stats">
                {mission.stats.map((stat) => (
                  <span key={stat}>{stat}</span>
                ))}
              </div>
            </div>

            <div className="delivery-mission-display__visual" style={{ '--mission-accent': mission.color } as CSSProperties} aria-hidden="true">
              <div className="delivery-mission-display__beacon">
                <MissionIcon size={48} strokeWidth={1.5} />
              </div>
              <div className="delivery-mission-display__ring delivery-mission-display__ring--1" />
              <div className="delivery-mission-display__ring delivery-mission-display__ring--2" />
              <span className="delivery-mission-display__status">LINK SECURE</span>
            </div>
          </div>
        </div>

        <div className="delivery-planner" aria-label="Interactive payload planner">
          <div className="delivery-planner__copy">
            <p className="delivery-eyebrow">Interactive payload planner</p>
            <h3 className="delivery-reveal" style={{width:'100%'}}>Load the cargo bay and watch the route envelope update.</h3>
            <label htmlFor="delivery-payload">Payload weight: {payload} kg</label>
            <input
              id="delivery-payload"
              type="range"
              min="1"
              max="15"
              value={payload}
              onInput={handlePayloadChange}
              onChange={handlePayloadChange}
            />
          </div>

          <div className="delivery-planner__results">
            <div>
              <span>Estimated range</span>
              <strong>{planner.estimatedRange} km</strong>
            </div>
            <div>
              <span>Flight window</span>
              <strong>{planner.estimatedFlight} min</strong>
            </div>
            <div>
              <span>Charge reserve</span>
              <strong>{planner.chargeReserve}%</strong>
            </div>
          </div>
        </div>

        <div className="delivery-capability-grid">
          {capabilities.map((feature) => {
            const FeatureIcon = feature.icon

            return (
              <article
                key={feature.title}
                className="delivery-capability-card"
              >
                <FeatureIcon size={28} strokeWidth={1.9} />
                <h3>{feature.title}</h3>
                <p>{feature.desc}</p>
              </article>
            )
          })}
        </div>

        <div className="delivery-support-band" style={{borderBottom:'none'}}>
          <div>
            <BatteryCharging size={26} />
            <span>Designed and engineered by Aerohorse</span>
          </div>
          <div>
            <LockKeyhole size={26} />
            <span>Secure and encrypted data intelligence</span>
          </div>
          <div>
            <Headphones size={26} />
            <span>Support and maintenance around the clock</span>
          </div>
        </div>
      </div>
    </section>
  )
}
