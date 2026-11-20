import { Send } from 'lucide-react'
import { useId, type Ref } from 'react'

type MessageComposerProps = {
  draft: string
  onDraftChange: (draft: string) => void
  onSend: () => void
  sendBlocked: boolean
  inputRef: Ref<HTMLTextAreaElement>
}

export function MessageComposer({
  draft,
  onDraftChange,
  onSend,
  sendBlocked,
  inputRef,
}: MessageComposerProps) {
  const inputId = useId()
  return (
    <footer className="shrink-0 px-4 pb-4 sm:px-8 sm:pb-7">
      <form
        className="mx-auto flex items-center gap-2 rounded-[1.8rem] border border-slate-200 bg-white/90 p-1.5 shadow-[0_10px_24px_-16px_#4e6ba8] focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 sm:gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          onSend()
        }}
      >
        <label htmlFor={inputId} className="sr-only">Mesajınız</label>
        <textarea
          id={inputId}
          ref={inputRef}
          rows={1}
          value={draft}
          placeholder="Yusuf hakkında bir soru yazın…"
          onChange={(event) => onDraftChange(event.target.value)}
          className="min-w-0 flex-1 resize-none rounded-full bg-transparent px-3 py-2.5 text-base outline-none placeholder:text-slate-500"
        />
        <button
          type="submit"
          disabled={sendBlocked || !draft.trim()}
          aria-label="Gönder"
          title="Gönder"
          className="grid size-11 shrink-0 place-items-center rounded-full bg-blue-700 text-white transition hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:bg-blue-100 disabled:text-blue-700"
        >
          <Send aria-hidden="true" className="size-[18px]" />
        </button>
      </form>
    </footer>
  )
}
