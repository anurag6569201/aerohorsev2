import { useEffect, useRef, type RefObject } from 'react'
import Lenis from 'lenis'
import { gsap, ScrollTrigger } from '../lib/gsap'

export const LANDING_AUTOPLAY_DURATION = 6.5

type UseScrollExperienceOptions = {
  enabled: boolean
  scrollDistance: number
  landingScrollDistance: number
  isScrollLocked: boolean
  videoRef: RefObject<HTMLVideoElement | null>
  trackRef: RefObject<HTMLElement | null>
  stickyRef: RefObject<HTMLElement | null>
  onVideoScrollComplete?: () => void
  onLandingReverseStart?: () => void
  scrollControlRef?: RefObject<{ unlockScroll: () => void; snapToLandingEnd: () => void } | null>
}

export function useScrollExperience({
  enabled,
  scrollDistance,
  landingScrollDistance,
  isScrollLocked,
  videoRef,
  trackRef,
  stickyRef,
  onVideoScrollComplete,
  onLandingReverseStart,
  scrollControlRef,
}: UseScrollExperienceOptions) {
  const onVideoScrollCompleteRef = useRef(onVideoScrollComplete)
  const onLandingReverseStartRef = useRef(onLandingReverseStart)
  const lenisRef = useRef<Lenis | null>(null)
  const isScrollLockedRef = useRef(isScrollLocked)

  useEffect(() => {
    onVideoScrollCompleteRef.current = onVideoScrollComplete
    onLandingReverseStartRef.current = onLandingReverseStart
  }, [onLandingReverseStart, onVideoScrollComplete])

  useEffect(() => {
    isScrollLockedRef.current = isScrollLocked

    const lenis = lenisRef.current
    if (!lenis) return

    if (isScrollLocked) {
      lenis.stop()
      return
    }

    isScrollLockedRef.current = false
    lenis.start()
  }, [isScrollLocked])

  useEffect(() => {
    if (!enabled || scrollDistance <= 0) return

    const video = videoRef.current
    const track = trackRef.current
    const sticky = stickyRef.current
    if (!video || !track || !sticky || !Number.isFinite(video.duration)) return

    video.pause()
    video.currentTime = 0

    const lenis = new Lenis({
      lerp: 0.08,
      duration: 1.35,
      smoothWheel: true,
      wheelMultiplier: 0.85,
      touchMultiplier: 1.05,
    })

    lenisRef.current = lenis

    const landingEndScroll = scrollDistance + landingScrollDistance

    const unlockScroll = () => {
      isScrollLockedRef.current = false
      lenis.start()
    }

    const snapToLandingEnd = () => {
      lenis.scrollTo(landingEndScroll, { immediate: true })
      ScrollTrigger.update()
    }

    if (scrollControlRef) {
      scrollControlRef.current = { unlockScroll, snapToLandingEnd }
    }

    lenis.on('scroll', ScrollTrigger.update)

    ScrollTrigger.scrollerProxy(document.documentElement, {
      scrollTop(value) {
        if (arguments.length && typeof value === 'number') {
          lenis.scrollTo(value, { immediate: true })
        }
        return lenis.scroll
      },
      getBoundingClientRect() {
        return {
          top: 0,
          left: 0,
          width: window.innerWidth,
          height: window.innerHeight,
        }
      },
      pinType: document.documentElement.style.transform ? 'transform' : 'fixed',
    })

    const playback = { time: 0 }

    const landingEase = (t: number) =>
      t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2

    const startLandingReverseAutoplay = () => {
      if (isScrollLockedRef.current) return

      isScrollLockedRef.current = true
      lenis.stop()

      lenis.scrollTo(scrollDistance, {
        duration: LANDING_AUTOPLAY_DURATION,
        easing: landingEase,
      })

      onLandingReverseStartRef.current?.()
    }

    const startLandingForwardAutoplay = () => {
      if (isScrollLockedRef.current) return

      isScrollLockedRef.current = true
      lenis.stop()

      lenis.scrollTo(scrollDistance + landingScrollDistance, {
        duration: LANDING_AUTOPLAY_DURATION,
        easing: landingEase,
      })

      onVideoScrollCompleteRef.current?.()
    }

    ScrollTrigger.create({
      trigger: track,
      start: 'top top',
      end: 'bottom bottom',
      pin: sticky,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    })

    const videoTween = gsap.to(playback, {
      time: video.duration,
      ease: 'none',
      scrollTrigger: {
        trigger: track,
        start: 'top top',
        end: `+=${scrollDistance}`,
        scrub: 1.5,
        invalidateOnRefresh: true,
        onUpdate: () => {
          if (video.readyState >= 2) {
            video.currentTime = playback.time
          }
        },
        onLeave: (self) => {
          if (self.direction === 1) {
            startLandingForwardAutoplay()
          }
        },
        onEnterBack: () => {
          startLandingReverseAutoplay()
        },
      },
    })

    const onTick = (time: number) => {
      lenis.raf(time * 1000)
    }

    gsap.ticker.add(onTick)
    gsap.ticker.lagSmoothing(0)

    const refresh = () => ScrollTrigger.refresh()
    refresh()
    requestAnimationFrame(refresh)

    window.addEventListener('resize', refresh)

    return () => {
      if (scrollControlRef) {
        scrollControlRef.current = null
      }
      window.removeEventListener('resize', refresh)
      gsap.ticker.remove(onTick)
      videoTween.scrollTrigger?.kill()
      videoTween.kill()
      ScrollTrigger.getAll().forEach((st) => {
        if (st.trigger === track) st.kill()
      })
      lenis.destroy()
      lenisRef.current = null
      ScrollTrigger.clearScrollMemory()
      ScrollTrigger.refresh()
    }
  }, [enabled, landingScrollDistance, scrollControlRef, scrollDistance, videoRef, trackRef, stickyRef])
}
