import { useState, useEffect, useRef, useCallback } from 'react'
import type { KeyboardEvent } from 'react'
import type { Message } from '../types'
import { streamChat } from '../api'
import { MessageBubble } from './MessageBubble'

const STORAGE_KEY = 'aichat-messages'

function loadMessages(): Message[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Message[]) : []
  } catch {
    return []
  }
}

export function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>(loadMessages)
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages))
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = useCallback(async () => {
    const trimmed = input.trim()
    if (!trimmed || isLoading) return

    const userMsg: Message = { role: 'user', content: trimmed, timestamp: Date.now() }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setIsLoading(true)

    const apiMessages = [...messages, userMsg].map(({ role, content }) => ({ role, content }))

    try {
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: '', timestamp: Date.now() },
      ])

      for await (const delta of streamChat(apiMessages)) {
        setMessages(prev => {
          const updated = [...prev]
          const last = { ...updated[updated.length - 1] }
          last.content += delta
          updated[updated.length - 1] = last
          return updated
        })
      }
    } catch (err) {
      console.error('Chat error:', err)
      const raw = err instanceof Error ? err.message : ''
      let friendly = '网络异常，请稍后重试'
      if (raw.includes('401')) friendly = 'API Key 无效，请检查配置'
      else if (raw.includes('429')) friendly = '请求太频繁，请稍等片刻'
      else if (raw.includes('500') || raw.includes('502') || raw.includes('503'))
        friendly = '服务暂时不可用，请稍后重试'
      else if (raw.includes('Missing VITE_ZHIPU_API_KEY')) friendly = '未配置 API Key'
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: `❌ ${friendly}`, timestamp: Date.now() },
      ])
    } finally {
      setIsLoading(false)
    }
  }, [input, isLoading, messages])

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const handleClear = () => {
    setMessages([])
  }

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <header className="bg-[#07c160] text-white px-4 py-3 flex justify-between items-center shadow">
        <h1 className="text-base font-semibold">AI Chat</h1>
        <button
          onClick={handleClear}
          className="text-sm bg-white/20 hover:bg-white/30 px-3 py-1 rounded-full transition-colors"
        >
          清空
        </button>
      </header>

      {/* Message list */}
      <main className="flex-1 overflow-y-auto p-4 bg-[#ededed]">
        {messages.length === 0 && (
          <p className="text-center text-gray-400 text-sm mt-12">
            发送消息开始对话
          </p>
        )}
        {messages.map((msg, idx) => (
          <MessageBubble key={idx} message={msg} />
        ))}
        {isLoading && messages[messages.length - 1]?.content === '' && (
          <div className="flex justify-start mb-3">
            <div className="bg-white rounded-2xl rounded-tl-sm px-4 py-2 shadow-sm">
              <span className="inline-flex gap-1">
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0ms]" />
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:150ms]" />
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:300ms]" />
              </span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </main>

      {/* Input bar */}
      <footer className="bg-white border-t px-3 py-2 flex gap-2 items-end">
        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
          placeholder={isLoading ? '思考中...' : '输入消息… (Enter 发送，Shift+Enter 换行)'}
          rows={1}
          className="flex-1 resize-none border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#07c160] disabled:bg-gray-50 max-h-32 overflow-y-auto"
          style={{ height: 'auto' }}
          onInput={e => {
            const el = e.currentTarget
            el.style.height = 'auto'
            el.style.height = `${Math.min(el.scrollHeight, 128)}px`
          }}
        />
        <button
          onClick={sendMessage}
          disabled={isLoading || !input.trim()}
          className="bg-[#07c160] text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-40 hover:bg-[#06ad56] transition-colors"
        >
          发送
        </button>
      </footer>
    </div>
  )
}
