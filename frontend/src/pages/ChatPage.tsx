import { useEffect, useRef, useState } from 'react'
import { CodeBackdrop } from '../features/chat/components/CodeBackdrop'
import '../styles/chat-surface.css'
import { EmbeddedHeader } from '../features/chat/components/EmbeddedHeader'
import '../styles/embedded-chat.css'
import { ChatHeader } from '../features/chat/components/ChatHeader'
import { ChatWelcome } from '../features/chat/components/ChatWelcome'
import { MessageComposer } from '../features/chat/components/MessageComposer'
import { MessageList } from '../features/chat/components/MessageList'
import { useWidgetGreeting } from '../features/chat/hooks/useWidgetGreeting'
import { WidgetSuggestions } from '../features/chat/components/WidgetSuggestions'
import { useChat } from '../features/chat/hooks/useChat'

import { LanguageContext, type LanguageChoice } from '../features/chat/language'

export function ChatPage({ embedded = false }: { embedded?: boolean }) {
  const [choice, setChoice] = useState<LanguageChoice>(() =>
    embedded && new URLSearchParams(window.location.search).get('language') === 'en' ? 'en' : 'tr')
  useEffect(() => {
    if (!embedded || window.parent === window) return;
    const parentOrigin = document.referrer ? new URL(document.referrer).origin : null;
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window.parent || event.origin !== parentOrigin) return;
      if (event.data?.type === 'portfolio-assistant-language' && ['tr', 'en'].includes(event.data.language)) {
        setChoice(event.data.language);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && parentOrigin) {
        window.parent.postMessage({ type: 'portfolio-assistant-minimize' }, parentOrigin);
      }
    };
    window.addEventListener('message', onMessage);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('message', onMessage);
      window.removeEventListener('keydown', onKey);
    };
  }, [embedded]);

  const language = choice === 'en' ? 'en' : 'tr'
  useEffect(() => {
    document.documentElement.lang = language
  }, [language])
  const { draft, setDraft, messages, reply, sendMessage, resetChat, retryReply } = useChat(choice)
  const { ready, greeting } = useWidgetGreeting(embedded, language)
  const visibleMessages = embedded && ready ? [greeting, ...messages] : messages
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

          <main className="flex min-h-0 min-w-0 flex-1 flex-col">
            <div
              hidden={embedded || messages.length > 0}
              className="flex min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto px-4 py-6 sm:px-8 sm:py-8"
            >
              <div className="my-auto">
                <ChatWelcome onQuestionSelect={sendMessage} />
              </div>
            </div>
            {embedded && !ready && <div role="status" className="widget-preparing">
              <span className="widget-dots" aria-hidden="true"><i /><i /><i /></span>
              {language === 'en' ? 'Assistant is getting ready…' : 'Asistan hazırlanıyor…'}
            </div>}
            {visibleMessages.length > 0 && (
              <MessageList messages={visibleMessages} pending={pending && messages[messages.length - 1]?.role === 'user'} error={error} onRetry={retryReply} />
            )}
            {embedded && ready && messages.length === 0 && <WidgetSuggestions onSelect={sendMessage} />}
          </main>

          <MessageComposer
            draft={draft}
            onDraftChange={setDraft}
            onSend={() => sendMessage()}
            sendBlocked={pending || error !== null || (embedded && !ready)}
            inputRef={inputRef}
          />
        </div>
      </div>
    </LanguageContext.Provider>
  )
}
