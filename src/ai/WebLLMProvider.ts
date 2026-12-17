import {
  CreateWebWorkerMLCEngine,
  deleteModelAllInfoInCache,
  hasModelInCache,
  type WebWorkerMLCEngine,
} from '@mlc-ai/web-llm'
import type { AIProvider, ChatTurn, GenerateOptions, ModelProgress } from './types'

export class WebLLMProvider implements AIProvider {
  readonly info = {
    id: 'webllm',
    label: 'WebLLM',
    kind: 'llm' as const,
    backend: 'webgpu' as const,
  }

  private engine: WebWorkerMLCEngine | null = null
  private worker: Worker | null = null
  private modelId: string

  constructor(modelId: string) {
    this.modelId = modelId
  }

  isReady(): boolean {
    return Boolean(this.engine)
  }

  async load(onProgress?: (progress: ModelProgress) => void): Promise<void> {
    if (this.engine && this.modelId) return
    this.worker = new Worker(new URL('./workers/llm.worker.ts', import.meta.url), { type: 'module' })
    this.engine = await CreateWebWorkerMLCEngine(this.worker, this.modelId, {
      initProgressCallback: (report) => {
        onProgress?.({ progress: report.progress, text: report.text })
      },
    })
  }

  async unload(): Promise<void> {
    if (this.engine) {
      await this.engine.unload()
      this.engine = null
    }
    this.worker?.terminate()
    this.worker = null
  }

  async generate(messages: ChatTurn[], options?: GenerateOptions): Promise<string> {
    if (!this.engine) throw new Error('WebLLM is not loaded.')
    const request = {
      messages: messages.map((item) => ({ role: item.role, content: item.content })),
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens ?? 220,
      stream: Boolean(options?.onToken),
    }
    if (options?.onToken) {
      const stream = await this.engine.chat.completions.create({ ...request, stream: true })
      let full = ''
      for await (const chunk of stream) {
        const delta = chunk.choices[0]?.delta?.content ?? ''
        if (!delta) continue
        full += delta
        options.onToken(delta, full)
      }
      return full.trim()
    }
    const reply = await this.engine.chat.completions.create({ ...request, stream: false })
    return (reply.choices[0]?.message?.content ?? '').trim()
  }
}

export async function webLLMCached(modelId: string): Promise<boolean> {
  try {
    return await hasModelInCache(modelId)
  } catch {
    return false
  }
}

export async function clearWebLLMCache(modelId: string): Promise<void> {
  await deleteModelAllInfoInCache(modelId)
}
