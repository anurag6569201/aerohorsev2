import { Box3, Mesh, Object3D, Quaternion, Vector3 } from 'three'
import { getMeshWorldCenter, findLensMesh } from './droneMeshSelection'

export type DroneViewId = 'overview' | 'gimbal' | 'gimbal-pov' | 'top' | 'front' | 'side'

export type DroneCameraView = {
  position: Vector3
  target: Vector3
  fov: number
  up?: Vector3
}

export const DRONE_VIEW_DEFINITIONS: { id: DroneViewId; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'gimbal', label: 'Gimbal' },
  { id: 'gimbal-pov', label: 'Camera POV' },
  { id: 'top', label: 'Top' },
  { id: 'front', label: 'Front' },
  { id: 'side', label: 'Side' },
]

export type DroneFramePaddingFactors = { x: number; y: number; z: number }

const ZERO_FRAME_PADDING: DroneFramePaddingFactors = { x: 0, y: 0, z: 0 }

/** Base padding applied to every view unless overridden in DRONE_VIEW_FRAME_PADDING. */
export const DRONE_FRAME_PADDING_DEFAULT: DroneFramePaddingFactors = ZERO_FRAME_PADDING

/** Per-view screen-framing padding as a fraction of the model's max dimension.
 *  Merged on top of DRONE_FRAME_PADDING_DEFAULT for that view only.
 *  Negative Y moves the drone higher on screen; positive Y moves it lower. */
export const DRONE_VIEW_FRAME_PADDING: Partial<Record<DroneViewId, DroneFramePaddingFactors>> = {
  front: { x: 0, y: -0.10, z: 0 },
  'gimbal-pov': { x: 0, y: 0.0005, z: 0 },
  // overview: { x: 0, y: 0, z: 0 },
}

function resolveFramePaddingFactors(viewId: DroneViewId): DroneFramePaddingFactors {
  const override = DRONE_VIEW_FRAME_PADDING[viewId]
  if (!override) return DRONE_FRAME_PADDING_DEFAULT

  return {
    x: override.x ?? DRONE_FRAME_PADDING_DEFAULT.x,
    y: override.y ?? DRONE_FRAME_PADDING_DEFAULT.y,
    z: override.z ?? DRONE_FRAME_PADDING_DEFAULT.z,
  }
}

export function getDroneViewFramePadding(viewId: DroneViewId, maxDim: number): Vector3 {
  const factors = resolveFramePaddingFactors(viewId)
  return new Vector3(maxDim * factors.x, maxDim * factors.y, maxDim * factors.z)
}

function getFrameCenter(center: Vector3, maxDim: number, viewId: DroneViewId): Vector3 {
  return center.clone().add(getDroneViewFramePadding(viewId, maxDim))
}

function buildView(
  center: Vector3,
  maxDim: number,
  viewId: DroneViewId,
  positionOffset: Vector3,
  fov: number,
): DroneCameraView {
  return viewAroundFrameCenter(getFrameCenter(center, maxDim, viewId), positionOffset, fov)
}

function viewAroundFrameCenter(
  frameCenter: Vector3,
  positionOffset: Vector3,
  fov: number,
): DroneCameraView {
  return {
    target: frameCenter.clone(),
    position: frameCenter.clone().add(positionOffset),
    fov,
  }
}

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

function getGimbalLensBox(gimbal: Object3D): Box3 {
  const lensBox = new Box3()

  gimbal.traverse((child) => {
    if ((child as Mesh).isMesh) {
      lensBox.expandByObject(child)
    }
  })

  return lensBox
}

function getGimbalAxes(gimbal: Object3D) {
  const quaternion = new Quaternion()
  gimbal.getWorldQuaternion(quaternion)

  return {
    forward: new Vector3(0, 0, -1).applyQuaternion(quaternion),
    up: new Vector3(0, 1, 0).applyQuaternion(quaternion).normalize(),
    quaternion,
  }
}

function getFrontGlassPoint(gimbal: Object3D): Vector3 {
  gimbal.updateMatrixWorld(true)

  const lensBox = getGimbalLensBox(gimbal)
  const { forward } = getGimbalAxes(gimbal)
  const lensCenter = lensBox.getCenter(new Vector3())

  let maxForward = -Infinity
  for (const corner of getBoxCorners(lensBox)) {
    maxForward = Math.max(maxForward, corner.clone().sub(lensCenter).dot(forward))
  }

  return lensCenter.clone().add(forward.multiplyScalar(maxForward))
}

