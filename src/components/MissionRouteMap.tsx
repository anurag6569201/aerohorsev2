import './MissionRouteMap.css'

export type MissionRouteMapProps = {
  /** Label for the launch / origin node */
  origin?: string
  /** Label for the intermediate waypoint node */
  waypoint?: string
  /** Label for the destination node */
  target?: string
  /** Caption for the first (completed) leg, e.g. "4.2 km · flown" */
  legOne?: string
  /** Caption for the second (in-progress) leg, e.g. "6.8 km · enroute" */
  legTwo?: string
  /** Small status tag rendered in the top-left corner */
  status?: string
}

/**
 * A legible mission-route visual: origin → waypoint → target with a
 * completed leg, an animated in-progress leg, and per-leg captions.
 * Colors follow --route-accent / --route-accent-alt CSS variables.
 */
export default function MissionRouteMap({
  origin = 'Base',
  waypoint = 'Waypoint',
  target = 'Target',
  legOne = '4.2 km · flown',
  legTwo = '6.8 km · enroute',
  status = 'Live route',
}: MissionRouteMapProps) {
  return (
    <svg className="mission-route" viewBox="0 0 200 124" aria-hidden="true">
      {/* completed leg */}
      <path className="mission-route__leg mission-route__leg--flown" d="M24 98 C 52 88, 74 76, 98 64" />
      {/* in-progress leg */}
      <path className="mission-route__leg mission-route__leg--active" d="M98 64 C 122 52, 144 40, 164 26" />

      {/* nodes */}
      <circle className="mission-route__node" cx="24" cy="98" r="3.2" />
      <circle className="mission-route__node" cx="98" cy="64" r="3.2" />
      <circle className="mission-route__pulse" cx="164" cy="26" r="7" />
      <circle className="mission-route__node mission-route__node--target" cx="164" cy="26" r="3.6" />

      {/* node labels */}
      <text className="mission-route__label" x="24" y="111">{origin}</text>
      <text className="mission-route__label mission-route__label--waypoint" x="105" y="68">{waypoint}</text>
      <text className="mission-route__label mission-route__label--target" x="164" y="13.5">{target}</text>

      {/* leg captions */}
      <text className="mission-route__meta" x="40" y="76">{legOne}</text>
      <text className="mission-route__meta" x="116" y="38">{legTwo}</text>

      {/* status tag */}
      <text className="mission-route__status" x="8" y="12">{status}</text>
    </svg>
  )
}
