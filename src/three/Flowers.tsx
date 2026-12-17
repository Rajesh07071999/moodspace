import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useSettingsStore } from '../store/settingsStore'
import { useAtmosphereRef } from './AtmosphereContext'
import { scatterOnIsland } from './geometry'

const PETAL_COLORS = ['#f7b8ce', '#f8d99a', '#c7b8ff', '#ffffff', '#91cfcb']

export function Flowers({
  extra,
  density = 0.55,
  tint,
}: {
  extra: boolean
  density?: number
  tint?: string
}) {
  const group = useRef<THREE.Group>(null)
  const atmosphere = useAtmosphereRef()
  const reduce3d = useSettingsStore((state) => state.reduce3d)
  const base = extra ? 46 : reduce3d ? 18 : 32
  const count = Math.max(8, Math.round(base * (0.45 + density)))
  const flowers = useMemo(
    () =>
      scatterOnIsland(count, 12.4, [
        { x: 0.18, z: 0.42, r: 0.7 },
        { x: -1.55, z: 1.28, r: 1.05 },
      ]),
    [count],
  )

  useFrame(({ clock }) => {
    if (!group.current) return
    const open = atmosphere.current.flowerOpen
    const t = clock.elapsedTime
    group.current.children.forEach((child, index) => {
      child.scale.setScalar(0.55 + open * 0.55)
      child.rotation.z = Math.sin(t * 1.1 + index) * 0.08 * open
    })
  })

  return (
    <group ref={group}>
      {flowers.map((flower, index) => (
        <group key={`${flower.x}-${flower.z}`} position={[flower.x, flower.y, flower.z]} rotation={[0, flower.r, 0]}>
          <mesh position={[0, 0.12, 0]}>
            <cylinderGeometry args={[0.012, 0.016, 0.24, 5]} />
            <meshStandardMaterial color="#3f7a48" />
          </mesh>
          <mesh position={[0, 0.26, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.07, 6]} />
            <meshStandardMaterial color={tint && index % 3 === 0 ? tint : PETAL_COLORS[index % PETAL_COLORS.length]} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0.27, 0]}>
            <sphereGeometry args={[0.025, 8, 8]} />
            <meshStandardMaterial color="#f8d99a" emissive="#f8d99a" emissiveIntensity={0.2} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
