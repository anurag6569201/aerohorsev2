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
import { gsap, ScrollTrigger } from '../lib/gsap'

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

    const lenis = new Lenis({
      lerp: 0.08,
      duration: 1.35,
      smoothWheel: true,
      wheelMultiplier: 0.85,
      touchMultiplier: 1.05,
    })

    lenisRef.current = lenis
    setLenis(lenis)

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

    const onTick = (time: number) => {
      lenis.raf(time * 1000)
    }

    gsap.ticker.add(onTick)
    gsap.ticker.lagSmoothing(0)

    const refresh = () => ScrollTrigger.refresh()
    refresh()
    requestAnimationFrame(refresh)

    window.addEventListener('resize', refresh)
    setIsReady(true)

    return () => {
      window.removeEventListener('resize', refresh)
      gsap.ticker.remove(onTick)
      lenis.destroy()
      lenisRef.current = null
      setLenis(null)
      setIsReady(false)
      ScrollTrigger.clearScrollMemory()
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
