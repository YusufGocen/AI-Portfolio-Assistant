import type { ChatMessage } from '../types'

export function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user'

  return (
    <div className={isUser ? 'flex justify-end' : 'flex justify-start'}>
      <div className={isUser
        ? 'max-w-[85%] rounded-2xl bg-blue-700 px-4 py-3 text-white'
        : 'max-w-[85%] rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-950'}
      >
        <span className="sr-only">{isUser ? 'Siz' : 'Asistan'}</span>
        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed sm:text-base">
          {message.content}
        </p>
      </div>
    </div>
  )
}
