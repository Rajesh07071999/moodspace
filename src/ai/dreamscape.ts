import type { DreamscapeConfig, DreamscapeWeather } from '../types'

const WEATHER: DreamscapeWeather[] = ['clear', 'breeze', 'rain', 'mist', 'dusk']

export const DEFAULT_DREAMSCAPE: DreamscapeConfig = {
  waterfall: true,
  flowerColor: '#f7b8ce',
  flowerDensity: 0.55,
  butterflies: true,
  weather: 'clear',
  sunset: false,
  crystals: false,
  treeDensity: 0.7,
  notes: 'A quiet island.',
}

function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0.5
  return Math.min(1, Math.max(0, value))
}

function asBool(value: unknown, fallback: boolean): boolean {
  if (typeof value === 'boolean') return value
  if (typeof value === 'string') return ['true', 'yes', 'on', '1'].includes(value.toLowerCase())
  return fallback
}

function asColor(value: unknown, fallback: string): string {
  if (typeof value === 'string' && /^#([0-9a-f]{6})$/i.test(value.trim())) return value.trim()
  return fallback
}

export function validateDreamscape(input: unknown): DreamscapeConfig {
  const raw = input && typeof input === 'object' ? (input as Record<string, unknown>) : {}
  const weather = WEATHER.includes(raw.weather as DreamscapeWeather) ? (raw.weather as DreamscapeWeather) : DEFAULT_DREAMSCAPE.weather
  return {
    waterfall: asBool(raw.waterfall, DEFAULT_DREAMSCAPE.waterfall),
    flowerColor: asColor(raw.flowerColor, DEFAULT_DREAMSCAPE.flowerColor),
    flowerDensity: clamp01(Number(raw.flowerDensity ?? DEFAULT_DREAMSCAPE.flowerDensity)),
    butterflies: asBool(raw.butterflies, DEFAULT_DREAMSCAPE.butterflies),
    weather,
    sunset: asBool(raw.sunset, DEFAULT_DREAMSCAPE.sunset),
    crystals: asBool(raw.crystals, DEFAULT_DREAMSCAPE.crystals),
    treeDensity: clamp01(Number(raw.treeDensity ?? DEFAULT_DREAMSCAPE.treeDensity)),
    notes: typeof raw.notes === 'string' ? raw.notes.slice(0, 180) : DEFAULT_DREAMSCAPE.notes,
  }
}

export function extractJsonObject(text: string): unknown {
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')
  if (start < 0 || end <= start) throw new Error('The model did not return a world configuration.')
  return JSON.parse(text.slice(start, end + 1)) as unknown
}

export function mapPromptToDreamscape(prompt: string): DreamscapeConfig {
  const text = prompt.toLowerCase()
  const flowerColor = text.includes('pink')
    ? '#f7b8ce'
    : text.includes('blue')
      ? '#9ad7e0'
      : text.includes('gold') || text.includes('yellow')
        ? '#f6d27a'
        : text.includes('white')
          ? '#ffffff'
          : DEFAULT_DREAMSCAPE.flowerColor
  const weather: DreamscapeWeather = text.includes('rain')
    ? 'rain'
    : text.includes('mist') || text.includes('fog')
      ? 'mist'
      : text.includes('sunset') || text.includes('dusk')
        ? 'dusk'
        : text.includes('breeze') || text.includes('wind')
          ? 'breeze'
          : 'clear'
  return validateDreamscape({
    waterfall: text.includes('waterfall') || text.includes('fall'),
    flowerColor,
    flowerDensity: text.includes('flower') ? 0.85 : 0.45,
    butterflies: text.includes('butterfl'),
    weather,
    sunset: text.includes('sunset') || text.includes('dusk'),
    crystals: text.includes('crystal') || text.includes('glow'),
    treeDensity: text.includes('forest') || text.includes('tree') ? 1 : 0.65,
    notes: prompt.slice(0, 180),
  })
}
