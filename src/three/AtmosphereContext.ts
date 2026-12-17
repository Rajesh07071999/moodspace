import { createContext, useContext, type MutableRefObject } from 'react'
import { atmosphereToRuntime, MOOD_ATMOSPHERE, type RuntimeAtmosphere } from '../utils/moodConfig'

export const AtmosphereContext = createContext<MutableRefObject<RuntimeAtmosphere> | null>(null)

export function useAtmosphereRef(): MutableRefObject<RuntimeAtmosphere> {
  const value = useContext(AtmosphereContext)
  if (!value) {
    throw new Error('Atmosphere context is missing.')
  }
  return value
}

export function createAtmosphereRef(): RuntimeAtmosphere {
  return atmosphereToRuntime(MOOD_ATMOSPHERE.calm)
}
