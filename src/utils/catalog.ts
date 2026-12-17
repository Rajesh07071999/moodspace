import type { Achievement, DecorItem } from '../types'

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-feeling',
    title: 'A first note',
    description: 'You recorded how you felt. That is enough to begin.',
  },
  {
    id: 'first-page',
    title: 'A quiet page',
    description: 'You wrote a journal reflection.',
  },
  {
    id: 'five-pages',
    title: 'Five evenings',
    description: 'Five journal entries now live in your world.',
  },
  {
    id: 'every-weather',
    title: 'Every weather',
    description: 'You have visited each feeling at least once.',
  },
  {
    id: 'island-keeper',
    title: 'Island keeper',
    description: 'You placed a decoration in your world.',
  },
]

export const DECOR_ITEMS: DecorItem[] = [
  {
    id: 'lanterns',
    title: 'Garden lanterns',
    description: 'Warm lights along the grass.',
    achievementId: 'first-feeling',
  },
  {
    id: 'bench',
    title: 'Resting bench',
    description: 'A small place to sit with a feeling.',
    achievementId: 'first-page',
  },
  {
    id: 'crystal-grove',
    title: 'Crystal grove',
    description: 'Extra glow among the stones.',
    achievementId: 'every-weather',
  },
  {
    id: 'star-mobile',
    title: 'Hanging stars',
    description: 'Soft lights above the clearing.',
    achievementId: 'five-pages',
  },
  {
    id: 'flower-ring',
    title: 'Flower ring',
    description: 'A fuller bloom around the island.',
    achievementId: 'island-keeper',
  },
]
