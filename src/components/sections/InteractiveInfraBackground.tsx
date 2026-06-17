import { useEffect, useRef, forwardRef } from 'react'
import { gsap } from '../../lib/gsap'
// @ts-expect-error flubber lacks standard TS definitions in some setups
import { interpolate } from 'flubber'
import './InteractiveInfraBackground.css'

const LAYERS = [
  {
    id: "mask00",
    basic: "M-13.58 4.1C-9.2 12.3 6.86 15.62 17.08 15.62C27.3 15.62 27.3 6.86 30.22 -7.74C32.17 -17.47 25.11 -22.58 9.05 -23.07C-8.95 -10.41 -16.5 -1.36 -13.58 4.1Z",
    end: "M1-19c16.8,0,15.2,5.5,17,11c3,9,4,24-14,28C-23.2,26.1-27,6-19-4C-10.3-14.8-16-19,1-19z"
  },
  {
    id: "mask01",
    basic: "M-30.36 -11.39C-36.2 1.02 -23.8 6.86 -9.93 21.46C-0.68 31.19 12.46 30.22 29.49 18.54C36.3 10.27 38.73 0.29 36.79 -11.39C34.84 -23.07 24.2 -28.91 4.85 -28.91C-14.73 -25.5 -26.47 -19.66 -30.36 -11.39Z",
    end: "M4-33c9.5,13.8,30,10.5,32,16C42-1,25.3-1.8,21,6c-3.7,6.8-8.6,22.1-17,24C-23.2,36.1-37,2-29-8 c3.9-4.9,17-1.5,21-8C-3.2-23.7-5-46,4-33z"
  },
  {
    id: "mask02",
    basic: "M-25.26 -29.14C-42.04 -20.38 -36.2 -0.67 -36.2 11.74C-36.2 24.15 -12.85 27.8 1.23 37.29C15.3 46.78 30.22 27.8 39.71 22.69C49.2 17.58 47.74 4.44 44.09 -18.19C41.65 -33.27 28.05 -40.09 3.29 -38.63C-4.55 -38.14 -14.06 -34.98 -25.26 -29.14Z",
    end: "M23-26c-1,11,14,8.5,16,14C45,4,20.3,8.2,16,16c-3.7,6.8-4.6,23.1-13,25c-11.7,2.6-21-17.9-21-25 C-18-1-38,3.7-41-3c-9-20,24.9-28.3,30-34C6-56,24.4-41.7,23-26z"
  },
  {
    id: "mask03",
    basic: "M-46.84 -15.85C-52 7.24 -47.42 24.73 -33.09 36.65C4.74 50.05 25.95 53.4 30.54 46.7C37.41 36.65 55.47 32.18 55.47 -12.5C55.47 -42.28 35.98 -53.82 -3 -47.12C-27.07 -49.35 -41.69 -38.93 -46.84 -15.85Z",
    end: "M34-38c8.5,7.1,17.4,27.2,17,33c-2,27-13.7,27.2-18,35c-3.7,6.8-10,24-41,21c-11.9-1.2-25-21.9-25-29 C-33,5-52-2.3-55-9c-9-20,28.4-33.1,34-28C0-18,22-48,34-38z"
  },
  {
    id: "mask04",
    basic: "M40.09 44.91C50.61 34.19 62.01 21.66 61.27 -10.41C60.54 -42.48 23.87 -37.88 11.7 -46.34C-0.47 -54.8 -27.99 -59.18 -52.58 -15.49C-68.97 13.63 -53.24 36.14 -5.39 52.01C17.91 54.42 33.07 52.05 40.09 44.91Z",
    end: "M44-28c8.5,7.1,17.4,27.2,17,33c-2,27-13.7,27.2-18,35c-3.7,6.8-10,24-41,21c-11.9-1.2-45.7-17.3-51-22 c-9-8-14-13-14-38c0-53,29-55,52-60C54.7-73.3,32-38,44-28z"
  },
  {
    id: "mask05",
    basic: "M-29.43 -65.8C-48.84 -80.42 -62.62 -31.96 -68.88 -6.57C-75.14 18.81 -54.48 52.66 -25.04 71.12C4.39 89.58 33.83 56.5 43.85 54.97C53.87 53.43 73.29 18.04 69.53 -27.34C67.02 -57.6 45.2 -65.03 4.04 -49.65C-5.33 -50.68 -16.48 -56.06 -29.43 -65.8Z",
    end: "M59-38c8.5,7.1,11.4,35.2,11,41c-2,27-8.7,44.7-15,51C33,76,7,72-24,69c-11.9-1.2-38-4-44-33 c-6.6-31.9-2-25-2-50c0-53,34-49,57-54C52.7-82.3,47-48,59-38z"
  },
  {
    id: "mask06",
    basic: "M-82.19 6.13C-72.7 76.93 -66.86 44.82 -37.19 76.71C-17.4 97.97 10.62 94.88 46.89 67.45C67.41 48.47 78.15 18.3 79.12 -23.07C80.1 -64.43 53.72 -79.57 0 -68.5C-61.12 -65.95 -88.52 -41.07 -82.19 6.13Z",
    end: "M52-41c34,11,31,31,30,51c-1.4,27-24,46-32,51C23.6,77.5-2,79-33,76c-11.9-1.2-39-3-47-48c-5.7-32.1,1-29,1-54 c0-53,39-44,62-49C48.7-89.3,37.1-45.8,52-41z"
  },
  {
    id: "mask07",
    basic: "M-43.07 -90.89C-79.09 -89.53 -70.09 -46.94 -88.74 -25.31C-107.4 -3.68 -77.81 33.51 -50.79 72.04C-23.78 110.58 2.6 81.51 39.9 84.89C77.21 88.27 73.35 30.13 87.5 -11.11C96.94 -38.61 79.36 -63.84 34.76 -86.83C6.89 -90.44 -19.06 -91.79 -43.07 -90.89Z",
    end: "M64-52c52.4,30.1,50,59,45,75c-8.1,25.8-47,69-55,74C27.6,113.5-2,79-33,76c-11.9-1.2-55-4-63-49 c-5.7-32.1,17-28,17-53c0-53,37-67,60-72C46.7-112.3,24-75,64-52z"
  }
]

