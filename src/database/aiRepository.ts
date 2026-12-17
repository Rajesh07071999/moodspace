import type { AIConversation, AIMessage, DreamscapeRecord } from '../types'
import { db } from './database'

export async function listConversations(): Promise<AIConversation[]> {
  return db.aiConversations.orderBy('updatedAt').reverse().toArray()
}

export async function getConversation(id: string): Promise<AIConversation | undefined> {
  return db.aiConversations.get(id)
}

export async function saveConversation(conversation: AIConversation): Promise<void> {
  await db.aiConversations.put(conversation)
}

export async function listMessages(conversationId: string): Promise<AIMessage[]> {
  const rows = await db.aiMessages.where('conversationId').equals(conversationId).toArray()
  return rows.sort((a, b) => a.createdAt.localeCompare(b.createdAt))
}

export async function saveMessage(message: AIMessage): Promise<void> {
  await db.aiMessages.put(message)
}

export async function deleteConversation(id: string): Promise<void> {
  await db.transaction('rw', db.aiConversations, db.aiMessages, async () => {
    await db.aiConversations.delete(id)
    const messages = await db.aiMessages.where('conversationId').equals(id).toArray()
    await db.aiMessages.bulkDelete(messages.map((item) => item.id))
  })
}

export async function clearConversations(): Promise<void> {
  await db.transaction('rw', db.aiConversations, db.aiMessages, async () => {
    await db.aiConversations.clear()
    await db.aiMessages.clear()
  })
}

export async function saveDreamscape(record: DreamscapeRecord): Promise<void> {
  await db.dreamscapes.put(record)
}

export async function listDreamscapes(): Promise<DreamscapeRecord[]> {
  return db.dreamscapes.orderBy('createdAt').reverse().toArray()
}

export async function getAppliedDreamscape(): Promise<DreamscapeRecord | undefined> {
  const rows = await listDreamscapes()
  return rows.find((row) => row.applied)
}

export async function markDreamscapeApplied(id: string): Promise<void> {
  await db.transaction('rw', db.dreamscapes, async () => {
    const rows = await db.dreamscapes.toArray()
    for (const row of rows) {
      await db.dreamscapes.put({ ...row, applied: row.id === id })
    }
  })
}

export async function clearDreamscapes(): Promise<void> {
  await db.dreamscapes.clear()
}
