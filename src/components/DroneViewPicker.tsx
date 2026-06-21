import { DRONE_VIEW_DEFINITIONS, type DroneViewId } from '../lib/computeDroneCameraViews'
import { Maximize, Camera, Video, ArrowUp, ArrowDown, ArrowRight } from 'lucide-react'
import './DroneViewPicker.css'

type DroneViewPickerProps = {
  activeView: DroneViewId
  onChange: (view: DroneViewId) => void
}

const VIEW_ICONS: Record<DroneViewId, React.ReactNode> = {
  'overview': <Maximize size={18} strokeWidth={2} />,
  'gimbal': <Camera size={18} strokeWidth={2} />,
  'gimbal-pov': <Video size={18} strokeWidth={2} />,
  'top': <ArrowUp size={18} strokeWidth={2} />,
  'front': <ArrowDown size={18} strokeWidth={2} />,
  'side': <ArrowRight size={18} strokeWidth={2} />
}

export default function DroneViewPicker({ activeView, onChange }: DroneViewPickerProps) {
  return (
    <div className="drone-view-picker" role="toolbar" aria-label="Drone camera views">
      {DRONE_VIEW_DEFINITIONS.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          title={label}
          className={`drone-view-picker__button${activeView === id ? ' drone-view-picker__button--active' : ''}`}
          aria-pressed={activeView === id}
          aria-label={label}
          onClick={() => onChange(id)}
        >
          {VIEW_ICONS[id]}
        </button>
      ))}
    </div>
  )
}
