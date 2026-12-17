import type { MoodId } from '../types'
import type { ChatTurn } from './types'

export function companionSystemPrompt(input: {
  name: string
  mood: MoodId | null
  memory: string | null
}): string {
  return [
    `You are Lumen, the MoodSpace island companion for ${input.name}.`,
    'Speak warmly, briefly, and without diagnosing or giving medical advice.',
    'Stay supportive. Ask one gentle question when useful.',
    input.mood ? `The person's latest recorded mood is ${input.mood}.` : 'No mood has been recorded yet.',
    input.memory ? `User-approved memory notes: ${input.memory}` : 'No personal memory notes are enabled.',
    'Do not claim to be a human therapist. Keep replies under 90 words.',
  ].join(' ')
}

export function journalTitlePrompt(body: string): ChatTurn[] {
  return [
    { role: 'system', content: 'Write a short journal title of 2 to 6 words. Return only the title.' },
    { role: 'user', content: body.slice(0, 1200) },
  ]
}

export function journalSummaryPrompt(body: string): ChatTurn[] {
  return [
    { role: 'system', content: 'Summarize this journal page in 3 calm sentences. Do not invent events.' },
    { role: 'user', content: body.slice(0, 1800) },
  ]
}

export function journalThemesPrompt(body: string): ChatTurn[] {
  return [
    { role: 'system', content: 'List up to 5 recurring themes as a comma-separated list. Use only what the writing supports.' },
    { role: 'user', content: body.slice(0, 1800) },
  ]
}

export function journalQuestionsPrompt(body: string): ChatTurn[] {
  return [
    { role: 'system', content: 'Write 3 gentle reflection questions based on this journal page. One question per line.' },
    { role: 'user', content: body.slice(0, 1800) },
  ]
}

export function insightPrompt(observed: string): ChatTurn[] {
  return [
    {
      role: 'system',
      content:
        'You are helping someone reflect on mood notes. Separate observed facts from gentle assumptions. Keep it under 120 words.',
    },
    { role: 'user', content: observed },
  ]
}

export function storyPrompt(input: { name: string; mood: string; notes: string }): ChatTurn[] {
  return [
    {
      role: 'system',
      content:
        'Write a short fantasy story set on the MoodSpace island: lanterns, flowers, a waterfall, butterflies, and a small companion. Keep it kind, 160-220 words. Do not mention being an AI.',
    },
    {
      role: 'user',
      content: `Traveler: ${input.name}. Mood: ${input.mood}. Notes the traveler allowed: ${input.notes || 'none'}.`,
    },
  ]
}

export function dreamscapePrompt(description: string): ChatTurn[] {
  return [
    {
      role: 'system',
      content:
        'Convert the user description into JSON only, with keys waterfall (boolean), flowerColor (hex), flowerDensity (0-1), butterflies (boolean), weather (clear|breeze|rain|mist|dusk), sunset (boolean), crystals (boolean), treeDensity (0-1), notes (short string). No markdown.',
    },
    { role: 'user', content: description },
  ]
}
