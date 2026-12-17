import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ClockBadge } from '../../components/common/ClockBadge'
import { GlassPanel } from '../../components/common/GlassPanel'
import { MoodGlyph } from '../../components/common/MoodGlyph'
import { getJournalsForDate } from '../../database/journalRepository'
import { useMoodStore } from '../../store/moodStore'
import type { JournalEntry, MoodId } from '../../types'
import {
  addMonths,
  daysInMonth,
  startOfMonth,
  startOfWeek,
  toDateKey,
  weekdayIndex,
} from '../../utils/dates'
import { ALL_MOODS, MOOD_COPY } from '../../utils/moodConfig'

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

export function HistoryPage() {
  const navigate = useNavigate()
  const entries = useMoodStore((state) => state.entries)
  const [month, setMonth] = useState(() => startOfMonth(new Date()))
  const [selected, setSelected] = useState(toDateKey())
  const [filter, setFilter] = useState<MoodId | 'all'>('all')
  const [query, setQuery] = useState('')
  const [dayJournals, setDayJournals] = useState<JournalEntry[]>([])

  useEffect(() => {
    void getJournalsForDate(selected).then(setDayJournals)
  }, [selected])

  const monthEntries = useMemo(() => {
    const prefix = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`
    return entries.filter((entry) => entry.dateKey.startsWith(prefix))
  }, [entries, month])

  const byDate = useMemo(() => {
    const map = new Map<string, MoodId>()
    for (const entry of [...entries].reverse()) {
      map.set(entry.dateKey, entry.mood)
    }
    return map
  }, [entries])

  const week = useMemo(() => {
    const start = startOfWeek(new Date())
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(start)
      date.setDate(start.getDate() + index)
      const key = toDateKey(date)
      return { key, mood: byDate.get(key) ?? null, label: WEEKDAYS[index] }
    })
  }, [byDate])

  const distribution = useMemo(
    () =>
      ALL_MOODS.map((mood) => ({
        name: mood.label,
        count: monthEntries.filter((entry) => entry.mood === mood.id).length,
        fill: mood.color,
      })),
    [monthEntries],
  )

  const filtered = useMemo(() => {
    return entries.filter((entry) => {
      if (filter !== 'all' && entry.mood !== filter) return false
      if (!query.trim()) return true
      const haystack = `${MOOD_COPY[entry.mood].label} ${entry.tags.join(' ')} ${entry.dateKey}`.toLowerCase()
      return haystack.includes(query.trim().toLowerCase())
    })
  }, [entries, filter, query])

  const blanks = weekdayIndex(month)
  const totalDays = daysInMonth(month)
  const selectedMoods = entries.filter((entry) => entry.dateKey === selected)

  return (
    <div className="app-scroll pointer-events-auto h-full px-4 pb-[calc(128px+var(--safe-bottom))] pt-[max(18px,var(--safe-top))] md:px-8 md:pt-28">
      <div className="mx-auto max-w-4xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-[var(--ms-accent)]">History</p>
            <h1 className="mt-2 text-[28px] font-bold leading-tight">Mood Activity</h1>
          </div>
          <ClockBadge compact />
        </div>
        <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--ms-muted)]">
          These notes are a record of feeling, not a score. Every color belongs here.
        </p>
        <button className="mt-3 text-sm font-bold text-[var(--ms-accent)]" onClick={() => navigate('/ai/insights')}>
          Open local mood insights
        </button>

        <GlassPanel className="mt-6 p-4">
          <p className="text-sm font-semibold">This week</p>
          <div className="mt-3 grid grid-cols-7 gap-2">
            {week.map((day) => (
              <button
                key={day.key}
                onClick={() => setSelected(day.key)}
                className="touch-target flex flex-col items-center rounded-2xl bg-white/70 py-2"
              >
                <span className="text-[11px] text-[var(--ms-muted)]">{day.label}</span>
                <span className="mt-2 flex h-11 w-11 items-center justify-center rounded-full bg-white/90">
                  {day.mood ? (
                    <span className="sticker sticker-bounce h-9 w-9">
                      <MoodGlyph mood={day.mood} />
                    </span>
                  ) : (
                    <span className="text-[12px] font-semibold text-[var(--ms-muted)]">—</span>
                  )}
                </span>
              </button>
            ))}
          </div>
        </GlassPanel>

        <GlassPanel className="mt-4 p-4">
          <div className="flex items-center justify-between">
            <button className="touch-target" onClick={() => setMonth((value) => addMonths(value, -1))} aria-label="Previous month">
              <ChevronLeft />
            </button>
            <h2 className="font-semibold">
              {month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
            </h2>
            <button className="touch-target" onClick={() => setMonth((value) => addMonths(value, 1))} aria-label="Next month">
              <ChevronRight />
            </button>
          </div>
          <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[11px] text-[var(--ms-muted)]">
            {WEEKDAYS.map((day, index) => (
              <span key={`${day}-${index}`}>{day}</span>
            ))}
          </div>
          <div className="mt-2 grid grid-cols-7 gap-1">
            {Array.from({ length: blanks }).map((_, index) => (
              <span key={`blank-${index}`} />
            ))}
            {Array.from({ length: totalDays }).map((_, index) => {
              const date = new Date(month.getFullYear(), month.getMonth(), index + 1)
              const key = toDateKey(date)
              const mood = byDate.get(key)
              return (
                <button
                  key={key}
                  onClick={() => setSelected(key)}
                  className={`touch-target flex flex-col items-center justify-center rounded-2xl text-sm ${
                    selected === key ? 'bg-[#ffe0ee]' : 'bg-white/80'
                  }`}
                >
                  {mood ? (
                    <span className="sticker h-7 w-7">
                      <MoodGlyph mood={mood} />
                    </span>
                  ) : (
                    <span className="font-semibold">{index + 1}</span>
                  )}
                  {mood ? <span className="text-[10px] text-[var(--ms-muted)]">{index + 1}</span> : null}
                </button>
              )
            })}
          </div>
        </GlassPanel>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <GlassPanel className="p-4">
            <h2 className="font-semibold">This month’s feelings</h2>
            <div className="mt-4 h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={distribution}>
                  <CartesianGrid stroke="rgba(29,26,36,0.06)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: '#8a4d6a', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fill: '#8a4d6a', fontSize: 12 }} axisLine={false} tickLine={false} width={24} />
                  <Tooltip
                    cursor={{ fill: 'rgba(255,79,154,0.08)' }}
                    contentStyle={{ background: '#ffffff', border: 'none', borderRadius: 12, color: '#3a1830' }}
                  />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassPanel>
          <GlassPanel className="p-4">
            <h2 className="font-semibold">{selected}</h2>
            {selectedMoods.length === 0 ? (
              <p className="mt-3 text-sm text-[var(--ms-muted)]">No feeling was recorded on this day.</p>
            ) : (
              <div className="mt-3 space-y-3">
                {selectedMoods.map((entry) => (
                  <div key={entry.id} className="flex items-center gap-3">
                    <span className="sticker h-12 w-12">
                      <MoodGlyph mood={entry.mood} />
                    </span>
                    <div>
                      <p className="text-sm font-semibold">{MOOD_COPY[entry.mood].label}</p>
                      <p className="text-xs text-[var(--ms-muted)]">Intensity {entry.intensity} · {entry.tags.join(', ') || 'No tags'}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-4 space-y-2">
              {dayJournals.filter((item) => !item.draft).length === 0 ? (
                <p className="text-sm text-[var(--ms-muted)]">No journal page for this date.</p>
              ) : (
                dayJournals
                  .filter((item) => !item.draft)
                  .map((item) => (
                    <button
                      key={item.id}
                      onClick={() => navigate(`/journal/${item.id}`)}
                      className="block w-full rounded-2xl bg-white/70 px-3 py-3 text-left text-sm"
                    >
                      {item.title || 'Untitled reflection'}
                    </button>
                  ))
              )}
            </div>
          </GlassPanel>
        </div>

        <GlassPanel className="mt-4 p-4">
          <h2 className="font-semibold">Find a moment</h2>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by feeling, tag, or date"
            className="mt-3 h-12 w-full rounded-full bg-white/80 px-4 text-sm outline-none"
          />
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
            <button
              onClick={() => setFilter('all')}
              className={`touch-target rounded-full px-4 text-sm font-semibold ${filter === 'all' ? 'bg-[#ffe0ee] text-[var(--ms-accent)]' : 'bg-white/80'}`}
            >
              All
            </button>
            {ALL_MOODS.map((mood) => (
              <button
                key={mood.id}
                onClick={() => setFilter(mood.id)}
                className={`touch-target rounded-full px-4 text-sm font-semibold ${filter === mood.id ? 'bg-[#ffe0ee] text-[var(--ms-accent)]' : 'bg-white/80'}`}
              >
                {mood.label}
              </button>
            ))}
          </div>
          <div className="mt-4 space-y-2">
            {filtered.length === 0 ? (
              <p className="text-sm text-[var(--ms-muted)]">Nothing matches that search yet.</p>
            ) : (
              filtered.map((entry) => (
                <button
                  key={entry.id}
                  onClick={() => setSelected(entry.dateKey)}
                  className="flex w-full items-center justify-between rounded-2xl bg-white/70 px-3 py-3 text-left"
                >
                  <span className="flex items-center gap-3">
                    <span className="sticker h-11 w-11">
                      <MoodGlyph mood={entry.mood} />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold">{MOOD_COPY[entry.mood].label}</span>
                      <span className="text-xs text-[var(--ms-muted)]">{entry.dateKey}</span>
                    </span>
                  </span>
                  <span className="text-xs text-[var(--ms-muted)]">{entry.intensity}/5</span>
                </button>
              ))
            )}
          </div>
        </GlassPanel>
      </div>
    </div>
  )
}
