import { create } from 'zustand'
import { getAIRuntime, refreshCapabilities, subscribeAIRuntime } from '../ai/runtime'
import type { AICapabilities, AILoadStatus, ModelProgress } from '../ai/types'

export type CompanionExpression = 'idle' | 'listen' | 'think' | 'speak' | 'smile' | 'concern'

interface AIState {
  status: AILoadStatus
  progress: ModelProgress
  error: string | null
  capabilities: AICapabilities | null
  providerLabel: string | null
  expression: CompanionExpression
  setExpression: (expression: CompanionExpression) => void
  refresh: () => Promise<void>
}

function snapshot() {
  const runtime = getAIRuntime()
  return {
    status: runtime.status,
    progress: runtime.progress,
    error: runtime.error,
    capabilities: runtime.capabilities,
    providerLabel: runtime.providerLabel,
  }
}

export const useAIStore = create<AIState>((set) => {
  subscribeAIRuntime(() => set(snapshot()))
  return {
    ...snapshot(),
    expression: 'idle',
    setExpression: (expression) => set({ expression }),
    refresh: async () => {
      await refreshCapabilities()
      set(snapshot())
    },
  }
})
