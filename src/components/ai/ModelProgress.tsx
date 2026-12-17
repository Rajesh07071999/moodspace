import type { ModelProgress as Progress } from '../../ai/types'

export function ModelProgress({ progress }: { progress: Progress }) {
  const width = `${Math.round(Math.max(0, Math.min(1, progress.progress)) * 100)}%`
  return (
    <div>
      <div className="h-2 overflow-hidden rounded-full bg-[#ffe0ee]">
        <div className="h-full rounded-full bg-[linear-gradient(90deg,#ff7eb3,#ff4f9a)]" style={{ width }} />
      </div>
      <p className="mt-2 text-sm text-[var(--ms-muted)]">{progress.text}</p>
    </div>
  )
}
