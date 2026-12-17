import type { MoodEntry, MoodId } from '../types'
import { isMoodId } from '../utils/moodConfig'
import { db } from './database'

function isValidMoodEntry(value: MoodEntry | undefined): value is MoodEntry {
  if (!value) return false
  return (
    typeof value.id === 'string' &&
    isMoodId(value.mood) &&
    typeof value.intensity === 'number' &&
    Array.isArray(value.tags) &&
    typeof value.createdAt === 'string' &&
    typeof value.dateKey === 'string'
  )
}

export async function listMoodEntries(): Promise<MoodEntry[]> {
  const rows = await db.moodEntries.orderBy('createdAt').reverse().toArray()
  return rows.filter(isValidMoodEntry)
}

export async function getMoodEntriesForDate(dateKey: string): Promise<MoodEntry[]> {
  const rows = await db.moodEntries.where('dateKey').equals(dateKey).toArray()
  return rows.filter(isValidMoodEntry).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export async function getLatestMoodEntry(): Promise<MoodEntry | undefined> {
  const rows = await listMoodEntries()
  return rows[0]
}

export async function addMoodEntry(entry: MoodEntry): Promise<void> {
  if (!isMoodId(entry.mood)) {
    throw new Error('A mood entry needs a known feeling.')
  }
  if (entry.intensity < 1 || entry.intensity > 5) {
    throw new Error('Intensity must be between 1 and 5.')
  }
  await db.moodEntries.add(entry)
}

export async function countMoods(): Promise<Record<MoodId, number>> {
  const counts: Record<MoodId, number> = {
    happy: 0,
    calm: 0,
    sad: 0,
    anxious: 0,
    tired: 0,
  }
  const rows = await listMoodEntries()
  for (const row of rows) counts[row.mood] += 1
  return counts
}
