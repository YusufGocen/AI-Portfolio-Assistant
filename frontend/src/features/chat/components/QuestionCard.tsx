import type { SuggestedQuestion } from '../data/suggestedQuestions'

type QuestionCardProps = SuggestedQuestion & {
  selected: boolean
  onSelect: () => void
}

export function QuestionCard({ topic, question, selected, onSelect }: QuestionCardProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className="flex h-full w-full flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-5 text-left transition hover:border-blue-400 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700 aria-pressed:border-blue-700 aria-pressed:bg-blue-50"
    >
      <span className="text-sm font-semibold text-blue-800">{topic}</span>
      <span className="font-medium">{question}</span>
    </button>
  )
}
