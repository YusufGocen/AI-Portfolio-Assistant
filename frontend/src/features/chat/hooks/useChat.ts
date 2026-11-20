import { useState } from 'react'
import type { ChatMessage } from '../types'

export function useChat() {
  const [draft, setDraft] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([])

  function sendMessage() {
    const content = draft.trim()

    if (!content) return

    const message: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
    }

    setMessages((current) => [...current, message])
    setDraft('')
  }

  function resetChat() {
    setMessages([])
    setDraft('')
  }

  return { draft, setDraft, messages, sendMessage, resetChat }
}
