import { useChatLanguage } from '../language'
import { ChatAvatar } from './ChatAvatar'

type ChatReplyStatusProps = {
  pending: boolean
  error: string | null
  onRetry: () => void
}

export function ChatReplyStatus({ pending, error, onRetry }: ChatReplyStatusProps) {
  const english = useChatLanguage() === 'en'
  if (pending) {
    return (
      <div className="flex items-center gap-2.5">
        <ChatAvatar role="assistant" />
        <div role="status" className="chat-bubble flex items-center gap-1.5 rounded-2xl px-4 py-3">
          <span className="sr-only">{english ? 'Preparing a reply…' : 'Asistan yanıt hazırlıyor…'}</span>
          {[0, 1, 2].map((dot) => (
            <span key={dot} aria-hidden="true" className="chat-typing-dot size-1.5 rounded-full" />
          ))}
        </div>
      </div>
    )
  }

  if (!error) return null

  return (
    <div className="w-fit max-w-full rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-950">
      <p role="alert">{error}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-2 rounded-lg border border-rose-200 bg-white px-3 py-2 font-semibold hover:bg-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700"
      >
        {english ? 'Try again' : 'Yeniden dene'}
      </button>
    </div>
  )
}
