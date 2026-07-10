import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import {
  Activity,
  ArrowRight,
  BatteryCharging,
  CheckCircle2,
  Compass,
  Cpu,
  Eye,
  Gauge,
  LifeBuoy,
  LockKeyhole,
  Navigation,
  Package,
  Plane,
  RadioTower,
  Route,
  Satellite,
  ShieldCheck,
  Truck,
  Waves,
  Zap,
} from 'lucide-react'
import LandingNavbar from '../LandingNavbar'
import MissionRouteMap, { type MissionRouteMapProps } from '../MissionRouteMap'
import SiteFooter from '../SiteFooter'
import ScrollEngineProvider from '../../scroll/ScrollEngineProvider'
import { PRODUCT_PAGES, type ProductPageContent, type ProductPageId } from '../../content/productPages'
import { gsap } from '../../lib/gsap'
import './HardwareProductPage.css'

/** Mission-route data shown in each product's command console. */
const CONSOLE_ROUTES: Record<ProductPageId, MissionRouteMapProps> = {
  'surveillance-drone': {
    origin: 'Base',
    waypoint: 'Patrol WP-2',
    target: 'Alert zone',
    legOne: '2.1 km · swept',
    legTwo: '1.4 km · enroute',
    status: 'Live patrol',
  },
  'fixed-wing': {
    origin: 'Airstrip',
    waypoint: 'Survey grid',
    target: 'Corridor end',
    legOne: '18 km · mapped',
    legTwo: '24 km · enroute',
    status: 'Survey track',
  },
  'beach-safety-drone': {
    origin: 'Tower',
    waypoint: 'Buoy line',
    target: 'Swimmer',
    legOne: '350 m · scanned',
    legTwo: '120 m · enroute',
    status: 'Rescue run',
  },
  'delivery-pod': {
    origin: 'Hub',
    waypoint: 'Street node',
    target: 'Doorstep',
    legOne: '1.2 km · rolled',
    legTwo: '0.6 km · enroute',
    status: 'Street route',
  },
  skydock: {
    origin: 'Approach',
    waypoint: 'Dock + charge',
    target: 'Relaunch',
    legOne: 'Landed · synced',
    legTwo: 'Charging · 82%',
    status: 'Turnaround',
  },
}

const themeIcons = {
  watchtower: [Eye, ShieldCheck, RadioTower],
  atlas: [Plane, Compass, Satellite],
  rescue: [Waves, LifeBuoy, Navigation],
  pod: [Truck, Package, Route],
  dock: [BatteryCharging, Zap, Cpu],
} as const

type HardwareProductPageProps = {
  productId: ProductPageId
}

export default function HardwareProductPage({ productId }: HardwareProductPageProps) {
  const product = PRODUCT_PAGES[productId]

  return (
    <ScrollEngineProvider>
      <HardwareProductPageContent product={product} />
    </ScrollEngineProvider>
  )
}

