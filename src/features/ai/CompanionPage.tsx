import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { companionSystemPrompt } from '../../ai/prompts'
import { generateLocal } from '../../ai/runtime'
import type { ChatTurn } from '../../ai/types'
import { Button } from '../../components/common/Button'
import { ClockBadge } from '../../components/common/ClockBadge'
import { GlassPanel } from '../../components/common/GlassPanel'
import { CompanionCanvas } from '../../components/ai/CompanionCanvas'
import { ModelProgress } from '../../components/ai/ModelProgress'
import {
  clearConversations,
  listConversations,
  listMessages,
  saveConversation,
  saveMessage,
} from '../../database/aiRepository'
import { useAIStore } from '../../store/aiStore'
import { useMoodStore } from '../../store/moodStore'
import { useSettingsStore } from '../../store/settingsStore'
import { useUiStore } from '../../store/uiStore'
import type { AIConversation, AIMessage } from '../../types'
import { playAiChime } from '../../utils/audio'
import { createId } from '../../utils/ids'

const SUGGESTIONS = [
  'Help me name how I feel.',
  'Offer a gentle breathing pause.',
  'What could I write about today?',
]

export function CompanionPage() {
  const navigate = useNavigate()
  const settings = useSettingsStore()
  const mood = useMoodStore((state) => state.current?.mood ?? null)
  const refresh = useAIStore((state) => state.refresh)
  const expression = useAIStore((state) => state.expression)
  const setExpression = useAIStore((state) => state.setExpression)
  const status = useAIStore((state) => state.status)
  const progress = useAIStore((state) => state.progress)
  const showToast = useUiStore((state) => state.showToast)
  const [conversation, setConversation] = useState<AIConversation | null>(null)
  const [messages, setMessages] = useState<AIMessage[]>([])
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [typing, setTyping] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)

  const visible = useMemo(() => messages.filter((item) => item.role !== 'system'), [messages])

  useEffect(() => {
    void refresh()
    const start = async () => {
      const existing = await listConversations()
      const current = existing[0]
      if (current) {
        setConversation(current)
        setMessages(await listMessages(current.id))
        return
      }
      const created: AIConversation = {
        id: createId('chat'),
        title: 'Lumen',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      await saveConversation(created)
      setConversation(created)
    }
    void start()
  }, [refresh])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [visible, typing])

  const send = async (text: string) => {
    const content = text.trim()
    if (!content || !conversation || busy) return
    if (!settings.aiEnabled) {
      showToast('Turn local AI on in the model manager.')
      return
    }
    setBusy(true)
    setDraft('')
    setExpression('listen')
    const userMessage: AIMessage = {
      id: createId('msg'),
      conversationId: conversation.id,
      role: 'user',
      content,
      createdAt: new Date().toISOString(),
    }
    await saveMessage(userMessage)
    const nextMessages = [...messages, userMessage]
    setMessages(nextMessages)
    if (settings.soundEnabled) void playAiChime('send')
    setTyping(true)
    setExpression('think')
    try {
      const history: ChatTurn[] = [
        {
          role: 'system',
          content: companionSystemPrompt({
            name: settings.displayName,
            mood,
            memory: settings.aiMemoryEnabled ? settings.aiMemoryNotes : null,
          }),
        },
        ...nextMessages.slice(-8).map((item) => ({ role: item.role, content: item.content })),
      ]
      let streamed = ''
      const reply = await generateLocal(history, {
        maxTokens: 180,
        onToken: (_chunk, full) => {
          streamed = full
          setExpression('speak')
          setMessages([
            ...nextMessages,
            {
              id: 'stream',
              conversationId: conversation.id,
              role: 'assistant',
              content: full,
              createdAt: new Date().toISOString(),
            },
          ])
        },
      })
      const assistant: AIMessage = {
        id: createId('msg'),
        conversationId: conversation.id,
        role: 'assistant',
        content: reply || streamed || 'I am here. Tell me a little more when you are ready.',
        createdAt: new Date().toISOString(),
      }
      await saveMessage(assistant)
      await saveConversation({ ...conversation, updatedAt: assistant.createdAt })
      setMessages([...nextMessages, assistant])
      setExpression('smile')
      if (settings.soundEnabled) void playAiChime('receive')
    } catch (reason) {
      setExpression('concern')
      showToast(reason instanceof Error ? reason.message : 'The companion could not answer.')
    } finally {
      setTyping(false)
      setBusy(false)
    }
  }

  const wipe = async () => {
    await clearConversations()
    setMessages([])
    const created: AIConversation = {
      id: createId('chat'),
      title: 'Lumen',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    await saveConversation(created)
    setConversation(created)
    showToast('Conversation history deleted.')
  }

  return (
    <div className="app-scroll pointer-events-auto h-full px-4 pb-[calc(128px+var(--safe-bottom))] pt-[max(18px,var(--safe-top))] md:px-8 md:pt-28">
      <div className="mx-auto flex max-w-3xl flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <button className="touch-target inline-flex items-center text-sm font-bold text-[var(--ms-accent)]" onClick={() => navigate('/ai')}>
              Back
            </button>
            <h1 className="mt-2 text-[28px] font-bold leading-tight">Lumen</h1>
          </div>
          <ClockBadge compact />
        </div>
        <CompanionCanvas expression={expression} />
        {status === 'downloading' || status === 'loading' ? (
          <GlassPanel className="p-4">
            <ModelProgress progress={progress} />
          </GlassPanel>
        ) : null}
        <GlassPanel className="p-4">
          <div className="max-h-[42vh] space-y-3 overflow-y-auto">
            {visible.length === 0 ? (
              <p className="text-sm text-[var(--ms-muted)]">Say hello. The first reply may download a local model.</p>
            ) : null}
            {visible.map((item) => (
              <div
                key={item.id}
                className={`max-w-[90%] rounded-[22px] px-3 py-2 text-sm leading-6 ${
                  item.role === 'user' ? 'ml-auto bg-[#ffb3d4]' : 'bg-white/90'
                }`}
              >
                {item.content}
              </div>
            ))}
            {typing && !visible.some((item) => item.id === 'stream') ? (
              <p className="text-sm text-[var(--ms-muted)]">Lumen is thinking…</p>
            ) : null}
            <div ref={endRef} />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {SUGGESTIONS.map((item) => (
              <button key={item} className="touch-target rounded-full bg-white/80 px-3 py-2 text-xs" onClick={() => void send(item)}>
                {item}
              </button>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') void send(draft)
              }}
              placeholder="Write to Lumen"
              className="h-12 flex-1 rounded-full bg-white/80 px-4 text-sm outline-none"
            />
            <Button disabled={busy} onClick={() => void send(draft)}>
              Send
            </Button>
          </div>
          <button className="touch-target mt-3 inline-flex items-center text-xs font-bold text-[var(--ms-accent)]" onClick={() => void wipe()}>
            Delete conversation history
          </button>
        </GlassPanel>
      </div>
    </div>
  )
}
