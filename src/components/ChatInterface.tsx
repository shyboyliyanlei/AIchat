import { useState, useEffect, useRef, useCallback } from 'react'
import type { KeyboardEvent } from 'react'
import type { Conversation, Message } from '../types'
import { streamChat } from '../api'
import { MessageBubble } from './MessageBubble'

interface Props {
  conversation: Conversation
  onUpdateMessages: (id: string, updater: (msgs: Message[]) => Message[]) => void
}

export function ChatInterface({ conversation, onUpdateMessages }: Props) {
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const { id, messages } = conversation

  // Auto-scroll on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Reset input when switching conversations
  useEffect(() => {
    setInput('')
    setIsLoading(false)
  }, [id])

  const sendMessage = useCallback(async () => {
    const trimmed = input.trim()
    if (!trimmed || isLoading) return

    const userMsg: Message = { role: 'user', content: trimmed, timestamp: Date.now() }
    onUpdateMessages(id, msgs => [...msgs, userMsg])
    setInput('')
    setIsLoading(true)

    const apiMessages = [...messages, userMsg].map(({ role, content }) => ({ role, content }))

    try {
      onUpdateMessages(id, msgs => [
        ...msgs,
        { role: 'assistant', content: '', timestamp: Date.now() },
      ])

      for await (const delta of streamChat(apiMessages)) {
        onUpdateMessages(id, msgs => {
          const updated = [...msgs]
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
      onUpdateMessages(id, msgs => [
        ...msgs,
        { role: 'assistant', content: `❌ ${friendly}`, timestamp: Date.now() },
      ])
    } finally {
      setIsLoading(false)
    }
  }, [input, isLoading, messages, id, onUpdateMessages])

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className="flex flex-col flex-1 h-screen min-w-0 relative">
      {/* Header */}
      <header className="bg-[#1c1c1e] text-white px-4 py-[17px] flex items-center justify-center shadow">
        <h1 className="text-base font-medium flex items-center gap-1.5">
          {conversation.title}
          <span className="text-xs text-gray-400">▼</span>
        </h1>
      </header>

      {/* Message list */}
      <main className="flex-1 overflow-y-auto p-6 pb-52 bg-white">
        {messages.length === 0 && (
          <p className="text-center text-gray-400 text-sm mt-12">
            发送消息开始对话
          </p>
        )}
        {messages.map((msg, idx) => (
          <MessageBubble key={idx} message={msg} />
        ))}
        {isLoading && messages[messages.length - 1]?.content === '' && (
          <div className="flex mb-4 items-end gap-2">
            <div className="w-8 h-8 rounded-full bg-[#1c1c1e] text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
              AI
            </div>
            <div className="bg-white rounded-2xl rounded-tl-sm px-4 py-2 shadow-sm border border-gray-100">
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

      {/* Input bar - floating */}
      <footer className="absolute bottom-0 left-0 right-0 px-10 pb-6 pointer-events-none">
        <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-lg border border-gray-200 px-4 pt-4 pb-3 pointer-events-auto">
          <div className="flex gap-3 items-end">
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
              placeholder={isLoading ? '思考中...' : '给 AI 发送消息…'}
              rows={3}
              className="flex-1 resize-none border-none outline-none px-1 py-1 text-sm
                         focus:outline-none disabled:opacity-60 max-h-40 overflow-y-auto bg-transparent"
              style={{ height: '72px' }}
              onInput={e => {
                const el = e.currentTarget
                el.style.height = 'auto'
                el.style.height = `${Math.min(el.scrollHeight, 160)}px`
              }}
            />
            <button
              onClick={sendMessage}
              disabled={isLoading || !input.trim()}
              className="bg-[#07c160] text-white w-10 h-10 rounded-full flex items-center justify-center
                         disabled:opacity-40 hover:bg-[#06ad56] transition-colors flex-shrink-0 text-lg self-end mb-0.5"
            >
              ↑
            </button>
          </div>
          <p className="text-center text-xs text-gray-400 mt-2">
            AI 生成的内容可能不准确，请核实重要信息。
          </p>
        </div>
      </footer>
    </div>
  )
}
