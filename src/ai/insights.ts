import type { JournalEntry, MoodEntry, MoodId } from '../types'
import { MOOD_COPY } from '../utils/moodConfig'
import { startOfWeek, toDateKey } from '../utils/dates'

export interface ObservedInsights {
  weekly: string
  monthly: string
  frequent: Array<{ mood: MoodId; count: number }>
  tags: Array<{ tag: string; count: number }>
  journalThemes: string[]
}

function inRange(dateKey: string, start: Date, end: Date): boolean {
  const date = new Date(`${dateKey}T00:00:00`)
  return date >= start && date <= end
}

export function observeMoodInsights(moods: MoodEntry[], journals: JournalEntry[]): ObservedInsights {
  const now = new Date()
  const weekStart = startOfWeek(now)
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const week = moods.filter((entry) => inRange(entry.dateKey, weekStart, now))
  const month = moods.filter((entry) => inRange(entry.dateKey, monthStart, now))
  const counts = new Map<MoodId, number>()
  const tags = new Map<string, number>()
  for (const entry of moods) {
    counts.set(entry.mood, (counts.get(entry.mood) ?? 0) + 1)
    for (const tag of entry.tags) tags.set(tag, (tags.get(tag) ?? 0) + 1)
  }
  const frequent = [...counts.entries()]
    .map(([mood, count]) => ({ mood, count }))
    .sort((a, b) => b.count - a.count)
  const tagRows = [...tags.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6)

  const summarize = (rows: MoodEntry[], label: string) => {
    if (rows.length === 0) return `${label}: no mood notes recorded.`
    const local = new Map<MoodId, number>()
    for (const row of rows) local.set(row.mood, (local.get(row.mood) ?? 0) + 1)
    const top = [...local.entries()].sort((a, b) => b[1] - a[1])[0]
    const avg = rows.reduce((sum, row) => sum + row.intensity, 0) / rows.length
    return `${label}: ${rows.length} notes. Most recorded feeling: ${MOOD_COPY[top[0]].label} (${top[1]}). Average intensity ${avg.toFixed(1)} / 5.`
  }

  const journalThemes = journals
    .flatMap((entry) => entry.tags)
    .filter(Boolean)
    .slice(0, 8)

  return {
    weekly: summarize(week, `Week of ${toDateKey(weekStart)}`),
    monthly: summarize(month, `${now.toLocaleString(undefined, { month: 'long' })}`),
    frequent,
    tags: tagRows,
    journalThemes,
  }
}
