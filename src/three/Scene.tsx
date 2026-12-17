import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group } from 'three'
import { usePageVisibility } from '../hooks/usePageVisibility'
import { useSettingsStore } from '../store/settingsStore'
import { useWorldStore } from '../store/worldStore'
import { mixAtmosphere, MOOD_ATMOSPHERE } from '../utils/moodConfig'
import { AtmosphereContext, createAtmosphereRef } from './AtmosphereContext'
import { Butterflies } from './Butterflies'
import { CameraRig } from './CameraRig'
import { Character } from './Character'
import { Clouds } from './Clouds'
import { Crystals } from './Crystals'
import { Decorations, Lanterns } from './Decorations'
import { EnvironmentLights } from './Environment'
import { Flowers } from './Flowers'
import { Grass, Island } from './Island'
import { Particles } from './Particles'
import { Sky } from './Sky'
import { Trees } from './Trees'
import { Waterfall } from './Waterfall'
import { Weather } from './Weather'

export function Scene({
  shadows,
  interactive,
  quality,
}: {
  shadows: boolean
  interactive: boolean
  quality: 'low' | 'medium' | 'high'
}) {
  const atmosphere = useRef(createAtmosphereRef())
  const island = useRef<Group | null>(null)
  const fromMood = useWorldStore((state) => state.fromMood)
  const toMood = useWorldStore((state) => state.toMood)
  const reduce3d = useSettingsStore((state) => state.reduce3d)
  const equipped = useSettingsStore((state) => state.equippedDecor)
  const dreamscape = useWorldStore((state) => state.dreamscape)
  const visible = usePageVisibility()

  useFrame(({ clock }) => {
    const t = useWorldStore.getState().transitionT
    const mixed = mixAtmosphere(MOOD_ATMOSPHERE[fromMood], MOOD_ATMOSPHERE[toMood], t)
    const dream = useWorldStore.getState().dreamscape
    if (dream?.sunset) {
      mixed.skyTop = [0.98, 0.62, 0.48]
      mixed.skyHorizon = [0.99, 0.78, 0.62]
      mixed.sun = [1, 0.72, 0.42]
      mixed.sunHeight = 0.18
    }
    if (dream?.weather === 'rain') mixed.rain = Math.max(mixed.rain, 0.7)
    if (dream?.weather === 'mist') mixed.cloudOpacity = Math.max(mixed.cloudOpacity, 0.55)
    if (dream?.butterflies === false) mixed.butterfly = 0
    if (dream?.butterflies) mixed.butterfly = Math.max(mixed.butterfly, 0.85)
    atmosphere.current = mixed
    if (!visible) return
    if (island.current && !reduce3d) {
      island.current.position.y = Math.sin(clock.elapsedTime * 0.45) * 0.08
      island.current.rotation.z = Math.sin(clock.elapsedTime * 0.22) * 0.012
    }
  })

  const grassCount = quality === 'low' || reduce3d ? 70 : quality === 'medium' ? 180 : 280
  const particleCount = quality === 'low' || reduce3d ? 24 : 80
  const rainCount = quality === 'low' || reduce3d ? 36 : 110

  return (
    <AtmosphereContext.Provider value={atmosphere}>
      <Sky />
      <EnvironmentLights shadows={shadows && !reduce3d} />
      <Clouds />
      <Particles count={particleCount} />
      <Weather count={rainCount} />
      <group ref={island}>
        <Island shadows={shadows && !reduce3d} />
        <Grass count={grassCount} />
        <Trees shadows={shadows && !reduce3d} density={dreamscape?.treeDensity ?? 1} />
        <Flowers
          extra={equipped.includes('flower-ring') || (dreamscape?.flowerDensity ?? 0) > 0.75}
          density={dreamscape?.flowerDensity ?? 0.55}
          tint={dreamscape?.flowerColor}
        />
        <Waterfall showFall={dreamscape?.waterfall ?? true} />
        <Crystals extra={equipped.includes('crystal-grove') || Boolean(dreamscape?.crystals)} />
        <Lanterns />
        <Decorations />
        <Character />
        {reduce3d || dreamscape?.butterflies === false ? null : <Butterflies />}
      </group>
      <CameraRig interactive={interactive} />
    </AtmosphereContext.Provider>
  )
}