const getRndInteger = (min: number, max: number) => Math.random() * (max - min) + min

type Props = {
  className?: string
  src: string
  enabled?: boolean
}

const InteractiveInfraBackground = forwardRef<HTMLDivElement, Props>(({ className = '', src, enabled = true }, ref) => {
  const containerRef = useRef<HTMLDivElement>(null)
  
  useEffect(() => {
    if (typeof ref === 'function') {
      ref(containerRef.current)
    } else if (ref) {
      ref.current = containerRef.current
    }
  }, [ref])

  useEffect(() => {
    if (!enabled) return
    const container = containerRef.current
    if (!container) return

    const layers = container.querySelectorAll('.infra-effect-layer')
    const length = layers.length
    const paths = container.querySelectorAll('.infra-basic-shape')
    const cleanupFns: Array<() => void> = []
    
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return

    layers.forEach((layer, i) => {
      ;(layer as HTMLElement).style.zIndex = `${length - i}`
    })

    const width = container.offsetWidth
    const height = container.offsetHeight

    // Define exclusion zone for text (approx center 50% width, 40% height)
    const excludeMinX = width * 0.25
    const excludeMaxX = width * 0.75
    const excludeMinY = height * 0.3
    const excludeMaxY = height * 0.7

    const getRandomPos = () => {
      let x = 0, y = 0
      let inCenter = true
      while (inCenter) {
        x = getRndInteger(width * 0.05, width * 0.95)
        y = getRndInteger(height * 0.05, height * 0.95)
        if (x < excludeMinX || x > excludeMaxX || y < excludeMinY || y > excludeMaxY) {
          inCenter = false
        }
      }
      return { x, y }
    }

    paths.forEach((path, i) => {
      const basic = LAYERS[i].basic
      const end = LAYERS[i].end
      const interpolator = interpolate(basic, end, { maxSegmentLength: 2 })

      const initialPos = getRandomPos()

      gsap.set(path, {
        transformOrigin: 'center center',
        scale: 1.15,
        x: initialPos.x,
        y: initialPos.y
      })
      gsap.set(layers[i], { transformOrigin: `${initialPos.x}px ${initialPos.y}px` })

      const obj = { t: 0 }
      const morphTween = gsap.to(obj, {
        t: 1,
        duration: getRndInteger(1, 2.2),
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
        onUpdate: () => {
          path.setAttribute('d', interpolator(obj.t))
        }
      })
      
      const scaleTween = gsap.to(path, {
        transformOrigin: 'center center',
        scale: 0.65,
        ease: 'power1.inOut',
        delay: i * 0.2,
        yoyo: true,
        repeat: -1,
        duration: getRndInteger(0.8, 2)
      })

      let driftTween: gsap.core.Tween | null = null
      let originTween: gsap.core.Tween | null = null

      const drift = () => {
        const nextPos = getRandomPos()
        const dur = getRndInteger(15, 25)
        
        driftTween = gsap.to(path, {
          x: nextPos.x,
          y: nextPos.y,
          duration: dur,
          ease: 'sine.inOut',
          onComplete: drift
        })
        originTween = gsap.to(layers[i], {
          transformOrigin: `${nextPos.x}px ${nextPos.y}px`,
          duration: dur,
          ease: 'sine.inOut'
        })
      }
      drift()

      cleanupFns.push(() => {
        morphTween.kill()
        scaleTween.kill()
        if (driftTween) driftTween.kill()
        if (originTween) originTween.kill()
      })
    })

    layers.forEach((layer, index) => {
        gsap.set(layer, { scale: 1 + 0.1 * (length - index) });
    });

    return () => {
      cleanupFns.forEach((fn) => fn())
    }
  }, [enabled])

  return (
    <div ref={containerRef} className={`infra-interactive-bg ${className}`}>
      {LAYERS.map((layer) => (
        <div key={layer.id} className="infra-effect-layer">
          <svg className="infra-svg-defs">
            <clipPath id={layer.id} className="infra-clippath">
              <path className="infra-basic-shape" d={layer.basic} />
            </clipPath>
          </svg>
          <div 
            className="infra-image-holder infra-image-holder--masked" 
            style={{ 
              backgroundImage: `url(${src})`,
              clipPath: `url(#${layer.id})`,
              WebkitClipPath: `url(#${layer.id})`
            }} 
          />
        </div>
      ))}
    </div>
  )
})

export default InteractiveInfraBackground
