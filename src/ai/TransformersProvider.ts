import { DEFAULT_NLP_MODEL, DEFAULT_TRANSFORMERS_LLM, DEFAULT_ZERO_SHOT_MODEL } from './catalog'
import type {
  AIProvider,
  ChatTurn,
  ClassificationResult,
  GenerateOptions,
  ModelProgress,
  SentimentResult,
} from './types'

interface Pending {
  resolve: (value: unknown) => void
  reject: (reason: Error) => void
  onProgress?: (progress: ModelProgress) => void
  onToken?: (chunk: string, full: string) => void
}

function turnsToPrompt(messages: ChatTurn[]): string {
  const lines = messages.map((item) => `${item.role === 'assistant' ? 'Assistant' : item.role === 'system' ? 'System' : 'User'}: ${item.content}`)
  lines.push('Assistant:')
  return lines.join('\n')
}

export class TransformersProvider implements AIProvider {
  readonly info: {
    id: string
    label: string
    kind: 'llm' | 'nlp'
    backend: 'webgpu-or-wasm'
  }

  private worker: Worker | null = null
  private pending = new Map<string, Pending>()
  private ready = false
  private readonly role: 'llm' | 'nlp'
  private readonly modelId: string
  private readonly device: 'webgpu' | 'wasm'

  constructor(role: 'llm' | 'nlp', modelId: string, device: 'webgpu' | 'wasm') {
    this.role = role
    this.modelId = modelId
    this.device = device
    this.info = {
      id: `transformers-${role}`,
      label: role === 'llm' ? 'Transformers.js LLM' : 'Transformers.js NLP',
      kind: role,
      backend: 'webgpu-or-wasm',
    }
  }

  isReady(): boolean {
    return this.ready
  }

  private ensureWorker(): Worker {
    if (this.worker) return this.worker
    this.worker = new Worker(new URL('./workers/nlp.worker.ts', import.meta.url), { type: 'module' })
    this.worker.onmessage = (event: MessageEvent) => {
      const data = event.data as {
        id: string
        type: string
        progress?: number
        text?: string
        full?: string
        result?: unknown
        message?: string
      }
      const pending = this.pending.get(data.id)
      if (!pending) return
      if (data.type === 'progress') {
        pending.onProgress?.({ progress: data.progress ?? 0, text: data.text ?? 'Loading local model' })
        return
      }
      if (data.type === 'token') {
        pending.onToken?.(data.text ?? '', data.full ?? data.text ?? '')
        return
      }
      this.pending.delete(data.id)
      if (data.type === 'error') pending.reject(new Error(data.message ?? 'Local NLP request failed.'))
      else pending.resolve(data.result)
    }
    this.worker.onerror = (event) => {
      for (const item of this.pending.values()) item.reject(new Error(event.message || 'Local worker failed.'))
      this.pending.clear()
    }
    return this.worker
  }

  private request(payload: Record<string, unknown>, extras?: Omit<Pending, 'resolve' | 'reject'>): Promise<unknown> {
    const worker = this.ensureWorker()
    const id = crypto.randomUUID()
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject, ...extras })
      worker.postMessage({ id, ...payload })
    })
  }

  async load(onProgress?: (progress: ModelProgress) => void): Promise<void> {
    if (this.ready) return
    onProgress?.({ progress: 0.02, text: 'Starting local worker' })
    if (this.role === 'nlp') {
      await this.request(
        { type: 'load-sentiment', model: this.modelId || DEFAULT_NLP_MODEL, device: this.device },
        { onProgress },
      )
    } else {
      await this.request(
        { type: 'load-llm', model: this.modelId || DEFAULT_TRANSFORMERS_LLM, device: this.device },
        { onProgress },
      )
    }
    this.ready = true
    onProgress?.({ progress: 1, text: 'Local model ready' })
  }

  async unload(): Promise<void> {
    if (this.worker) {
      try {
        await this.request({ type: 'unload' })
      } catch {
        // worker may already be gone
      }
      this.worker.terminate()
    }
    this.worker = null
    this.ready = false
  }

  async generate(messages: ChatTurn[], options?: GenerateOptions): Promise<string> {
    if (!this.ready || this.role !== 'llm') throw new Error('Transformers language model is not loaded.')
    const result = await this.request(
      {
        type: 'generate',
        prompt: turnsToPrompt(messages),
        maxTokens: options?.maxTokens ?? 180,
        temperature: options?.temperature ?? 0.7,
      },
      { onToken: options?.onToken },
    )
    return String(result ?? '').trim()
  }

  async classifySentiment(text: string): Promise<SentimentResult> {
    if (!this.ready || this.role !== 'nlp') throw new Error('Sentiment model is not loaded.')
    const result = (await this.request({ type: 'sentiment', text })) as
      | Array<{ label: string; score: number }>
      | { label: string; score: number }
    const rows = Array.isArray(result) ? result : [result]
    const top = [...rows].sort((a, b) => b.score - a.score)[0]
    return {
      label: top?.label ?? 'UNKNOWN',
      score: top?.score ?? 0,
      raw: rows,
    }
  }

  async classifyText(text: string, labels: string[]): Promise<ClassificationResult> {
    await this.request({
      type: 'load-zero-shot',
      model: DEFAULT_ZERO_SHOT_MODEL,
      device: this.device,
    })
    const result = (await this.request({ type: 'classify', text, labels })) as {
      labels?: string[]
      scores?: number[]
    }
    return {
      labels: result.labels ?? labels,
      scores: result.scores ?? labels.map(() => 0),
    }
  }
}

export async function clearTransformersCache(): Promise<void> {
  if (!('caches' in window)) return
  const keys = await caches.keys()
  await Promise.all(
    keys
      .filter((key) => /transformers|huggingface|onnx/i.test(key))
      .map((key) => caches.delete(key)),
  )
}
