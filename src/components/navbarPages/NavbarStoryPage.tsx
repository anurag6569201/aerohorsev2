import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  Factory,
  Map,
  Network,
  RadioTower,
  ShieldCheck,
  Sparkles,
  Users,
  Waves,
} from 'lucide-react'
import LandingNavbar from '../LandingNavbar'
import SiteFooter from '../SiteFooter'
import ScrollEngineProvider from '../../scroll/ScrollEngineProvider'
import { gsap } from '../../lib/gsap'
import './NavbarStoryPage.css'

type StoryPageId = 'industries' | 'company' | 'careers'

type StoryCard = {
  title: string
  body: string
  metric: string
  image?: string
}

type StoryPageContent = {
  id: StoryPageId
  eyebrow: string
  title: string
  highlight: string
  lede: string
  accent: string
  accentAlt: string
  heroImage: string
  cards: StoryCard[]
  beats: StoryCard[]
  cta: string
}

const storyPages: Record<StoryPageId, StoryPageContent> = {
  industries: {
    id: 'industries',
    eyebrow: 'Aerohorse Industries',
    title: 'Autonomy for real-world',
    highlight: 'operations',
    lede:
      'Aerohorse turns aerial robotics, ground delivery, docks, and command software into deployable infrastructure for cities, ports, coastlines, campuses, and industrial teams.',
    accent: '#3dd6ff',
    accentAlt: '#68ffbd',
    heroImage: '/industry/industry.png',
    cards: [
      { title: 'Public safety', body: 'Rapid situational awareness for security, incident response, and crowd coordination.', metric: 'Live eyes in minutes', image: '/industry/public_safety.png' },
      { title: 'Ports and logistics', body: 'Autonomous inspection, parcel movement, and perimeter intelligence across high-throughput sites.', metric: 'Fewer blind zones', image: '/industry/ports.png' },
      { title: 'Coastal operations', body: 'Beach safety, coastline monitoring, and rescue support for high-risk shorelines.', metric: 'Faster rescue path', image: '/industry/costline.png' },
      { title: 'Smart cities', body: 'Drone docks, delivery pods, and command-layer workflows for dense urban services.', metric: 'Connected city layer', image: '/industry/smart_city.png' },
    ],
    beats: [
      { title: 'Map the site', body: 'We model corridors, handoff points, airspace, people flow, and operating restrictions.', metric: '01' },
      { title: 'Fit the fleet', body: 'Hardware is selected around routes, payloads, endurance, charging, and incident demand.', metric: '02' },
      { title: 'Run the layer', body: 'Command software keeps missions, alerts, approvals, and maintenance visible.', metric: '03' },
    ],
    cta: 'Design an industry deployment',
  },
  company: {
    id: 'company',
    eyebrow: 'Company',
    title: 'Building India’s autonomous',
    highlight: 'infrastructure layer',
    lede:
      'We build the hardware and intelligence layer that lets robots operate safely across messy, physical environments where reliability matters.',
    accent: '#77e0ff',
    accentAlt: '#b58cff',
    heroImage: '/ecosystem.png',
    cards: [
      { title: 'Hardware-first thinking', body: 'Aircraft, pods, docks, and payloads are engineered as one operating system.', metric: 'Integrated stack' },
      { title: 'Command intelligence', body: 'Operators get readable mission control, route state, maintenance, and exceptions.', metric: 'Human in command' },
      { title: 'Field reliability', body: 'Systems are shaped around weather, charging, service access, and real deployment rhythm.', metric: 'Built for uptime' },
    ],
    beats: [
      { title: 'Autonomous infrastructure', body: 'A fleet layer for delivery, security, mapping, rescue, and operations.', metric: 'Mission' },
      { title: 'Made for India', body: 'Designed around density, terrain, monsoon realities, and local operating constraints.', metric: 'Context' },
      { title: 'Scalable trust', body: 'Encrypted data, clear approvals, audit trails, and operational visibility.', metric: 'Trust' },
    ],
    cta: 'Meet the platform',
  },
  careers: {
    id: 'careers',
    eyebrow: 'Careers',
    title: 'Come build machines that',
    highlight: 'move the world',
    lede:
      'Join a team where robotics, software, design, field operations, and manufacturing meet. The work is demanding, physical, and unusually fun when the system takes flight.',
    accent: '#a7ff6a',
    accentAlt: '#3dd6ff',
    heroImage: '/cmd_layer.png',
    cards: [
      { title: 'Autonomy engineering', body: 'Perception, planning, controls, simulation, testing, and edge deployment.', metric: 'Robotics' },
      { title: 'Product and design', body: 'Make complex operational tools feel legible, fast, and calm under pressure.', metric: 'UX systems' },
      { title: 'Manufacturing and field ops', body: 'Prototype, assemble, validate, launch, recover, repair, and improve hardware.', metric: 'Hands-on' },
      { title: 'Growth and partnerships', body: 'Turn real operational problems into deployments with measurable outcomes.', metric: 'Deployment' },
    ],
    beats: [
      { title: 'Own the mission', body: 'Small teams carry real systems from idea to test field.', metric: '01' },
      { title: 'Learn in the open', body: 'Data, failures, logs, and prototypes are shared early so the product improves fast.', metric: '02' },
      { title: 'Build with care', body: 'Safety, user trust, and field maintainability matter as much as speed.', metric: '03' },
    ],
    cta: 'Start the conversation',
  },
}

