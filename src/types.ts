export interface Message {
  role: 'user' | 'assistant'
  content: string
  timestamp: number
}

// API message type (no timestamp — only role+content sent to API)
export type ApiMessage = Omit<Message, 'timestamp'>
