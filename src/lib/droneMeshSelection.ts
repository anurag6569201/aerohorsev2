import { Box3, Mesh, Vector3, type Object3D } from 'three'
import type { MeshStandardMaterial } from 'three'

export const LENS_MATERIAL_NAME = 'Material.009'
export const LEGACY_LENS_MATERIAL_NAME = 'Material.007'

const HIGHLIGHT_EMISSIVE = 0x4466cc
const HIGHLIGHT_INTENSITY = 1

type MaterialSnapshot = {
  emissive: MeshStandardMaterial['emissive']
  emissiveIntensity: number
}

function getMaterial(mesh: Mesh): MeshStandardMaterial | null {
  const material = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material
  if (!material || !('emissive' in material)) return null
  return material as MeshStandardMaterial
}

function isDescendantOf(object: Object3D, ancestor: Object3D): boolean {
  let current = object.parent

  while (current) {
    if (current === ancestor) return true
    current = current.parent
  }

  return false
}

export function findMeshesByMaterialName(root: Object3D, materialName: string): Mesh[] {
  const matches: Mesh[] = []

  root.traverse((child) => {
    if (!(child as Mesh).isMesh) return

    const mesh = child as Mesh
    const material = getMaterial(mesh)
    if (material?.name === materialName) {
      matches.push(mesh)
    }
  })

  return matches
}

export function findLensMesh(root: Object3D): Mesh | null {
  const matches = findMeshesByMaterialName(root, LENS_MATERIAL_NAME)
  if (matches.length === 0) return null
  if (matches.length === 1) return matches[0]

  const gimbal = root.getObjectByName('camera2.002_0')
  if (gimbal) {
    const gimbalMatch = matches.find((mesh) => isDescendantOf(mesh, gimbal))
    if (gimbalMatch) return gimbalMatch
  }

  return matches[0]
}

export function setLensMeshesVisible(root: Object3D, visible: boolean) {
  for (const mesh of findMeshesByMaterialName(root, LENS_MATERIAL_NAME)) {
    mesh.visible = visible
  }
}

export function setLegacyLensMeshesVisible(root: Object3D, visible: boolean) {
  for (const mesh of findMeshesByMaterialName(root, LEGACY_LENS_MATERIAL_NAME)) {
    mesh.visible = visible
  }
}

export function getMeshDisplayName(mesh: Mesh): string {
  const material = getMaterial(mesh)
  if (material?.name === LENS_MATERIAL_NAME) return 'Lens'
  if (material?.name) return material.name
  if (mesh.name) return mesh.name
  return mesh.parent?.name ?? 'Drone part'
}

export function applyMeshHighlight(mesh: Mesh) {
  const material = getMaterial(mesh)
  if (!material) return

  if (!mesh.userData.selectionSnapshot) {
    mesh.userData.selectionSnapshot = {
      emissive: material.emissive.clone(),
      emissiveIntensity: material.emissiveIntensity ?? 0,
    } satisfies MaterialSnapshot
  }

  material.emissive.setHex(HIGHLIGHT_EMISSIVE)
  material.emissiveIntensity = HIGHLIGHT_INTENSITY
}

export function clearMeshHighlight(mesh: Mesh) {
  const material = getMaterial(mesh)
  const snapshot = mesh.userData.selectionSnapshot as MaterialSnapshot | undefined
  if (!material || !snapshot) return

  material.emissive.copy(snapshot.emissive)
  material.emissiveIntensity = snapshot.emissiveIntensity
  delete mesh.userData.selectionSnapshot
}

export function getMeshWorldCenter(mesh: Mesh, target = new Vector3()): Vector3 {
  mesh.updateWorldMatrix(true, false)

  const geometry = mesh.geometry
  if (geometry.boundingBox === null) {
    geometry.computeBoundingBox()
  }

  if (geometry.boundingBox) {
    return geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld).getCenter(target)
  }

  return new Box3().setFromObject(mesh).getCenter(target)
}

export function getMeshSelectionAnchor(mesh: Mesh, target = new Vector3()): Vector3 {
  const hitPoint = mesh.userData.selectionHitPoint as Vector3 | undefined
  if (hitPoint) {
    return target.copy(hitPoint)
  }

  return getMeshWorldCenter(mesh, target)
}