const icons = [ShieldCheck, Factory, Waves, Building2, Network, Users, Briefcase, RadioTower]

export default function NavbarStoryPage({ pageId }: { pageId: StoryPageId }) {
  const page = storyPages[pageId]

  return (
    <ScrollEngineProvider>
      <NavbarStoryPageContent page={page} />
    </ScrollEngineProvider>
  )
}

function NavbarStoryPageContent({ page }: { page: StoryPageContent }) {
  const pageRef = useRef<HTMLDivElement>(null)
  const heroRef = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)
  const ActiveIcon = icons[active % icons.length]

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })
  const mediaY = useTransform(scrollYProgress, [0, 1], ['0%', '20%'])
  const copyY = useTransform(scrollYProgress, [0, 1], ['0%', '18%'])

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.story-reveal').forEach((element) => {
        gsap.fromTo(
          element,
          { opacity: 0, y: 32, filter: 'blur(8px)' },
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            duration: 0.85,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: element,
              start: 'top 86%',
            },
          },
        )
      })
    }, pageRef.current ?? undefined)

    return () => ctx.revert()
  }, [page.id])

  return (
    <div
      ref={pageRef}
      className={`page page--ready navbar-story navbar-story--${page.id}`}
      style={{ '--story-accent': page.accent, '--story-accent-alt': page.accentAlt } as CSSProperties}
    >
      <LandingNavbar visible={true} />

      <main>
        <section ref={heroRef} className="navbar-story-hero" aria-labelledby={`${page.id}-title`}>
          <motion.div className="navbar-story-hero__media" style={{ y: mediaY }} aria-hidden="true">
            <img src={page.heroImage} alt="" />
          </motion.div>
          <div className="navbar-story-hero__scrim" aria-hidden="true" />
          <motion.div
            className="navbar-story-hero__copy"
            style={{ y: copyY }}
            initial={{ opacity: 0, y: 36 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="navbar-story-eyebrow">{page.eyebrow}</p>
            <h1 id={`${page.id}-title`}>
              {page.title}
              <span>{page.highlight}</span>
            </h1>
            <p>{page.lede}</p>
            <a className="navbar-story-button" href="/contact">
              {page.cta}
              <ArrowRight size={18} strokeWidth={2.4} />
            </a>
          </motion.div>
        </section>

        <section className="navbar-story-showcase" aria-label={`${page.id} showcase`}>
          <div className="navbar-story-showcase__header story-reveal">
            <p className="navbar-story-eyebrow">Choose a focus</p>
            <h2>Every deployment is shaped around the operating environment.</h2>
          </div>

          <div className="navbar-story-showcase__layout">
            <div className="navbar-story-list" role="tablist" aria-label={`${page.id} focus areas`}>
              {page.cards.map((card, index) => (
                <button
                  key={card.title}
                  type="button"
                  role="tab"
                  aria-selected={active === index}
                  className={`navbar-story-list__item${active === index ? ' navbar-story-list__item--active' : ''}`}
                  onClick={() => setActive(index)}
                >
                  <span>{card.metric}</span>
                  <strong>{card.title}</strong>
                </button>
              ))}
            </div>

            <motion.article
              key={page.cards[active].title}
              className="navbar-story-feature"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
            >
              <div className="navbar-story-feature__visual">
                {page.cards[active].image ? (
                  <img src={page.cards[active].image} alt="" />
                ) : (
                  <ActiveIcon size={72} strokeWidth={1.5} />
                )}
              </div>
              <div>
                <p className="navbar-story-eyebrow">{page.cards[active].metric}</p>
                <h3>{page.cards[active].title}</h3>
                <p>{page.cards[active].body}</p>
              </div>
            </motion.article>
          </div>
        </section>

        <section className="navbar-story-beats" aria-label={`${page.id} operating model`}>
          {page.beats.map((beat, index) => (
            <article key={beat.title} className="navbar-story-beat story-reveal">
              <span>{beat.metric}</span>
              <h3>{beat.title}</h3>
              <p>{beat.body}</p>
              {index === page.beats.length - 1 ? <Sparkles size={24} /> : <CheckCircle2 size={24} />}
            </article>
          ))}
        </section>

        <section className="navbar-story-cta story-reveal">
          <Map size={30} />
          <h2>Let’s turn the idea into a deployment map.</h2>
          <p>Share the site, route, payload, or operating challenge. We will help shape the right autonomous layer.</p>
          <a className="navbar-story-button" href="/contact">
            Contact Aerohorse
            <ArrowRight size={18} strokeWidth={2.4} />
          </a>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
