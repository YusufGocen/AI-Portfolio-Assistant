import { useChatLanguage } from '../language'
import type { ReactNode } from 'react'
import { AssistantText } from './AssistantText'
import type { ChatMessage } from '../types'
import { ReplyActions } from './ReplyActions'
import { ChatAvatar } from './ChatAvatar'

const formatTime = new Intl.DateTimeFormat('tr-TR', {
  hour: '2-digit',
  minute: '2-digit',
})

export function MessageBubble({ message, children }: { message: ChatMessage; children?: ReactNode }) {
  const english = useChatLanguage() === 'en'
  const isUser = message.role === 'user'

  return (
    <div className={isUser ? 'flex flex-row-reverse items-start gap-2.5' : 'flex items-start gap-2.5'}>
      <ChatAvatar role={message.role} />
      <div className={`min-w-0 max-w-[82%] sm:max-w-[76%] ${isUser ? 'text-right' : 'text-left'}`}>
        <div className={`chat-bubble rounded-2xl px-4 py-2.5 text-left ${isUser ? 'chat-bubble--user rounded-tr-md' : 'rounded-tl-md'}`}>
          <span className="sr-only">{isUser ? (english ? 'You' : 'Siz') : (english ? 'Assistant' : 'Asistan')}</span>
          <div className="whitespace-pre-wrap wrap-anywhere text-sm leading-relaxed">
            {isUser ? message.content : <AssistantText content={message.content} />}
          </div>
          {children}
        </div>
        <time dateTime={message.createdAt} className="mt-1 block px-1 text-[11px] text-slate-500">
          {formatTime.format(new Date(message.createdAt))}
        </time>
        {message.conversationId && !isUser && <ReplyActions message={message} conversationId={message.conversationId} />}
      </div>
    </div>
  )
}
