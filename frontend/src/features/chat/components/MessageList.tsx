import { useEffect, useRef } from 'react'
import type { ChatMessage } from '../types'
import { MessageBubble } from './MessageBubble'

export function MessageList({ messages }: { messages: readonly ChatMessage[] }) {
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const list = listRef.current

    if (list) list.scrollTop = list.scrollHeight
  }, [messages])

  return (
    <div ref={listRef} role="log" aria-label="Sohbet mesajları" className="flex-1 overflow-y-auto">
      <ol className="mx-auto grid max-w-4xl gap-4 px-5 py-6 sm:px-8">
        {messages.map((message) => (
          <li key={message.id}><MessageBubble message={message} /></li>
        ))}
      </ol>
    </div>
  )
}
