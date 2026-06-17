import { Box3, Euler, Mesh, Object3D, Vector3 } from 'three'

function getBoxCorners(box: Box3): Vector3[] {
  const { min, max } = box

  return [
    new Vector3(min.x, min.y, min.z),
    new Vector3(max.x, min.y, min.z),
    new Vector3(min.x, max.y, min.z),
    new Vector3(max.x, max.y, min.z),
    new Vector3(min.x, min.y, max.z),
    new Vector3(max.x, min.y, max.z),
    new Vector3(min.x, max.y, max.z),
    new Vector3(max.x, max.y, max.z),
  ]
}

export type LensPortalTransform = {
  localPosition: Vector3
  radius: number
  rotation: Euler
}

export function computeLensPortalLocalTransform(
  lensMesh: Mesh,
  gimbal: Object3D,
): LensPortalTransform {
  lensMesh.updateWorldMatrix(true, false)
  gimbal.updateWorldMatrix(true, false)

  const lensBox = new Box3().setFromObject(lensMesh)
  const lensCenter = lensBox.getCenter(new Vector3())
  const gimbalForward = new Vector3(0, 0, -1).transformDirection(gimbal.matrixWorld)

  let maxForward = -Infinity
  for (const corner of getBoxCorners(lensBox)) {
    maxForward = Math.max(maxForward, corner.clone().sub(lensCenter).dot(gimbalForward))
  }

  const frontWorld = lensCenter.clone().add(gimbalForward.clone().multiplyScalar(maxForward))
  const localPosition = gimbal.worldToLocal(frontWorld.clone())

  let radius = 0
  for (const corner of getBoxCorners(lensBox)) {
    const relative = corner.clone().sub(lensCenter)
    const onPlane = relative.sub(gimbalForward.clone().multiplyScalar(relative.dot(gimbalForward)))
    radius = Math.max(radius, onPlane.length())
  }

  localPosition.add(new Vector3(0, 0, -0.0008))

  return {
    localPosition,
    radius: radius * 0.96,
    rotation: new Euler(0, Math.PI, 0),
  }
}
