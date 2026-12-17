import type {
  CharacterPose,
  MoodId,
  ParticleKind,
  WeatherKind,
} from '../types'
import { hexToRgb, lerp, lerpColor } from './color'

export interface MoodCopy {
  id: MoodId
  label: string
  description: string
  prompt: string
  color: string
  glow: string
  tags: string[]
}

export interface MoodAtmosphere {
  skyTop: string
  skyHorizon: string
  fog: string
  sun: string
  ambient: string
  ground: string
  water: string
  crystal: string
  sunIntensity: number
  ambientIntensity: number
  hemiIntensity: number
  fogNear: number
  fogFar: number
  particle: ParticleKind
  weather: WeatherKind
  flowerOpen: number
  rain: number
  stars: number
  cloudDark: number
  cloudOpacity: number
  butterfly: number
  lantern: number
  character: CharacterPose
  sunHeight: number
}

export interface RuntimeAtmosphere {
  skyTop: [number, number, number]
  skyHorizon: [number, number, number]
  fog: [number, number, number]
  sun: [number, number, number]
  ambient: [number, number, number]
  ground: [number, number, number]
  water: [number, number, number]
  crystal: [number, number, number]
  sunIntensity: number
  ambientIntensity: number
  hemiIntensity: number
  fogNear: number
  fogFar: number
  flowerOpen: number
  rain: number
  stars: number
  cloudDark: number
  cloudOpacity: number
  butterfly: number
  lantern: number
  sunHeight: number
  particle: ParticleKind
  weather: WeatherKind
  character: CharacterPose
}

export const MOOD_COPY: Record<MoodId, MoodCopy> = {
  happy: {
    id: 'happy',
    label: 'Happy',
    description: 'Warm light, open flowers, a lighter step.',
    prompt: 'What made you smile today?',
    color: '#F6C453',
    glow: 'rgba(246, 196, 83, 0.35)',
    tags: ['grateful', 'playful', 'hopeful', 'proud', 'loved'],
  },
  calm: {
    id: 'calm',
    label: 'Calm',
    description: 'Soft sky, slow water, room to breathe.',
    prompt: 'What helped you feel steady?',
    color: '#7ED6D1',
    glow: 'rgba(126, 214, 209, 0.35)',
    tags: ['peaceful', 'present', 'safe', 'quiet', 'clear'],
  },
  sad: {
    id: 'sad',
    label: 'Sad',
    description: 'Gentle rain, lantern glow, space to feel.',
    prompt: 'What would you like to let go of?',
    color: '#B9A6F5',
    glow: 'rgba(185, 166, 245, 0.35)',
    tags: ['tender', 'lonely', 'heavy', 'missing', 'soft'],
  },
  anxious: {
    id: 'anxious',
    label: 'Anxious',
    description: 'Twilight air, slow particles, a quieter pace.',
    prompt: 'What has been on your mind?',
    color: '#F4A7C3',
    glow: 'rgba(244, 167, 195, 0.35)',
    tags: ['worried', 'restless', 'overwhelmed', 'unsure', 'alert'],
  },
  tired: {
    id: 'tired',
    label: 'Tired',
    description: 'Sunset dimness, slower motion, permission to rest.',
    prompt: 'Where does your body want to pause?',
    color: '#F2B48A',
    glow: 'rgba(242, 180, 138, 0.35)',
    tags: ['weary', 'sleepy', 'drained', 'foggy', 'need rest'],
  },
}

