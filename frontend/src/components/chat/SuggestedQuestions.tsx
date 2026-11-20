const suggestedQuestions = [
  {
    topic: 'Projeler',
    question: 'Hangi yazılım projelerini geliştirdi?',
  },
  {
    topic: 'Deneyim',
    question: 'Yazılım geliştirme deneyimi neler içeriyor?',
  },
  {
    topic: 'Teknik beceriler',
    question: 'Java ve Spring Boot’u nerelerde kullandı?',
  },
  {
    topic: 'Eğitim',
    question: 'Eğitim geçmişi hakkında neler söyleyebilirsin?',
  },
] as const

type SuggestedQuestionsProps = {
  selectedQuestion: string
  onSelect: (question: string) => void
}

export function SuggestedQuestions({
  selectedQuestion,
  onSelect,
}: SuggestedQuestionsProps) {
  return (
    <>
      <h2 className="mt-10 text-sm font-semibold text-slate-700">Önerilen sorular</h2>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        {suggestedQuestions.map(({ topic, question }) => (
          <li key={topic}>
            <button
              type="button"
              aria-pressed={selectedQuestion === question}
              onClick={() => onSelect(question)}
              className="flex h-full w-full flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-5 text-left transition hover:border-blue-400 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700 aria-pressed:border-blue-700 aria-pressed:bg-blue-50"
            >
              <span className="text-sm font-semibold text-blue-800">{topic}</span>
              <span className="font-medium">{question}</span>
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}
