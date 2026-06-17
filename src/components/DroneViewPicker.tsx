import { DRONE_VIEW_DEFINITIONS, type DroneViewId } from '../lib/computeDroneCameraViews'
import './DroneViewPicker.css'

type DroneViewPickerProps = {
  activeView: DroneViewId
  onChange: (view: DroneViewId) => void
}

export default function DroneViewPicker({ activeView, onChange }: DroneViewPickerProps) {
  return (
    <div className="drone-view-picker" role="toolbar" aria-label="Drone camera views">
      {DRONE_VIEW_DEFINITIONS.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          className={`drone-view-picker__button${activeView === id ? ' drone-view-picker__button--active' : ''}`}
          aria-pressed={activeView === id}
          onClick={() => onChange(id)}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
