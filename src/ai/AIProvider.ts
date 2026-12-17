import type { AIProvider, GenerateOptions, ChatTurn } from './types'

export async function collectGeneration(
  provider: AIProvider,
  messages: ChatTurn[],
  options?: GenerateOptions,
): Promise<string> {
  return provider.generate(messages, options)
}

export function assertReady(provider: AIProvider): void {
  if (!provider.isReady()) {
    throw new Error('The local model is not loaded yet.')
  }
}
