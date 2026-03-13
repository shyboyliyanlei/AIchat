import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import type { Message } from '../types'

interface Props {
  message: Message
}

export function MessageBubble({ message }: Props) {
  const isUser = message.role === 'user'
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className={`flex mb-4 items-end gap-2 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {/* Avatar */}
      {isUser ? (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-400 to-gray-600 flex-shrink-0" />
      ) : (
        <div className="w-8 h-8 rounded-full bg-[#1c1c1e] text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
          AI
        </div>
      )}
      {/* Bubble */}
      <div className="relative group max-w-[70%]">
        <div
          className={`rounded-2xl px-4 py-2 text-sm leading-relaxed ${
            isUser
              ? 'bg-white text-gray-800 rounded-tr-sm shadow-sm border border-gray-100'
              : 'bg-white text-gray-800 rounded-tl-sm shadow-sm border border-gray-100'
          }`}
        >
          <ReactMarkdown
            components={{
              code({ className, children, ...props }) {
                const match = /language-(\w+)/.exec(className || '')
                return match ? (
                  <SyntaxHighlighter
                    style={oneDark}
                    language={match[1]}
                    PreTag="div"
                  >
                    {String(children).replace(/\n$/, '')}
                  </SyntaxHighlighter>
                ) : (
                  <code className="bg-black/10 rounded px-1" {...props}>
                    {children}
                  </code>
                )
              },
            }}
          >
            {message.content}
          </ReactMarkdown>
        </div>
        {!isUser && (
          <button
            onClick={handleCopy}
            className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100
                       bg-gray-100 hover:bg-gray-200 text-gray-500 rounded-full
                       w-7 h-7 flex items-center justify-center transition-opacity text-xs"
            title="复制"
          >
            {copied ? '✓' : '⎘'}
          </button>
        )}
      </div>
    </div>
  )
}
