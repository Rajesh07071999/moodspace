import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'

const dist = join(process.cwd(), 'dist')
const swPath = join(dist, 'sw.js')

function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    if (statSync(full).isDirectory()) walk(full, files)
    else files.push(full)
  }
  return files
}

const files = walk(dist)
  .map((file) => `/${relative(dist, file).replaceAll('\\', '/')}`)
  .filter((url) => {
    if (url === '/sw.js' || url.endsWith('.map')) return false
    const name = url.split('/').pop() || ''
    if (name.endsWith('.wasm')) return false
    if (name.startsWith('llm.worker-') || name.startsWith('nlp.worker-') || name.startsWith('aiStore-')) return false
    return true
  })

const precache = Array.from(new Set(['/', '/index.html', ...files])).sort()
const hash = createHash('sha256').update(precache.join('|')).digest('hex').slice(0, 10)

let sw = readFileSync(swPath, 'utf8')
if (!sw.includes('/*__PRECACHE__*/[]')) {
  throw new Error('Service worker is missing the precache placeholder.')
}
sw = sw.replace('/*__PRECACHE__*/[]', JSON.stringify(precache))
sw = sw.replace(/const CACHE = '[^']+'/, `const CACHE = 'moodspace-shell-${hash}'`)
writeFileSync(swPath, sw)

console.log(`Precached ${precache.length} MoodSpace files into dist/sw.js (${hash}).`)
