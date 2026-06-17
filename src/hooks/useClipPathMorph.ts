import { useCallback, useEffect, useRef, type RefObject } from 'react'
import { interpolate } from 'flubber'
import { createSvgClipPath, setClipPathUrl } from '../content/clipShapes'
import { gsap } from '../lib/gsap'

type UseClipPathMorphOptions = {
  fromPath: string
  toPath: string
  duration?: number
  ease?: string
  /** On touch / reduced motion, skip path morph and use scale/opacity instead */
  simplified?: boolean
}

type MorphControls = {
  morphTo: () => gsap.core.Tween | void
  morphFrom: () => gsap.core.Tween | void
  kill: () => void
}

export function useClipPathMorph(
  elementRef: RefObject<HTMLElement | null>,
  { fromPath, toPath, duration = 0.45, ease = 'power3.out', simplified = false }: UseClipPathMorphOptions,
): MorphControls {
  const interpolatorRef = useRef<((t: number) => string) | null>(null)
  const tweenRef = useRef<gsap.core.Tween | null>(null)
  const progressRef = useRef({ t: 0 })
  const clipRef = useRef<{ id: string; pathNode: SVGPathElement; cleanup: () => void } | null>(null)

  useEffect(() => {
    try {
      interpolatorRef.current = interpolate(fromPath, toPath, { maxSegmentLength: 0.02 })
    } catch {
      interpolatorRef.current = null
    }

    return () => {
      tweenRef.current?.kill()
      tweenRef.current = null
    }
  }, [fromPath, toPath])

  useEffect(() => {
    const element = elementRef.current
    if (!element || simplified) return

    const clip = createSvgClipPath(element, fromPath)
    clipRef.current = clip
    setClipPathUrl(element, clip.id)

    return () => {
      clip.cleanup()
      clipRef.current = null
      element.style.clipPath = ''
    }
  }, [elementRef, fromPath, simplified])

  const applyProgress = useCallback(
    (t: number) => {
      const element = elementRef.current
      if (!element) return

      if (simplified) {
        element.style.clipPath = ''
        element.style.opacity = String(0.35 + t * 0.65)
        element.style.transform = `scale(${0.96 + t * 0.04})`
        return
      }

      const clip = clipRef.current
      const interpolator = interpolatorRef.current
      if (!clip) return

      if (!interpolator) {
        clip.pathNode.setAttribute('d', t >= 0.5 ? toPath : fromPath)
        return
      }

      clip.pathNode.setAttribute('d', interpolator(t))
    },
    [elementRef, fromPath, simplified, toPath],
  )

  const runMorph = useCallback(
    (target: number) => {
      const element = elementRef.current
      if (!element) return

      tweenRef.current?.kill()
      progressRef.current.t = target === 1 ? 0 : 1

      tweenRef.current = gsap.to(progressRef.current, {
        t: target,
        duration,
        ease,
        overwrite: 'auto',
        onUpdate: () => applyProgress(progressRef.current.t),
      })

      return tweenRef.current
    },
    [applyProgress, duration, ease, elementRef],
  )

  const morphTo = useCallback(() => runMorph(1), [runMorph])
  const morphFrom = useCallback(() => runMorph(0), [runMorph])

  const kill = useCallback(() => {
    tweenRef.current?.kill()
    tweenRef.current = null
  }, [])

  useEffect(() => {
    applyProgress(0)
  }, [applyProgress])

  return { morphTo, morphFrom, kill }
}

export function useClipPathHoverMorph(
  elementRef: RefObject<HTMLElement | null>,
  options: UseClipPathMorphOptions,
) {
  const { morphTo, morphFrom, kill } = useClipPathMorph(elementRef, options)

  useEffect(() => {
    const element = elementRef.current
    if (!element) return

    const onEnter = () => morphTo()
    const onLeave = () => morphFrom()

    element.addEventListener('mouseenter', onEnter)
    element.addEventListener('mouseleave', onLeave)

    return () => {
      element.removeEventListener('mouseenter', onEnter)
      element.removeEventListener('mouseleave', onLeave)
      kill()
    }
  }, [elementRef, kill, morphFrom, morphTo])
}
