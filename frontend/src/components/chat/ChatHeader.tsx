export function ChatHeader() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-4xl items-center gap-3 px-5 py-4 sm:px-8">
        <span aria-hidden="true" className="rounded-xl bg-blue-700 px-2.5 py-2 text-xs font-bold text-white">
          AI
        </span>
        <span className="text-sm font-semibold">AI Portfolio Assistant</span>
      </div>
    </header>
  )
}
