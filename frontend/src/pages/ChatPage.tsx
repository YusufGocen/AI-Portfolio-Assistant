import { useState } from 'react'
import { ChatHeader } from '../components/chat/ChatHeader'
import { SuggestedQuestions } from '../components/chat/SuggestedQuestions'

export function ChatPage() {
  const [selectedQuestion, setSelectedQuestion] = useState('')

  return (
    <main className="min-h-dvh bg-slate-50 text-slate-950">
      <ChatHeader />

      <section aria-labelledby="welcome-title" className="mx-auto max-w-4xl px-5 py-14 sm:px-8 sm:py-24">
        <h1 id="welcome-title" className="max-w-2xl text-4xl font-bold tracking-tight sm:text-6xl">
          Yusuf Göçen’i tanıyın
        </h1>
        <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg">
          Projeleri, yazılım deneyimi, teknik becerileri ve eğitimi hakkında bir soruyla başlayın.
        </p>

        <SuggestedQuestions
          selectedQuestion={selectedQuestion}
          onSelect={setSelectedQuestion}
        />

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
