export function ChatHeader({ onNewChat }: { onNewChat: () => void }) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-4xl items-center gap-3 px-5 py-4 sm:px-8">
        <span aria-hidden="true" className="rounded-xl bg-blue-700 px-2.5 py-2 text-xs font-bold text-white">
          AI
        </span>
        <span className="mr-auto text-sm font-semibold">AI Portfolio Assistant</span>
        <button
          type="button"
          onClick={onNewChat}
          className="shrink-0 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          Yeni sohbet
        </button>
      </div>
    </header>
  )
}
