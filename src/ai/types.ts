import type { AIMessageRole, AIProviderPref } from '../types'

export type AILoadStatus = 'idle' | 'checking' | 'downloading' | 'loading' | 'ready' | 'error' | 'unsupported'

export interface ModelProgress {
  progress: number
  text: string
}

export interface ChatTurn {
  role: AIMessageRole
  content: string
}

export interface GenerateOptions {
  maxTokens?: number
  temperature?: number
  onToken?: (chunk: string, full: string) => void
}

export interface SentimentResult {
  label: string
  score: number
  raw: Array<{ label: string; score: number }>
}

export interface ClassificationResult {
  labels: string[]
  scores: number[]
}

export interface AICapabilities {
  webgpu: boolean
  wasm: boolean
  workers: boolean
  webSpeech: boolean
  deviceMemoryGb: number | null
  hardwareConcurrency: number
  lowMemory: boolean
  webgl: boolean
}

export interface AIProviderInfo {
  id: string
  label: string
  kind: 'llm' | 'nlp'
  backend: 'webgpu' | 'wasm' | 'webgpu-or-wasm'
}

export interface AIProvider {
  readonly info: AIProviderInfo
  load(onProgress?: (progress: ModelProgress) => void): Promise<void>
  unload(): Promise<void>
  isReady(): boolean
  generate(messages: ChatTurn[], options?: GenerateOptions): Promise<string>
  classifySentiment?(text: string): Promise<SentimentResult>
  classifyText?(text: string, labels: string[]): Promise<ClassificationResult>
}

export interface LLMModelOption {
  id: string
  label: string
  provider: Exclude<AIProviderPref, 'auto'>
  sizeLabel: string
  vramMb: number
  notes: string
}

export interface NLPModelOption {
  id: string
  label: string
  task: 'sentiment' | 'zero-shot'
  sizeLabel: string
}
