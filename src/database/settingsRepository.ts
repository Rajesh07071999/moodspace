import type { UnlockedItem, UserSettings } from '../types'
import { db, DEFAULT_SETTINGS } from './database'

export async function getSettings(): Promise<UserSettings> {
  const stored = await db.userSettings.get('default')
  if (!stored) {
    await db.userSettings.put(DEFAULT_SETTINGS)
    return DEFAULT_SETTINGS
  }
  return { ...DEFAULT_SETTINGS, ...stored, id: 'default' }
}

export async function saveSettings(patch: Partial<UserSettings>): Promise<UserSettings> {
  const current = await getSettings()
  const next = { ...current, ...patch, id: 'default' as const }
  await db.userSettings.put(next)
  return next
}

export async function listUnlockedItems(): Promise<UnlockedItem[]> {
  return db.unlockedItems.toArray()
}

export async function unlockItem(id: string): Promise<void> {
  const existing = await db.unlockedItems.get(id)
  if (existing) return
  await db.unlockedItems.put({ id, unlockedAt: new Date().toISOString() })
}

export async function exportAllData(): Promise<string> {
  const [moodEntries, journalEntries, userSettings, unlockedItems, aiConversations, aiMessages, dreamscapes] =
    await Promise.all([
      db.moodEntries.toArray(),
      db.journalEntries.toArray(),
      db.userSettings.toArray(),
      db.unlockedItems.toArray(),
      db.aiConversations.toArray(),
      db.aiMessages.toArray(),
      db.dreamscapes.toArray(),
    ])
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      moodEntries,
      journalEntries,
      userSettings,
      unlockedItems,
      aiConversations,
      aiMessages,
      dreamscapes,
    },
    null,
    2,
  )
}

export async function deleteAllPersonalData(): Promise<void> {
  await db.transaction(
    'rw',
    [
      db.moodEntries,
      db.journalEntries,
      db.userSettings,
      db.unlockedItems,
      db.aiConversations,
      db.aiMessages,
      db.dreamscapes,
    ],
    async () => {
      await db.moodEntries.clear()
      await db.journalEntries.clear()
      await db.unlockedItems.clear()
      await db.aiConversations.clear()
      await db.aiMessages.clear()
      await db.dreamscapes.clear()
      await db.userSettings.put(DEFAULT_SETTINGS)
    },
  )
}
