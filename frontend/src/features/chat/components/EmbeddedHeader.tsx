import { Bot, RotateCcw } from 'lucide-react'
import { useChatLanguage, type LanguageChoice } from '../language'

type EmbeddedHeaderProps = {
  choice: LanguageChoice
  onLanguageChange: (choice: LanguageChoice) => void
  onNewChat: () => void
}

export function EmbeddedHeader({ choice, onLanguageChange, onNewChat }: EmbeddedHeaderProps) {
  const english = useChatLanguage() === 'en'
  return (
    <header className="embedded-header">
      <span className="embedded-avatar"><Bot aria-hidden="true" size={25} /></span>
      <div className="min-w-0 flex-1">
        <h1>{english ? 'Yusuf’s AI Assistant' : 'Yusuf’un AI Asistanı'}</h1>
        <p>{english ? 'Ask about Yusuf' : 'Yusuf hakkında sorularını sor'}</p>
      </div>
      <select value={choice} onChange={event => onLanguageChange(event.target.value as LanguageChoice)}
        aria-label={english ? 'Chat language' : 'Sohbet dili'} className="embedded-language">
        <option value="tr">TR</option>
        <option value="en">EN</option>
        <option value="auto">{english ? 'Auto' : 'Oto'}</option>
      </select>
      <button type="button" onClick={onNewChat} className="embedded-reset"
        aria-label={english ? 'New chat' : 'Yeni sohbet'} title={english ? 'New chat' : 'Yeni sohbet'}>
        <RotateCcw size={17} aria-hidden="true" />
      </button>
    </header>
  )
}
