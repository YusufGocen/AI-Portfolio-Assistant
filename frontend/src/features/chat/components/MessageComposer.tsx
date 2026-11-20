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
        className="mx-auto flex items-center gap-2 rounded-[1.8rem] border border-violet-100 bg-white/95 p-1.5 shadow-[0_8px_25px_-14px_#8870be] focus-within:border-violet-400 focus-within:ring-2 focus-within:ring-violet-100 sm:gap-3"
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
          placeholder="Bir soru sor…"
          onChange={(event) => onDraftChange(event.target.value)}
          className="min-w-0 flex-1 resize-none rounded-full bg-transparent px-3 py-2.5 text-base outline-none placeholder:text-slate-500"
        />
        <button
          type="submit"
          disabled={sendBlocked || !draft.trim()}
          aria-label="Gönder"
          title="Gönder"
          className="grid size-11 shrink-0 place-items-center rounded-full chat-send text-white transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700 disabled:opacity-55"
        >
          <Send aria-hidden="true" className="size-[18px]" />
        </button>
      </form>
    </footer>
  )
}
