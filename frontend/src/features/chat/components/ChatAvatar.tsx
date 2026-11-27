import { UserRound } from 'lucide-react'
import type { ChatMessage } from '../types'

export function ChatAvatar({ role }: { role: ChatMessage['role'] }) {
  if (role === 'assistant') {
    return <img src="/assistant-avatar.png" alt="" aria-hidden="true" className="assistant-mascot-avatar" />
  }

  return (
    <span aria-hidden="true" className="chat-avatar grid size-9 shrink-0 place-items-center rounded-xl sm:size-10">
      <UserRound className="size-5" strokeWidth={1.7} />
    </span>
  )
}
