import { useEffect, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import type { RefObject } from 'react'
import {
  LinearFilter,
  Mesh,
  MeshStandardMaterial,
  SRGBColorSpace,
  VideoTexture,
  type Object3D,
} from 'three'
import { isMobileExperience } from '../lib/device'
import { findMeshesByMaterialName, LENS_MATERIAL_NAME } from '../lib/droneMeshSelection'
import { remapLensMeshUVs, restoreLensMeshUVs } from '../lib/lensMeshUV'

type LensVideoPortalProps = {
  videoRef: RefObject<HTMLVideoElement | null>
  videoReady: boolean
  model: Object3D
}

type MaterialSnapshot = {
  map: MeshStandardMaterial['map']
  emissiveMap: MeshStandardMaterial['emissiveMap']
  emissive: MeshStandardMaterial['emissive']
  emissiveIntensity: number
  toneMapped: boolean
  transparent: boolean
  opacity: number
  depthWrite: boolean
  metalness: number
  roughness: number
}

function getMaterial(mesh: Mesh): MeshStandardMaterial | null {
  const material = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material
  if (!material || !('map' in material)) return null
  return material as MeshStandardMaterial
}

function configureVideoTexture(texture: VideoTexture, anisotropy: number) {
  texture.colorSpace = SRGBColorSpace
  texture.generateMipmaps = false
  texture.minFilter = LinearFilter
  texture.magFilter = LinearFilter
  texture.anisotropy = isMobileExperience() ? 1 : anisotropy
}

export default function LensVideoPortal({
  videoRef,
  videoReady,
  model,
}: LensVideoPortalProps) {
  const { gl } = useThree()
  const [texture, setTexture] = useState<VideoTexture | null>(null)
  const frameSkipRef = useRef(0)

  useEffect(() => {
    if (!videoReady) return

    const video = videoRef.current
    if (!video) return

    const videoTexture = new VideoTexture(video)
    configureVideoTexture(videoTexture, gl.capabilities.getMaxAnisotropy())

    const lensMeshes = findMeshesByMaterialName(model, LENS_MATERIAL_NAME)
    const snapshots: {
      mesh: Mesh
      material: MaterialSnapshot
      uv: Float32Array
    }[] = []

    for (const mesh of lensMeshes) {
      const material = getMaterial(mesh)
      const uv = remapLensMeshUVs(mesh)
      if (!material || !uv) continue

      mesh.visible = true
      mesh.renderOrder = 2
      snapshots.push({
        mesh,
        uv,
        material: {
          map: material.map,
          emissiveMap: material.emissiveMap,
          emissive: material.emissive.clone(),
          emissiveIntensity: material.emissiveIntensity ?? 0,
          toneMapped: material.toneMapped,
          transparent: material.transparent,
          opacity: material.opacity,
          depthWrite: material.depthWrite,
          metalness: material.metalness,
          roughness: material.roughness,
        },
      })

      material.map = videoTexture
      material.emissiveMap = videoTexture
      material.emissive.setRGB(1, 1, 1)
      material.emissiveIntensity = 1
      material.toneMapped = false
      material.transparent = false
      material.opacity = 1
      material.depthWrite = true
      material.metalness = 0
      material.roughness = 1
      material.needsUpdate = true
    }

    setTexture(videoTexture)

    return () => {
      for (const { mesh, uv, material: snapshot } of snapshots) {
        restoreLensMeshUVs(mesh, uv)

        const material = getMaterial(mesh)
        if (!material) continue

        material.map = snapshot.map
        material.emissiveMap = snapshot.emissiveMap
        material.emissive.copy(snapshot.emissive)
        material.emissiveIntensity = snapshot.emissiveIntensity
        material.toneMapped = snapshot.toneMapped
        material.transparent = snapshot.transparent
        material.opacity = snapshot.opacity
        material.depthWrite = snapshot.depthWrite
        material.metalness = snapshot.metalness
        material.roughness = snapshot.roughness
        material.needsUpdate = true
      }

      videoTexture.dispose()
      setTexture(null)
    }
  }, [gl, model, videoReady, videoRef])

  useFrame(() => {
    if (!texture) return

    if (isMobileExperience()) {
      frameSkipRef.current++
      if (frameSkipRef.current % 2 !== 0) return
    }

    texture.needsUpdate = true
  })

  return null
}
