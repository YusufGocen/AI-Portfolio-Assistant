import { Bot, UserRound } from 'lucide-react'
import type { ChatMessage } from '../types'

export function ChatAvatar({ role }: { role: ChatMessage['role'] }) {
  const Icon = role === 'assistant' ? Bot : UserRound

  return (
    <span aria-hidden="true" className="chat-avatar grid size-9 shrink-0 place-items-center rounded-xl sm:size-10">
      <Icon className="size-5" strokeWidth={1.7} />
    </span>
  )
}
