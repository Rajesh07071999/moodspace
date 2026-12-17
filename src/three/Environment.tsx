import { useFrame, useThree } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { useAtmosphereRef } from './AtmosphereContext'

export function EnvironmentLights({ shadows }: { shadows: boolean }) {
  const atmosphere = useAtmosphereRef()
  const ambient = useRef<THREE.AmbientLight>(null)
  const hemi = useRef<THREE.HemisphereLight>(null)
  const sun = useRef<THREE.DirectionalLight>(null)
  const fill = useRef<THREE.DirectionalLight>(null)
  const { scene } = useThree()

  useFrame(() => {
    const air = atmosphere.current
    if (ambient.current) {
      ambient.current.intensity = air.ambientIntensity
      ambient.current.color.setRGB(air.ambient[0], air.ambient[1], air.ambient[2])
    }
    if (hemi.current) {
      hemi.current.intensity = air.hemiIntensity
      hemi.current.color.setRGB(air.skyHorizon[0], air.skyHorizon[1], air.skyHorizon[2])
      hemi.current.groundColor.setRGB(air.ground[0], air.ground[1], air.ground[2])
    }
    if (sun.current) {
      sun.current.intensity = air.sunIntensity
      sun.current.color.setRGB(air.sun[0], air.sun[1], air.sun[2])
      sun.current.position.set(6.2, 4.2 + air.sunHeight * 6, 3.4)
    }
    if (fill.current) {
      fill.current.intensity = 0.22 + air.lantern * 0.18
      fill.current.color.setRGB(air.crystal[0], air.crystal[1], air.crystal[2])
    }
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.setRGB(air.fog[0], air.fog[1], air.fog[2])
      scene.fog.near = air.fogNear
      scene.fog.far = air.fogFar
    }
  })

  return (
    <>
      <fog attach="fog" args={['#c5e2ea', 14, 40]} />
      <ambientLight ref={ambient} intensity={0.7} />
      <hemisphereLight ref={hemi} args={['#d7eef6', '#6eae78', 0.78]} />
      <directionalLight
        ref={sun}
        position={[6.2, 8, 3.4]}
        intensity={1.02}
        castShadow={shadows}
        shadow-mapSize-width={shadows ? 1024 : 256}
        shadow-mapSize-height={shadows ? 1024 : 256}
        shadow-camera-near={1}
        shadow-camera-far={28}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
      />
      <directionalLight ref={fill} position={[-4, 3, -5]} intensity={0.25} />
    </>
  )
}
