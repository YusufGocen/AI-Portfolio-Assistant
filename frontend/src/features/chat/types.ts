export type ChatMessage = {
  id: string
  role: 'user' | 'assistant'
  content: string
  conversationId?: string
  createdAt: string
}
