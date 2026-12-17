import { create } from 'zustand'
import type { ThemeId, UserSettings } from '../types'
import { DEFAULT_SETTINGS } from '../database/database'
import { getSettings, saveSettings } from '../database/settingsRepository'
import { refreshUnlocks } from '../database/progress'

interface SettingsState extends UserSettings {
  unlocked: string[]
  hydrated: boolean
  load: () => Promise<void>
  update: (patch: Partial<UserSettings>) => Promise<void>
  setTheme: (theme: ThemeId) => Promise<void>
  refreshProgress: () => Promise<void>
  resetLocal: () => Promise<void>
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  ...DEFAULT_SETTINGS,
  unlocked: [],
  hydrated: false,
  load: async () => {
    const settings = await getSettings()
    const unlocked = await refreshUnlocks(settings.equippedDecor)
    set({ ...settings, unlocked, hydrated: true })
  },
  update: async (patch) => {
    const next = await saveSettings(patch)
    set(next)
    if (patch.equippedDecor) {
      await get().refreshProgress()
    }
  },
  setTheme: async (theme) => {
    await get().update({ theme })
  },
  refreshProgress: async () => {
    const unlocked = await refreshUnlocks(get().equippedDecor)
    set({ unlocked })
  },
  resetLocal: async () => {
    set({ ...DEFAULT_SETTINGS, unlocked: [], hydrated: true })
  },
}))
