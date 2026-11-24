import { chatEvents } from './events'
import type { LanguageChoice } from '../language'
import type { ChatMessage } from '../types'

let sessionId: string | undefined

function chatSession(): string {
  if (sessionId) return sessionId
  sessionId = crypto.randomUUID()
  try {
    sessionId = sessionStorage.getItem('chat-session') || sessionId
    sessionStorage.setItem('chat-session', sessionId)
  } catch {
    // Storage can be disabled. Keep this tab's in-memory identifier.
  }
  return sessionId
}

type ChatReply = {
  conversation_id: string
  message: {
    id: string
    role: 'assistant'
    content: string
    created_at: string
  }
}

export async function requestChatReply(message: string, conversationId: string | undefined, signal: AbortSignal, language: LanguageChoice, showForm: boolean, onDelta: (text: string) => void): Promise<{
  conversationId: string
  message: ChatMessage
}> {
  const response = await fetch('/api/v1/chat/stream', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Chat-Session': chatSession() },
    body: JSON.stringify({ message, language: language === 'auto' ? undefined : language, conversation_id: conversationId, contact_form: showForm || undefined }),
    signal,
  })

  function fail(status: number, detail?: string): never {
    if (language === 'en') {
      const errors: Record<number, string> = {
        422: 'Please check your message and try again.',
        429: 'Usage limit reached. Please try again later.',
        504: 'The reply timed out. Please try again.',
      }
      throw new Error(errors[status] ?? 'The assistant is unavailable. Please try again.')
    }
    if (typeof detail === 'string') throw new Error(detail)
    throw new Error(status === 422
      ? 'Mesaj 1–2000 karakter arasında olmalı.'
      : 'Asistana ulaşılamadı. Yeniden deneyin.')
  }

  if (!response.ok) {
    const error = await response.json().catch(() => null)
    if (response.status === 429 && error?.detail?.code === 'chat_rate_limit') {
      const seconds = error.detail.retry_after
      throw new Error(language === 'en'
        ? `Chat request limit reached. Try again in ${seconds} seconds.`
        : `Sohbet istek sınırına ulaştın. ${seconds} saniye sonra yeniden deneyebilirsin.`)
    }
    fail(response.status, error?.detail)
  }
  if (response.body) {
    for await (const { event, data } of chatEvents(response.body)) {
      if (event === 'delta') onDelta(data.text)
      if (event === 'error') fail(data.status, data.detail)
      if (event === 'done') {
        const { conversation_id, message: reply }: ChatReply = data
        return {
          conversationId: conversation_id,
          message: { conversationId: conversation_id, id: reply.id, role: reply.role, content: reply.content, createdAt: reply.created_at },
        }
      }
    }
  }
  throw new Error(language === 'en' ? 'Reply interrupted. Please try again.' : 'Yanıt kesildi. Yeniden deneyin.')
}
