import type { JournalEntry } from '../types'
import { isMoodId } from '../utils/moodConfig'
import { db } from './database'

function isValidJournal(value: JournalEntry | undefined): value is JournalEntry {
  if (!value) return false
  const moodOk = value.mood === null || isMoodId(value.mood)
  return (
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.body === 'string' &&
    moodOk &&
    Array.isArray(value.tags) &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string' &&
    typeof value.dateKey === 'string'
  )
}

export async function listJournalEntries(): Promise<JournalEntry[]> {
  const rows = await db.journalEntries.orderBy('updatedAt').reverse().toArray()
  return rows.filter(isValidJournal)
}

export async function getJournalEntry(id: string): Promise<JournalEntry | undefined> {
  const row = await db.journalEntries.get(id)
  return isValidJournal(row) ? row : undefined
}

export async function getJournalsForDate(dateKey: string): Promise<JournalEntry[]> {
  const rows = await db.journalEntries.where('dateKey').equals(dateKey).toArray()
  return rows.filter(isValidJournal).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

export async function saveJournalEntry(entry: JournalEntry): Promise<void> {
  await db.journalEntries.put(entry)
}

export async function deleteJournalEntry(id: string): Promise<void> {
  await db.journalEntries.delete(id)
}

export async function searchJournalEntries(query: string): Promise<JournalEntry[]> {
  const rows = await listJournalEntries()
  const needle = query.trim().toLowerCase()
  if (!needle) return rows.filter((row) => !row.draft)
  return rows.filter((row) => {
    if (row.draft) return false
    const haystack = `${row.title} ${row.body} ${row.tags.join(' ')}`.toLowerCase()
    return haystack.includes(needle)
  })
}
