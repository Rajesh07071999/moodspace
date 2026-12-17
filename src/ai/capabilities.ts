import { canUseWebGL } from '../utils/webgl'
import type { AICapabilities } from './types'

export async function detectWebGPU(): Promise<boolean> {
  const gpu = (navigator as Navigator & { gpu?: { requestAdapter: () => Promise<unknown> } }).gpu
  if (!gpu) return false
  try {
    const adapter = await gpu.requestAdapter()
    return Boolean(adapter)
  } catch {
    return false
  }
}

export function detectSpeech(): boolean {
  return Boolean(
    (window as Window & { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }).SpeechRecognition ||
      (window as Window & { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition,
  )
}

export async function detectAICapabilities(): Promise<AICapabilities> {
  const deviceMemoryGb =
    'deviceMemory' in navigator ? Number((navigator as Navigator & { deviceMemory?: number }).deviceMemory) : null
  const hardwareConcurrency = navigator.hardwareConcurrency || 2
  const webgpu = await detectWebGPU()
  const wasm = typeof WebAssembly === 'object'
  const workers = typeof Worker === 'function'
  const lowMemory = (deviceMemoryGb !== null && deviceMemoryGb <= 2) || hardwareConcurrency <= 2
  return {
    webgpu,
    wasm,
    workers,
    webSpeech: detectSpeech(),
    deviceMemoryGb,
    hardwareConcurrency,
    lowMemory,
    webgl: canUseWebGL(),
  }
}

export function friendlyAIError(reason: unknown): string {
  const message = reason instanceof Error ? reason.message : String(reason ?? 'Unknown error')
  const lower = message.toLowerCase()
  if (lower.includes('webgpu') || lower.includes('gpu')) {
    return 'This browser could not start WebGPU. MoodSpace can still try the local WASM model.'
  }
  if (lower.includes('memory') || lower.includes('oom') || lower.includes('allocation')) {
    return 'There was not enough memory to load the local model. Try a smaller model or close other tabs.'
  }
  if (lower.includes('network') || lower.includes('fetch') || lower.includes('failed to fetch')) {
    return 'The model files could not be downloaded. Check your connection, then try again. Nothing was sent to a paid AI service.'
  }
  if (lower.includes('wasm') || lower.includes('webassembly')) {
    return 'This browser cannot run the local WASM fallback.'
  }
  return message
}
