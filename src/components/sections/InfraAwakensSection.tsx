import { useEffect, useRef } from 'react'
import { SECTIONS } from '../../content/sections'
import { gsap } from '../../lib/gsap'
import '../HeroTypography.css'
import './InfraAwakensSection.css'
import InteractiveInfraBackground from './InteractiveInfraBackground'

const SCROLL_DISTANCE = () => Math.round(window.innerHeight * 1.05)

type InfraAwakensSectionProps = {
  enabled?: boolean
}

export default function InfraAwakensSection({ enabled = true }: InfraAwakensSectionProps) {
  const trackRef = useRef<HTMLElement>(null)
  const stickyRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<HTMLImageElement>(null)
  const effectRef = useRef<HTMLDivElement>(null)
  const glowRef = useRef<HTMLDivElement>(null)
  const introRef = useRef<HTMLDivElement>(null)
  const storyRef = useRef<HTMLDivElement>(null)
  const scrollCueRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!enabled) return

    const track = trackRef.current
    const sticky = stickyRef.current
    const image = imageRef.current
    const effect = effectRef.current
    const glow = glowRef.current
    const intro = introRef.current
    const story = storyRef.current
    const scrollCue = scrollCueRef.current
    if (!track || !sticky || !image || !effect || !glow || !intro || !story || !scrollCue) return

    const introLines = intro.querySelectorAll<HTMLElement>('.infra-section__reveal')
    const storyLines = story.querySelectorAll<HTMLElement>('.infra-section__reveal')
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const getScrollDistance = () => SCROLL_DISTANCE()

    const setTrackHeight = () => {
      track.style.height = `calc(100svh + ${getScrollDistance()}px)`
    }

    setTrackHeight()

    const cleanupFns: Array<() => void> = []

    if (prefersReducedMotion) {
      gsap.set([intro, scrollCue], { opacity: 1 })
      gsap.set(story, { opacity: 0 })
      gsap.set(introLines, { opacity: 1, y: 0, filter: 'blur(0px)' })
      gsap.set(storyLines, { opacity: 1, y: 0, filter: 'blur(0px)' })
      gsap.set([image, effect], { scale: 1, yPercent: 0, xPercent: 0 })
      gsap.set(glow, { opacity: 0.6 })

      const tween = gsap.timeline({
        scrollTrigger: {
          trigger: track,
          start: 'top top',
          end: () => `+=${getScrollDistance()}`,
          scrub: 0.8,
          pin: sticky,
          invalidateOnRefresh: true,
        },
      })

      tween
        .to(intro, { opacity: 0, duration: 0.35 }, 0.35)
        .to(story, { opacity: 1, duration: 0.35 }, 0.45)
        .to(scrollCue, { opacity: 0, duration: 0.2 }, 0.3)

      const onResize = () => setTrackHeight()
      window.addEventListener('resize', onResize)
      cleanupFns.push(() => {
        window.removeEventListener('resize', onResize)
        tween.scrollTrigger?.kill()
        tween.kill()
      })
    } else {
      gsap.set(intro, { opacity: 1 })
      gsap.set(story, { opacity: 0, pointerEvents: 'none' })
      gsap.set(scrollCue, { opacity: 0, y: 10 })
      gsap.set(introLines, { opacity: 0, y: 36, filter: 'blur(0px)' })
      gsap.set(storyLines, {
        opacity: 0,
        y: 28,
        filter: 'blur(0px)',
        clipPath: 'inset(100% 0 0 0)',
      })
      gsap.set([image, effect], { scale: 1.26, yPercent: 12, xPercent: -2 })
      gsap.set(glow, { opacity: 0, y: 20 })

      const approachTween = gsap.timeline({
        scrollTrigger: {
          trigger: track,
          start: 'top bottom',
          end: 'top top',
          scrub: 1,
          invalidateOnRefresh: true,
        },
      })

      approachTween
        .to([image, effect], { scale: 1.2, yPercent: 8, xPercent: -1, ease: 'none', duration: 1 }, 0)
        .to(glow, { opacity: 0.55, y: 0, duration: 0.65, ease: 'power2.out' }, 0.25)
        .to(
          introLines,
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            stagger: 0.07,
            duration: 0.5,
            ease: 'power3.out',
          },
          0.2,
        )
        .to(scrollCue, { opacity: 0.65, y: 0, duration: 0.3, ease: 'power2.out' }, 0.5)

      const tween = gsap.timeline({
        scrollTrigger: {
          trigger: track,
          start: 'top top',
          end: () => `+=${getScrollDistance()}`,
          scrub: 1.1,
          pin: sticky,
          invalidateOnRefresh: true,
        },
      })

      tween
        .to([image, effect], { scale: 1.04, yPercent: -16, xPercent: 2, ease: 'none', duration: 1 }, 0)
        .to(glow, { opacity: 0.28, y: -16, duration: 1, ease: 'none' }, 0)
        .to(scrollCue, { opacity: 0, y: 8, duration: 0.1, ease: 'power2.in' }, 0.22)
        .to(
          introLines,
          {
            opacity: 0,
            y: -24,
            filter: 'blur(0px)',
            stagger: { each: 0.025, from: 'end' },
            duration: 0.14,
            ease: 'power2.inOut',
          },
          0.3,
        )
        .to(intro, { opacity: 0, duration: 0.01 }, 0.44)
        .to(story, { opacity: 1, duration: 0.01 }, 0.38)
        .to(
          storyLines,
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            clipPath: 'inset(0% 0 0 0)',
            stagger: 0.075,
            duration: 0.14,
            ease: 'power3.out',
          },
          0.4,
        )

      const onResize = () => setTrackHeight()
      window.addEventListener('resize', onResize)
      cleanupFns.push(() => {
        window.removeEventListener('resize', onResize)
        approachTween.scrollTrigger?.kill()
        approachTween.kill()
        tween.scrollTrigger?.kill()
        tween.kill()
      })
    }

    return () => {
      cleanupFns.forEach((fn) => fn())
    }
  }, [enabled])

  return (
    <section
      ref={trackRef}
      id={SECTIONS.infraAwakens.id}
      className="infra-section"
      aria-label="Infrastructure vision"
      data-section={SECTIONS.infraAwakens.number}
    >
      <div ref={stickyRef} className="infra-section__sticky">
        <div className="infra-section__media" aria-hidden="true">
          <img
            ref={imageRef}
            className="infra-section__image"
            src="/infra.png"
            alt=""
            loading="lazy"
            decoding="async"
          />
        </div>

        <div className="infra-section__vignette" aria-hidden="true" />
        <div ref={glowRef} className="infra-section__glow" aria-hidden="true" />
        <div className="infra-section__grain" aria-hidden="true" />

        <div className="infra-section__stage">
          <div ref={introRef} className="infra-section__copy infra-section__copy--intro">
            <div className="infra-section__accent infra-section__reveal" aria-hidden="true" />
            <p className="hero-typography__line hero-typography__line--sub infra-section__reveal">
              <span className="hero-typography__word hero-typography__word--outline">
                Building India&apos;s
              </span>
            </p>
            <p className="hero-typography__line hero-typography__line--headline infra-section__reveal">
              <span className="hero-typography__word hero-typography__word--solid">
                Autonomous <br />
                Infrastructure <br />
                Layer
              </span>
            </p>
          </div>

          <div ref={storyRef} className="infra-section__copy infra-section__copy--story">
            <p className="hero-typography__line hero-typography__line--headline infra-section__reveal">
              <span className="hero-typography__word hero-typography__word--solid">Infrastructure</span>
            </p>
            <p className="hero-typography__line hero-typography__line--sub infra-section__reveal">
              <span className="hero-typography__word hero-typography__word--outline">
                Was once physical
              </span>
            </p>

            <div className="infra-section__pause" aria-hidden="true" />

            <p className="hero-typography__line hero-typography__line--headline infra-section__reveal">
              <span className="hero-typography__word hero-typography__word--solid">Then digital</span>
            </p>
            <p className="hero-typography__line hero-typography__line--sub infra-section__reveal">
              <span className="hero-typography__word hero-typography__word--outline">Next</span>
            </p>

            <div className="infra-section__pause" aria-hidden="true" />

            <p className="hero-typography__line hero-typography__line--headline infra-section__reveal">
              <span className="hero-typography__word hero-typography__word--solid">Autonomous</span>
            </p>
          </div>
        </div>

        <div className="infra-section__effect-overlay" aria-hidden="true">
          <InteractiveInfraBackground
            ref={effectRef}
            className="infra-section__image"
            src="/infra.png"
          />
        </div>

        <div ref={scrollCueRef} className="infra-section__scroll-cue" aria-hidden="true">
          <span className="infra-section__scroll-cue-line" />
          <span className="infra-section__scroll-cue-label">Scroll</span>
        </div>
      </div>
    </section>
  )
}
