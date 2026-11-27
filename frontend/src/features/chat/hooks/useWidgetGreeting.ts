import { useEffect, useState } from 'react'
import type { ChatMessage } from '../types'

export function useWidgetGreeting(enabled: boolean, language: 'tr' | 'en') {
  const [ready, setReady] = useState(false)
  const [createdAt] = useState(() => new Date().toISOString())

  useEffect(() => {
    if (!enabled) return
    const timer = window.setTimeout(() => setReady(true), 1200)
    return () => window.clearTimeout(timer)
  }, [enabled])

  const greeting: ChatMessage = {
    id: 'widget-greeting',
    role: 'assistant',
    createdAt,
    content: language === 'en'
      ? 'Hi! I’m Yusuf’s AI assistant. I can answer your questions about his projects, experience and technical skills. Where would you like to start?'
      : 'Merhaba! Ben Yusuf’un yapay zekâ asistanıyım. Projeleri, deneyimleri ve teknik becerileri hakkında sorularını yanıtlayabilirim. Nereden başlamak istersin?',
  }

  return { ready, greeting }
}
