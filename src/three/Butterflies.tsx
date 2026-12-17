import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group } from 'three'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { useAtmosphereRef } from './AtmosphereContext'

const PATHS = [
  { radius: 1.6, height: 1.9, speed: 0.55, phase: 0.2 },
  { radius: 2.1, height: 2.15, speed: 0.42, phase: 1.4 },
  { radius: 1.25, height: 1.75, speed: 0.68, phase: 2.6 },
]

export function Butterflies() {
  const refs = useRef<Array<Group | null>>([])
  const atmosphere = useAtmosphereRef()
  const reduceMotion = useReducedMotion()

  useFrame(({ clock }) => {
    const visible = atmosphere.current.butterfly
    const t = clock.elapsedTime
    refs.current.forEach((group, index) => {
      if (!group) return
      group.visible = visible > 0.08
      group.scale.setScalar(0.4 + visible * 0.7)
      if (reduceMotion) return
      const path = PATHS[index]
      group.position.set(
        Math.cos(t * path.speed + path.phase) * path.radius,
        path.height + Math.sin(t * 1.6 + index) * 0.12,
        Math.sin(t * path.speed + path.phase) * path.radius * 0.8,
      )
      group.rotation.y = t * path.speed + path.phase
      const wing = group.children[1]
      const wingB = group.children[2]
      if (wing) wing.rotation.y = Math.sin(t * 14 + index) * 0.8
      if (wingB) wingB.rotation.y = -Math.sin(t * 14 + index) * 0.8
    })
  })

  return (
    <group>
      {PATHS.map((path, index) => (
        <group
          key={path.phase}
          ref={(node) => {
            refs.current[index] = node
          }}
        >
          <mesh>
            <sphereGeometry args={[0.035, 8, 8]} />
            <meshStandardMaterial color="#f8d99a" />
          </mesh>
          <mesh position={[0.06, 0, 0]} rotation={[0.2, 0, 0.4]}>
            <circleGeometry args={[0.08, 8]} />
            <meshStandardMaterial color="#f7b8ce" side={2} />
          </mesh>
          <mesh position={[-0.06, 0, 0]} rotation={[0.2, 0, -0.4]}>
            <circleGeometry args={[0.08, 8]} />
            <meshStandardMaterial color="#c7b8ff" side={2} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
