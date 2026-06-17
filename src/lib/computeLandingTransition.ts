import { Box3, Object3D, Vector3 } from 'three'
import { findLensMesh, getMeshWorldCenter } from './droneMeshSelection'
import {
  computeDroneCameraViews,
  getDroneViewFramePadding,
  type DroneCameraView,
} from './computeDroneCameraViews'

function lerpScalar(a: number, b: number, t: number) {
  return a + (b - a) * t
}

function quadraticBezierVector3(a: Vector3, b: Vector3, c: Vector3, t: number): Vector3 {
  const oneMinusT = 1 - t
  return new Vector3(
    oneMinusT * oneMinusT * a.x + 2 * oneMinusT * t * b.x + t * t * c.x,
    oneMinusT * oneMinusT * a.y + 2 * oneMinusT * t * b.y + t * t * c.y,
    oneMinusT * oneMinusT * a.z + 2 * oneMinusT * t * b.z + t * t * c.z,
  )
}

export function sampleLandingTransition(
  model: Object3D,
  progress: number,
  selectedMesh?: Parameters<typeof computeDroneCameraViews>[1],
): DroneCameraView {
  model.updateMatrixWorld(true)

  const views = computeDroneCameraViews(model, selectedMesh)
  const start = views['gimbal-pov']
  const end = views.front

  const box = new Box3().setFromObject(model)
  const center = box.getCenter(new Vector3())
  const size = box.getSize(new Vector3())
  const maxDim = Math.max(size.x, size.y, size.z)
  const focusMesh = selectedMesh ?? findLensMesh(model)
  const lensCenter = (focusMesh ? getMeshWorldCenter(focusMesh) : center.clone()).add(
    getDroneViewFramePadding('gimbal-pov', maxDim),
  )

  const t = Math.max(0, Math.min(1, progress))
  const defaultUp = new Vector3(0, 1, 0)

  if (t <= 0) {
    return {
      position: start.position.clone(),
      target: start.target.clone(),
      fov: start.fov,
      up: (start.up ?? defaultUp).clone(),
    }
  }

  if (t >= 1) {
    return {
      position: end.position.clone(),
      target: end.target.clone(),
      fov: end.fov,
      up: (end.up ?? defaultUp).clone(),
    }
  }

  const positionControl = start.position
    .clone()
    .lerp(end.position, 0.42)
    .add(new Vector3(0, maxDim * 0.03, maxDim * 0.12))

  const targetBlend = lensCenter.clone().lerp(end.target, t)

  return {
    position: quadraticBezierVector3(start.position, positionControl, end.position, t),
    target: targetBlend,
    fov: lerpScalar(start.fov, end.fov, t),
    up: defaultUp.clone().lerp(end.up ?? defaultUp, t).normalize(),
  }
}
