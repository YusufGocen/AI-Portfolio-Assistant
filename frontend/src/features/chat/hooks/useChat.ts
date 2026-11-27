import type { LanguageChoice } from '../language'
import { useEffect, useRef, useState } from 'react'
import { isContactQuestion } from '../components/ContactNote'
import { requestChatReply } from '../api/chat'
import type { ChatMessage } from '../types'

type ReplyState =
  | { status: 'idle' }
  | { status: 'pending' }
  | { status: 'error'; message: string; question: string; showForm: boolean }

export function useChat(language: LanguageChoice) {
  const [draft, setDraft] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [reply, setReply] = useState<ReplyState>({ status: 'idle' })
  const conversationId = useRef<string | undefined>(undefined)
  const activeRequest = useRef<AbortController | null>(null)

  useEffect(() => () => activeRequest.current?.abort(), [])

  function appendQuestion(content: string, source: ChatMessage['source']) {
    const message: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      source,
      content,
      createdAt: new Date().toISOString(),
    }
    setMessages((current) => [...current, message])
  }

  async function requestReply(question: string, showForm: boolean) {
    if (activeRequest.current) return

    const request = new AbortController()
    activeRequest.current = request
    setReply({ status: 'pending' })

    const partial: ChatMessage = {
      id: crypto.randomUUID(), role: 'assistant', content: '', createdAt: new Date().toISOString(),
    }
    function discardPartial(current: ChatMessage[]) {
      return current.filter(message => message.id !== partial.id)
    }
    try {
      const response = await requestChatReply(question, conversationId.current, request.signal, language, showForm, text => {
        if (request.signal.aborted || !text) return
        partial.content += text
        const snapshot = { ...partial }
        setMessages(current => [...discardPartial(current), snapshot])
      })

      if (request.signal.aborted) return

      conversationId.current = response.conversationId
      setMessages((current) => [...discardPartial(current), { ...response.message, contactForm: showForm }])
      setReply({ status: 'idle' })
    } catch (error) {
      if (request.signal.aborted) return

      setMessages(discardPartial)
      setReply({
        status: 'error',
        question, showForm,
        message: error instanceof TypeError ? (language === 'en' ? 'Check your connection and try again.' : 'Bağlantınızı kontrol edip yeniden deneyin.')
          : error instanceof Error ? error.message : 'Yanıt alınamadı. Yeniden deneyin.',
      })
    } finally {
      if (activeRequest.current === request) activeRequest.current = null
    }
  }

  function sendMessage(question?: string, contactForm = false) {
    const content = (question ?? draft).trim()

    if (!content || activeRequest.current || reply.status === 'error') return

    appendQuestion(content, question === undefined ? 'typed' : 'suggested')
    if (question === undefined) setDraft('')
    void requestReply(content, contactForm || (question === undefined && isContactQuestion(content)))
  }

  function resetChat() {
    activeRequest.current?.abort()
    activeRequest.current = null
    conversationId.current = undefined
    setMessages([])
    setDraft('')
    setReply({ status: 'idle' })
  }

  function retryReply() {
    if (reply.status === 'error') void requestReply(reply.question, reply.showForm)
  }

  return { draft, setDraft, messages, reply, sendMessage, resetChat, retryReply }
}
