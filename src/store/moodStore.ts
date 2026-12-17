import { create } from 'zustand'
import type { MoodEntry, MoodId } from '../types'
import { addMoodEntry, getLatestMoodEntry, listMoodEntries } from '../database/moodRepository'
import { createId } from '../utils/ids'
import { toDateKey } from '../utils/dates'

interface MoodState {
  entries: MoodEntry[]
  current: MoodEntry | null
  hydrated: boolean
  load: () => Promise<void>
  record: (input: {
    mood: MoodId
    intensity: number
    tags: string[]
    note?: string
  }) => Promise<MoodEntry>
}

export const useMoodStore = create<MoodState>((set, get) => ({
  entries: [],
  current: null,
  hydrated: false,
  load: async () => {
    const entries = await listMoodEntries()
    const current = (await getLatestMoodEntry()) ?? null
    set({ entries, current, hydrated: true })
  },
  record: async ({ mood, intensity, tags, note }) => {
    const entry: MoodEntry = {
      id: createId('mood'),
      mood,
      intensity,
      tags,
      note,
      createdAt: new Date().toISOString(),
      dateKey: toDateKey(),
    }
    await addMoodEntry(entry)
    const entries = await listMoodEntries()
    set({ entries, current: entry })
    return get().current ?? entry
  },
}))
