export interface Message {
  role: 'user' | 'assistant'
  content: string
  timestamp: number
}

// API message type (no timestamp — only role+content sent to API)
export type ApiMessage = Omit<Message, 'timestamp'>

export interface Conversation {
  id: string
  title: string        // auto-set from first user message (max 20 chars)
  messages: Message[]
  createdAt: number
}