function HardwareProductPageContent({ product }: { product: ProductPageContent }) {
  const pageRef = useRef<HTMLDivElement>(null)
  const heroRef = useRef<HTMLElement>(null)
  const [activeMode, setActiveMode] = useState(0)
  const [missionLoad, setMissionLoad] = useState(62)

  const icons = themeIcons[product.theme]
  const PrimaryIcon = icons[0]
  const SecondaryIcon = icons[1]
  const TertiaryIcon = icons[2]
  const active = product.modes[activeMode]

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })

  const heroImageY = useTransform(scrollYProgress, [0, 1], ['0%', '18%'])
  const productRotate = useTransform(scrollYProgress, [0, 1], [0, -10])
  const productScale = useTransform(scrollYProgress, [0, 1], [1, 1.14])
  const titleY = useTransform(scrollYProgress, [0, 1], ['0%', '24%'])

  const readiness = useMemo(() => {
    const efficiency = Math.max(34, Math.round(98 - missionLoad * 0.34))
    const coverage = Math.round(28 + missionLoad * 0.9)
    const reserve = Math.max(18, Math.round(90 - missionLoad * 0.52))

    return { efficiency, coverage, reserve }
  }, [missionLoad])

  useEffect(() => {
    const root = pageRef.current
    if (!root) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const elements = Array.from(root.querySelectorAll<HTMLElement>('.product-reveal'))
    const revealed = { opacity: 1, y: 0, filter: 'blur(0px)' }
    const hidden = { opacity: 0, y: 34, filter: 'blur(10px)' }

    const ctx = gsap.context(() => {
      gsap.set(elements, prefersReducedMotion ? revealed : hidden)
      gsap.to('.hardware-product-page__signal', {
        backgroundPosition: '220px 0',
        duration: 5,
        repeat: -1,
        ease: 'none',
      })
    }, root)

    // Native IntersectionObserver drives the reveals so visibility never depends
    // on ScrollTrigger refresh timing, the Lenis proxy, or HMR state — which is
    // what previously left sections stranded invisible.
    if (prefersReducedMotion) {
      return () => ctx.revert()
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          gsap.to(entry.target, {
            ...revealed,
            duration: 0.9,
            ease: 'power3.out',
            overwrite: 'auto',
          })
          observer.unobserve(entry.target)
        })
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    )

    elements.forEach((element) => observer.observe(element))

    return () => {
      observer.disconnect()
      ctx.revert()
    }
  }, [product.id])

  return (
    <div
      ref={pageRef}
      className={`page page--ready hardware-product-page hardware-product-page--${product.theme}`}
      style={
        {
          '--product-accent': product.accent,
          '--product-accent-alt': product.accentAlt,
        } as CSSProperties
      }
    >
      <LandingNavbar visible={true} />

      <main>
        <section ref={heroRef} className="hardware-product-hero" aria-labelledby={`${product.id}-title`}>
          <motion.div className="hardware-product-hero__ambient" style={{ y: heroImageY }} aria-hidden="true" />
          <div className="hardware-product-page__signal" aria-hidden="true" />

          <div className="hardware-product-hero__inner">
            <motion.div
              className="hardware-product-hero__copy"
              style={{ y: titleY }}
              initial={{ opacity: 0, y: 36 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            >
              <p className="hardware-product-eyebrow">{product.eyebrow}</p>
              <h1 id={`${product.id}-title`} className="hardware-product-title">
                <span>{product.title}</span>
                <strong>{product.solidTitle}</strong>
              </h1>
              <p className="hardware-product-kicker">{product.kicker}</p>
              <p className="hardware-product-lede">{product.lede}</p>
              <div className="hardware-product-hero__actions">
                <a className="hardware-product-button hardware-product-button--primary" href="/contact">
                  Build this system
                  <ArrowRight size={18} strokeWidth={2.4} />
                </a>
                <a className="hardware-product-button hardware-product-button--ghost" href="#mission-lab">
                  Explore controls
                </a>
              </div>
            </motion.div>

            <motion.div
              className="hardware-product-hero__stage"
              style={{ rotate: productRotate, scale: productScale }}
              initial={{ opacity: 0, x: 60 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="hardware-product-hero__orbit" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <img src={product.imageSrc} alt="" className="hardware-product-hero__image" />
              <div className="hardware-product-hero__hud hardware-product-hero__hud--one">
                <PrimaryIcon size={20} />
                <span>{product.consoleStatus}</span>
              </div>
              <div className="hardware-product-hero__hud hardware-product-hero__hud--two">
                <SecondaryIcon size={20} />
                <span>{product.stats[0].value}</span>
              </div>
            </motion.div>
          </div>

          <div className="hardware-product-statbar" aria-label={`${product.title} ${product.solidTitle} key metrics`}>
            {product.stats.map((stat) => (
              <div key={stat.label} className="hardware-product-stat">
                <span>{stat.label}</span>
                <strong>{stat.value}</strong>
                <small>{stat.detail}</small>
              </div>
            ))}
          </div>
        </section>

        <section className="hardware-product-command product-reveal" aria-label={`${product.title} command interface`}>
          <div className="hardware-product-command__copy">
            <p className="hardware-product-eyebrow">Mission layer</p>
            <h2>{product.promise}</h2>
          </div>

          <div className="hardware-product-console">
            <div className="hardware-product-console__header">
              <span>{product.consoleTitle}</span>
              <strong>{product.consoleStatus}</strong>
            </div>
            <div className="hardware-product-console__visual" aria-hidden="true">
              <div className="hardware-product-console__map">
                <MissionRouteMap {...CONSOLE_ROUTES[product.id as ProductPageId]} />
              </div>
            </div>
            <div className="hardware-product-console__metrics">
              {product.stats.slice(0, 3).map((metric) => (
                <div key={metric.label}>
                  <span>{metric.label}</span>
                  <strong>{metric.value}</strong>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="mission-lab" className="hardware-product-lab" aria-labelledby={`${product.id}-lab-title`}>
          <div className="hardware-product-section-heading">
            <p className="hardware-product-eyebrow">Interactive mission lab</p>
            <h2 id={`${product.id}-lab-title`} className="product-reveal">
              Change the operating mode and the interface reconfigures around the job.
            </h2>
          </div>

          <div className="hardware-product-lab__layout">
            <div className="hardware-product-tabs" role="tablist" aria-label={`${product.title} operating modes`}>
              {product.modes.map((mode, index) => {
                const selected = index === activeMode

                return (
                  <button
                    key={mode.label}
                    className={`hardware-product-tab${selected ? ' hardware-product-tab--active' : ''}`}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveMode(index)}
                  >
                    <span>{mode.label}</span>
                    <small>{mode.eyebrow}</small>
                  </button>
                )
              })}
            </div>

            <motion.article
              key={active.label}
              className="hardware-product-mode"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.38 }}
            >
              <div className="hardware-product-mode__visual" aria-hidden="true">
                <PrimaryIcon size={58} strokeWidth={1.5} />
                <span className="hardware-product-mode__ring hardware-product-mode__ring--one" />
                <span className="hardware-product-mode__ring hardware-product-mode__ring--two" />
                <span className="hardware-product-mode__beam" />
              </div>
              <div className="hardware-product-mode__content">
                <p className="hardware-product-eyebrow">{active.eyebrow}</p>
                <h3>{active.title}</h3>
                <p>{active.body}</p>
                <div className="hardware-product-mode__telemetry">
                  {active.telemetry.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </div>
              </div>
            </motion.article>
          </div>
        </section>

        <section className="hardware-product-control product-reveal" aria-label="Mission intensity control">
          <div className="hardware-product-control__copy">
            <p className="hardware-product-eyebrow">Live envelope</p>
            <h2>Push mission intensity and watch the readiness model rebalance.</h2>
            <label htmlFor={`${product.id}-load`}>Mission intensity: {missionLoad}%</label>
            <input
              id={`${product.id}-load`}
              type="range"
              min="20"
              max="95"
              value={missionLoad}
              onInput={(event) => setMissionLoad(Number(event.currentTarget.value))}
              onChange={(event) => setMissionLoad(Number(event.currentTarget.value))}
            />
          </div>
          <div className="hardware-product-control__rings">
            <MetricRing label="Efficiency" value={readiness.efficiency} icon={<Gauge size={22} />} />
            <MetricRing label="Coverage" value={readiness.coverage} icon={<Activity size={22} />} />
            <MetricRing label="Reserve" value={readiness.reserve} icon={<LockKeyhole size={22} />} />
          </div>
        </section>

        <section className="hardware-product-capabilities" aria-label="Product capabilities">
          {product.capabilities.map((capability, index) => {
            const Icon = icons[index % icons.length]

            return (
              <motion.article
                key={capability.label}
                className="hardware-product-capability"
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.5, delay: index * 0.05 }}
              >
                <Icon size={28} strokeWidth={1.9} />
                <span>{capability.label}</span>
                <strong>{capability.value}</strong>
                <p>{capability.detail}</p>
              </motion.article>
            )
          })}
        </section>

        <section className="hardware-product-workflow" aria-labelledby={`${product.id}-workflow-title`}>
          <div className="hardware-product-section-heading hardware-product-section-heading--center">
            <p className="hardware-product-eyebrow">Operational flow</p>
            <h2 id={`${product.id}-workflow-title`} className="product-reveal">
              Built as a system, not a standalone gadget.
            </h2>
          </div>
          <div className="hardware-product-workflow__steps">
            {product.workflow.map((step, index) => (
              <div key={step.label} className="hardware-product-workflow__step product-reveal">
                <CheckCircle2 size={22} />
                <span>0{index + 1} / {step.label}</span>
                <strong>{step.value}</strong>
                <p>{step.detail}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="hardware-product-cta product-reveal">
          <TertiaryIcon size={30} strokeWidth={1.8} />
          <h2>Ready to design the operating envelope?</h2>
          <p>
            Aerohorse can map the aircraft, ground systems, docks, and command layer around your exact site.
          </p>
          <a className="hardware-product-button hardware-product-button--primary" href="/contact">
            Talk to Aerohorse
            <ArrowRight size={18} strokeWidth={2.4} />
          </a>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}

function MetricRing({ label, value, icon }: { label: string; value: number; icon: ReactNode }) {
  return (
    <div className="hardware-product-ring" style={{ '--ring-value': `${value * 3.6}deg` } as CSSProperties}>
      <div className="hardware-product-ring__dial">
        {icon}
        <strong>{value}%</strong>
      </div>
      <span>{label}</span>
    </div>
  )
}
