import { createContext } from 'react'
import type Lenis from 'lenis'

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
