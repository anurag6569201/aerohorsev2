import { useEffect, useRef, type RefObject } from 'react'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { useScrollEngine } from './useScrollEngine'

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
  const { lenis, isReady, start, stop, scrollTo } = useScrollEngine()
  const onVideoScrollCompleteRef = useRef(onVideoScrollComplete)
  const onLandingReverseStartRef = useRef(onLandingReverseStart)
  const isScrollLockedRef = useRef(isScrollLocked)

  useEffect(() => {
    onVideoScrollCompleteRef.current = onVideoScrollComplete
    onLandingReverseStartRef.current = onLandingReverseStart
  }, [onLandingReverseStart, onVideoScrollComplete])

  useEffect(() => {
    isScrollLockedRef.current = isScrollLocked
    if (!lenis) return

    if (isScrollLocked) {
      stop()
      return
    }

    isScrollLockedRef.current = false
    start()
  }, [isScrollLocked, lenis, start, stop])

  useEffect(() => {
    if (!enabled || !isReady || !lenis || scrollDistance <= 0) return

    const video = videoRef.current
    const track = trackRef.current
    const sticky = stickyRef.current
    if (!video || !track || !sticky || !Number.isFinite(video.duration)) return

    video.pause()
    video.currentTime = 0

    const landingEndScroll = scrollDistance + landingScrollDistance

    const unlockScroll = () => {
      isScrollLockedRef.current = false
      start()
    }

    const snapToLandingEnd = () => {
      scrollTo(landingEndScroll, { immediate: true })
      ScrollTrigger.update()
    }

    if (scrollControlRef) {
      scrollControlRef.current = { unlockScroll, snapToLandingEnd }
    }

    const playback = { time: 0 }

    const landingEase = (t: number) =>
      t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2

    const startLandingReverseAutoplay = () => {
      if (isScrollLockedRef.current) return

      isScrollLockedRef.current = true
      stop()

      scrollTo(scrollDistance, {
        duration: LANDING_AUTOPLAY_DURATION,
        easing: landingEase,
      })

      onLandingReverseStartRef.current?.()
    }

    const startLandingForwardAutoplay = () => {
      if (isScrollLockedRef.current) return

      isScrollLockedRef.current = true
      stop()

      scrollTo(scrollDistance + landingScrollDistance, {
        duration: LANDING_AUTOPLAY_DURATION,
        easing: landingEase,
      })

      onVideoScrollCompleteRef.current?.()
    }

    const pinTrigger = ScrollTrigger.create({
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

    const refresh = () => ScrollTrigger.refresh()
    refresh()
    requestAnimationFrame(refresh)

    return () => {
      if (scrollControlRef) {
        scrollControlRef.current = null
      }
      videoTween.scrollTrigger?.kill()
      videoTween.kill()
      pinTrigger.kill()
    }
  }, [
    enabled,
    isReady,
    landingScrollDistance,
    lenis,
    scrollControlRef,
    scrollDistance,
    scrollTo,
    start,
    stop,
    videoRef,
    trackRef,
    stickyRef,
  ])
}
