import { useChatLanguage } from '../language'

export function WidgetSuggestions({ onSelect }: { onSelect: (question: string) => void }) {
  const english = useChatLanguage() === 'en'
  const suggestions = english
    ? [['Meet Yusuf', 'Who is Yusuf Göçen?'], ['Explore projects', 'Tell me about Yusuf’s projects.'], ['Contact', 'What are Yusuf’s contact details?']]
    : [['Yusuf’u tanı', 'Yusuf Göçen kimdir?'], ['Projeleri keşfet', 'Yusuf’un projelerini anlatır mısın?'], ['İletişime geç', 'Yusuf’un iletişim bilgileri neler?']]

  return (
    <div className="widget-suggestions">
      {suggestions.map(([label, question]) => (
        <button type="button" key={label} onClick={() => onSelect(question)}>{label}</button>
      ))}
    </div>
  )
}
