import { useRef } from 'react'
import { ChatHeader } from '../features/chat/components/ChatHeader'
import { ChatWelcome } from '../features/chat/components/ChatWelcome'
import { MessageComposer } from '../features/chat/components/MessageComposer'
import { MessageList } from '../features/chat/components/MessageList'
import { useChat } from '../features/chat/hooks/useChat'

export function ChatPage() {
  const { draft, setDraft, messages, sendMessage, resetChat } = useChat()
  const inputRef = useRef<HTMLTextAreaElement>(null)

  return (
    <div className="flex h-dvh flex-col bg-slate-50 text-slate-950">
      <ChatHeader onNewChat={() => {
        resetChat()
        inputRef.current?.focus()
      }} />

      <main className="flex min-h-0 flex-1 flex-col">
        {messages.length > 0 ? (
          <MessageList messages={messages} />
        ) : (
          <div className="flex-1 overflow-y-auto">
            <ChatWelcome
              selectedQuestion={draft}
              onQuestionSelect={(question) => {
                setDraft(question)
                inputRef.current?.focus()
              }}
            />
          </div>
        )}
      </main>

      <MessageComposer
        draft={draft}
        onDraftChange={setDraft}
        onSend={sendMessage}
        inputRef={inputRef}
      />
    </div>
  )
}
