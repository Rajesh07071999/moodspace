import { useSettingsStore } from '../store/settingsStore'
import { detectAICapabilities, friendlyAIError } from './capabilities'
import { DEFAULT_NLP_MODEL, DEFAULT_TRANSFORMERS_LLM, llmModelById } from './catalog'
import { TransformersProvider, clearTransformersCache } from './TransformersProvider'
import type { AICapabilities, AILoadStatus, AIProvider, ChatTurn, GenerateOptions, ModelProgress, SentimentResult } from './types'
import { WebLLMProvider, clearWebLLMCache, webLLMCached } from './WebLLMProvider'

interface RuntimeState {
  status: AILoadStatus
  progress: ModelProgress
  error: string | null
  capabilities: AICapabilities | null
  llm: AIProvider | null
  nlp: AIProvider | null
  llmModelId: string | null
  providerLabel: string | null
}

const state: RuntimeState = {
  status: 'idle',
  progress: { progress: 0, text: 'Idle' },
  error: null,
  capabilities: null,
  llm: null,
  nlp: null,
  llmModelId: null,
  providerLabel: null,
}

const listeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) listener()
}

export function subscribeAIRuntime(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function getAIRuntime(): RuntimeState {
  return state
}

function setState(patch: Partial<RuntimeState>) {
  Object.assign(state, patch)
  emit()
}

export async function refreshCapabilities(): Promise<AICapabilities> {
  setState({ status: state.status === 'ready' ? state.status : 'checking' })
  const capabilities = await detectAICapabilities()
  setState({ capabilities, status: state.llm ? 'ready' : 'idle' })
  return capabilities
}

function chooseDevice(capabilities: AICapabilities): 'webgpu' | 'wasm' {
  return capabilities.webgpu ? 'webgpu' : 'wasm'
}

export async function ensureLLM(onProgress?: (progress: ModelProgress) => void): Promise<AIProvider> {
  const settings = useSettingsStore.getState()
  if (!settings.aiEnabled) throw new Error('Local AI is turned off in settings.')
  const capabilities = state.capabilities ?? (await refreshCapabilities())
  if (settings.aiLowMemoryGuard && capabilities.lowMemory) {
    throw new Error('This device looks low on memory. Turn off the low-memory guard or disable AI to keep MoodSpace light.')
  }
  if (!capabilities.webgpu && !capabilities.wasm) {
    setState({ status: 'unsupported', error: 'This browser cannot run local AI models.' })
    throw new Error('This browser cannot run local AI models.')
  }

  const selected = llmModelById(settings.aiModelId)
  if (state.llm && state.llmModelId === selected.id && state.llm.isReady()) return state.llm

  if (state.llm) {
    await state.llm.unload()
    state.llm = null
  }

  const wantWebLLM =
    settings.aiProviderPref === 'webllm' || (settings.aiProviderPref === 'auto' && capabilities.webgpu && selected.provider === 'webllm')

  setState({
    status: 'loading',
    error: null,
    progress: { progress: 0.01, text: 'Preparing local model' },
  })

  const report = (progress: ModelProgress) => {
    setState({
      status: progress.progress < 1 ? 'downloading' : 'loading',
      progress,
    })
    onProgress?.(progress)
  }

  try {
    if (wantWebLLM) {
      if (!capabilities.webgpu) throw new Error('WebGPU is unavailable for WebLLM.')
      const provider = new WebLLMProvider(selected.provider === 'webllm' ? selected.id : settings.aiModelId)
      await provider.load(report)
      setState({
        llm: provider,
        llmModelId: selected.id,
        providerLabel: 'WebLLM · WebGPU',
        status: 'ready',
        progress: { progress: 1, text: 'Local companion ready' },
      })
      return provider
    }

    if (!capabilities.wasm) throw new Error('WASM is unavailable.')
    const modelId = selected.provider === 'transformers' ? selected.id : DEFAULT_TRANSFORMERS_LLM
    const provider = new TransformersProvider('llm', modelId, chooseDevice(capabilities))
    await provider.load(report)
    setState({
      llm: provider,
      llmModelId: modelId,
      providerLabel: `Transformers.js · ${chooseDevice(capabilities).toUpperCase()}`,
      status: 'ready',
      progress: { progress: 1, text: 'Local companion ready' },
    })
    return provider
  } catch (reason) {
    if (wantWebLLM && settings.aiProviderPref === 'auto' && capabilities.wasm) {
      try {
        const provider = new TransformersProvider('llm', DEFAULT_TRANSFORMERS_LLM, 'wasm')
        await provider.load(report)
        setState({
          llm: provider,
          llmModelId: DEFAULT_TRANSFORMERS_LLM,
          providerLabel: 'Transformers.js · WASM fallback',
          status: 'ready',
          progress: { progress: 1, text: 'Local companion ready' },
        })
        return provider
      } catch (fallbackReason) {
        const message = friendlyAIError(fallbackReason)
        setState({ status: 'error', error: message })
        throw new Error(message)
      }
    }
    const message = friendlyAIError(reason)
    setState({ status: 'error', error: message })
    throw new Error(message)
  }
}

export async function ensureNLP(onProgress?: (progress: ModelProgress) => void): Promise<AIProvider> {
  const settings = useSettingsStore.getState()
  if (!settings.aiEnabled) throw new Error('Local AI is turned off in settings.')
  const capabilities = state.capabilities ?? (await refreshCapabilities())
  if (state.nlp?.isReady()) return state.nlp
  const provider = new TransformersProvider('nlp', settings.nlpModelId || DEFAULT_NLP_MODEL, chooseDevice(capabilities))
  await provider.load(onProgress)
  setState({ nlp: provider })
  return provider
}

export async function generateLocal(messages: ChatTurn[], options?: GenerateOptions): Promise<string> {
  const provider = await ensureLLM()
  return provider.generate(messages, options)
}

export async function analyzeSentiment(text: string): Promise<SentimentResult> {
  const provider = await ensureNLP()
  if (!provider.classifySentiment) throw new Error('Sentiment analysis is unavailable.')
  return provider.classifySentiment(text)
}

export async function unloadAI(): Promise<void> {
  if (state.llm) await state.llm.unload()
  if (state.nlp) await state.nlp.unload()
  setState({
    llm: null,
    nlp: null,
    llmModelId: null,
    providerLabel: null,
    status: 'idle',
    progress: { progress: 0, text: 'Idle' },
  })
}

export async function clearModelCaches(): Promise<void> {
  const settings = useSettingsStore.getState()
  await unloadAI()
  try {
    await clearWebLLMCache(settings.aiModelId)
  } catch {
    // cache may not exist yet
  }
  await clearTransformersCache()
}

export async function isSelectedModelCached(): Promise<boolean> {
  const settings = useSettingsStore.getState()
  const selected = llmModelById(settings.aiModelId)
  if (selected.provider === 'webllm') return webLLMCached(selected.id)
  return false
}
