import { suggestedQuestions } from '../data/suggestedQuestions'
import { SuggestedQuestions } from './SuggestedQuestions'
import { WelcomeWordmark } from './WelcomeWordmark'

type ChatWelcomeProps = {
  onQuestionSelect: (question: string) => void
}

export function ChatWelcome({ onQuestionSelect }: ChatWelcomeProps) {
  return (
    <section aria-labelledby="welcome-title" className="mx-auto w-full max-w-3xl text-center">
      <WelcomeWordmark />
      <p className="mx-auto mt-6 max-w-md text-sm leading-relaxed text-slate-600 sm:text-base">
        Yusuf’un projeleri, deneyimi ve teknik becerileri hakkında soru sorun.
      </p>

      <SuggestedQuestions
        questions={suggestedQuestions}
        onSelect={onQuestionSelect}
      />
    </section>
  )
}
