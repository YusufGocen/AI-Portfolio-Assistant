import { suggestedQuestions } from '../data/suggestedQuestions'
import { SuggestedQuestions } from './SuggestedQuestions'

type ChatWelcomeProps = {
  selectedQuestion: string
  onQuestionSelect: (question: string) => void
}

export function ChatWelcome({ selectedQuestion, onQuestionSelect }: ChatWelcomeProps) {
  return (
    <section aria-labelledby="welcome-title" className="mx-auto max-w-4xl px-5 py-8 sm:px-8 sm:py-14">
      <h1 id="welcome-title" className="max-w-2xl text-4xl font-bold tracking-tight sm:text-6xl">
        Yusuf Göçen’i tanıyın
      </h1>
      <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg">
        Projeleri, yazılım deneyimi, teknik becerileri ve eğitimi hakkında bir soruyla başlayın.
      </p>

      <SuggestedQuestions
        questions={suggestedQuestions}
        selectedQuestion={selectedQuestion}
        onSelect={onQuestionSelect}
      />
    </section>
  )
}
