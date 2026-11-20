import type { SuggestedQuestion } from '../data/suggestedQuestions'

type QuestionCardProps = SuggestedQuestion & {
  onSelect: () => void
}

export function QuestionCard({ topic, question, icon: Icon, onSelect }: QuestionCardProps) {
  return (
    <button
      type="button"
      title={question}
      onClick={onSelect}
      className="flex min-h-12 h-full w-full items-center gap-2.5 rounded-lg border border-slate-200/80 bg-slate-50/80 px-3 py-2 text-left text-xs font-medium text-slate-700 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700 sm:px-4 sm:text-sm"
    >
      <Icon aria-hidden="true" className="size-4 shrink-0 text-slate-500" strokeWidth={1.8} />
      <span>{topic}</span>
    </button>
  )
}
