import { BufferAttribute, Mesh } from 'three'

export function remapLensMeshUVs(mesh: Mesh): Float32Array | null {
  const geometry = mesh.geometry
  const position = geometry.getAttribute('position')
  const uv = geometry.getAttribute('uv')
  if (!position || !uv) return null

  const original = new Float32Array(uv.array as ArrayLike<number>)

  let minX = Infinity
  let maxX = -Infinity
  let minZ = Infinity
  let maxZ = -Infinity

  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i)
    const z = position.getZ(i)
    minX = Math.min(minX, x)
    maxX = Math.max(maxX, x)
    minZ = Math.min(minZ, z)
    maxZ = Math.max(maxZ, z)
  }

  const rangeX = maxX - minX || 1
  const rangeZ = maxZ - minZ || 1

  for (let i = 0; i < position.count; i++) {
    const u = (position.getX(i) - minX) / rangeX
    const v = (position.getZ(i) - minZ) / rangeZ
    uv.setXY(i, u, v)
  }

  uv.needsUpdate = true
  return original
}

export function restoreLensMeshUVs(mesh: Mesh, original: Float32Array) {
  const uv = mesh.geometry.getAttribute('uv') as BufferAttribute | undefined
  if (!uv) return

  ;(uv.array as Float32Array).set(original)
  uv.needsUpdate = true
}
