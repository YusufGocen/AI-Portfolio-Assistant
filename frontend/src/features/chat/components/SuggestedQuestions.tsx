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
    <ul aria-label="Önerilen sorular" className="mx-auto mt-7 grid max-w-3xl grid-cols-2 gap-2.5 sm:mt-9 sm:grid-cols-4">
      {questions.map(({ topic, question, icon }) => (
        <li key={question}>
          <QuestionCard
            topic={topic}
            question={question}
            icon={icon}
            selected={selectedQuestion === question}
            onSelect={() => onSelect(question)}
          />
        </li>
      ))}
    </ul>
  )
}
