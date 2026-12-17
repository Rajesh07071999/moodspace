import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { useSettingsStore } from '../store/settingsStore'
import { useAtmosphereRef } from './AtmosphereContext'
import { groundHeight } from './geometry'

const LANTERN_SPOTS: Array<[number, number]> = [
  [-0.7, 1.55],
  [1.15, 1.35],
  [-1.85, 0.55],
  [1.9, -0.15],
]

export function Lanterns() {
  const group = useRef<THREE.Group>(null)
  const atmosphere = useAtmosphereRef()
  const equipped = useSettingsStore((state) => state.equippedDecor)
  const showDecor = equipped.includes('lanterns')

  useFrame(({ clock }) => {
    if (!group.current) return
    const glow = Math.max(atmosphere.current.lantern, showDecor ? 0.55 : 0)
    group.current.visible = glow > 0.12
    group.current.children.forEach((child, index) => {
      const light = child.children[1] as THREE.PointLight | undefined
      if (light) light.intensity = glow * (0.45 + Math.sin(clock.elapsedTime * 2 + index) * 0.08)
      child.position.y = groundHeight(LANTERN_SPOTS[index][0], LANTERN_SPOTS[index][1]) + 0.28
    })
  })

  return (
    <group ref={group}>
      {LANTERN_SPOTS.map((spot) => (
        <group key={spot.join('-')} position={[spot[0], groundHeight(spot[0], spot[1]) + 0.28, spot[1]]}>
          <mesh>
            <sphereGeometry args={[0.08, 12, 12]} />
            <meshStandardMaterial color="#f8d99a" emissive="#f8d99a" emissiveIntensity={1.1} />
          </mesh>
          <pointLight color="#f8d99a" distance={2.4} intensity={0.4} />
          <mesh position={[0, -0.16, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.22, 6]} />
            <meshStandardMaterial color="#5a4638" />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export function Decorations() {
  const equipped = useSettingsStore((state) => state.equippedDecor)
  const stars = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    if (stars.current) stars.current.rotation.y = clock.elapsedTime * 0.15
  })

  return (
    <group>
      {equipped.includes('bench') ? (
        <group position={[1.35, groundHeight(1.35, 0.85), 0.85]} rotation={[0, -0.6, 0]}>
          <mesh position={[0, 0.16, 0]} castShadow>
            <boxGeometry args={[0.7, 0.06, 0.28]} />
            <meshStandardMaterial color="#8a5a3c" />
          </mesh>
          <mesh position={[-0.26, 0.08, 0]}>
            <boxGeometry args={[0.06, 0.16, 0.24]} />
            <meshStandardMaterial color="#6d4630" />
          </mesh>
          <mesh position={[0.26, 0.08, 0]}>
            <boxGeometry args={[0.06, 0.16, 0.24]} />
            <meshStandardMaterial color="#6d4630" />
          </mesh>
        </group>
      ) : null}
      {equipped.includes('star-mobile') ? (
        <group ref={stars} position={[0.2, 2.35, 0.3]}>
          {[0, 1, 2, 3, 4].map((index) => {
            const angle = (index / 5) * Math.PI * 2
            return (
              <mesh key={index} position={[Math.cos(angle) * 0.45, Math.sin(index) * 0.05, Math.sin(angle) * 0.45]}>
                <octahedronGeometry args={[0.05, 0]} />
                <meshStandardMaterial color="#f8d99a" emissive="#f8d99a" emissiveIntensity={0.8} />
              </mesh>
            )
          })}
        </group>
      ) : null}
    </group>
  )
}
