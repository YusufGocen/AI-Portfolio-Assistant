type ChatReplyStatusProps = {
  pending: boolean
  error: string | null
  onRetry: () => void
}

export function ChatReplyStatus({ pending, error, onRetry }: ChatReplyStatusProps) {
  if (pending) {
    return (
      <p role="status" className="w-fit rounded-2xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-900">
        Asistan yanıt hazırlıyor…
      </p>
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
        Yeniden dene
      </button>
    </div>
  )
}
