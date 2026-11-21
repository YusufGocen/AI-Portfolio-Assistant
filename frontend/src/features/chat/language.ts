import { createContext, useContext } from 'react'

export type Language = 'tr' | 'en'
export type LanguageChoice = Language | 'auto'
export const LanguageContext = createContext<Language>('tr')

export function useChatLanguage() {
  return useContext(LanguageContext)
}

export function initialLanguage(): LanguageChoice {
  try {
    const saved = localStorage.getItem('chat-language')
    if (saved === 'en' || saved === 'tr') return saved
  } catch { /* Storage can be disabled. */ }
  return 'auto'
}
