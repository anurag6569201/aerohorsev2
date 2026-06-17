import { useContext } from 'react'
import { ScrollEngineContext, type ScrollEngineContextValue } from '../scroll/ScrollEngineProvider'

export function useScrollEngine(): ScrollEngineContextValue {
  const context = useContext(ScrollEngineContext)

  if (!context) {
    throw new Error('useScrollEngine must be used within ScrollEngineProvider')
  }

  return context
}
