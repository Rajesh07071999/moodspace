import { Plus, Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/common/Button'
import { ClockBadge } from '../../components/common/ClockBadge'
import { GlassPanel } from '../../components/common/GlassPanel'
import { MoodGlyph } from '../../components/common/MoodGlyph'
import { listJournalEntries, searchJournalEntries } from '../../database/journalRepository'
import type { JournalEntry } from '../../types'
import { formatShortDate } from '../../utils/dates'
import { MOOD_COPY } from '../../utils/moodConfig'

export function JournalPage() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [entries, setEntries] = useState<JournalEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    const loader = query.trim() ? searchJournalEntries(query) : listJournalEntries()
    loader
      .then((rows) => setEntries(rows.filter((row) => !row.draft || row.body.trim() || row.title.trim())))
      .catch(() => setError('Could not open your journal.'))
      .finally(() => setLoading(false))
  }, [query])

  const grouped = useMemo(() => {
    const map = new Map<string, JournalEntry[]>()
    for (const entry of entries) {
      const list = map.get(entry.dateKey) ?? []
      list.push(entry)
      map.set(entry.dateKey, list)
    }
    return [...map.entries()]
  }, [entries])

  return (
    <div className="app-scroll pointer-events-auto h-full px-4 pb-[calc(128px+var(--safe-bottom))] pt-[max(18px,var(--safe-top))] md:px-8 md:pt-28">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-[var(--ms-accent)]">Journal</p>
            <h1 className="mt-2 text-[28px] font-bold leading-tight">A quiet place to write</h1>
          </div>
          <ClockBadge compact />
        </div>
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <Button tone="soft" onClick={() => navigate('/ai/journal')}>
            Assistant
          </Button>
          <Button tone="soft" onClick={() => navigate('/ai/voice')}>
            Voice
          </Button>
          <Button onClick={() => navigate('/journal/new')}>
            <Plus size={16} />
            New
          </Button>
        </div>

        <label className="glass mt-5 flex items-center gap-2 rounded-full px-4">
          <Search size={16} className="text-[var(--ms-muted)]" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search pages, tags, or feelings"
            className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-[var(--ms-muted)]"
          />
        </label>

        {loading ? <p className="mt-8 text-sm text-[var(--ms-muted)]">Opening your pages…</p> : null}
        {error ? <p className="mt-8 text-sm text-[#c45b86]">{error}</p> : null}
        {!loading && !error && grouped.length === 0 ? (
          <GlassPanel className="mt-8 p-6">
            <h2 className="text-lg font-semibold">No pages yet</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--ms-muted)]">
              Start with a single sentence. The journal saves as you write.
            </p>
            <Button className="mt-4" onClick={() => navigate('/journal/new')}>
              Write today’s reflection
            </Button>
          </GlassPanel>
        ) : null}

        <div className="mt-6 space-y-6">
          {grouped.map(([dateKey, items]) => (
            <section key={dateKey}>
              <h2 className="mb-3 text-sm text-[var(--ms-muted)]">{formatShortDate(dateKey)}</h2>
              <div className="space-y-3">
                {items.map((entry) => (
                  <button
                    key={entry.id}
                    onClick={() => navigate(`/journal/${entry.id}`)}
                    className="glass w-full rounded-[24px] p-4 text-left"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold">{entry.title || 'Untitled reflection'}</p>
                      {entry.mood ? (
                        <span className="sticker sticker-bounce h-12 w-12">
                          <MoodGlyph mood={entry.mood} />
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-[var(--ms-muted)]">
                      {entry.body || 'A blank page, still becoming.'}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {entry.draft ? (
                        <span className="rounded-full bg-[#ffe0ee] px-2 py-1 text-[12px] font-semibold text-[var(--ms-accent)]">Draft</span>
                      ) : null}
                      {entry.mood ? (
                        <span className="text-[11px] text-[var(--ms-muted)]">{MOOD_COPY[entry.mood].label}</span>
                      ) : null}
                    </div>
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
