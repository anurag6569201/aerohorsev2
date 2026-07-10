export type ProductPageId =
  | 'surveillance-drone'
  | 'fixed-wing'
  | 'beach-safety-drone'
  | 'delivery-pod'
  | 'skydock'

export type ProductMetric = {
  label: string
  value: string
  detail: string
}

export type ProductMode = {
  label: string
  eyebrow: string
  title: string
  body: string
  telemetry: string[]
}

export type ProductPageContent = {
  id: ProductPageId
  slug: string
  theme: 'watchtower' | 'atlas' | 'rescue' | 'pod' | 'dock'
  eyebrow: string
  title: string
  solidTitle: string
  kicker: string
  lede: string
  imageSrc: string
  accent: string
  accentAlt: string
  stats: ProductMetric[]
  promise: string
  consoleTitle: string
  consoleStatus: string
  modes: ProductMode[]
  capabilities: ProductMetric[]
  workflow: ProductMetric[]
}

export const PRODUCT_PAGES: Record<ProductPageId, ProductPageContent> = {
  'surveillance-drone': {
    id: 'surveillance-drone',
    slug: '/surveillance-drone',
    theme: 'watchtower',
    eyebrow: 'Autonomous Hardware / Persistent Intelligence',
    title: 'Surveillance',
    solidTitle: 'Drone',
    kicker: 'See earlier. Respond faster.',
    lede:
      'A persistent aerial awareness platform for security teams, ports, campuses, and cities that need live intelligence without operational drag.',
    imageSrc: '/crousal_drones/surviallance_drone.webp',
    accent: '#4ad8ff',
    accentAlt: '#8fffcb',
    stats: [
      { label: 'Coverage', value: '12 sq km', detail: 'per patrol orbit' },
      { label: 'Optics', value: '30x EO', detail: 'thermal optional' },
      { label: 'Response', value: '<90 sec', detail: 'from alert to eyes-on' },
      { label: 'Uptime', value: '24/7', detail: 'with skydock rotations' },
    ],
    promise: 'Watchtower-grade awareness, shaped for autonomous patrol loops and incident escalation.',
    consoleTitle: 'Threat mesh',
    consoleStatus: 'Tracking',
    modes: [
      {
        label: 'Perimeter',
        eyebrow: 'Fence-line orbit',
        title: 'Autonomous loops around sensitive boundaries.',
        body: 'The aircraft follows geofenced patrol lanes, slows near anomaly zones, and bookmarks evidence for review.',
        telemetry: ['8 checkpoints', '2 anomalies', '96% confidence'],
      },
      {
        label: 'Pursuit',
        eyebrow: 'Dynamic handoff',
        title: 'Keep moving subjects centered without losing context.',
        body: 'AI target-lock blends visual tracking with route prediction so operators see what changed, not just where the drone flew.',
        telemetry: ['Target locked', '43 km/h vector', 'Relay active'],
      },
      {
        label: 'Night Ops',
        eyebrow: 'Low-light sweep',
        title: 'Thermal-first awareness for dark and dusty environments.',
        body: 'Thermal overlays, low-noise flight plans, and spotlight discipline help teams assess scenes after hours.',
        telemetry: ['Thermal gain 72%', 'Noise damped', 'IR markers 5'],
      },
    ],
    capabilities: [
      { label: 'Edge detection', value: 'On-board AI', detail: 'Classifies motion, vehicles, people, and restricted-zone events.' },
      { label: 'Secure feed', value: 'Encrypted', detail: 'Role-based live view, audit history, and evidence export.' },
      { label: 'Fleet patrols', value: 'Multi-drone', detail: 'Swarm-ready route coverage with command-layer handoffs.' },
    ],
    workflow: [
      { label: 'Detect', value: 'Sensor fusion', detail: 'Map movement, heat, and object confidence into one event stream.' },
      { label: 'Decide', value: 'Priority queue', detail: 'Escalate only what needs human attention.' },
      { label: 'Dispatch', value: 'Live handoff', detail: 'Share coordinates, clips, and route context with field teams.' },
    ],
  },
  'fixed-wing': {
    id: 'fixed-wing',
    slug: '/fixed-wing',
    theme: 'atlas',
    eyebrow: 'Autonomous Hardware / Long Range',
    title: 'Fixed',
    solidTitle: 'Wing',
    kicker: 'Long distance autonomy for big terrain.',
    lede:
      'A high-endurance autonomous aircraft for mapping corridors, monitoring infrastructure, and covering remote regions with fewer launches.',
    imageSrc: '/crousal_drones/fixed_wing.webp',
    accent: '#7df0ff',
    accentAlt: '#ffd166',
    stats: [
      { label: 'Range', value: '120 km', detail: 'survey corridor' },
      { label: 'Endurance', value: '3.5 hr', detail: 'efficient cruise' },
      { label: 'Cruise', value: '95 km/h', detail: 'wind-adaptive' },
      { label: 'Mapping', value: '2 cm/px', detail: 'payload dependent' },
    ],
    promise: 'Aerial atlas creation for pipelines, highways, coastlines, farms, and wide-area inspection.',
    consoleTitle: 'Flight atlas',
    consoleStatus: 'Surveying',
    modes: [
      {
        label: 'Corridor',
        eyebrow: 'Linear survey',
        title: 'Trace roads, rails, pipelines, and transmission routes.',
        body: 'Adaptive waypoints preserve overlap, turn radius, and battery reserves even when terrain or wind shifts mid-flight.',
        telemetry: ['84 km corridor', '71% complete', 'Crosswind 11 km/h'],
      },
      {
        label: 'Grid Map',
        eyebrow: 'Orthomosaic pass',
        title: 'Build dense maps with clean overlap discipline.',
        body: 'Camera triggers synchronize with speed, altitude, and light windows for reliable map stitching after landing.',
        telemetry: ['812 captures', '78% overlap', 'GSD 2.4 cm'],
      },
      {
        label: 'Remote Ops',
        eyebrow: 'Beyond-site awareness',
        title: 'Launch once, cover terrain that would take crews hours.',
        body: 'The aircraft keeps telemetry, failsafes, and return corridors visible while working beyond direct operator sightlines.',
        telemetry: ['Signal strong', 'RTL reserve 34%', 'Terrain clear'],
      },
    ],
    capabilities: [
      { label: 'Efficient wing', value: 'Long cruise', detail: 'Covers more ground with less energy than multirotor patrols.' },
      { label: 'Payload bay', value: 'Modular', detail: 'Supports mapping, inspection, and environmental sensing payloads.' },
      { label: 'Route intelligence', value: 'Adaptive', detail: 'Balances wind, terrain, and capture quality in real time.' },
    ],
    workflow: [
      { label: 'Plan', value: 'Draw corridor', detail: 'Set survey width, altitude, overlap, and reserve envelope.' },
      { label: 'Fly', value: 'Autonomous cruise', detail: 'Aircraft optimizes turns and capture timing across the route.' },
      { label: 'Deliver', value: 'Map-ready data', detail: 'Export imagery, incident pins, and flight logs to the command layer.' },
    ],
  },
  'beach-safety-drone': {
    id: 'beach-safety-drone',
    slug: '/beach-safety-drone',
    theme: 'rescue',
    eyebrow: 'Autonomous Hardware / Coastal Response',
    title: 'Beach Safety',
    solidTitle: 'Drone',
    kicker: 'Rescue eyes for every shoreline.',
    lede:
      'A coastal monitoring and response aircraft that spots swimmers in distress, tracks currents, and delivers flotation faster than a boat launch.',
    imageSrc: '/crousal_drones/beach_drone.webp',
    accent: '#1ee6d6',
    accentAlt: '#ff8c42',
    stats: [
      { label: 'Drop time', value: '<60 sec', detail: 'floatation release' },
      { label: 'Patrol', value: '6 km', detail: 'shoreline segment' },
      { label: 'Weather', value: 'IP-rated', detail: 'salt-air protected' },
      { label: 'Detection', value: 'AI surf', detail: 'rip current alerts' },
    ],
    promise: 'A rescue-focused aerial layer that gives lifeguards more reach, better timing, and clearer situational awareness.',
    consoleTitle: 'Rescue board',
    consoleStatus: 'Guarding',
    modes: [
      {
        label: 'Rip Scan',
        eyebrow: 'Current watch',
        title: 'Map water movement before swimmers drift into danger.',
        body: 'The drone compares wave texture, foam trails, and crowd density to highlight risky pockets on the shoreline.',
        telemetry: ['3 risk zones', 'Tide rising', 'Crowd dense'],
      },
      {
        label: 'Rescue Drop',
        eyebrow: 'Floatation delivery',
        title: 'Deliver support while the rescue team moves.',
        body: 'A stabilized drop path places a flotation payload near the swimmer and keeps the victim visible for responders.',
        telemetry: ['Payload armed', 'ETA 00:42', 'Wind safe'],
      },
      {
        label: 'Crowd Watch',
        eyebrow: 'Beach operations',
        title: 'Keep lifeguards aware without overwhelming them.',
        body: 'The command view groups missing-person reports, hazard flags, and crowd clusters into one simple rescue queue.',
        telemetry: ['4 guard towers', '1 medical call', 'Zone B clear'],
      },
    ],
    capabilities: [
      { label: 'Float payload', value: 'Quick release', detail: 'Drop-safe flotation support for emergency response.' },
      { label: 'Coastal AI', value: 'Surf aware', detail: 'Highlights current risks, crowd density, and swimmer drift.' },
      { label: 'Responder sync', value: 'Shared map', detail: 'Hands precise coordinates and live video to lifeguard teams.' },
    ],
    workflow: [
      { label: 'Watch', value: 'Patrol lanes', detail: 'Scan beaches, piers, and high-risk surf windows continuously.' },
      { label: 'Warn', value: 'Risk flags', detail: 'Notify towers when current patterns or crowds become unsafe.' },
      { label: 'Rescue', value: 'Payload drop', detail: 'Deliver flotation and keep the scene visible until contact.' },
    ],
  },
  'delivery-pod': {
    id: 'delivery-pod',
    slug: '/delivery-pod',
    theme: 'pod',
    eyebrow: 'Autonomous Hardware / Ground Logistics',
    title: 'Delivery',
    solidTitle: 'Pod',
    kicker: 'Quiet autonomy at street level.',
    lede:
      'A compact autonomous ground vehicle for campuses, smart communities, industrial sites, and short-haul logistics corridors.',
    imageSrc: '/crousal_drones/delivery_pod.webp',
    accent: '#a7ff6a',
    accentAlt: '#3dd6ff',
    stats: [
      { label: 'Payload', value: '40 kg', detail: 'locked cargo bay' },
      { label: 'Range', value: '35 km', detail: 'urban route' },
      { label: 'Speed', value: '18 km/h', detail: 'pedestrian safe' },
      { label: 'Sensors', value: '360 deg', detail: 'near-field aware' },
    ],
    promise: 'Ground autonomy that moves goods through predictable micro-routes while staying readable to people nearby.',
    consoleTitle: 'Street grid',
    consoleStatus: 'Rolling',
    modes: [
      {
        label: 'Campus',
        eyebrow: 'Human-friendly routes',
        title: 'Move parcels across campuses without vehicle overhead.',
        body: 'The pod follows low-speed corridors, pauses around people, and unlocks only at verified handoff points.',
        telemetry: ['Gate 4 open', '12 stops', 'Bay locked'],
      },
      {
        label: 'Industrial',
        eyebrow: 'Parts shuttle',
        title: 'Keep tools and small components moving between teams.',
        body: 'Route rules prioritize controlled zones, shift timing, and inventory handoffs for factory and warehouse sites.',
        telemetry: ['Kit 17 loaded', 'Dock 3 ETA 03:10', 'Aisle clear'],
      },
      {
        label: 'Community',
        eyebrow: 'Neighborhood logistics',
        title: 'Low-noise delivery for planned communities and resorts.',
        body: 'The pod blends delivery, notification, and secure pickup into one calm ground experience.',
        telemetry: ['Quiet mode', '6 deliveries', 'Recipient nearby'],
      },
    ],
    capabilities: [
      { label: 'Cargo security', value: 'Verified unlock', detail: 'OTP, app, or operator-approved handoff workflows.' },
      { label: 'People-aware', value: '360 sensing', detail: 'Stops, yields, and reroutes around pedestrians and obstacles.' },
      { label: 'Fleet routing', value: 'Multi-pod', detail: 'Balances delivery density, charging, and service windows.' },
    ],
    workflow: [
      { label: 'Load', value: 'Scan bay', detail: 'Cargo is weighed, locked, and assigned to a route.' },
      { label: 'Navigate', value: 'Low-speed autonomy', detail: 'The pod moves through approved lanes with live obstacle logic.' },
      { label: 'Handoff', value: 'Secure pickup', detail: 'Recipients unlock only their assigned compartment.' },
    ],
  },
  skydock: {
    id: 'skydock',
    slug: '/skydock',
    theme: 'dock',
    eyebrow: 'Autonomous Hardware / Robotic Infrastructure',
    title: 'Sky',
    solidTitle: 'Dock',
    kicker: 'The station that keeps fleets alive.',
    lede:
      'A robotic docking, charging, data-sync, and weather-shelter station for autonomous drone networks that need repeatable uptime.',
    imageSrc: '/crousal_drones/skydock.webp',
    accent: '#66e0ff',
    accentAlt: '#b58cff',
    stats: [
      { label: 'Turnaround', value: '<8 min', detail: 'land to launch' },
      { label: 'Charging', value: 'Smart DC', detail: 'battery health aware' },
      { label: 'Sync', value: 'Edge data', detail: 'mission logs uploaded' },
      { label: 'Weather', value: 'Sheltered', detail: 'auto-close bay' },
    ],
    promise: 'Infrastructure for continuous autonomous flight: land, charge, sync, inspect, and relaunch without a manual reset.',
    consoleTitle: 'Dock core',
    consoleStatus: 'Ready',
    modes: [
      {
        label: 'Charge',
        eyebrow: 'Battery-aware docking',
        title: 'Top up aircraft without wasting battery life.',
        body: 'The dock chooses charge profiles from mission urgency, cell health, ambient heat, and upcoming route demand.',
        telemetry: ['Dock 02 active', 'Cell delta 0.03V', 'Ready 07:40'],
      },
      {
        label: 'Shelter',
        eyebrow: 'Weather response',
        title: 'Protect aircraft between flights.',
        body: 'The enclosure reacts to rain, wind, dust, and heat while keeping the command layer aware of readiness.',
        telemetry: ['Bay sealed', 'Humidity 48%', 'Wind 18 km/h'],
      },
      {
        label: 'Relay',
        eyebrow: 'Network node',
        title: 'Turn every dock into a fleet coordination point.',
        body: 'Mission data, health logs, and local airspace context sync from dock to command layer after every landing.',
        telemetry: ['Logs synced', 'Mesh link 99%', 'Firmware current'],
      },
    ],
    capabilities: [
      { label: 'Precision landing', value: 'Visual fiducials', detail: 'Guides repeatable autonomous landing in tight stations.' },
      { label: 'Health checks', value: 'Preflight scan', detail: 'Runs battery, payload, and environmental readiness checks.' },
      { label: 'Fleet uptime', value: 'Relaunch queue', detail: 'Schedules missions across available drones and dock capacity.' },
    ],
    workflow: [
      { label: 'Receive', value: 'Guided landing', detail: 'Dock aligns aircraft and confirms physical lock.' },
      { label: 'Restore', value: 'Charge + sync', detail: 'Battery, mission data, and health status update automatically.' },
      { label: 'Release', value: 'Next mission', detail: 'The command layer relaunches the best-ready asset.' },
    ],
  },
}
