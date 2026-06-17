/** SVG path strings in 0–1 objectBoundingBox space for flubber clip-path morphing. */

export const CLIP_SHAPES = {
  /** Collapsed left edge — reveal hidden */
  panelRevealStart: 'M 0 0 L 0 0 L 0 1 L 0 1 Z',
  /** Full panel with angled trailing cut */
  panelRevealEnd: 'M 0 0 L 1 0 L 0.88 1 L 0 1 Z',

  /** Compact circular hotspot shield */
  hotspotIdle: 'M 0.5 0.08 A 0.42 0.42 0 1 1 0.499 0.08 Z',
  /** Expanded shield silhouette */
  hotspotExpanded:
    'M 0.5 0.02 L 0.92 0.18 L 0.92 0.58 C 0.92 0.78 0.72 0.96 0.5 0.98 C 0.28 0.96 0.08 0.78 0.08 0.58 L 0.08 0.18 Z',
} as const

export type ClipShapeKey = keyof typeof CLIP_SHAPES

const SVG_NS = 'http://www.w3.org/2000/svg'

let clipIdCounter = 0

export function createSvgClipPath(element: HTMLElement, initialPath: string) {
  const id = `clip-morph-${++clipIdCounter}`
  const svg = document.createElementNS(SVG_NS, 'svg')
  svg.setAttribute('width', '0')
  svg.setAttribute('height', '0')
  svg.style.position = 'absolute'
  svg.style.overflow = 'hidden'

  const defs = document.createElementNS(SVG_NS, 'defs')
  const clipPath = document.createElementNS(SVG_NS, 'clipPath')
  clipPath.setAttribute('id', id)
  clipPath.setAttribute('clipPathUnits', 'objectBoundingBox')

  const pathNode = document.createElementNS(SVG_NS, 'path')
  pathNode.setAttribute('d', initialPath)

  clipPath.appendChild(pathNode)
  defs.appendChild(clipPath)
  svg.appendChild(defs)
  element.appendChild(svg)

  return {
    id,
    pathNode,
    cleanup: () => {
      svg.remove()
    },
  }
}

export function setClipPathUrl(element: HTMLElement, id: string) {
  element.style.clipPath = `url(#${id})`
}
