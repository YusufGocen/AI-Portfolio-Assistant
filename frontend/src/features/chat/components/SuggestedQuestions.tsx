import type { SuggestedQuestion } from '../data/suggestedQuestions'
import { QuestionCard } from './QuestionCard'

type SuggestedQuestionsProps = {
  questions: readonly SuggestedQuestion[]
  selectedQuestion: string
  onSelect: (question: string) => void
}

export function SuggestedQuestions({
  questions,
  selectedQuestion,
  onSelect,
}: SuggestedQuestionsProps) {
  return (
    <>
      <h2 className="mt-10 text-sm font-semibold text-slate-700">Önerilen sorular</h2>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        {questions.map(({ topic, question }) => (
          <li key={question}>
            <QuestionCard
              topic={topic}
              question={question}
              selected={selectedQuestion === question}
              onSelect={() => onSelect(question)}
            />
          </li>
        ))}
      </ul>
    </>
  )
}
