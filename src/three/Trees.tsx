import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group } from 'three'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { groundHeight } from './geometry'

const TREES: Array<{
  x: number
  z: number
  kind: 'pine' | 'round'
  scale: number
  hue: string
}> = [
  { x: -2.7, z: -2.05, kind: 'pine', scale: 1.15, hue: '#2f7a4e' },
  { x: -3.15, z: -0.4, kind: 'pine', scale: 0.92, hue: '#3a8a58' },
  { x: 2.85, z: -1.9, kind: 'pine', scale: 1.05, hue: '#347d52' },
  { x: 3.15, z: 0.35, kind: 'round', scale: 1.08, hue: '#4f9a5c' },
  { x: 2.2, z: 2.45, kind: 'round', scale: 0.9, hue: '#5aa566' },
  { x: -0.15, z: 2.85, kind: 'round', scale: 0.86, hue: '#4b945a' },
  { x: -0.4, z: -3.15, kind: 'pine', scale: 1.2, hue: '#2c7349' },
  { x: 1.15, z: -2.95, kind: 'pine', scale: 0.86, hue: '#3d8b56' },
  { x: -3.2, z: 0.15, kind: 'round', scale: 0.78, hue: '#57a064' },
  { x: 3.25, z: 1.85, kind: 'pine', scale: 0.8, hue: '#32784f' },
]

function Pine({ hue, shadows }: { hue: string; shadows: boolean }) {
  return (
    <group>
      <mesh position={[0, 0.38, 0]} castShadow={shadows}>
        <cylinderGeometry args={[0.07, 0.1, 0.76, 6]} />
        <meshStandardMaterial color="#6a4632" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.95, 0]} castShadow={shadows}>
        <coneGeometry args={[0.52, 0.78, 7]} />
        <meshStandardMaterial color={hue} roughness={0.72} />
      </mesh>
      <mesh position={[0, 1.38, 0]} castShadow={shadows}>
        <coneGeometry args={[0.4, 0.68, 7]} />
        <meshStandardMaterial color={hue} roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.76, 0]} castShadow={shadows}>
        <coneGeometry args={[0.26, 0.52, 7]} />
        <meshStandardMaterial color={hue} roughness={0.68} />
      </mesh>
    </group>
  )
}

function RoundTree({ hue, shadows }: { hue: string; shadows: boolean }) {
  return (
    <group>
      <mesh position={[0, 0.36, 0]} castShadow={shadows}>
        <cylinderGeometry args={[0.08, 0.11, 0.72, 6]} />
        <meshStandardMaterial color="#6d4a34" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.95, 0]} castShadow={shadows}>
        <icosahedronGeometry args={[0.48, 1]} />
        <meshStandardMaterial color={hue} roughness={0.7} />
      </mesh>
      <mesh position={[0.22, 0.88, 0.12]} castShadow={shadows}>
        <icosahedronGeometry args={[0.3, 0]} />
        <meshStandardMaterial color={hue} roughness={0.7} />
      </mesh>
      <mesh position={[-0.2, 1.02, -0.1]} castShadow={shadows}>
        <icosahedronGeometry args={[0.28, 0]} />
        <meshStandardMaterial color={hue} roughness={0.7} />
      </mesh>
    </group>
  )
}

export function Trees({ shadows, density = 1 }: { shadows: boolean; density?: number }) {
  const refs = useRef<Array<Group | null>>([])
  const reduceMotion = useReducedMotion()

  useFrame(({ clock }) => {
    if (reduceMotion) return
    const t = clock.elapsedTime
    refs.current.forEach((group, index) => {
      if (!group) return
      group.rotation.z = Math.sin(t * 0.7 + index) * 0.035
      group.rotation.x = Math.cos(t * 0.55 + index * 0.6) * 0.02
    })
  })

  return (
    <group>
      {TREES.filter((_, index) => density >= 0.85 || index < Math.max(4, Math.round(TREES.length * density))).map((tree, index) => (
        <group
          key={`${tree.x}-${tree.z}`}
          ref={(node) => {
            refs.current[index] = node
          }}
          position={[tree.x, groundHeight(tree.x, tree.z), tree.z]}
          scale={tree.scale * (0.75 + density * 0.3)}
        >
          {tree.kind === 'pine' ? (
            <Pine hue={tree.hue} shadows={shadows} />
          ) : (
            <RoundTree hue={tree.hue} shadows={shadows} />
          )}
        </group>
      ))}
    </group>
  )
}