function computeMeshFocusView(mesh: Mesh, maxDim: number, fov: number): DroneCameraView {
  mesh.updateWorldMatrix(true, false)
  const frameCenter = getMeshWorldCenter(mesh).add(getDroneViewFramePadding('gimbal', maxDim))
  const viewDistance = Math.max(maxDim * 0.55, 0.35)

  return viewAroundFrameCenter(
    frameCenter,
    new Vector3(0, maxDim * 0.06, viewDistance),
    fov,
  )
}

function offsetFromNode(
  origin: Vector3,
  quaternion: Quaternion,
  localOffset: [number, number, number],
): Vector3 {
  return origin.clone().add(new Vector3(...localOffset).applyQuaternion(quaternion))
}

/**
 * Portrait screens crop the horizontal field of view, which makes the drone
 * (a wide model) look oversized and clipped on phones. Pull the camera back
 * proportionally instead of widening the FOV so there is no lens distortion.
 * Landscape / desktop viewports (aspect >= 1) are completely unaffected.
 */
function getViewportAspect(): number {
  if (typeof window === 'undefined') return 16 / 9
  return window.innerWidth / Math.max(1, window.innerHeight)
}

function portraitDistanceBoost(aspect: number, strength: number): number {
  if (aspect >= 1) return 1
  const fullBoost = Math.min(1.9, 0.95 / aspect)
  return 1 + (fullBoost - 1) * strength
}

/** How strongly each view compensates on portrait. The video POV pulls back
 *  less so the lens keeps filling most of the frame during the scrub. */
const PORTRAIT_BOOST_STRENGTH: Record<DroneViewId, number> = {
  overview: 1,
  gimbal: 0.8,
  'gimbal-pov': 0.6,
  top: 1,
  front: 1,
  side: 1,
}

function applyPortraitCompensation(views: Record<DroneViewId, DroneCameraView>) {
  const aspect = getViewportAspect()
  if (aspect >= 1) return

  for (const id of Object.keys(views) as DroneViewId[]) {
    const view = views[id]
    const boost = portraitDistanceBoost(aspect, PORTRAIT_BOOST_STRENGTH[id])
    view.position = view.target
      .clone()
      .add(view.position.clone().sub(view.target).multiplyScalar(boost))
  }
}

export function computeDroneCameraViews(
  model: Object3D,
  selectedMesh?: Mesh | null,
): Record<DroneViewId, DroneCameraView> {
  model.updateMatrixWorld(true)

  const box = new Box3().setFromObject(model)
  const center = box.getCenter(new Vector3())
  const size = box.getSize(new Vector3())
  const maxDim = Math.max(size.x, size.y, size.z)
  const fitDistance = maxDim * 1.85

  const focusMesh = selectedMesh ?? findLensMesh(model)

  const views: Record<DroneViewId, DroneCameraView> = {
    overview: buildView(
      center,
      maxDim,
      'overview',
      new Vector3(fitDistance * 0.55, fitDistance * 0.35, fitDistance * 0.75),
      45,
    ),
    gimbal: buildView(
      center,
      maxDim,
      'gimbal',
      new Vector3(maxDim * 0.35, maxDim * 0.2, maxDim * 0.45),
      32,
    ),
    'gimbal-pov': buildView(
      center,
      maxDim,
      'gimbal-pov',
      new Vector3(0.03, maxDim * 0.05, maxDim * 0.38),
      10,
    ),
    top: buildView(center, maxDim, 'top', new Vector3(0, fitDistance, 0.001), 40),
    front: buildView(
      center,
      maxDim,
      'front',
      new Vector3(0, maxDim * 0.2, fitDistance * 0.7),
      42,
    ),
    side: buildView(
      center,
      maxDim,
      'side',
      new Vector3(fitDistance, maxDim * 0.12, maxDim * 0.15),
      42,
    ),
  }

  if (focusMesh) {
    views.gimbal = computeMeshFocusView(focusMesh, maxDim, 32)
  }

  const gimbal = model.getObjectByName('camera2.002_0')
  if (gimbal) {
    const { quaternion } = getGimbalAxes(gimbal)
    const frontGlass = focusMesh ? getMeshWorldCenter(focusMesh) : getFrontGlassPoint(gimbal)
    const gimbalFrameCenter = frontGlass.clone().add(getDroneViewFramePadding('gimbal', maxDim))

    if (!focusMesh) {
      views.gimbal = {
        position: offsetFromNode(gimbalFrameCenter, quaternion, [0.14, 0.08, 0.22]),
        target: gimbalFrameCenter,
        fov: 32,
      }
    }
  }

  applyPortraitCompensation(views)

  return views
}
