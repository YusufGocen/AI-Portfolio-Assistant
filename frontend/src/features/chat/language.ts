import { createContext, useContext } from 'react'

export type Language = 'tr' | 'en'
export type LanguageChoice = Language | 'auto'
export const LanguageContext = createContext<Language>('tr')

export function useChatLanguage() {
  return useContext(LanguageContext)
}

const preferenceKey = 'chat-language-preference'

export function saveLanguage(choice: LanguageChoice) {
  try { localStorage.setItem(preferenceKey, choice) } catch { /* Storage can be disabled. */ }
}

export function initialLanguage(): LanguageChoice {
  try {
    const preference = localStorage.getItem(preferenceKey)
    if (preference === 'tr' || preference === 'en' || preference === 'auto') return preference
    // Earlier versions wrote 'auto' on first render even without a user selection.
    const saved = localStorage.getItem('chat-language')
    if (saved === 'en' || saved === 'tr') return saved
  } catch { /* Storage can be disabled. */ }
  return 'tr'
}
