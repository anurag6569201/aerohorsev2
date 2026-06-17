export type DroneCalloutOverlay = {
  root: HTMLDivElement
  line: SVGPathElement
  anchorDot: SVGCircleElement
  endDot: SVGCircleElement
  label: HTMLDivElement
  title: HTMLSpanElement
  description: HTMLSpanElement
}

const LINE_TEXT_GAP = 18
const LABEL_VERTICAL_HALF = 40

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

function getLabelWidth(viewportWidth: number) {
  return Math.min(256, viewportWidth * 0.42)
}

export function computeCalloutLayout(
  anchor: { x: number; y: number },
  viewport: { width: number; height: number },
) {
  const margin = 28
  const centerX = viewport.width * 0.5
  const labelWidth = getLabelWidth(viewport.width)

  // Keep labels on the outside edges, away from the centered drone.
  const placeOnLeft = anchor.x < centerX

  const labelX = placeOnLeft
    ? margin + labelWidth
    : viewport.width - margin - labelWidth

  const align = placeOnLeft ? 'left' : 'right'

  const lineY = clamp(
    anchor.y,
    margin + LABEL_VERTICAL_HALF,
    viewport.height - margin - LABEL_VERTICAL_HALF,
  )

  const lineEndX = placeOnLeft
    ? labelX + LINE_TEXT_GAP
    : labelX - LINE_TEXT_GAP

  const path =
    Math.abs(anchor.y - lineY) > 1
      ? `M ${anchor.x} ${anchor.y} L ${anchor.x} ${lineY} L ${lineEndX} ${lineY}`
      : `M ${anchor.x} ${anchor.y} L ${lineEndX} ${lineY}`

  return {
    path,
    labelX,
    labelY: lineY,
    align,
    lineEndX,
    lineEndY: lineY,
  }
}

export function updateCalloutOverlay(
  overlay: DroneCalloutOverlay,
  anchor: { x: number; y: number },
  viewport: { width: number; height: number },
) {
  const { path, labelX, labelY, align, lineEndX, lineEndY } = computeCalloutLayout(anchor, viewport)

  overlay.line.setAttribute('d', path)
  overlay.anchorDot.setAttribute('cx', String(anchor.x))
  overlay.anchorDot.setAttribute('cy', String(anchor.y))
  overlay.endDot.setAttribute('cx', String(lineEndX))
  overlay.endDot.setAttribute('cy', String(lineEndY))
  overlay.label.style.left = `${labelX}px`
  overlay.label.style.top = `${labelY}px`
  overlay.label.dataset.align = align
}
