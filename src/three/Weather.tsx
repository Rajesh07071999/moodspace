import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { useAtmosphereRef } from './AtmosphereContext'

export function Weather({ count }: { count: number }) {
  const rain = useRef<THREE.Points>(null)
  const mist = useRef<THREE.Mesh>(null)
  const atmosphere = useAtmosphereRef()
  const reduceMotion = useReducedMotion()
  const positions = useMemo(() => {
    const data = new Float32Array(count * 3)
    for (let i = 0; i < count; i += 1) {
      data[i * 3] = (Math.random() - 0.5) * 10
      data[i * 3 + 1] = Math.random() * 7
      data[i * 3 + 2] = (Math.random() - 0.5) * 10
    }
    return data
  }, [count])

  useFrame(() => {
    const air = atmosphere.current
    if (rain.current) {
      const material = rain.current.material as THREE.PointsMaterial
      material.opacity = air.rain * 0.55
      rain.current.visible = air.rain > 0.04
      if (!reduceMotion && rain.current.visible) {
        const attr = rain.current.geometry.getAttribute('position') as THREE.BufferAttribute
        for (let i = 0; i < count; i += 1) {
          let y = attr.getY(i) - (0.12 + (i % 5) * 0.01)
          if (y < 0) y = 7
          attr.setY(i, y)
        }
        attr.needsUpdate = true
      }
    }
    if (mist.current) {
      const material = mist.current.material as THREE.MeshBasicMaterial
      material.opacity = air.weather === 'mist' || air.weather === 'dusk' ? 0.12 : 0.03
    }
  })

  return (
    <group>
      <points ref={rain}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#d5e4f5" size={0.04} transparent opacity={0} depthWrite={false} />
      </points>
      <mesh ref={mist} position={[0, 1.8, 0]}>
        <sphereGeometry args={[6.5, 16, 12]} />
        <meshBasicMaterial color="#c7b8ff" transparent opacity={0.04} depthWrite={false} />
      </mesh>
    </group>
  )
}
