import { useChatLanguage } from '../language'

export function WidgetSuggestions({ onSelect }: { onSelect: (question: string, contactForm?: boolean) => void }) {
  const english = useChatLanguage() === 'en'
  const suggestions = english
    ? [['Meet Yusuf', 'Who is Yusuf Göçen?'], ['Explore projects', 'Tell me about Yusuf’s projects.'], ['Contact', 'I would like to leave Yusuf a message.']]
    : [['Yusuf’u tanı', 'Yusuf Göçen kimdir?'], ['Projeleri keşfet', 'Yusuf’un projelerini anlatır mısın?'], ['İletişime geç', 'Yusuf’a mesaj bırakmak istiyorum.']]

  return (
    <div className="widget-suggestions">
      {suggestions.map(([label, question], index) => (
        <button type="button" key={label} onClick={() => onSelect(question, index === 2)}>{label}</button>
      ))}
    </div>
  )
}
