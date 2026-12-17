import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useAtmosphereRef } from './AtmosphereContext'
import { POND } from './geometry'

const waterVertex = `
uniform float uTime;
varying vec2 vUv;
varying float vWave;
void main() {
  vUv = uv;
  vec3 p = position;
  float wave = sin(p.x * 4.0 + uTime * 1.5) * 0.025 + cos(p.y * 3.2 + uTime * 1.1) * 0.02;
  p.z += wave;
  vWave = wave;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`

const waterFragment = `
uniform vec3 uColor;
varying vec2 vUv;
varying float vWave;
void main() {
  float fres = pow(1.0 - length(vUv - 0.5) * 1.35, 1.6);
  vec3 col = mix(uColor * 0.55, uColor, 0.45 + vWave * 6.0 + fres * 0.35);
  gl_FragColor = vec4(col, 0.78);
}
`

const fallVertex = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const fallFragment = `
uniform float uTime;
uniform vec3 uColor;
varying vec2 vUv;
void main() {
  float bands = sin((vUv.y * 14.0) - uTime * 6.0) * 0.5 + 0.5;
  float foam = smoothstep(0.0, 0.18, vUv.y) * (1.0 - smoothstep(0.82, 1.0, vUv.y));
  vec3 col = mix(uColor, vec3(1.0), bands * 0.25 + (1.0 - foam) * 0.15);
  gl_FragColor = vec4(col, 0.72);
}
`

export function Water({ showFall = true }: { showFall?: boolean }) {
  const pond = useRef<THREE.ShaderMaterial>(null)
  const fall = useRef<THREE.ShaderMaterial>(null)
  const atmosphere = useAtmosphereRef()
  const pondUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new THREE.Color('#79c8d6') },
    }),
    [],
  )
  const fallUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new THREE.Color('#9ad7e0') },
    }),
    [],
  )

  useFrame(({ clock }) => {
    const air = atmosphere.current
    if (pond.current) {
      pond.current.uniforms.uTime.value = clock.elapsedTime
      pond.current.uniforms.uColor.value.setRGB(air.water[0], air.water[1], air.water[2])
    }
    if (fall.current) {
      fall.current.uniforms.uTime.value = clock.elapsedTime
      fall.current.uniforms.uColor.value.setRGB(air.water[0], air.water[1], air.water[2])
    }
  })

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[POND.x, 1.2, POND.z]}>
        <circleGeometry args={[POND.radius, 36]} />
        <shaderMaterial
          ref={pond}
          transparent
          vertexShader={waterVertex}
          fragmentShader={waterFragment}
          uniforms={pondUniforms}
        />
      </mesh>
      {showFall ? (
        <>
          <mesh position={[-2.35, 1.22, 1.85]} rotation={[0.12, -0.35, 0]}>
            <boxGeometry args={[0.78, 0.3, 0.46]} />
            <meshStandardMaterial color="#5d5868" roughness={0.9} />
          </mesh>
          <mesh position={[-2.62, 0.52, 2.12]} rotation={[0.08, -0.28, 0]}>
            <planeGeometry args={[0.48, 1.42, 1, 8]} />
            <shaderMaterial
              ref={fall}
              transparent
              side={THREE.DoubleSide}
              depthWrite={false}
              vertexShader={fallVertex}
              fragmentShader={fallFragment}
              uniforms={fallUniforms}
            />
          </mesh>
        </>
      ) : null}
    </group>
  )
}

export function Waterfall({ showFall = true }: { showFall?: boolean }) {
  return <Water showFall={showFall} />
}
