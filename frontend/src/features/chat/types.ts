export type ChatMessage = {
  id: string
  role: 'user' | 'assistant'
  content: string
  source?: 'typed' | 'suggested'
  contactForm?: boolean
  conversationId?: string
  createdAt: string
}
