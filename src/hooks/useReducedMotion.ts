import { useEffect, useState } from 'react'
import { useSettingsStore } from '../store/settingsStore'

export function useReducedMotion(): boolean {
  const preference = useSettingsStore((state) => state.reduceMotion)
  const [system, setSystem] = useState(() =>
    typeof window === 'undefined'
      ? false
      : window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setSystem(media.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  return preference || system
}
