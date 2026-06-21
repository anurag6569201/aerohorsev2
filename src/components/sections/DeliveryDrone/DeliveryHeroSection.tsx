import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import {
  ArrowRight,
  BatteryCharging,
  CloudRain,
  LockKeyhole,
  MapPin,
  Package,
  Route,
  ShieldCheck,
} from 'lucide-react'
import './DeliveryDrone.css'

const heroStats = [
  { label: 'Payload', value: '15 kg', detail: 'stabilized cargo bay' },
  { label: 'Range', value: '30 km', detail: 'single-charge route' },
  { label: 'Speed', value: '72 km/h', detail: 'urban cruise' },
  { label: 'Flight time', value: '45 min', detail: 'mission endurance' },
]

const trustSignals = [
  { label: 'Autonomous flight', icon: ShieldCheck },
  { label: 'All-weather ready', icon: CloudRain },
  { label: 'Fast charging', icon: BatteryCharging },
  { label: 'Encrypted data', icon: LockKeyhole },
]

export default function DeliveryHeroSection() {
  const containerRef = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  })

  const contentY = useTransform(scrollYProgress, [0, 1], ['0%', '10%'])
  const opacity = useTransform(scrollYProgress, [0, 0.72], [1, 0])

  return (
    <>
      <section ref={containerRef} className="delivery-hero" aria-labelledby="delivery-hero-title">
        <div className="delivery-hero__grid" aria-hidden="true" />

        <motion.div
          className="delivery-hero__inner"
          style={{ y: contentY, opacity }}
          initial={{ opacity: 0, y: 42 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="delivery-hero__copy">
            <div id="delivery-hero-title">
              <p className="hero-typography__line hero-typography__line--headline delivery-reveal">
                <span className="hero-typography__word hero-typography__word--outline">Delivery</span>
              </p>
              <p className="hero-typography__line hero-typography__line--headline delivery-reveal">
                <span className="hero-typography__word hero-typography__word--solid">Drone</span>
              </p>
            </div>
            <p className="delivery-kicker delivery-reveal">Smart. reliable. autonomous.</p>
            <p className="delivery-lede delivery-reveal">
              Built for future logistics: payloads move safely through complex airspace with AI navigation,
              precision drop control, encrypted telemetry, and rapid turnaround.
            </p>

            <div className="delivery-hero__actions" aria-label="Delivery drone actions">
              <a className="delivery-button delivery-button--primary" href="/contact">
                Request a demo
                <ArrowRight size={18} strokeWidth={2.4} />
              </a>
              <a className="delivery-button delivery-button--ghost" href="#delivery-missions">
                Explore missions
              </a>
            </div>
          </div>
        </motion.div>
      </section>

      <section className="delivery-flight-deck" aria-label="Delivery drone live system overview">
        <div className="delivery-flight-deck__inner">
          <div className="delivery-flight-deck__copy">
            <p className="delivery-eyebrow">Live delivery deck</p>
            <h2 className="delivery-reveal">Telemetry, cargo health, and route status stay readable at a glance.</h2>
          </div>

          <div className="delivery-hero__statbar" aria-label="Delivery drone key specifications">
            {heroStats.map((stat) => (
              <div key={stat.label} className="delivery-hero__stat">
                <span>{stat.label}</span>
                <strong>{stat.value}</strong>
                <small>{stat.detail}</small>
              </div>
            ))}
          </div>

          <motion.aside
            className="delivery-command-panel"
            aria-label="Live mission console preview"
            initial={{ opacity: 0, y: 36 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="delivery-command-panel__topline">
              <span>Mission console</span>
              <strong>Online</strong>
            </div>

            <div className="delivery-route-card" aria-hidden="true">
              <div className="delivery-route-card__map">
                <span className="delivery-route-card__node delivery-route-card__node--one" />
                <span className="delivery-route-card__node delivery-route-card__node--two" />
                <span className="delivery-route-card__node delivery-route-card__node--three" />
                <span className="delivery-route-card__path" />
                <MapPin className="delivery-route-card__pin" size={24} strokeWidth={2.2} />
              </div>
              <div className="delivery-route-card__content">
                <small>Active route</small>
                <strong>Hub A to Rooftop Pad 07</strong>
                <span>ETA 08:42 / secure corridor locked</span>
              </div>
            </div>

            <div className="delivery-command-panel__metrics">
              <div>
                <Package size={19} />
                <span>Payload</span>
                <strong>12.6 kg</strong>
              </div>
              <div>
                <Route size={19} />
                <span>Range left</span>
                <strong>18.4 km</strong>
              </div>
              <div>
                <BatteryCharging size={19} />
                <span>Charge</span>
                <strong>86%</strong>
              </div>
            </div>
          </motion.aside>

          <div className="delivery-trust-strip" aria-label="Core delivery drone capabilities">
            {trustSignals.map((signal) => {
              const SignalIcon = signal.icon

              return (
                <span key={signal.label} className="delivery-trust-strip__item">
                  <SignalIcon size={18} strokeWidth={2.2} />
                  {signal.label}
                </span>
              )
            })}
          </div>
        </div>
      </section>
    </>
  )
}
