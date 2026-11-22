import { createContext, useContext } from 'react'

export type Language = 'tr' | 'en'
export type LanguageChoice = Language | 'auto'
export const LanguageContext = createContext<Language>('tr')

export function useChatLanguage() {
  return useContext(LanguageContext)
}
