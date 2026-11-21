import { CodeXml, SquarePen } from 'lucide-react'

import { useChatLanguage, type LanguageChoice } from '../language'

type HeaderProps = {
  choice: LanguageChoice
  onLanguageChange: (choice: LanguageChoice) => void
  onNewChat: () => void
}

export function ChatHeader({ choice, onLanguageChange, onNewChat }: HeaderProps) {
  const english = useChatLanguage() === 'en'
  return (
    <header className="flex shrink-0 items-center justify-between gap-3 px-4 pt-4 sm:px-8 sm:pt-6">
      <div className="flex min-w-0 items-center gap-2.5">
        <CodeXml aria-hidden="true" className="size-6 shrink-0 text-blue-700 sm:size-7" />
        <span className="text-sm leading-tight font-semibold text-slate-900 sm:text-base">
          AI Portfolio Assistant
        </span>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <select aria-label={english ? 'Chat language' : 'Sohbet dili'} value={choice}
          onChange={(event) => onLanguageChange(event.target.value as LanguageChoice)}
          className="max-w-24 rounded-full border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-700 focus-visible:outline-blue-700">
          <option value="auto">{english ? 'Auto' : 'Otomatik'}</option>
          <option value="tr">Türkçe</option>
          <option value="en">English</option>
        </select>
        <button
          type="button"
          onClick={onNewChat}
          aria-label={english ? 'New chat' : 'Yeni sohbet'}
          title={english ? 'New chat' : 'Yeni sohbet'}
          className="grid size-11 shrink-0 place-items-center rounded-full border border-slate-200 bg-white/80 text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          <SquarePen aria-hidden="true" className="size-[18px]" />
        </button>
      </div>
    </header>
  )
}
