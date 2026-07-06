import { useEffect, useRef, type RefObject } from 'react'
import {
  isMobileExperience,
} from '../lib/device'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { useScrollEngine } from './useScrollEngine'

export const LANDING_AUTOPLAY_DURATION = 6.5
export const SCROLL_PIXELS_PER_SECOND = 1300
export const VIDEO_PLAYBACK_RATE = 1.6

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
  const hasVideoAutoplayStartedRef = useRef(false)
  const hasLandingForwardStartedRef = useRef(false)
  const videoAutoplayTweenRef = useRef<gsap.core.Tween | null>(null)

  useEffect(() => {
    onVideoScrollCompleteRef.current = onVideoScrollComplete
    onLandingReverseStartRef.current = onLandingReverseStart
  }, [onLandingReverseStart, onVideoScrollComplete])

  useEffect(() => {
    if (!lenis) return

    if (isScrollLocked || isScrollLockedRef.current) {
      if (isScrollLocked) {
        isScrollLockedRef.current = true
      }
      stop()
      return
    }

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

    const isMobile = isMobileExperience()
    const effectiveScrollDistance = scrollDistance
    const landingEndScroll = effectiveScrollDistance + landingScrollDistance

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

    const detachUserScrollListeners = () => {
      window.removeEventListener('wheel', onUserScrollIntent)
      window.removeEventListener('touchstart', onUserScrollIntent)
    }

    const cancelVideoAutoplay = () => {
      videoAutoplayTweenRef.current?.kill()
      videoAutoplayTweenRef.current = null
      detachUserScrollListeners()
    }

    const onUserScrollIntent = () => {
      cancelVideoAutoplay()
    }

    const startVideoAutoplay = () => {
      // Programmatic hero scrub fights touch scrolling on phones.
      if (isMobile || hasVideoAutoplayStartedRef.current) return

      hasVideoAutoplayStartedRef.current = true
      start()

      window.addEventListener('wheel', onUserScrollIntent, { passive: true })
      window.addEventListener('touchstart', onUserScrollIntent, { passive: true })

      const autoScroll = { y: lenis.scroll }
      videoAutoplayTweenRef.current = gsap.to(autoScroll, {
        y: effectiveScrollDistance,
        duration: effectiveScrollDistance / SCROLL_PIXELS_PER_SECOND,
        ease: 'none',
        onUpdate: () => {
          scrollTo(autoScroll.y, { immediate: true, force: true })
        },
        onComplete: () => {
          videoAutoplayTweenRef.current = null
          detachUserScrollListeners()
        },
      })
    }

    const startLandingForwardAutoplay = () => {
      if (hasLandingForwardStartedRef.current) return

      hasLandingForwardStartedRef.current = true
      isScrollLockedRef.current = true
      stop()

      const landingDuration = isMobile ? LANDING_AUTOPLAY_DURATION * 0.75 : LANDING_AUTOPLAY_DURATION

      scrollTo(effectiveScrollDistance + landingScrollDistance, {
        duration: landingDuration,
        easing: landingEase,
        force: true,
      })

      setTimeout(() => {
        hasPassedLanding = true
      }, landingDuration * 1000 + 50)

      onVideoScrollCompleteRef.current?.()
    }

    const pinTrigger = ScrollTrigger.create({
      trigger: track,
      start: 'top top',
      end: 'bottom bottom',
      pin: sticky,
      anticipatePin: isMobile ? 0 : 1,
      invalidateOnRefresh: true,
    })

    let lastVideoFrame = 0
    const videoTween = gsap.to(playback, {
      time: video.duration,
      ease: 'none',
      scrollTrigger: {
        trigger: track,
        start: 'top top',
        end: `+=${effectiveScrollDistance}`,
        scrub: isMobile ? 0.25 : 1.5,
        invalidateOnRefresh: true,
        onUpdate: () => {
          if (video.readyState < 2) return

          if (isMobile) {
            const now = performance.now()
            if (now - lastVideoFrame < 40) return
            lastVideoFrame = now
          }

          video.currentTime = playback.time
        },
        onLeave: (self) => {
          if (self.direction === 1) {
            startLandingForwardAutoplay()
          }
        },
        onEnterBack: () => {
          // Prevent reverse autoplay
          // startLandingReverseAutoplay()
        },
      },
    })

    let hasPassedLanding = lenis.scroll >= landingEndScroll

    const onScrollClamp = ({ scroll }: any) => {
      if (hasPassedLanding && scroll < landingEndScroll && !isScrollLockedRef.current) {
        scrollTo(landingEndScroll, { immediate: true })
      }
    }

    lenis.on('scroll', onScrollClamp)

    const refresh = () => ScrollTrigger.refresh()
    refresh()
    const autoplayTimer = window.setTimeout(() => {
      refresh()
      lenis.resize()
      if (!isMobile) {
        startVideoAutoplay()
      }
    }, isMobile ? 50 : 150)

    return () => {
      window.clearTimeout(autoplayTimer)
      detachUserScrollListeners()
      cancelVideoAutoplay()
      if (scrollControlRef) {
        scrollControlRef.current = null
      }
      videoTween.scrollTrigger?.kill()
      videoTween.kill()
      pinTrigger.kill()
      lenis.off('scroll', onScrollClamp)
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
