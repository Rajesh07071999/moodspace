export function canUseWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    return false
  }
}

export function detectQuality(): 'low' | 'medium' | 'high' {
  const width = window.innerWidth
  const cores = navigator.hardwareConcurrency || 4
  const memory = 'deviceMemory' in navigator ? Number((navigator as Navigator & { deviceMemory?: number }).deviceMemory) : 8
  if (width < 768 || cores <= 4 || memory <= 4) return 'low'
  if (width < 1100 || cores <= 6) return 'medium'
  return 'high'
}

export function adaptiveDpr(reduce3d: boolean): [number, number] {
  if (reduce3d || window.innerWidth < 768) return [1, 1]
  const dpr = window.devicePixelRatio || 1
  return [1, Math.min(1.5, dpr)]
}
