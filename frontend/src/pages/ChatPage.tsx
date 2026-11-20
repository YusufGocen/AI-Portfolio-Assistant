import { useState } from 'react'
import { ChatHeader } from '../features/chat/components/ChatHeader'
import { ChatWelcome } from '../features/chat/components/ChatWelcome'

export function ChatPage() {
  const [selectedQuestion, setSelectedQuestion] = useState('')

  return (
    <main className="min-h-dvh bg-slate-50 text-slate-950">
      <ChatHeader />
      <ChatWelcome
        selectedQuestion={selectedQuestion}
        onQuestionSelect={setSelectedQuestion}
      />
    </main>
  )
}
