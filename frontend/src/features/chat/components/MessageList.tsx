import { useChatLanguage } from '../language'
import { useEffect, useRef } from 'react'
import type { ChatMessage } from '../types'
import { ChatReplyStatus } from './ChatReplyStatus'
import { ContactNote, isContactQuestion } from './ContactNote'
import { MessageBubble } from './MessageBubble'

type MessageListProps = {
  messages: readonly ChatMessage[]
  pending: boolean
  error: string | null
  onRetry: () => void
}

export function MessageList({ messages, pending, error, onRetry }: MessageListProps) {
  const english = useChatLanguage() === 'en'
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const list = listRef.current

    if (list) list.scrollTop = list.scrollHeight
  }, [messages, pending, error])

  return (
    <div ref={listRef} role="log" aria-label={english ? 'Chat messages' : 'Sohbet mesajları'} className="flex-1 overflow-y-auto">
      <ol className="mx-auto grid max-w-4xl gap-4 px-5 py-6 sm:px-8">
        {messages.map((message, index) => (
          <li key={message.id}>
            <MessageBubble message={message}>
              {message.conversationId && messages[index - 1]?.source === 'typed'
                && isContactQuestion(messages[index - 1].content) && <ContactNote />}
            </MessageBubble>
          </li>
        ))}
      </ol>
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <ChatReplyStatus pending={pending} error={error} onRetry={onRetry} />
      </div>
    </div>
  )
}
