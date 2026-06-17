import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from '../../lib/gsap'
import './CustomCursor.css'

const CURSOR_SELECTOR = '[data-cursor-video], [data-cursor-image]'

type CustomCursorProps = {
  enabled?: boolean
}

function isCursorSupported() {
  if (typeof window === 'undefined') return false
  return (
    window.matchMedia('(pointer: fine)').matches &&
    !window.matchMedia('(pointer: coarse)').matches &&
    !window.matchMedia('(max-width: 768px)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export default function CustomCursor({ enabled = true }: CustomCursorProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const imageRef = useRef<HTMLImageElement>(null)

  const supported = enabled && isCursorSupported()
  const [ready, setReady] = useState(false)
  const [hovering, setHovering] = useState(false)

  useLayoutEffect(() => {
    if (!supported) {
      setReady(false)
      return
    }

    const root = rootRef.current
    if (!root) return

    root.classList.add('custom-cursor--visible')

    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 }
    gsap.set(root, { x: pos.x, y: pos.y, xPercent: -50, yPercent: -50 })

    const moveRootX = gsap.quickTo(root, 'x', { duration: 0.35, ease: 'power3.out' })
    const moveRootY = gsap.quickTo(root, 'y', { duration: 0.35, ease: 'power3.out' })

    const onPointerMove = (event: PointerEvent) => {
      if (document.documentElement.classList.contains('is-landing-locked')) return
      moveRootX(event.clientX)
      moveRootY(event.clientY)
    }

    const showMedia = (target: HTMLElement) => {
      const videoSrc = target.dataset.cursorVideo
      const imageSrc = target.dataset.cursorImage
      const video = videoRef.current
      const image = imageRef.current

      if (video && videoSrc) {
        if (video.src !== new URL(videoSrc, window.location.origin).href) {
          video.src = videoSrc
        }
        video.style.display = 'block'
        void video.play().catch(() => {})
      } else if (video) {
        video.pause()
        video.removeAttribute('src')
        video.style.display = 'none'
      }

      if (image && imageSrc) {
        image.src = imageSrc
        image.style.display = 'block'
      } else if (image) {
        image.removeAttribute('src')
        image.style.display = 'none'
      }

      setHovering(true)
    }

    const clearMedia = () => {
      const video = videoRef.current
      const image = imageRef.current
      if (video) {
        video.pause()
        video.removeAttribute('src')
        video.style.display = 'none'
      }
      if (image) {
        image.removeAttribute('src')
        image.style.display = 'none'
      }
      setHovering(false)
    }

    const onPointerOver = (event: PointerEvent) => {
      if (document.documentElement.classList.contains('is-landing-locked')) return
      const target = (event.target as HTMLElement | null)?.closest<HTMLElement>(CURSOR_SELECTOR)
      if (!target) return
      const hasVideo = Boolean(target.dataset.cursorVideo)
      const hasImage = Boolean(target.dataset.cursorImage)
      if (hasVideo || hasImage) showMedia(target)
    }

    const onPointerOut = (event: PointerEvent) => {
      const related = event.relatedTarget as HTMLElement | null
      if (related?.closest(CURSOR_SELECTOR)) return
      clearMedia()
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerover', onPointerOver, { passive: true })
    window.addEventListener('pointerout', onPointerOut, { passive: true })

    let outerFrame = 0
    let innerFrame = 0
    outerFrame = requestAnimationFrame(() => {
      innerFrame = requestAnimationFrame(() => {
        setReady(true)
      })
    })

    return () => {
      cancelAnimationFrame(outerFrame)
      cancelAnimationFrame(innerFrame)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerover', onPointerOver)
      window.removeEventListener('pointerout', onPointerOut)
      root.classList.remove('custom-cursor--visible')
      gsap.killTweensOf(root)
      clearMedia()
      setReady(false)
    }
  }, [supported])

  useLayoutEffect(() => {
    if (!ready) {
      document.documentElement.classList.remove('custom-cursor-active')
      return
    }

    document.documentElement.classList.add('custom-cursor-active')

    return () => {
      document.documentElement.classList.remove('custom-cursor-active')
    }
  }, [ready])

  if (!supported) return null

  return (
    <div
      ref={rootRef}
      className={`custom-cursor${ready ? ' custom-cursor--ready' : ''}${hovering ? ' custom-cursor--hovering' : ''}`}
      aria-hidden="true"
    >
      <div className="custom-cursor__dot" />
      <div className="custom-cursor__ring" />
      <div className="custom-cursor__media">
        <video ref={videoRef} muted loop playsInline preload="none" style={{ display: 'none' }} />
        <img ref={imageRef} alt="" style={{ display: 'none' }} />
      </div>
    </div>
  )
}
