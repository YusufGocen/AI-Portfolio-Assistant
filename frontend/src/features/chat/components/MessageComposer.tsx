import { useChatLanguage } from '../language'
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
  const english = useChatLanguage() === 'en'
  const inputId = useId()
  const tooLong = Array.from(draft.trim()).length > 2000
  const canSend = !sendBlocked && !tooLong && draft.trim().length > 0
  return (
    <footer className="shrink-0 px-4 pb-4 sm:px-8 sm:pb-7">
      <form
        className="mx-auto flex items-center gap-2 rounded-[1.8rem] border border-blue-100 bg-white/95 p-1.5 shadow-[0_8px_25px_-14px_#668cc7] focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100 sm:gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          if (canSend) onSend()
        }}
      >
        <label htmlFor={inputId} className="sr-only">{english ? 'Your message' : 'Mesajınız'}</label>
        <textarea
          id={inputId}
          ref={inputRef}
          aria-invalid={tooLong || undefined}
          aria-describedby={tooLong ? inputId + '-limit' : undefined}
          enterKeyHint="send"
          onKeyDown={(event) => {
            if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return
            event.preventDefault()
            if (!event.repeat) event.currentTarget.form?.requestSubmit()
          }}
          rows={1}
          value={draft}
          placeholder={english ? 'Ask something about Yusuf...' : 'Yusuf hakkında bir şey sor ...'}
          onChange={(event) => onDraftChange(event.target.value)}
          className="min-w-0 flex-1 resize-none rounded-full bg-transparent px-3 py-2.5 text-base outline-none placeholder:text-slate-500"
        />
        <button
          type="submit"
          disabled={!canSend}
          aria-label={english ? 'Send' : 'Gönder'}
          title={english ? 'Send' : 'Gönder'}
          className="grid size-11 cursor-pointer shrink-0 place-items-center rounded-full chat-send text-white transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-not-allowed disabled:saturate-75"
        >
          <Send aria-hidden="true" className="size-[18px]" />
        </button>
      </form>
      {tooLong && (
        <p id={inputId + '-limit'} role="alert" className="mt-2 text-sm text-rose-700">
          {english ? 'Messages can contain up to 2000 characters.' : 'Mesaj en fazla 2000 karakter olabilir.'}
        </p>
      )}
    </footer>
  )
}
