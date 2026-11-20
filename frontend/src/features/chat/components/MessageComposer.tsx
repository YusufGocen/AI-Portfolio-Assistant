import { useId, type Ref } from 'react'

type MessageComposerProps = {
  draft: string
  onDraftChange: (draft: string) => void
  onSend: () => void
  inputRef: Ref<HTMLTextAreaElement>
}

export function MessageComposer({
  draft,
  onDraftChange,
  onSend,
  inputRef,
}: MessageComposerProps) {
  const inputId = useId()
  return (
    <footer className="border-t border-slate-200 bg-white px-4 py-3 sm:px-8">
      <form
        className="mx-auto flex max-w-4xl items-end gap-2 rounded-2xl border border-slate-300 bg-white p-2 focus-within:border-blue-600 sm:gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          onSend()
        }}
      >
        <label htmlFor={inputId} className="sr-only">Mesajınız</label>
        <textarea
          id={inputId}
          ref={inputRef}
          rows={2}
          value={draft}
          placeholder="Yusuf hakkında bir soru yazın…"
          onChange={(event) => onDraftChange(event.target.value)}
          className="min-w-0 flex-1 resize-none rounded-lg px-3 py-2 text-base outline-none"
        />
        <button
          type="submit"
          disabled={!draft.trim()}
          className="rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:bg-slate-200 disabled:text-slate-600"
        >
          Gönder
        </button>
      </form>
    </footer>
  )
}
