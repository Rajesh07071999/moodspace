import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { useWorldStore } from '../store/worldStore'
import { useAtmosphereRef } from './AtmosphereContext'
import { groundHeight } from './geometry'

export type CompanionExpression = 'idle' | 'listen' | 'think' | 'speak' | 'smile' | 'concern'

export function Character({ expression = 'idle' }: { expression?: CompanionExpression }) {
  const root = useRef<THREE.Group>(null)
  const body = useRef<THREE.Group>(null)
  const leftEye = useRef<THREE.Mesh>(null)
  const rightEye = useRef<THREE.Mesh>(null)
  const arm = useRef<THREE.Mesh>(null)
  const atmosphere = useAtmosphereRef()
  const reduceMotion = useReducedMotion()
  const greeted = useWorldStore((state) => state.greeted)
  const markGreeted = useWorldStore((state) => state.markGreeted)
  const blink = useRef({ next: 2.2, until: 0 })
  const greetUntil = useRef(0)
  const started = useRef(false)

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const pose = atmosphere.current.character
    if (!started.current) {
      started.current = true
      greetUntil.current = t + 2.2
    }
    if (!greeted && t > greetUntil.current) markGreeted()

    const breathSpeed = pose === 'resting' ? 0.8 : pose === 'restless' ? 1.8 : 1.15
    const breath = reduceMotion ? 0 : Math.sin(t * breathSpeed) * (pose === 'resting' ? 0.018 : 0.032)
    if (body.current) {
      body.current.scale.set(1 + breath * 0.4, 1 + breath, 1 + breath * 0.4)
      const hop =
        pose === 'bright' && !reduceMotion ? Math.max(0, Math.sin(t * 2.1)) * 0.05 : 0
      const rest = pose === 'resting' ? -0.06 : 0
      const greet = !greeted && !reduceMotion ? Math.abs(Math.sin(t * 6)) * 0.12 : 0
      body.current.position.y = hop + rest + greet
      body.current.rotation.z =
        pose === 'restless' && !reduceMotion ? Math.sin(t * 3.2) * 0.04 : Math.sin(t * 0.6) * 0.02
      body.current.rotation.x = pose === 'quiet' ? 0.08 : pose === 'resting' ? 0.14 : 0
    }

    if (t > blink.current.next) {
      blink.current.until = t + 0.12
      blink.current.next = t + 2.4 + Math.random() * 2.2
    }
    const eyeScale = t < blink.current.until ? 0.08 : pose === 'resting' || expression === 'concern' ? 0.55 : expression === 'listen' ? 1.12 : 1
    if (leftEye.current) leftEye.current.scale.y = eyeScale
    if (rightEye.current) rightEye.current.scale.y = eyeScale

    if (arm.current) {
      const wave = expression === 'speak' || expression === 'smile' || (!greeted && expression === 'idle')
      arm.current.rotation.z = wave && !reduceMotion ? -0.8 + Math.sin(t * 8) * 0.45 : expression === 'think' ? -0.05 : -0.25
    }
    if (body.current && expression === 'think') {
      body.current.rotation.x = 0.12
    }
  })

  const y = groundHeight(0.18, 0.42)

  return (
    <group ref={root} position={[0.18, y, 0.42]} scale={1.18}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[0.38, 20]} />
        <meshBasicMaterial color="#1a1428" transparent opacity={0.2} />
      </mesh>
      <group ref={body}>
        <mesh position={[0, 0.34, 0]} castShadow>
          <sphereGeometry args={[0.32, 24, 20]} />
          <meshStandardMaterial color="#f3e7d3" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.68, 0.02]} castShadow>
          <sphereGeometry args={[0.27, 24, 20]} />
          <meshStandardMaterial color="#f7efe2" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.9, -0.02]} rotation={[0.2, 0, 0.2]}>
          <coneGeometry args={[0.06, 0.18, 6]} />
          <meshStandardMaterial color="#7dbe72" />
        </mesh>
        <mesh ref={leftEye} position={[-0.09, 0.7, 0.23]}>
          <sphereGeometry args={[0.045, 12, 12]} />
          <meshStandardMaterial color="#2a2438" />
        </mesh>
        <mesh ref={rightEye} position={[0.09, 0.7, 0.23]}>
          <sphereGeometry args={[0.045, 12, 12]} />
          <meshStandardMaterial color="#2a2438" />
        </mesh>
        <mesh position={[-0.075, 0.715, 0.265]}>
          <sphereGeometry args={[0.014, 8, 8]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0.105, 0.715, 0.265]}>
          <sphereGeometry args={[0.014, 8, 8]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <mesh position={[-0.15, 0.62, 0.2]}>
          <sphereGeometry args={[0.035, 10, 10]} />
          <meshStandardMaterial color="#f7b8ce" />
        </mesh>
        <mesh position={[0.15, 0.62, 0.2]}>
          <sphereGeometry args={[0.035, 10, 10]} />
          <meshStandardMaterial color="#f7b8ce" />
        </mesh>
        <mesh position={[0, 0.58, 0.25]} rotation={[0.2, 0, 0]}>
          <torusGeometry args={[0.05, 0.01, 8, 12, Math.PI]} />
          <meshStandardMaterial color="#c48b8b" />
        </mesh>
        <mesh ref={arm} position={[0.28, 0.42, 0.04]} rotation={[0, 0, -0.25]}>
          <capsuleGeometry args={[0.045, 0.16, 4, 8]} />
          <meshStandardMaterial color="#f3e7d3" />
        </mesh>
        <mesh position={[-0.28, 0.4, 0.02]} rotation={[0, 0, 0.35]}>
          <capsuleGeometry args={[0.045, 0.14, 4, 8]} />
          <meshStandardMaterial color="#f3e7d3" />
        </mesh>
      </group>
    </group>
  )
}
