import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import Lenis from 'lenis'
import { isMobileExperience } from '../lib/device'
import { resetWindowScroll } from '../lib/scrollReset'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { syncScrollAnimations } from '../lib/scrollTriggerDefaults'

export type ScrollEngineContextValue = {
  lenis: Lenis | null
  isReady: boolean
  start: () => void
  stop: () => void
  scrollTo: (
    target: number | string | HTMLElement,
    options?: Parameters<Lenis['scrollTo']>[1],
  ) => void
}

export const ScrollEngineContext = createContext<ScrollEngineContextValue | null>(null)

type ScrollEngineProviderProps = {
  children: ReactNode
  enabled?: boolean
}

export default function ScrollEngineProvider({
  children,
  enabled = true,
}: ScrollEngineProviderProps) {
  const [lenis, setLenis] = useState<Lenis | null>(null)
  const [isReady, setIsReady] = useState(false)

  const lenisRef = useRef<Lenis | null>(null)

  const start = useCallback(() => {
    lenisRef.current?.start()
  }, [])

  const stop = useCallback(() => {
    lenisRef.current?.stop()
  }, [])

  const scrollTo = useCallback(
    (target: number | string | HTMLElement, options?: Parameters<Lenis['scrollTo']>[1]) => {
      lenisRef.current?.scrollTo(target, options)
    },
    [],
  )

  useEffect(() => {
    if (!enabled) {
      setIsReady(false)
      return
    }

    const isMobile = isMobileExperience()

    resetWindowScroll()

    const lenis = new Lenis({
      // Native-feeling touch scroll on phones keeps ScrollTrigger pin spacers accurate.
      lerp: isMobile ? 0.14 : 0.08,
      duration: isMobile ? 0.9 : 1.35,
      smoothWheel: !isMobile,
      syncTouch: isMobile,
      syncTouchLerp: isMobile ? 0.12 : 0.075,
      wheelMultiplier: 0.85,
      touchMultiplier: isMobile ? 1 : 1.05,
    })

    lenisRef.current = lenis
    setLenis(lenis)

    lenis.scrollTo(0, { immediate: true })

    let scrollSettleTimer: ReturnType<typeof setTimeout> | undefined
    const onLenisScroll = () => {
      ScrollTrigger.update()
      if (scrollSettleTimer) clearTimeout(scrollSettleTimer)
      scrollSettleTimer = setTimeout(() => {
        syncScrollAnimations()
        scrollSettleTimer = undefined
      }, 80)
    }
    lenis.on('scroll', onLenisScroll)

    const onRefresh = () => {
      requestAnimationFrame(syncScrollAnimations)
    }
    ScrollTrigger.addEventListener('refresh', onRefresh)

    if (isMobile) {
      ScrollTrigger.normalizeScroll(true)
    }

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
      pinType: isMobile ? 'fixed' : document.documentElement.style.transform ? 'transform' : 'fixed',
    })

    const onTick = (time: number) => {
      lenis.raf(time * 1000)
    }

    gsap.ticker.add(onTick)
    gsap.ticker.lagSmoothing(isMobile ? 500 : 0)

    const refresh = () => {
      lenis.resize()
      ScrollTrigger.refresh()
    }
    refresh()
    requestAnimationFrame(refresh)

    window.addEventListener('resize', refresh)
    window.visualViewport?.addEventListener('resize', refresh)
    setIsReady(true)

    return () => {
      window.removeEventListener('resize', refresh)
      window.visualViewport?.removeEventListener('resize', refresh)
      ScrollTrigger.removeEventListener('refresh', onRefresh)
      if (scrollSettleTimer) clearTimeout(scrollSettleTimer)
      lenis.off('scroll', onLenisScroll)
      if (isMobile) {
        ScrollTrigger.normalizeScroll(false)
      }
      gsap.ticker.remove(onTick)
      lenis.destroy()
      lenisRef.current = null
      setLenis(null)
      setIsReady(false)
      ScrollTrigger.clearScrollMemory()
      resetWindowScroll()
      ScrollTrigger.refresh()
    }
  }, [enabled])

  const value = useMemo<ScrollEngineContextValue>(
    () => ({
      lenis,
      isReady,
      start,
      stop,
      scrollTo,
    }),
    [isReady, lenis, scrollTo, start, stop],
  )

  return <ScrollEngineContext.Provider value={value}>{children}</ScrollEngineContext.Provider>
}
