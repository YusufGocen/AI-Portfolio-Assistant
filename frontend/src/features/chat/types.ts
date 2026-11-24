export type ChatMessage = {
  id: string
  role: 'user' | 'assistant'
  content: string
  source?: 'typed' | 'suggested'
  conversationId?: string
  createdAt: string
}
