/// <reference lib="webworker" />
import { env, pipeline, type TextClassificationPipeline, type TextGenerationPipeline, type Text2TextGenerationPipeline, type ZeroShotClassificationPipeline } from '@huggingface/transformers'

env.allowLocalModels = false
env.useBrowserCache = true

type WorkerRequest =
  | { id: string; type: 'load-sentiment'; model: string; device: 'webgpu' | 'wasm' }
  | { id: string; type: 'sentiment'; text: string }
  | { id: string; type: 'load-zero-shot'; model: string; device: 'webgpu' | 'wasm' }
  | { id: string; type: 'classify'; text: string; labels: string[] }
  | { id: string; type: 'load-llm'; model: string; device: 'webgpu' | 'wasm' }
  | { id: string; type: 'generate'; prompt: string; maxTokens: number; temperature: number }
  | { id: string; type: 'unload' }

let sentiment: TextClassificationPipeline | null = null
let zeroShot: ZeroShotClassificationPipeline | null = null
let generator: TextGenerationPipeline | Text2TextGenerationPipeline | null = null
let generatorTask: 'text-generation' | 'text2text-generation' | null = null

function progressPoster(id: string) {
  return (info: { status?: string; progress?: number; file?: string; loaded?: number; total?: number }) => {
    const ratio =
      typeof info.progress === 'number'
        ? info.progress > 1
          ? info.progress / 100
          : info.progress
        : info.total
          ? (info.loaded ?? 0) / info.total
          : 0
    self.postMessage({
      id,
      type: 'progress',
      progress: Math.max(0, Math.min(1, ratio)),
      text: info.file ? `Downloading ${info.file}` : info.status ?? 'Loading local model',
    })
  }
}

async function loadSentiment(id: string, model: string, device: 'webgpu' | 'wasm') {
  sentiment = (await pipeline('sentiment-analysis', model, {
    device,
    progress_callback: progressPoster(id),
  })) as TextClassificationPipeline
}

async function loadZeroShot(id: string, model: string, device: 'webgpu' | 'wasm') {
  zeroShot = (await pipeline('zero-shot-classification', model, {
    device,
    progress_callback: progressPoster(id),
  })) as ZeroShotClassificationPipeline
}

async function loadLLM(id: string, model: string, device: 'webgpu' | 'wasm') {
  const useChat = /instruct|qwen|llama|smol/i.test(model)
  generatorTask = useChat ? 'text-generation' : 'text2text-generation'
  generator = (await pipeline(generatorTask, model, {
    device,
    dtype: device === 'webgpu' ? 'q4' : 'q8',
    progress_callback: progressPoster(id),
  })) as TextGenerationPipeline | Text2TextGenerationPipeline
}

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const request = event.data
  try {
    if (request.type === 'load-sentiment') {
      await loadSentiment(request.id, request.model, request.device)
      self.postMessage({ id: request.id, type: 'done' })
      return
    }
    if (request.type === 'sentiment') {
      if (!sentiment) throw new Error('Sentiment model is not loaded.')
      const result = await sentiment(request.text)
      self.postMessage({ id: request.id, type: 'result', result })
      return
    }
    if (request.type === 'load-zero-shot') {
      await loadZeroShot(request.id, request.model, request.device)
      self.postMessage({ id: request.id, type: 'done' })
      return
    }
    if (request.type === 'classify') {
      if (!zeroShot) throw new Error('Classification model is not loaded.')
      const result = await zeroShot(request.text, request.labels)
      self.postMessage({ id: request.id, type: 'result', result })
      return
    }
    if (request.type === 'load-llm') {
      await loadLLM(request.id, request.model, request.device)
      self.postMessage({ id: request.id, type: 'done' })
      return
    }
    if (request.type === 'generate') {
      if (!generator) throw new Error('Language model is not loaded.')
      let output = ''
      if (generatorTask === 'text2text-generation') {
        const result = await (generator as Text2TextGenerationPipeline)(request.prompt, {
          max_new_tokens: request.maxTokens,
          temperature: request.temperature,
        })
        const first = Array.isArray(result) ? result[0] : result
        output = String((first as { generated_text?: string }).generated_text ?? '')
      } else {
        const result = await (generator as TextGenerationPipeline)(request.prompt, {
          max_new_tokens: request.maxTokens,
          temperature: request.temperature,
          do_sample: request.temperature > 0,
          return_full_text: false,
        })
        const first = Array.isArray(result) ? result[0] : result
        output = String((first as { generated_text?: string }).generated_text ?? '')
      }
      self.postMessage({ id: request.id, type: 'token', text: output, full: output })
      self.postMessage({ id: request.id, type: 'result', result: output })
      return
    }
    if (request.type === 'unload') {
      sentiment = null
      zeroShot = null
      generator = null
      generatorTask = null
      self.postMessage({ id: request.id, type: 'done' })
    }
  } catch (reason) {
    self.postMessage({
      id: request.id,
      type: 'error',
      message: reason instanceof Error ? reason.message : 'Local model request failed.',
    })
  }
}
