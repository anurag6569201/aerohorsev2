import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react'
import type { Mesh } from 'three'
import { type DroneCalloutOverlay } from '../lib/droneCalloutLayout'
import { getMeshCalloutInfo } from '../lib/dronePartCatalog'
import './DroneSelectionLabel.css'

type DroneSelectionLabelProps = {
  mesh: Mesh | null
  visible: boolean
  overlayRef: RefObject<DroneCalloutOverlay | null>
}

export default function DroneSelectionLabel({
  mesh,
  visible,
  overlayRef,
}: DroneSelectionLabelProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const lineRef = useRef<SVGPathElement>(null)
  const anchorDotRef = useRef<SVGCircleElement>(null)
  const endDotRef = useRef<SVGCircleElement>(null)
  const labelRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLSpanElement>(null)
  const descriptionRef = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    if (
      !rootRef.current ||
      !lineRef.current ||
      !anchorDotRef.current ||
      !endDotRef.current ||
      !labelRef.current ||
      !titleRef.current ||
      !descriptionRef.current
    ) {
      overlayRef.current = null
      return
    }

    overlayRef.current = {
      root: rootRef.current,
      line: lineRef.current,
      anchorDot: anchorDotRef.current,
      endDot: endDotRef.current,
      label: labelRef.current,
      title: titleRef.current,
      description: descriptionRef.current,
    }

    return () => {
      overlayRef.current = null
    }
  }, [overlayRef])

  useEffect(() => {
    if (!mesh || !titleRef.current || !descriptionRef.current) return

    const callout = getMeshCalloutInfo(mesh)
    titleRef.current.textContent = callout.title
    descriptionRef.current.textContent = callout.description
  }, [mesh])

  return (
    <div
      ref={rootRef}
      className={`drone-callout${visible ? ' drone-callout--visible' : ''}`}
      aria-live="polite"
      aria-hidden={!visible}
    >
      <svg className="drone-callout__svg" aria-hidden="true">
        <path ref={lineRef} className="drone-callout__line" />
        <circle ref={anchorDotRef} className="drone-callout__dot" r="4.5" />
        <circle ref={endDotRef} className="drone-callout__dot drone-callout__dot--end" r="4" />
      </svg>
      <div ref={labelRef} className="drone-callout__label">
        <span ref={titleRef} className="drone-callout__title" />
        <span ref={descriptionRef} className="drone-callout__description" />
      </div>
    </div>
  )
}
