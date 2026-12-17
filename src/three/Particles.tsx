import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { useSettingsStore } from '../store/settingsStore'
import { useAtmosphereRef } from './AtmosphereContext'

export function Particles({ count }: { count: number }) {
  const points = useRef<THREE.Points>(null)
  const atmosphere = useAtmosphereRef()
  const reduceMotion = useReducedMotion()
  const reduce3d = useSettingsStore((state) => state.reduce3d)
  const total = reduce3d ? Math.min(40, count) : count

  const { positions, seeds } = useMemo(() => {
    const positions = new Float32Array(total * 3)
    const seeds = new Float32Array(total)
    for (let i = 0; i < total; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 12
      positions[i * 3 + 1] = Math.random() * 6 + 0.4
      positions[i * 3 + 2] = (Math.random() - 0.5) * 12
      seeds[i] = Math.random()
    }
    return { positions, seeds }
  }, [total])

  useFrame(({ clock }) => {
    if (!points.current) return
    const air = atmosphere.current
    const material = points.current.material as THREE.PointsMaterial
    material.color.setRGB(air.crystal[0], air.crystal[1], air.crystal[2])
    material.opacity = air.particle === 'rain' ? 0.35 : 0.7
    material.size = air.particle === 'rain' ? 0.045 : air.particle === 'embers' ? 0.07 : 0.055
    if (reduceMotion) return
    const attr = points.current.geometry.getAttribute('position') as THREE.BufferAttribute
    const t = clock.elapsedTime
    for (let i = 0; i < total; i += 1) {
      let x = attr.getX(i)
      let y = attr.getY(i)
      let z = attr.getZ(i)
      const seed = seeds[i]
      if (air.rain > 0.4) {
        y -= 0.08 + seed * 0.06
        if (y < 0.2) y = 6.2
      } else {
        x += Math.sin(t * 0.3 + seed * 8) * 0.004
        y += Math.sin(t * 0.5 + seed * 5) * 0.004
        z += Math.cos(t * 0.25 + seed * 6) * 0.004
      }
      attr.setXYZ(i, x, y, z)
    }
    attr.needsUpdate = true
  })

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.055} transparent opacity={0.7} depthWrite={false} sizeAttenuation />
    </points>
  )
}
