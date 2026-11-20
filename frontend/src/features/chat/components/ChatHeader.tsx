import { CodeXml, SquarePen } from 'lucide-react'

export function ChatHeader({ onNewChat }: { onNewChat: () => void }) {
  return (
    <header className="flex shrink-0 items-center justify-between gap-3 px-4 pt-4 sm:px-8 sm:pt-6">
      <div className="flex min-w-0 items-center gap-2.5">
        <CodeXml aria-hidden="true" className="size-6 shrink-0 text-violet-700 sm:size-7" />
        <span className="text-sm leading-tight font-semibold text-slate-900 sm:text-base">
          AI Portfolio Assistant
        </span>
      </div>
      <button
        type="button"
        onClick={onNewChat}
        aria-label="Yeni sohbet"
        title="Yeni sohbet"
        className="grid size-11 shrink-0 place-items-center rounded-full border border-slate-200 bg-white/80 text-slate-700 transition hover:border-violet-300 hover:bg-violet-50 hover:text-violet-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700"
      >
        <SquarePen aria-hidden="true" className="size-[18px]" />
      </button>
    </header>
  )
}
