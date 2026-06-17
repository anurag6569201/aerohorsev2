import './Loader.css'

export default function Loader() {
  return (
    <div className="loader" role="status" aria-live="polite" aria-label="Loading">
      <div className="loader-spinner" aria-hidden="true" />
    </div>
  )
}
