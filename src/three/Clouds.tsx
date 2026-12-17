import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { useAtmosphereRef } from './AtmosphereContext'

interface CloudSpec {
  position: [number, number, number]
  scale: number
  speed: number
  puffs: Array<[number, number, number, number]>
}

function makeClouds(): CloudSpec[] {
  return [
    { position: [-7.5, 5.4, -6], scale: 1.15, speed: 0.12, puffs: [[0, 0, 0, 1.1], [0.9, 0.1, 0.2, 0.8], [-0.8, 0.05, -0.15, 0.75], [0.2, 0.35, -0.1, 0.7]] },
    { position: [6.8, 6.1, -4.5], scale: 1.35, speed: 0.08, puffs: [[0, 0, 0, 1.2], [1, 0.15, 0.1, 0.85], [-0.9, 0.08, 0.2, 0.8], [0.3, 0.4, -0.2, 0.72]] },
    { position: [-3.2, 6.8, 6.4], scale: 0.95, speed: 0.1, puffs: [[0, 0, 0, 1], [0.7, 0.12, 0.1, 0.7], [-0.65, 0.06, -0.1, 0.68]] },
    { position: [4.4, 5.2, 7.2], scale: 1.05, speed: 0.09, puffs: [[0, 0, 0, 1.05], [0.85, 0.1, -0.12, 0.74], [-0.7, 0.08, 0.16, 0.7]] },
    { position: [0.4, 7.4, -8.2], scale: 1.5, speed: 0.06, puffs: [[0, 0, 0, 1.3], [1.1, 0.12, 0.18, 0.9], [-1, 0.1, -0.1, 0.88], [0.2, 0.42, 0.05, 0.8]] },
    { position: [-8.4, 4.6, 2.2], scale: 0.88, speed: 0.14, puffs: [[0, 0, 0, 0.95], [0.7, 0.08, 0.1, 0.62], [-0.55, 0.05, -0.08, 0.6]] },
  ]
}

export function Clouds() {
  const group = useRef<THREE.Group>(null)
  const atmosphere = useAtmosphereRef()
  const reduceMotion = useReducedMotion()
  const clouds = useMemo(() => makeClouds(), [])
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#f4f1ff',
        roughness: 1,
        metalness: 0,
        transparent: true,
        opacity: 0.88,
      }),
    [],
  )

  useFrame(({ clock }) => {
    const air = atmosphere.current
    const shade = 1 - air.cloudDark * 0.45
    material.color.setRGB(0.96 * shade, 0.94 * shade, 1 * shade)
    material.opacity = air.cloudOpacity
    if (!group.current || reduceMotion) return
    const t = clock.elapsedTime
    group.current.children.forEach((child, index) => {
      const spec = clouds[index]
      if (!spec) return
      child.position.x = spec.position[0] + Math.sin(t * spec.speed + index) * 0.85
      child.position.y = spec.position[1] + Math.sin(t * spec.speed * 1.4 + index) * 0.12
    })
  })

  return (
    <group ref={group}>
      {clouds.map((cloud) => (
        <group key={cloud.position.join('-')} position={cloud.position} scale={cloud.scale}>
          {cloud.puffs.map((puff, index) => (
            <mesh key={index} position={[puff[0], puff[1], puff[2]]} material={material} castShadow={false}>
              <sphereGeometry args={[puff[3], 16, 12]} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}
