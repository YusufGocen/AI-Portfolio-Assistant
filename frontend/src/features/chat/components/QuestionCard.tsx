import type { SuggestedQuestion } from '../data/suggestedQuestions'

type QuestionCardProps = SuggestedQuestion & {
  selected: boolean
  onSelect: () => void
}

export function QuestionCard({ topic, question, icon: Icon, selected, onSelect }: QuestionCardProps) {
  return (
    <button
      type="button"
      title={question}
      aria-pressed={selected}
      onClick={onSelect}
      className="flex min-h-11 h-full w-full items-center justify-center gap-2 rounded-full border border-slate-200 bg-white/75 px-2 py-2 text-xs font-semibold text-slate-800 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 aria-pressed:border-blue-500 aria-pressed:bg-blue-50 aria-pressed:text-blue-800 sm:px-3 sm:text-sm"
    >
      <Icon aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.8} />
      <span>{topic}</span>
    </button>
  )
}
