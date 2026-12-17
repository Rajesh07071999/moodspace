import { listJournalEntries } from './journalRepository'
import { listMoodEntries } from './moodRepository'
import { listUnlockedItems, unlockItem } from './settingsRepository'
import { ACHIEVEMENTS, DECOR_ITEMS } from '../utils/catalog'
import { MOOD_IDS } from '../types'

export async function refreshUnlocks(equippedDecor: string[] = []): Promise<string[]> {
  const [moods, journals, unlocked] = await Promise.all([
    listMoodEntries(),
    listJournalEntries(),
    listUnlockedItems(),
  ])
  const unlockedIds = new Set(unlocked.map((item) => item.id))
  const published = journals.filter((entry) => !entry.draft && (entry.body.trim() || entry.title.trim()))
  const uniqueMoods = new Set(moods.map((entry) => entry.mood))

  const earned: string[] = []
  if (moods.length > 0) earned.push('first-feeling')
  if (published.length > 0) earned.push('first-page')
  if (published.length >= 5) earned.push('five-pages')
  if (MOOD_IDS.every((mood) => uniqueMoods.has(mood))) earned.push('every-weather')
  if (equippedDecor.length > 0) earned.push('island-keeper')

  for (const id of earned) {
    if (!unlockedIds.has(id)) await unlockItem(id)
    const decor = DECOR_ITEMS.find((item) => item.achievementId === id)
    if (decor && !unlockedIds.has(decor.id)) await unlockItem(decor.id)
  }

  const next = await listUnlockedItems()
  return next.map((item) => item.id).filter((id) => ACHIEVEMENTS.some((a) => a.id === id) || DECOR_ITEMS.some((d) => d.id === id))
}
