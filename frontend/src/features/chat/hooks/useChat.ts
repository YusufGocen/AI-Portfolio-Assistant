import { useEffect, useRef, useState } from 'react'
import { requestDemoReply } from '../api/demoChat'
import type { ChatMessage } from '../types'

type ReplyState =
  | { status: 'idle' }
  | { status: 'pending' }
  | { status: 'error'; message: string }

export function useChat() {
  const [draft, setDraft] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [reply, setReply] = useState<ReplyState>({ status: 'idle' })
  const activeRequest = useRef<AbortController | null>(null)

  useEffect(() => () => activeRequest.current?.abort(), [])

  function appendMessage(role: ChatMessage['role'], content: string) {
    const message = {
      id: crypto.randomUUID(),
      role,
      content,
      createdAt: new Date().toISOString(),
    }
    setMessages((current) => [...current, message])
  }

  async function requestReply() {
    if (activeRequest.current) return

    const request = new AbortController()
    activeRequest.current = request
    setReply({ status: 'pending' })

    try {
      const content = await requestDemoReply(request.signal)

      if (request.signal.aborted) return

      appendMessage('assistant', content)
      setReply({ status: 'idle' })
    } catch (error) {
      if (request.signal.aborted) return

      setReply({
        status: 'error',
        message: error instanceof Error ? error.message : 'Yanıt alınamadı. Yeniden deneyin.',
      })
    } finally {
      if (activeRequest.current === request) activeRequest.current = null
    }
  }

  function sendMessage(question?: string) {
    const content = (question ?? draft).trim()

    if (!content || activeRequest.current || reply.status === 'error') return

    appendMessage('user', content)
    if (question === undefined) setDraft('')
    void requestReply()
  }

  function resetChat() {
    activeRequest.current?.abort()
    activeRequest.current = null
    setMessages([])
    setDraft('')
    setReply({ status: 'idle' })
  }

  return { draft, setDraft, messages, reply, sendMessage, resetChat, retryReply: requestReply }
}
