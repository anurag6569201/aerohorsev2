export type CommandFeatureIcon =
  | 'awareness'
  | 'intelligence'
  | 'autonomous'
  | 'mission'

export type CommandFeature = {
  id: string
  title: string
  description: string
  icon: CommandFeatureIcon
}

export const COMMAND_LAYER_SUBTITLE =
  'Operational intelligence for autonomous infrastructure at national scale.'

export const COMMAND_FEATURES: CommandFeature[] = [
  {
    id: 'real-time-awareness',
    title: 'Real-time Awareness',
    description: 'Live situational intelligence across every connected asset and mission zone.',
    icon: 'awareness',
  },
  {
    id: 'predictive-intelligence',
    title: 'Predictive Intelligence',
    description: 'Anticipate disruptions before they impact critical operations.',
    icon: 'intelligence',
  },
  {
    id: 'autonomous-operations',
    title: 'Autonomous Operations',
    description: 'Coordinate fleets, pods, and docks with minimal human intervention.',
    icon: 'autonomous',
  },
  {
    id: 'mission-control',
    title: 'Mission Control',
    description: 'Unified command interface for planning, execution, and oversight.',
    icon: 'mission',
  },
]

export const COMMAND_LAYER_BG_SRC = '/sections/command-center.png'
