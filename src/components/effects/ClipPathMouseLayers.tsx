import { useEffect, useId, useRef } from 'react'
import { interpolate } from 'flubber'
import { gsap } from '../../lib/gsap'
import './ClipPathMouseLayers.css'

const MOBILE_BREAKPOINT = 768
const LAYER_SIZE = 420

const BLOB_SHAPES = [
  'M120,40 C180,20 240,80 220,140 C200,200 140,220 90,190 C40,160 30,90 70,55 C90,35 100,45 120,40 Z',
  'M130,60 C200,30 250,100 210,170 C170,230 90,210 60,150 C30,90 70,40 110,50 C125,55 115,70 130,60 Z',
  'M100,70 C160,40 230,70 215,130 C200,190 130,210 75,175 C20,140 50,80 85,65 C95,60 90,80 100,70 Z',
]

type ClipPathMouseLayersProps = {
  imageSrc: string
  enabled?: boolean
}

function isLayerSupported() {
  if (typeof window === 'undefined') return false
  return (
    window.matchMedia('(pointer: fine)').matches &&
    !window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`).matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export default function ClipPathMouseLayers({ imageSrc, enabled = true }: ClipPathMouseLayersProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const layerRefs = useRef<Array<HTMLDivElement | null>>([])
  const pathRefs = useRef<Array<SVGPathElement | null>>([])
  const uid = useId().replace(/:/g, '')

  useEffect(() => {
    if (!enabled || !isLayerSupported()) return

    const root = rootRef.current
    if (!root) return

    const layers = layerRefs.current.filter(Boolean) as HTMLDivElement[]
    const paths = pathRefs.current.filter(Boolean) as SVGPathElement[]
    if (layers.length === 0 || paths.length === 0) return

    const morphFns = paths.map((_, index) => {
      const from = BLOB_SHAPES[index % BLOB_SHAPES.length]
      const to = BLOB_SHAPES[(index + 1) % BLOB_SHAPES.length]
      return interpolate(from, to, { maxSegmentLength: 8 })
    })

    const morphState = paths.map(() => ({ t: 0 }))
    const morphTweens = morphFns.map((morphFn, index) => {
      const path = paths[index]
      return gsap.to(morphState[index], {
        t: 1,
        duration: 4 + index * 0.6,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
        onUpdate: () => {
          path.setAttribute('d', morphFn(morphState[index].t))
        },
      })
    })

    const onPointerMove = (event: PointerEvent) => {
      const rect = root.getBoundingClientRect()
      const x = event.clientX - rect.left
      const y = event.clientY - rect.top

      layers.forEach((layer, index) => {
        const offset = (index - 1) * 32
        gsap.to(layer, {
          x: x + offset,
          y: y + offset * 0.45,
          duration: 0.55,
          ease: 'power3.out',
          overwrite: 'auto',
        })
      })
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })

    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      morphTweens.forEach((tween) => tween.kill())
      layers.forEach((layer) => gsap.killTweensOf(layer))
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <div ref={rootRef} className="clip-path-mouse-layers" aria-hidden="true">
      {BLOB_SHAPES.map((shape, index) => (
        <div
          key={index}
          ref={(node) => {
            layerRefs.current[index] = node
          }}
          className={`clip-path-mouse-layers__layer clip-path-mouse-layers__layer--${index + 1}`}
          style={{ width: LAYER_SIZE, height: LAYER_SIZE, margin: `${-LAYER_SIZE / 2}px 0 0 ${-LAYER_SIZE / 2}px` }}
        >
          <svg
            className="clip-path-mouse-layers__svg"
            viewBox="0 0 300 300"
            width={LAYER_SIZE}
            height={LAYER_SIZE}
            aria-hidden="true"
          >
            <defs>
              <clipPath id={`${uid}-clip-${index}`}>
                <path
                  ref={(node) => {
                    pathRefs.current[index] = node
                  }}
                  d={shape}
                />
              </clipPath>
            </defs>
            <image
              href={imageSrc}
              width="300"
              height="300"
              preserveAspectRatio="xMidYMid slice"
              clipPath={`url(#${uid}-clip-${index})`}
            />
          </svg>
        </div>
      ))}
    </div>
  )
}