export const MOOD_ATMOSPHERE: Record<MoodId, MoodAtmosphere> = {
  happy: {
    skyTop: '#ff9ec8',
    skyHorizon: '#ffe4c4',
    fog: '#ffd6e4',
    sun: '#ffe7b0',
    ambient: '#ffe9cc',
    ground: '#7dbe72',
    water: '#7fd0d4',
    crystal: '#f8d99a',
    sunIntensity: 1.45,
    ambientIntensity: 0.62,
    hemiIntensity: 0.7,
    fogNear: 16,
    fogFar: 42,
    particle: 'pollen',
    weather: 'clear',
    flowerOpen: 1,
    rain: 0,
    stars: 0,
    cloudDark: 0.08,
    cloudOpacity: 0.82,
    butterfly: 1,
    lantern: 0.15,
    character: 'bright',
    sunHeight: 0.72,
  },
  calm: {
    skyTop: '#f4a8cc',
    skyHorizon: '#ffd6e8',
    fog: '#ffd0e4',
    sun: '#f4fbff',
    ambient: '#d8eef2',
    ground: '#6eae78',
    water: '#79c8d6',
    crystal: '#91cfcb',
    sunIntensity: 1.02,
    ambientIntensity: 0.7,
    hemiIntensity: 0.78,
    fogNear: 14,
    fogFar: 40,
    particle: 'motes',
    weather: 'breeze',
    flowerOpen: 0.82,
    rain: 0,
    stars: 0.05,
    cloudDark: 0.12,
    cloudOpacity: 0.9,
    butterfly: 0.25,
    lantern: 0.2,
    character: 'soft',
    sunHeight: 0.58,
  },
  sad: {
    skyTop: '#c989b0',
    skyHorizon: '#e8c0d4',
    fog: '#d4a8c0',
    sun: '#c9d8ee',
    ambient: '#b7c8de',
    ground: '#5b8a68',
    water: '#6a9bb8',
    crystal: '#9bb7e8',
    sunIntensity: 0.52,
    ambientIntensity: 0.48,
    hemiIntensity: 0.42,
    fogNear: 10,
    fogFar: 32,
    particle: 'rain',
    weather: 'rain',
    flowerOpen: 0.28,
    rain: 1,
    stars: 0.12,
    cloudDark: 0.62,
    cloudOpacity: 0.95,
    butterfly: 0,
    lantern: 1,
    character: 'quiet',
    sunHeight: 0.38,
  },
  anxious: {
    skyTop: '#c45c96',
    skyHorizon: '#e8a0c4',
    fog: '#c878a4',
    sun: '#d8c6ff',
    ambient: '#cbb8ea',
    ground: '#5f7a6a',
    water: '#7a78b8',
    crystal: '#c7b8ff',
    sunIntensity: 0.48,
    ambientIntensity: 0.44,
    hemiIntensity: 0.4,
    fogNear: 11,
    fogFar: 34,
    particle: 'wisps',
    weather: 'mist',
    flowerOpen: 0.55,
    rain: 0.08,
    stars: 0.55,
    cloudDark: 0.4,
    cloudOpacity: 0.78,
    butterfly: 0.1,
    lantern: 0.55,
    character: 'restless',
    sunHeight: 0.28,
  },
  tired: {
    skyTop: '#d478a8',
    skyHorizon: '#ffb48a',
    fog: '#e8a0b0',
    sun: '#ffb36e',
    ambient: '#f0c2a0',
    ground: '#6a7d58',
    water: '#c49278',
    crystal: '#f0b48a',
    sunIntensity: 0.42,
    ambientIntensity: 0.4,
    hemiIntensity: 0.38,
    fogNear: 12,
    fogFar: 36,
    particle: 'embers',
    weather: 'dusk',
    flowerOpen: 0.4,
    rain: 0,
    stars: 0.28,
    cloudDark: 0.28,
    cloudOpacity: 0.8,
    butterfly: 0,
    lantern: 0.7,
    character: 'resting',
    sunHeight: 0.16,
  },
}

export const ALL_MOODS = Object.values(MOOD_COPY)

export function atmosphereToRuntime(source: MoodAtmosphere): RuntimeAtmosphere {
  return {
    skyTop: hexToRgb(source.skyTop),
    skyHorizon: hexToRgb(source.skyHorizon),
    fog: hexToRgb(source.fog),
    sun: hexToRgb(source.sun),
    ambient: hexToRgb(source.ambient),
    ground: hexToRgb(source.ground),
    water: hexToRgb(source.water),
    crystal: hexToRgb(source.crystal),
    sunIntensity: source.sunIntensity,
    ambientIntensity: source.ambientIntensity,
    hemiIntensity: source.hemiIntensity,
    fogNear: source.fogNear,
    fogFar: source.fogFar,
    flowerOpen: source.flowerOpen,
    rain: source.rain,
    stars: source.stars,
    cloudDark: source.cloudDark,
    cloudOpacity: source.cloudOpacity,
    butterfly: source.butterfly,
    lantern: source.lantern,
    sunHeight: source.sunHeight,
    particle: source.particle,
    weather: source.weather,
    character: source.character,
  }
}

export function mixAtmosphere(
  from: MoodAtmosphere,
  to: MoodAtmosphere,
  t: number,
): RuntimeAtmosphere {
  const a = atmosphereToRuntime(from)
  const b = atmosphereToRuntime(to)
  const k = Math.min(1, Math.max(0, t))
  return {
    skyTop: lerpColor(a.skyTop, b.skyTop, k),
    skyHorizon: lerpColor(a.skyHorizon, b.skyHorizon, k),
    fog: lerpColor(a.fog, b.fog, k),
    sun: lerpColor(a.sun, b.sun, k),
    ambient: lerpColor(a.ambient, b.ambient, k),
    ground: lerpColor(a.ground, b.ground, k),
    water: lerpColor(a.water, b.water, k),
    crystal: lerpColor(a.crystal, b.crystal, k),
    sunIntensity: lerp(a.sunIntensity, b.sunIntensity, k),
    ambientIntensity: lerp(a.ambientIntensity, b.ambientIntensity, k),
    hemiIntensity: lerp(a.hemiIntensity, b.hemiIntensity, k),
    fogNear: lerp(a.fogNear, b.fogNear, k),
    fogFar: lerp(a.fogFar, b.fogFar, k),
    flowerOpen: lerp(a.flowerOpen, b.flowerOpen, k),
    rain: lerp(a.rain, b.rain, k),
    stars: lerp(a.stars, b.stars, k),
    cloudDark: lerp(a.cloudDark, b.cloudDark, k),
    cloudOpacity: lerp(a.cloudOpacity, b.cloudOpacity, k),
    butterfly: lerp(a.butterfly, b.butterfly, k),
    lantern: lerp(a.lantern, b.lantern, k),
    sunHeight: lerp(a.sunHeight, b.sunHeight, k),
    particle: k < 0.5 ? a.particle : b.particle,
    weather: k < 0.5 ? a.weather : b.weather,
    character: k < 0.5 ? a.character : b.character,
  }
}

export function isMoodId(value: unknown): value is MoodId {
  return typeof value === 'string' && value in MOOD_COPY
}
