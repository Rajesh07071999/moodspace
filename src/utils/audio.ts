import type { MoodId } from '../types'

let context: AudioContext | null = null
let master: GainNode | null = null
let nodes: AudioNode[] = []

function getContext(): AudioContext {
  if (!context) context = new AudioContext()
  return context
}

function stopNodes() {
  for (const node of nodes) {
    try {
      if ('stop' in node && typeof node.stop === 'function') node.stop()
      node.disconnect()
    } catch {
      // already stopped
    }
  }
  nodes = []
}

export async function playMoodAtmosphere(mood: MoodId, enabled: boolean): Promise<void> {
  stopNodes()
  if (!enabled) return
  const ctx = getContext()
  if (ctx.state === 'suspended') await ctx.resume()
  master = master ?? ctx.createGain()
  master.gain.value = 0.045
  master.connect(ctx.destination)

  const osc = ctx.createOscillator()
  const filter = ctx.createBiquadFilter()
  const gain = ctx.createGain()
  filter.type = 'lowpass'
  filter.frequency.value = mood === 'sad' ? 700 : 1200
  osc.type = mood === 'tired' ? 'sine' : 'triangle'
  osc.frequency.value =
    mood === 'happy' ? 392 : mood === 'calm' ? 261 : mood === 'sad' ? 196 : mood === 'anxious' ? 220 : 174
  gain.gain.value = 0.7
  osc.connect(filter)
  filter.connect(gain)
  gain.connect(master)
  osc.start()
  nodes.push(osc, filter, gain)

  if (mood === 'sad' || mood === 'anxious') {
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1
    const noise = ctx.createBufferSource()
    const noiseFilter = ctx.createBiquadFilter()
    const noiseGain = ctx.createGain()
    noise.buffer = buffer
    noise.loop = true
    noiseFilter.type = 'bandpass'
    noiseFilter.frequency.value = mood === 'sad' ? 1400 : 900
    noiseGain.gain.value = mood === 'sad' ? 0.35 : 0.12
    noise.connect(noiseFilter)
    noiseFilter.connect(noiseGain)
    noiseGain.connect(master)
    noise.start()
    nodes.push(noise, noiseFilter, noiseGain)
  }
}

export function stopAtmosphere(): void {
  stopNodes()
}

export async function playAiChime(kind: 'send' | 'receive' = 'send'): Promise<void> {
  const ctx = getContext()
  if (ctx.state === 'suspended') await ctx.resume()
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'sine'
  osc.frequency.value = kind === 'send' ? 523 : 659
  gain.gain.value = 0.04
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start()
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.28)
  osc.stop(ctx.currentTime + 0.3)
}
