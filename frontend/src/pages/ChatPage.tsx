import { useEffect, useRef, useState } from 'react'
import { CodeBackdrop } from '../features/chat/components/CodeBackdrop'
import '../styles/chat-surface.css'
import { EmbeddedHeader } from '../features/chat/components/EmbeddedHeader'
import '../styles/embedded-chat.css'
import { ChatHeader } from '../features/chat/components/ChatHeader'
import { ChatWelcome } from '../features/chat/components/ChatWelcome'
import { MessageComposer } from '../features/chat/components/MessageComposer'
import { MessageList } from '../features/chat/components/MessageList'
import { useChat } from '../features/chat/hooks/useChat'

import { LanguageContext, type LanguageChoice } from '../features/chat/language'

export function ChatPage({ embedded = false }: { embedded?: boolean }) {
  const [choice, setChoice] = useState<LanguageChoice>('tr')
  const language = choice === 'en' ? 'en' : 'tr'
  useEffect(() => {
    document.documentElement.lang = language
  }, [language])
  const { draft, setDraft, messages, reply, sendMessage, resetChat, retryReply } = useChat(choice)
  const pending = reply.status === 'pending'
  const error = reply.status === 'error' ? reply.message : null
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const Header = embedded ? EmbeddedHeader : ChatHeader

  return (
    <LanguageContext.Provider value={language}>
      <div className={embedded ? "embedded-scene" : "chat-scene relative isolate grid h-dvh grid-rows-[minmax(0,1fr)] place-items-center overflow-hidden p-2 text-slate-950 sm:p-6"}>
        {!embedded && <CodeBackdrop />}
        <div className={embedded ? "embedded-panel" : "chat-panel relative flex w-full max-w-[54rem] flex-col overflow-hidden rounded-[1.75rem] sm:rounded-[2.25rem]"}>
          <Header choice={choice} onLanguageChange={setChoice} onNewChat={() => {
            resetChat()
            inputRef.current?.focus()
          }} />

          <main className="flex min-h-0 flex-1 flex-col">
            <div
              hidden={messages.length > 0}
              className="flex flex-1 flex-col overflow-y-auto px-4 py-6 sm:px-8 sm:py-8"
            >
              <div className="my-auto">
                {embedded ? <div className="embedded-empty">
                  <h2>{language === 'en' ? 'Meet Yusuf' : 'Yusuf’u tanı'}</h2>
                  <p>{language === 'en' ? 'Ask about his projects, experience and technical skills.' : 'Projeleri, deneyimleri ve teknik becerileri hakkında soru sorabilirsin.'}</p>
                </div> : <ChatWelcome onQuestionSelect={sendMessage} />}
              </div>
            </div>
            {messages.length > 0 && (
              <MessageList messages={messages} pending={pending && messages[messages.length - 1]?.role === 'user'} error={error} onRetry={retryReply} />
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
    </LanguageContext.Provider>
  )
}
