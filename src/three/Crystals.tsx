import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { useAtmosphereRef } from './AtmosphereContext'
import { groundHeight } from './geometry'

const CRYSTALS: Array<[number, number, number]> = [
  [1.55, 0, -2.35],
  [-0.85, 0, 2.55],
  [2.55, 0, -0.55],
  [-2.85, 0, 1.85],
]

export function Crystals({ extra }: { extra: boolean }) {
  const group = useRef<THREE.Group>(null)
  const atmosphere = useAtmosphereRef()
  const items = extra ? [...CRYSTALS, [0.95, 0, 2.75] as [number, number, number], [-1.9, 0, -2.7] as [number, number, number]] : CRYSTALS

  useFrame(({ clock }) => {
    if (!group.current) return
    const air = atmosphere.current
    group.current.children.forEach((child, index) => {
      child.rotation.y = clock.elapsedTime * 0.25 + index
      child.position.y = groundHeight(items[index][0], items[index][2]) + 0.22 + Math.sin(clock.elapsedTime + index) * 0.03
      const mesh = child.children[0] as THREE.Mesh | undefined
      if (mesh && mesh.material instanceof THREE.MeshStandardMaterial) {
        mesh.material.emissive.setRGB(air.crystal[0], air.crystal[1], air.crystal[2])
        mesh.material.color.setRGB(air.crystal[0], air.crystal[1], air.crystal[2])
        mesh.material.emissiveIntensity = 0.55 + air.lantern * 0.35
      }
    })
  })

  return (
    <group ref={group}>
      {items.map((crystal) => (
        <group key={crystal.join('-')} position={[crystal[0], groundHeight(crystal[0], crystal[2]) + 0.22, crystal[2]]}>
          <mesh>
            <octahedronGeometry args={[0.16, 0]} />
            <meshStandardMaterial
              color="#c7b8ff"
              emissive="#c7b8ff"
              emissiveIntensity={0.7}
              roughness={0.25}
              metalness={0.2}
              transparent
              opacity={0.92}
            />
          </mesh>
          <pointLight intensity={0.35} distance={2.2} color="#c7b8ff" />
        </group>
      ))}
    </group>
  )
}
