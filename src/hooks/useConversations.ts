import { useState, useEffect, useCallback } from 'react'
import type { Conversation, Message } from '../types'

const CONVS_KEY = 'aichat-conversations'
const ACTIVE_KEY = 'aichat-active-id'

function newConversation(): Conversation {
  return {
    id: crypto.randomUUID(),
    title: '新对话',
    messages: [],
    createdAt: Date.now(),
  }
}

function load(): Conversation[] {
  try {
    const raw = localStorage.getItem(CONVS_KEY)
    const parsed = raw ? (JSON.parse(raw) as Conversation[]) : []
    if (parsed.length > 0) return parsed

    // One-time migration from old single-conversation storage
    const oldRaw = localStorage.getItem('aichat-messages')
    if (oldRaw) {
      const oldMsgs = JSON.parse(oldRaw) as Message[]
      if (oldMsgs.length > 0) {
        const title = oldMsgs.find(m => m.role === 'user')?.content.slice(0, 20) ?? '旧对话'
        return [{ id: crypto.randomUUID(), title, messages: oldMsgs, createdAt: Date.now() }]
      }
    }
    return [newConversation()]
  } catch {
    return [newConversation()]
  }
}

export function useConversations() {
  const [conversations, setConversations] = useState<Conversation[]>(load)
  const [activeId, setActiveId] = useState<string>(() => {
    const saved = localStorage.getItem(ACTIVE_KEY)
    const convs = load()
    return saved && convs.find(c => c.id === saved) ? saved : convs[0].id
  })

  // Persist on every change
  useEffect(() => {
    localStorage.setItem(CONVS_KEY, JSON.stringify(conversations))
  }, [conversations])

  useEffect(() => {
    localStorage.setItem(ACTIVE_KEY, activeId)
  }, [activeId])

  const activeConversation = conversations.find(c => c.id === activeId) ?? conversations[0]

  const createConversation = useCallback(() => {
    setConversations(prev => {
      const empty = prev.find(c => c.messages.length === 0)
      if (empty) {
        setActiveId(empty.id)
        return prev
      }
      const conv = newConversation()
      setActiveId(conv.id)
      return [conv, ...prev]
    })
  }, [])

  const deleteConversation = useCallback((id: string) => {
    setConversations(prev => {
      const next = prev.filter(c => c.id !== id)
      if (next.length === 0) {
        const fresh = newConversation()
        setActiveId(fresh.id)
        return [fresh]
      }
      if (id === activeId) {
        setActiveId(next[0].id)
      }
      return next
    })
  }, [activeId])

  const updateMessages = useCallback((id: string, updater: (msgs: Message[]) => Message[]) => {
    setConversations(prev =>
      prev.map(c => {
        if (c.id !== id) return c
        const newMsgs = updater(c.messages)
        // Auto-title from first user message
        const title =
          c.title === '新对话'
            ? (newMsgs.find(m => m.role === 'user')?.content.slice(0, 20) ?? '新对话')
            : c.title
        return { ...c, messages: newMsgs, title }
      })
    )
  }, [])

  return {
    conversations,
    activeId,
    activeConversation,
    setActiveId,
    createConversation,
    deleteConversation,
    updateMessages,
  }
}
