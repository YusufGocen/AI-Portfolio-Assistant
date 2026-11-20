import type { CSSProperties } from 'react'

const lines = [
  'const [draft, setDraft] = useState("")',
  'export function Chat() {',
  'const reply = await fetch("/api/v1/chat")',
  'return <Message role="assistant" />',
  'messages.map(renderMessage)',
  'const assistant = createAssistant()',
  'useEffect(() => syncMessages(), [messages])',
  'const handleSubmit = (event) => {',
  'const response = await reply.json()',
  'return <ChatPanel messages={messages} />',
  'import { useState } from "react"',
  'const next = [...messages, message]',
] as const

const columns = [
  { position: 2, duration: 29, delay: -9 },
  { position: 17, duration: 37, delay: -23 },
  { position: 32, duration: 33, delay: -18 },
  { position: 49, duration: 42, delay: -32 },
  { position: 65, duration: 35, delay: -26 },
  { position: 80, duration: 39, delay: -15 },
  { position: 94, duration: 31, delay: -21 },
] as const

export function CodeBackdrop() {
  return (
    <div className="code-backdrop" aria-hidden="true">
      {columns.map(({ position, duration, delay }, index) => (
        <div
          key={position}
          className="code-backdrop__lane"
          style={{
            '--code-position': position + '%',
            '--code-duration': duration + 's',
            '--code-delay': delay + 's',
          } as CSSProperties}
        >
          <div className="code-backdrop__track">
            {[0, 1].map((copy) => (
              <div className="code-backdrop__group" key={copy}>
                {lines.map((lineKey, offset) => (
                  <code key={lineKey}>{lines[(index * 3 + offset) % lines.length]}</code>
                ))}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
