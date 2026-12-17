export const MOOD_IDS = ['happy', 'calm', 'sad', 'anxious', 'tired'] as const

export type MoodId = (typeof MOOD_IDS)[number]

export type WeatherKind = 'clear' | 'breeze' | 'rain' | 'mist' | 'dusk'

export type ParticleKind = 'pollen' | 'motes' | 'rain' | 'wisps' | 'embers'

export type CharacterPose = 'bright' | 'soft' | 'quiet' | 'restless' | 'resting'

export type ThemeId = 'dusk' | 'dawn' | 'grove'

export type QualityLevel = 'low' | 'medium' | 'high'

export interface MoodEntry {
  id: string
  mood: MoodId
  intensity: number
  tags: string[]
  note?: string
  createdAt: string
  dateKey: string
}

export interface JournalEntry {
  id: string
  title: string
  body: string
  mood: MoodId | null
  tags: string[]
  imageDataUrl?: string
  createdAt: string
  updatedAt: string
  dateKey: string
  draft: boolean
}

export type AIProviderPref = 'auto' | 'webllm' | 'transformers'

export interface UserSettings {
  id: 'default'
  displayName: string
  avatarHue: number
  theme: ThemeId
  soundEnabled: boolean
  reduceMotion: boolean
  reduce3d: boolean
  privacyLocalOnly: boolean
  equippedDecor: string[]
  onboardingComplete: boolean
  aiEnabled: boolean
  aiProviderPref: AIProviderPref
  aiModelId: string
  nlpModelId: string
  aiJournalConsent: boolean
  aiMemoryEnabled: boolean
  aiMemoryNotes: string
  aiLowMemoryGuard: boolean
}

export interface UnlockedItem {
  id: string
  unlockedAt: string
}

export interface Achievement {
  id: string
  title: string
  description: string
}

export interface DecorItem {
  id: string
  title: string
  description: string
  achievementId: string
}

export type AIMessageRole = 'system' | 'user' | 'assistant'

export interface AIConversation {
  id: string
  title: string
  createdAt: string
  updatedAt: string
}

export interface AIMessage {
  id: string
  conversationId: string
  role: AIMessageRole
  content: string
  createdAt: string
}

export type DreamscapeWeather = 'clear' | 'breeze' | 'rain' | 'mist' | 'dusk'

export interface DreamscapeConfig {
  waterfall: boolean
  flowerColor: string
  flowerDensity: number
  butterflies: boolean
  weather: DreamscapeWeather
  sunset: boolean
  crystals: boolean
  treeDensity: number
  notes: string
}

export interface DreamscapeRecord {
  id: string
  prompt: string
  config: DreamscapeConfig
  source: 'model' | 'mapped'
  createdAt: string
  applied: boolean
}
