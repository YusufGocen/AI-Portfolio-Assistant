import { Copy, ThumbsDown, ThumbsUp } from 'lucide-react'
import { useEffect, useState } from 'react'
import { saveFeedback } from '../api/feedback'
import { useChatLanguage } from '../language'
import type { ChatMessage } from '../types'

export function ReplyActions({ message, conversationId }: { message: ChatMessage; conversationId: string }) {
  const en = useChatLanguage() === 'en'
  const [vote, setVote] = useState<boolean | null>(null)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState('')
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''), 2500)
    return () => clearTimeout(timer)
  }, [notice])

  async function copy() {
    try {
      await navigator.clipboard.writeText(message.content)
      setNotice(en ? 'Copied' : 'Kopyalandı')
    } catch {
      setNotice(en ? 'Could not copy' : 'Kopyalanamadı')
    }
  }

  async function rate(value: boolean) {
    const next = vote === value ? null : value
    setSaving(true)
    try {
      await saveFeedback(conversationId, message.id, next)
      setVote(next)
      setNotice(en ? 'Updated' : 'Kaydedildi')
    } catch {
      setNotice(en ? 'Could not save. Try again.' : 'Kaydedilemedi. Yeniden dene.')
    } finally {
      setSaving(false)
    }
  }

  const button = 'grid size-8 place-items-center rounded-md hover:bg-blue-50 hover:text-blue-700 aria-pressed:bg-blue-50 aria-pressed:text-blue-700'
  const copyLabel = en ? 'Copy reply' : 'Yanıtı kopyala'
  return (
    <div className="flex items-center text-xs text-slate-500">
      <button type="button" className={button} onClick={copy} aria-label={copyLabel} title={copyLabel}><Copy size={14} /></button>
      {[true, false].map(value => {
        const label = value ? (en ? 'Helpful' : 'Beğendim') : (en ? 'Unhelpful' : 'Beğenmedim')
        const Icon = value ? ThumbsUp : ThumbsDown
        return <button type="button" key={label} className={button} disabled={saving} aria-label={label} title={label}
          aria-pressed={vote === value} onClick={() => rate(value)}><Icon size={14} /></button>
      })}
      <span aria-live="polite">{notice}</span>
    </div>
  )
}
