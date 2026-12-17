import { Canvas } from '@react-three/fiber'
import { Suspense, useMemo } from 'react'
import { usePageVisibility } from '../hooks/usePageVisibility'
import { useSettingsStore } from '../store/settingsStore'
import { adaptiveDpr, canUseWebGL, detectQuality } from '../utils/webgl'
import { Scene } from './Scene'
import { WebGLFallback } from '../components/common/WebGLFallback'

export function WorldCanvas({
  interactive,
  dimmed,
}: {
  interactive: boolean
  dimmed: boolean
}) {
  const reduce3d = useSettingsStore((state) => state.reduce3d)
  const reduceMotion = useSettingsStore((state) => state.reduceMotion)
  const visible = usePageVisibility()
  const quality = useMemo(() => detectQuality(), [])
  const webgl = useMemo(() => canUseWebGL(), [])
  const live = interactive && visible && !reduceMotion && !reduce3d

  if (!webgl) return <WebGLFallback />

  return (
    <div className="absolute inset-0">
      <Canvas
        dpr={adaptiveDpr(reduce3d)}
        shadows={!reduce3d && quality !== 'low'}
        frameloop={live ? 'always' : 'demand'}
        camera={{ position: [9.3, 5.5, 11.1], fov: 34, near: 0.1, far: 90 }}
        gl={{
          antialias: quality !== 'low',
          alpha: false,
          powerPreference: quality === 'low' ? 'low-power' : 'high-performance',
          stencil: false,
        }}
        style={{ touchAction: 'none', width: '100%', height: '100%' }}
        onCreated={({ gl }) => {
          const canvas = gl.domElement
          canvas.style.setProperty('touch-action', 'none', 'important')
          canvas.addEventListener(
            'webglcontextlost',
            (event) => {
              event.preventDefault()
            },
            false,
          )
        }}
      >
        <color attach="background" args={['#ffd6e8']} />
        <Suspense fallback={null}>
          <Scene
            shadows={!reduce3d && quality !== 'low'}
            interactive={interactive}
            quality={quality}
          />
        </Suspense>
      </Canvas>
      {dimmed ? <div className="pointer-events-none absolute inset-0 bg-[#ffe4f0]/55" /> : null}
    </div>
  )
}
