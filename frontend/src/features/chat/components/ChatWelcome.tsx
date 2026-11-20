import { MessageCircleMore } from 'lucide-react'
import { suggestedQuestions } from '../data/suggestedQuestions'
import { SuggestedQuestions } from './SuggestedQuestions'

type ChatWelcomeProps = {
  onQuestionSelect: (question: string) => void
}

export function ChatWelcome({ onQuestionSelect }: ChatWelcomeProps) {
  return (
    <section aria-labelledby="welcome-title" className="mx-auto w-full max-w-3xl text-center">
      <div className="mx-auto mb-6 grid size-20 place-items-center rounded-3xl border border-violet-200/70 bg-linear-to-br from-white via-violet-50 to-violet-200 text-violet-700 shadow-[0_12px_38px_-12px_#aa8df0] sm:mb-8 sm:size-24">
        <MessageCircleMore aria-hidden="true" className="size-10 sm:size-12" strokeWidth={1.65} />
      </div>
      <h1 id="welcome-title" className="text-[clamp(1.75rem,5vw,3.25rem)] leading-tight font-bold tracking-tight text-slate-950">
        Yusuf <span className="text-violet-700">AI Asistanı</span>
      </h1>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-600 sm:text-base">
        Yusuf’un projeleri, deneyimi ve teknik becerileri hakkında soru sorun.
      </p>

      <SuggestedQuestions
        questions={suggestedQuestions}
        onSelect={onQuestionSelect}
      />
    </section>
  )
}
