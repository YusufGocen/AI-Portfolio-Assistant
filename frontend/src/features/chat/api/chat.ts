import type { ChatMessage } from '../types'

type ChatReply = {
  message: {
    id: string
    role: 'assistant'
    content: string
    created_at: string
  }
}

export async function requestChatReply(message: string, signal: AbortSignal): Promise<ChatMessage> {
  const response = await fetch('/api/v1/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message }),
    signal,
  })

  if (!response.ok) {
    throw new Error(response.status === 422
      ? 'Mesaj 1–2000 karakter arasında olmalı.'
      : 'Asistana ulaşılamadı. Yeniden deneyin.')
  }

  const { message: reply }: ChatReply = await response.json()
  return { id: reply.id, role: reply.role, content: reply.content, createdAt: reply.created_at }
}
