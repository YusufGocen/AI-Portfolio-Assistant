import { useRef } from 'react'
import { CodeBackdrop } from '../features/chat/components/CodeBackdrop'
import '../styles/chat-surface.css'
import { ChatHeader } from '../features/chat/components/ChatHeader'
import { ChatWelcome } from '../features/chat/components/ChatWelcome'
import { MessageComposer } from '../features/chat/components/MessageComposer'
import { MessageList } from '../features/chat/components/MessageList'
import { useChat } from '../features/chat/hooks/useChat'

export function ChatPage() {
  const { draft, setDraft, messages, reply, sendMessage, resetChat, retryReply } = useChat()
  const pending = reply.status === 'pending'
  const error = reply.status === 'error' ? reply.message : null
  const inputRef = useRef<HTMLTextAreaElement>(null)

  return (
    <div className="chat-scene relative isolate grid h-dvh grid-rows-[minmax(0,1fr)] place-items-center overflow-hidden p-2 text-slate-950 sm:p-6">
      <CodeBackdrop />
      <div className="chat-panel relative flex w-full max-w-[54rem] flex-col overflow-hidden rounded-[1.75rem] sm:rounded-[2.25rem]">
        <ChatHeader onNewChat={() => {
          resetChat()
          inputRef.current?.focus()
        }} />

        <main className="flex min-h-0 flex-1 flex-col">
          <div
            hidden={messages.length > 0}
            className="flex flex-1 flex-col overflow-y-auto px-4 py-6 sm:px-8 sm:py-8"
          >
            <div className="my-auto">
              <ChatWelcome onQuestionSelect={sendMessage} />
            </div>
          </div>
          {messages.length > 0 && (
            <MessageList messages={messages} pending={pending} error={error} onRetry={retryReply} />
          )}
        </main>

        <MessageComposer
          draft={draft}
          onDraftChange={setDraft}
          onSend={() => sendMessage()}
          sendBlocked={pending || error !== null}
          inputRef={inputRef}
        />
      </div>
    </div>
  )
}
