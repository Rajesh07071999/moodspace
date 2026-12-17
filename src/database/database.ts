import Dexie, { type EntityTable } from 'dexie'
import type { AIConversation, AIMessage, DreamscapeRecord, JournalEntry, MoodEntry, UnlockedItem, UserSettings } from '../types'

export class MoodSpaceDB extends Dexie {
  moodEntries!: EntityTable<MoodEntry, 'id'>
  journalEntries!: EntityTable<JournalEntry, 'id'>
  userSettings!: EntityTable<UserSettings, 'id'>
  unlockedItems!: EntityTable<UnlockedItem, 'id'>
  aiConversations!: EntityTable<AIConversation, 'id'>
  aiMessages!: EntityTable<AIMessage, 'id'>
  dreamscapes!: EntityTable<DreamscapeRecord, 'id'>

  constructor() {
    super('moodspace')
    this.version(1).stores({
      moodEntries: 'id, createdAt, dateKey, mood',
      journalEntries: 'id, createdAt, updatedAt, dateKey, mood, draft',
      userSettings: 'id',
      unlockedItems: 'id, unlockedAt',
    })
    this.version(2).stores({
      moodEntries: 'id, createdAt, dateKey, mood',
      journalEntries: 'id, createdAt, updatedAt, dateKey, mood, draft',
      userSettings: 'id',
      unlockedItems: 'id, unlockedAt',
      aiConversations: 'id, updatedAt',
      aiMessages: 'id, conversationId, createdAt',
      dreamscapes: 'id, createdAt',
    })
  }
}

export const db = new MoodSpaceDB()

export const DEFAULT_SETTINGS: UserSettings = {
  id: 'default',
  displayName: 'Traveler',
  avatarHue: 258,
  theme: 'dusk',
  soundEnabled: false,
  reduceMotion: false,
  reduce3d: false,
  privacyLocalOnly: true,
  equippedDecor: [],
  onboardingComplete: false,
  aiEnabled: true,
  aiProviderPref: 'auto',
  aiModelId: 'SmolLM2-360M-Instruct-q4f32_1-MLC',
  nlpModelId: 'Xenova/distilbert-base-uncased-finetuned-sst-2-english',
  aiJournalConsent: false,
  aiMemoryEnabled: false,
  aiMemoryNotes: '',
  aiLowMemoryGuard: true,
}
