import { useEffect, useRef, type RefObject } from 'react'
import {
  isMobileExperience,
} from '../lib/device'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { syncScrollAnimations } from '../lib/scrollTriggerDefaults'
import { useScrollEngine } from './useScrollEngine'

export const LANDING_AUTOPLAY_DURATION = 6.5
export const SCROLL_PIXELS_PER_SECOND = 1300
export const VIDEO_PLAYBACK_RATE = 1.25

type UseScrollExperienceOptions = {
  enabled: boolean
  scrollDistance: number
  landingScrollDistance: number
  isScrollLocked: boolean
  skipCinematicIntro?: boolean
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
  skipCinematicIntro = false,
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

    if (!skipCinematicIntro) {
      video.pause()
      video.currentTime = 0
    } else {
      video.pause()
    }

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
      if (hasVideoAutoplayStartedRef.current) return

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
          if (skipCinematicIntro) return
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

    let hasPassedLanding = skipCinematicIntro || lenis.scroll >= landingEndScroll

    let snapTimers: number[] = []
    if (skipCinematicIntro) {
      hasLandingForwardStartedRef.current = true
      hasVideoAutoplayStartedRef.current = true
      playback.time = video.duration
      const seekVideoToEnd = () => {
        video.currentTime = Math.max(0, video.duration - 0.04)
      }
      if (video.readyState >= 1) {
        seekVideoToEnd()
      }
      const snapToCompletedHero = () => {
        scrollTo(landingEndScroll, { immediate: true })
        ScrollTrigger.refresh()
        syncScrollAnimations()
      }
      requestAnimationFrame(snapToCompletedHero)
      requestAnimationFrame(() => requestAnimationFrame(snapToCompletedHero))
      snapTimers = [
        window.setTimeout(snapToCompletedHero, isMobile ? 160 : 60),
        window.setTimeout(snapToCompletedHero, isMobile ? 360 : 160),
      ]
    }

    const onScrollClamp = ({ scroll }: { scroll: number }) => {
      if (hasPassedLanding && scroll < landingEndScroll && !isScrollLockedRef.current) {
        scrollTo(landingEndScroll, { immediate: true })
      }
    }

    lenis.on('scroll', onScrollClamp)

    const refresh = () => ScrollTrigger.refresh()
    refresh()

    let autoplayTimer = 0
    if (!skipCinematicIntro) {
      autoplayTimer = window.setTimeout(() => {
        refresh()
        lenis.resize()
        startVideoAutoplay()
      }, isMobile ? 50 : 150)
    } else {
      requestAnimationFrame(() => {
        refresh()
        lenis.resize()
      })
    }

    return () => {
      if (autoplayTimer) window.clearTimeout(autoplayTimer)
      snapTimers.forEach((timer) => window.clearTimeout(timer))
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
    skipCinematicIntro,
    scrollTo,
    start,
    stop,
    videoRef,
    trackRef,
    stickyRef,
  ])
}
