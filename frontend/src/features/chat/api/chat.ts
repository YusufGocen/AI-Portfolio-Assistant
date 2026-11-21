import type { LanguageChoice } from '../language'
import type { ChatMessage } from '../types'

type ChatReply = {
  conversation_id: string
  message: {
    id: string
    role: 'assistant'
    content: string
    created_at: string
  }
}

export async function requestChatReply(message: string, conversationId: string | undefined, signal: AbortSignal, previous: ChatMessage[], language: LanguageChoice): Promise<{
  conversationId: string
  message: ChatMessage
}> {
  const history = previous.slice(-6).map(({ role, content }) => ({
    role,
    content: Array.from(content.trim()).slice(0, 2000).join(''),
  }))
  const response = await fetch('/api/v1/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, language: language === 'auto' ? undefined : language, conversation_id: conversationId, history: history.length ? history : undefined }),
    signal,
  })

  if (!response.ok) {
    if (language === 'en') {
      const errors: Record<number, string> = {
        422: 'Please check your message and try again.',
        429: 'Usage limit reached. Please try again later.',
        504: 'The reply timed out. Please try again.',
      }
      throw new Error(errors[response.status] ?? 'The assistant is unavailable. Please try again.')
    }
    const body = await response.json().catch(() => null)
    if (typeof body?.detail === 'string') throw new Error(body.detail)
    throw new Error(response.status === 422
      ? 'Mesaj 1–2000 karakter arasında olmalı.'
      : 'Asistana ulaşılamadı. Yeniden deneyin.')
  }

  const { conversation_id, message: reply }: ChatReply = await response.json()
  return {
    conversationId: conversation_id,
    message: { id: reply.id, role: reply.role, content: reply.content, createdAt: reply.created_at },
  }
}
