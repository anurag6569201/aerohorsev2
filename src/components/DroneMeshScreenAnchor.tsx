import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, type RefObject } from 'react'
import { Vector3, type Mesh } from 'three'
import { type DroneCalloutOverlay, updateCalloutOverlay } from '../lib/droneCalloutLayout'
import { getMeshSelectionAnchor } from '../lib/droneMeshSelection'

type DroneMeshScreenAnchorProps = {
  mesh: Mesh | null
  overlayRef: RefObject<DroneCalloutOverlay | null>
}

export default function DroneMeshScreenAnchor({ mesh, overlayRef }: DroneMeshScreenAnchorProps) {
  const { camera, gl } = useThree()
  const worldAnchor = useRef(new Vector3())
  const projected = useRef(new Vector3())

  useEffect(() => {
    const overlay = overlayRef.current
    if (!overlay || mesh) return

    overlay.root.classList.remove('drone-callout--in-frame')
  }, [mesh, overlayRef])

  useFrame(() => {
    const overlay = overlayRef.current
    if (!overlay) return

    if (!mesh || !mesh.visible) {
      overlay.root.classList.remove('drone-callout--in-frame')
      return
    }

    getMeshSelectionAnchor(mesh, worldAnchor.current)
    projected.current.copy(worldAnchor.current).project(camera)

    if (projected.current.z > 1) {
      overlay.root.classList.remove('drone-callout--in-frame')
      return
    }

    const rect = gl.domElement.getBoundingClientRect()
    const anchor = {
      x: (projected.current.x * 0.5 + 0.5) * rect.width,
      y: (-projected.current.y * 0.5 + 0.5) * rect.height,
    }

    updateCalloutOverlay(overlay, anchor, {
      width: rect.width,
      height: rect.height,
    })
    overlay.root.classList.add('drone-callout--in-frame')
  })

  return null
}
