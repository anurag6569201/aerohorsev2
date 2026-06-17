import { useEffect, useMemo, useRef } from 'react'
import { useGLTF, Center } from '@react-three/drei'
import type { RefObject } from 'react'
import type { Group, Mesh } from 'three'
import LensVideoPortal from './LensVideoPortal'
import {
  applyMeshHighlight,
  clearMeshHighlight,
  findLensMesh,
  setLegacyLensMeshesVisible,
} from '../lib/droneMeshSelection'

useGLTF.preload('/drone/scene.gltf')

type DroneSceneProps = {
  videoRef: RefObject<HTMLVideoElement | null>
  videoReady: boolean
  selectedMesh: Mesh | null
  onModelReady?: (model: Group) => void
}

export default function DroneScene({
  videoRef,
  videoReady,
  selectedMesh,
  onModelReady,
}: DroneSceneProps) {
  const { scene } = useGLTF('/drone/scene.gltf')
  const model = useMemo(() => scene.clone(true), [scene])
  const groupRef = useRef<Group>(null)
  const highlightedRef = useRef<Mesh | null>(null)
  const lensMesh = useMemo(() => findLensMesh(model), [model])

  useEffect(() => {
    setLegacyLensMeshesVisible(model, false)
  }, [model])

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (!groupRef.current) return
      onModelReady?.(groupRef.current)
    })

    return () => cancelAnimationFrame(frame)
  }, [model, onModelReady])

  useEffect(() => {
    if (highlightedRef.current && highlightedRef.current !== selectedMesh) {
      clearMeshHighlight(highlightedRef.current)
    }

    if (selectedMesh && selectedMesh.visible) {
      applyMeshHighlight(selectedMesh)
      highlightedRef.current = selectedMesh
    } else {
      highlightedRef.current = null
    }
  }, [selectedMesh])

  useEffect(() => {
    return () => {
      if (highlightedRef.current) {
        clearMeshHighlight(highlightedRef.current)
      }
    }
  }, [])

  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight position={[5, 8, 5]} intensity={1.2} />
      <directionalLight position={[-4, 2, -6]} intensity={0.35} />
      <Center>
        <group ref={groupRef}>
          <primitive object={model} />
        </group>
      </Center>
      {lensMesh && (
        <LensVideoPortal
          videoRef={videoRef}
          videoReady={videoReady}
          model={model}
        />
      )}
    </>
  )
}
