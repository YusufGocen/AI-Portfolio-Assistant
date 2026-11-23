import { MessageSquarePlus } from 'lucide-react'

import { useChatLanguage, type LanguageChoice } from '../language'
import { OrbitalCodeMark } from './OrbitalCodeMark'

type HeaderProps = {
  choice: LanguageChoice
  onLanguageChange: (choice: LanguageChoice) => void
  onNewChat: () => void
}

export function ChatHeader({ choice, onLanguageChange, onNewChat }: HeaderProps) {
  const english = useChatLanguage() === 'en'
  return (
    <header className="flex shrink-0 items-center justify-between gap-3 px-4 pt-4 sm:px-8 sm:pt-6">
      <OrbitalCodeMark />
      <div className="flex shrink-0 items-center gap-2">
        <div className="relative inline-flex min-h-11 items-center px-1 text-xs text-slate-500 hover:text-slate-800">
          <select
            aria-label={english ? 'Chat language' : 'Sohbet dili'}
            value={choice}
            onChange={(event) => onLanguageChange(event.target.value as LanguageChoice)}
            className="peer absolute inset-0 size-full cursor-pointer opacity-0"
          >
            <option value="auto">{english ? 'Auto' : 'Otomatik'}</option>
            <option value="tr">🇹🇷 Türkçe</option>
            <option value="en">🇬🇧 English</option>
          </select>
          <span aria-hidden="true" className="pointer-events-none inline-flex items-center gap-1.5 rounded-sm peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-blue-700">
            {choice !== 'auto' && <span>{choice === 'en' ? '🇬🇧' : '🇹🇷'}</span>}
            <span>{choice.toUpperCase()}</span>
            <span className="size-0 border-x-[3px] border-t-[4px] border-x-transparent border-t-slate-400" />
          </span>
        </div>
        <span aria-hidden="true" className="h-3.5 w-px bg-slate-200" />
        <button
          type="button"
          onClick={onNewChat}
          aria-label={english ? 'New chat' : 'Yeni sohbet'}
          title={english ? 'New chat' : 'Yeni sohbet'}
          className="group grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg text-slate-500 transition-colors hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          <span className="grid size-7 place-items-center rounded-md transition-colors group-hover:bg-blue-50 group-focus-visible:bg-blue-50">
            <MessageSquarePlus aria-hidden="true" strokeWidth={1.75} className="size-4" />
          </span>
        </button>
      </div>
    </header>
  )
}
