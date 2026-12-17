import type { LLMModelOption, NLPModelOption } from './types'

export const DEFAULT_WEBLLM_MODEL = 'SmolLM2-360M-Instruct-q4f32_1-MLC'
export const DEFAULT_TRANSFORMERS_LLM = 'Xenova/LaMini-Flan-T5-77M'
export const DEFAULT_NLP_MODEL = 'Xenova/distilbert-base-uncased-finetuned-sst-2-english'
export const DEFAULT_ZERO_SHOT_MODEL = 'Xenova/mobilebert-uncased-mnli'

export const LLM_MODELS: LLMModelOption[] = [
  {
    id: 'SmolLM2-135M-Instruct-q0f32-MLC',
    label: 'SmolLM2 135M',
    provider: 'webllm',
    sizeLabel: '~270 MB',
    vramMb: 720,
    notes: 'Smallest WebGPU chat model. Best for phones and limited memory.',
  },
  {
    id: 'SmolLM2-360M-Instruct-q4f32_1-MLC',
    label: 'SmolLM2 360M',
    provider: 'webllm',
    sizeLabel: '~380 MB',
    vramMb: 580,
    notes: 'Default local companion model. Balanced size and quality.',
  },
  {
    id: 'Qwen2.5-0.5B-Instruct-q4f32_1-MLC',
    label: 'Qwen2.5 0.5B',
    provider: 'webllm',
    sizeLabel: '~400 MB',
    vramMb: 1060,
    notes: 'Stronger instruction following. Needs more memory.',
  },
  {
    id: 'Llama-3.2-1B-Instruct-q4f32_1-MLC',
    label: 'Llama 3.2 1B',
    provider: 'webllm',
    sizeLabel: '~700 MB',
    vramMb: 1400,
    notes: 'Richer conversation. Prefer a desktop GPU.',
  },
  {
    id: DEFAULT_TRANSFORMERS_LLM,
    label: 'LaMini Flan-T5 77M',
    provider: 'transformers',
    sizeLabel: '~150 MB',
    vramMb: 250,
    notes: 'WASM/CPU fallback when WebGPU is missing. Real local generation, smaller quality.',
  },
]

export const NLP_MODELS: NLPModelOption[] = [
  {
    id: DEFAULT_NLP_MODEL,
    label: 'DistilBERT SST-2',
    task: 'sentiment',
    sizeLabel: '~65 MB',
  },
  {
    id: DEFAULT_ZERO_SHOT_MODEL,
    label: 'MobileBERT MNLI',
    task: 'zero-shot',
    sizeLabel: '~90 MB',
  },
]

export function llmModelById(id: string): LLMModelOption {
  return LLM_MODELS.find((item) => item.id === id) ?? LLM_MODELS[1]
}
