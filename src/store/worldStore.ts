import gsap from 'gsap'
import { create } from 'zustand'
import type { DreamscapeConfig, MoodId } from '../types'

interface WorldState {
  fromMood: MoodId
  toMood: MoodId
  transitionT: number
  greeted: boolean
  transitioning: boolean
  dreamscape: DreamscapeConfig | null
  hydrateMood: (mood: MoodId) => void
  transitionTo: (mood: MoodId, reduceMotion: boolean) => Promise<void>
  markGreeted: () => void
  applyDreamscape: (config: DreamscapeConfig | null) => void
}

let activeTween: gsap.core.Tween | null = null

export const useWorldStore = create<WorldState>((set, get) => ({
  fromMood: 'calm',
  toMood: 'calm',
  transitionT: 1,
  greeted: false,
  transitioning: false,
  dreamscape: null,
  hydrateMood: (mood) => {
    set({ fromMood: mood, toMood: mood, transitionT: 1, transitioning: false })
  },
  transitionTo: (mood, reduceMotion) => {
    const current = get().toMood
    if (current === mood && get().transitionT >= 1) return Promise.resolve()
    activeTween?.kill()
    set({
      fromMood: current,
      toMood: mood,
      transitionT: reduceMotion ? 1 : 0,
      transitioning: !reduceMotion,
    })
    if (reduceMotion) {
      set({ fromMood: mood, toMood: mood, transitionT: 1, transitioning: false })
      return Promise.resolve()
    }
    return new Promise((resolve) => {
      const state = { t: 0 }
      let settled = false
      const finish = () => {
        if (settled) return
        settled = true
        set({ fromMood: mood, toMood: mood, transitionT: 1, transitioning: false })
        resolve()
      }
      activeTween = gsap.to(state, {
        t: 1,
        duration: 2.5,
        ease: 'power2.inOut',
        onUpdate: () => set({ transitionT: state.t }),
        onComplete: finish,
      })
      window.setTimeout(finish, 2800)
    })
  },
  markGreeted: () => set({ greeted: true }),
  applyDreamscape: (config) => set({ dreamscape: config }),
}))
