import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useAtmosphereRef } from './AtmosphereContext'

const vertexShader = `
varying vec3 vDir;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vDir = normalize(world.xyz);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const fragmentShader = `
uniform vec3 uTop;
uniform vec3 uHorizon;
uniform vec3 uSun;
uniform float uSunHeight;
uniform float uStars;
varying vec3 vDir;

float hash(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

void main() {
  vec3 dir = normalize(vDir);
  float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);
  vec3 col = mix(uHorizon, uTop, smoothstep(0.32, 0.98, h));
  vec3 sunDir = normalize(vec3(0.42, uSunHeight, 0.28));
  float sun = pow(max(dot(dir, sunDir), 0.0), 64.0);
  float glow = pow(max(dot(dir, sunDir), 0.0), 8.0);
  col += uSun * sun * 0.95;
  col += uSun * glow * 0.18;
  float star = step(0.996, hash(floor(dir * 80.0)));
  col += vec3(star) * uStars * smoothstep(0.15, 0.7, dir.y);
  gl_FragColor = vec4(col, 1.0);
}
`

export function Sky() {
  const atmosphere = useAtmosphereRef()
  const material = useRef<THREE.ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({
      uTop: { value: new THREE.Color('#7eb4ea') },
      uHorizon: { value: new THREE.Color('#d7eef6') },
      uSun: { value: new THREE.Color('#f4fbff') },
      uSunHeight: { value: 0.58 },
      uStars: { value: 0.05 },
    }),
    [],
  )

  useFrame(() => {
    const mat = material.current
    if (!mat) return
    const air = atmosphere.current
    mat.uniforms.uTop.value.setRGB(air.skyTop[0], air.skyTop[1], air.skyTop[2])
    mat.uniforms.uHorizon.value.setRGB(air.skyHorizon[0], air.skyHorizon[1], air.skyHorizon[2])
    mat.uniforms.uSun.value.setRGB(air.sun[0], air.sun[1], air.sun[2])
    mat.uniforms.uSunHeight.value = air.sunHeight
    mat.uniforms.uStars.value = air.stars
  })

  return (
    <mesh>
      <sphereGeometry args={[70, 32, 24]} />
      <shaderMaterial
        ref={material}
        side={THREE.BackSide}
        depthWrite={false}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
      />
    </mesh>
  )
}
