import { Canvas } from '@react-three/fiber'
import { useRef } from 'react'
import { Character } from '../../three/Character'
import { AtmosphereContext, createAtmosphereRef } from '../../three/AtmosphereContext'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { useMoodStore } from '../../store/moodStore'
import type { CompanionExpression } from '../../store/aiStore'
import { atmosphereToRuntime, MOOD_ATMOSPHERE } from '../../utils/moodConfig'

const FACES: Record<CompanionExpression, string> = {
  idle: '😊',
  listen: '👂',
  think: '🤔',
  speak: '💬',
  smile: '🥰',
  concern: '🥺',
}

function CompanionStage({ expression }: { expression: CompanionExpression }) {
  const mood = useMoodStore((state) => state.current?.mood ?? 'calm')
  const atmosphere = useRef(createAtmosphereRef())
  atmosphere.current = atmosphereToRuntime(MOOD_ATMOSPHERE[mood])

  return (
    <AtmosphereContext.Provider value={atmosphere}>
      <Character expression={expression} />
    </AtmosphereContext.Provider>
  )
}

export function CompanionCanvas({ expression }: { expression: CompanionExpression }) {
  const mobile = useMediaQuery('(max-width: 959px)')

  if (mobile) {
    return (
      <div className="flex h-40 w-full items-center justify-center overflow-hidden rounded-[28px] bg-[linear-gradient(180deg,#ffeaf3,#ffcfe3)]">
        <div className="companion-sticker flex h-28 w-28 items-center justify-center rounded-full bg-white text-6xl shadow-[0_12px_24px_rgba(255,79,154,0.22)]">
          {FACES[expression]}
        </div>
      </div>
    )
  }

  return (
    <div className="h-48 w-full overflow-hidden rounded-[28px] bg-[linear-gradient(180deg,#ffeaf3,#ffcfe3)]">
      <Canvas
        camera={{ position: [0.15, 0.95, 2.35], fov: 36 }}
        dpr={[1, 1.25]}
        gl={{ antialias: false, alpha: true, powerPreference: 'low-power' }}
        style={{ touchAction: 'none' }}
      >
        <ambientLight intensity={0.9} />
        <directionalLight position={[2, 4, 3]} intensity={1.1} />
        <group position={[0, -1.36, 0]}>
          <CompanionStage expression={expression} />
        </group>
      </Canvas>
    </div>
  )
}
