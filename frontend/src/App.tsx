import { useState } from 'react'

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

export function App() {
  const [selectedQuestion, setSelectedQuestion] = useState('')

  return (
    <main className="min-h-dvh bg-slate-50 text-slate-950">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center gap-3 px-5 py-4 sm:px-8">
          <span aria-hidden="true" className="rounded-xl bg-blue-700 px-2.5 py-2 text-xs font-bold text-white">
            AI
          </span>
          <span className="text-sm font-semibold">AI Portfolio Assistant</span>
        </div>
      </header>

      <section aria-labelledby="welcome-title" className="mx-auto max-w-4xl px-5 py-14 sm:px-8 sm:py-24">
        <h1 id="welcome-title" className="max-w-2xl text-4xl font-bold tracking-tight sm:text-6xl">
          Yusuf Göçen’i tanıyın
        </h1>
        <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg">
          Projeleri, yazılım deneyimi, teknik becerileri ve eğitimi hakkında bir soruyla başlayın.
        </p>

        <h2 className="mt-10 text-sm font-semibold text-slate-700">Önerilen sorular</h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {suggestedQuestions.map(({ topic, question }) => (
            <li key={topic}>
              <button
                type="button"
                aria-pressed={selectedQuestion === question}
                onClick={() => setSelectedQuestion(question)}
                className="flex h-full w-full flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-5 text-left transition hover:border-blue-400 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700 aria-pressed:border-blue-700 aria-pressed:bg-blue-50"
              >
                <span className="text-sm font-semibold text-blue-800">{topic}</span>
                <span className="font-medium">{question}</span>
              </button>
            </li>
          ))}
        </ul>

        <div aria-live="polite">
          {selectedQuestion && (
            <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3">
              <p className="text-sm font-semibold text-blue-800">Seçilen soru</p>
              <p className="mt-1 text-sm text-slate-800">{selectedQuestion}</p>
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
