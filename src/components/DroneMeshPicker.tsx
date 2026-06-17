import { useEffect, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import { Mesh, Raycaster, Vector2, type Group } from 'three'

const CLICK_DRAG_THRESHOLD_PX = 6

type DroneMeshPickerProps = {
  model: Group | null
  onSelect: (mesh: Mesh | null) => void
}

export default function DroneMeshPicker({ model, onSelect }: DroneMeshPickerProps) {
  const { camera, gl } = useThree()
  const raycaster = useRef(new Raycaster())
  const pointer = useRef(new Vector2())
  const pointerStart = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    if (!model) return

    const dom = gl.domElement

    const pickMesh = (clientX: number, clientY: number) => {
      const rect = dom.getBoundingClientRect()
      pointer.current.x = ((clientX - rect.left) / rect.width) * 2 - 1
      pointer.current.y = -((clientY - rect.top) / rect.height) * 2 + 1

      raycaster.current.setFromCamera(pointer.current, camera)
      const hits = raycaster.current.intersectObject(model, true)
      const meshHit = hits.find((hit) => (hit.object as Mesh).isMesh)

      if (!meshHit) {
        onSelect(null)
        return
      }

      const mesh = meshHit.object as Mesh
      mesh.userData.selectionHitPoint = meshHit.point.clone()
      onSelect(mesh)
    }

    const handlePointerDown = (event: PointerEvent) => {
      pointerStart.current = { x: event.clientX, y: event.clientY }
    }

    const handlePointerUp = (event: PointerEvent) => {
      if (!pointerStart.current) return

      const dx = event.clientX - pointerStart.current.x
      const dy = event.clientY - pointerStart.current.y
      pointerStart.current = null

      if (dx * dx + dy * dy > CLICK_DRAG_THRESHOLD_PX * CLICK_DRAG_THRESHOLD_PX) {
        return
      }

      pickMesh(event.clientX, event.clientY)
    }

    dom.addEventListener('pointerdown', handlePointerDown)
    dom.addEventListener('pointerup', handlePointerUp)

    return () => {
      dom.removeEventListener('pointerdown', handlePointerDown)
      dom.removeEventListener('pointerup', handlePointerUp)
    }
  }, [camera, gl, model, onSelect])

  return null
}
