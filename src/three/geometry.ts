import * as THREE from 'three'
import { fbm } from './noise'

export const ISLAND_TOP = 1.36
export const POND = { x: -1.72, z: 1.55, radius: 1.02 }

export function groundHeight(x: number, z: number): number {
  let y = ISLAND_TOP + (fbm(x * 0.55, z * 0.55) - 0.45) * 0.28
  const clearing = Math.hypot(x - 0.18, z - 0.42)
  if (clearing < 1.15) y = THREE.MathUtils.lerp(y, ISLAND_TOP, 1 - clearing / 1.15)
  const pond = Math.hypot(x - POND.x, z - POND.z)
  if (pond < POND.radius + 0.18) y -= (POND.radius + 0.18 - pond) * 0.16
  const rim = Math.hypot(x, z)
  if (rim > 3.55) y -= (rim - 3.55) * 0.12
  return y
}

export function createIslandGeometry(): THREE.BufferGeometry {
  const geometry = new THREE.CylinderGeometry(4.42, 1.22, 2.85, 80, 28, false)
  const position = geometry.attributes.position
  const colors: number[] = []
  const grass = new THREE.Color('#6fbf74')
  const grassDeep = new THREE.Color('#3d8a55')
  const dirt = new THREE.Color('#8b5b3c')
  const rock = new THREE.Color('#6d6678')
  const rockDeep = new THREE.Color('#3c384c')
  const moss = new THREE.Color('#4f7d62')

  for (let i = 0; i < position.count; i += 1) {
    let x = position.getX(i)
    let y = position.getY(i)
    let z = position.getZ(i)
    const radius = Math.hypot(x, z)
    const n = fbm(x * 0.32 + 9.2, z * 0.32 + 2.4)
    const ridge = (n - 0.5) * 0.38 * THREE.MathUtils.smoothstep(radius, 0.3, 4.3)

    if (radius > 0.001) {
      x += (x / radius) * ridge
      z += (z / radius) * ridge
    }

    if (y > 1.05) {
      y = groundHeight(x, z)
    } else if (y < -0.2) {
      y -= n * 0.32
      if (radius > 0.001) {
        x *= 1 + (n - 0.5) * 0.08
        z *= 1 + (n - 0.5) * 0.08
      }
    } else {
      y += (n - 0.5) * 0.08
    }

    position.setXYZ(i, x, y, z)

    const color = new THREE.Color()
    if (y > 1.12) {
      color.copy(grass).lerp(grassDeep, n * 0.62)
      if (radius > 3.55) color.lerp(dirt, 0.28)
      if (Math.hypot(x - POND.x, z - POND.z) < 1.15) color.lerp(moss, 0.45)
    } else if (y > 0.45) {
      color.copy(dirt).lerp(rock, 0.4 + n * 0.25)
    } else {
      color.copy(rock).lerp(rockDeep, 0.25 + n * 0.6)
    }
    colors.push(color.r, color.g, color.b)
  }

  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  return geometry
}

export function createRockGeometry(seed: number): THREE.BufferGeometry {
  const geometry = new THREE.IcosahedronGeometry(0.28, 1)
  const position = geometry.attributes.position
  for (let i = 0; i < position.count; i += 1) {
    const x = position.getX(i)
    const y = position.getY(i)
    const z = position.getZ(i)
    const n = fbm(x * 3 + seed, z * 3 - seed)
    position.setXYZ(i, x * (0.86 + n * 0.28), y * (0.72 + n * 0.22), z * (0.9 + n * 0.2))
  }
  geometry.computeVertexNormals()
  return geometry
}

export function scatterOnIsland(
  count: number,
  seed: number,
  avoid: Array<{ x: number; z: number; r: number }>,
): Array<{ x: number; y: number; z: number; s: number; r: number }> {
  const points: Array<{ x: number; y: number; z: number; s: number; r: number }> = []
  let i = 0
  let guard = 0
  while (points.length < count && guard < count * 18) {
    guard += 1
    const a = fbm(seed + i * 0.17, i * 0.31) * Math.PI * 2
    const rad = 0.7 + fbm(i * 0.41, seed) * 3.15
    const x = Math.cos(a) * rad
    const z = Math.sin(a) * rad
    i += 1
    if (avoid.some((zone) => Math.hypot(x - zone.x, z - zone.z) < zone.r)) continue
    if (Math.hypot(x, z) > 3.85) continue
    points.push({
      x,
      y: groundHeight(x, z),
      z,
      s: 0.7 + fbm(x, z) * 0.7,
      r: fbm(z, x) * Math.PI * 2,
    })
  }
  return points
}
