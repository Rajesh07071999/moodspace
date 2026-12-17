import { useEffect, useState } from 'react'
import { getAppliedDreamscape } from '../database/aiRepository'
import { useMoodStore } from '../store/moodStore'
import { useSettingsStore } from '../store/settingsStore'
import { useWorldStore } from '../store/worldStore'

export function useHydrateApp(): { ready: boolean; error: string | null } {
  const loadMoods = useMoodStore((state) => state.load)
  const loadSettings = useSettingsStore((state) => state.load)
  const hydrateMood = useWorldStore((state) => state.hydrateMood)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    Promise.all([loadSettings(), loadMoods(), getAppliedDreamscape()])
      .then(([, , dreamscape]) => {
        if (cancelled) return
        const current = useMoodStore.getState().current
        hydrateMood(current?.mood ?? 'calm')
        if (dreamscape) useWorldStore.getState().applyDreamscape(dreamscape.config)
        setReady(true)
      })
      .catch((reason: unknown) => {
        if (cancelled) return
        setError(reason instanceof Error ? reason.message : 'Could not open your saved world.')
        setReady(true)
      })
    return () => {
      cancelled = true
    }
  }, [hydrateMood, loadMoods, loadSettings])

  return { ready, error }
}
