import { OrbitControls } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import { useReducedMotion } from '../hooks/useReducedMotion'

export function CameraRig({ interactive }: { interactive: boolean }) {
  const reduceMotion = useReducedMotion()
  const { camera } = useThree()

  useEffect(() => {
    camera.position.set(9.3, 5.5, 11.1)
    camera.lookAt(0, 0.2, 0)
  }, [camera])

  return (
    <OrbitControls
      enablePan={false}
      enableZoom={interactive}
      enableRotate={interactive}
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.7}
      zoomSpeed={0.7}
      minDistance={7.4}
      maxDistance={16}
      minPolarAngle={0.38}
      maxPolarAngle={Math.PI / 2.05}
      autoRotate={interactive && !reduceMotion}
      autoRotateSpeed={0.28}
      target={[0, 0.45, 0]}
      makeDefault
    />
  )
}
