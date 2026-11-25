import { useRef, useState, type FormEvent } from 'react'
import { useChatLanguage } from '../language'

export function isContactQuestion(text: string) {
  const normalized = text.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replaceAll('ı', 'i')
  return /(?:nasil|nereden|buradan|yusuf.{0,8})[^?]{0,30}ulas|(?:iletisim[e]?|irtibata) gec|(?:mesaj|not) (?:birak|gonder|at|yaz)|(?:how|can|could).{0,35}(?:contact|reach|get in touch)|(?:leave|send) (?:him |yusuf )?(?:a )?(?:note|message)/i.test(normalized)
}

export function ContactNote() {
  const en = useChatLanguage() === 'en'
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const sending = useRef(false)
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending.current) return
    const form = event.currentTarget
    const data = new FormData(form)
    const note = Object.fromEntries(['name', 'contact', 'message'].map(key => [key, String(data.get(key)).trim()]))
    if (Object.values(note).some(value => !value)) {
      setStatus(en ? 'Please complete every field.' : 'Lütfen tüm alanları doldur.')
      return
    }
    sending.current = true
    setBusy(true)
    setStatus('')
    const minimumDisplay = new Promise<void>(resolve => window.setTimeout(resolve, 1000))
    try {
      const response = await fetch('/api/v1/notes', { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(note) })
      await minimumDisplay
      if (response.status === 204) {
        setStatus(en ? 'Message sent to Yusuf.' : 'Mesajın Yusuf’a gönderildi.')
        form.reset()
      } else if (response.status === 503 && (await response.json()).detail === 'mail_unconfigured') {
        setStatus(en ? 'Email delivery is currently unavailable.' : 'E-posta gönderimi şu anda kullanılamıyor.')
      } else if (response.status === 429) {
        setStatus(en ? 'Message limit reached. Please try again later.' : 'Mesaj sınırına ulaştın. Daha sonra tekrar deneyebilirsin.')
      } else throw new Error()
    } catch {
      await minimumDisplay
      setStatus(en ? 'Delivery could not be confirmed.' : 'Gönderim doğrulanamadı.')
    } finally {
      sending.current = false
      setBusy(false)
    }
  }
  const field = 'w-full rounded-lg border border-slate-200 bg-white p-2 text-sm'
  return <form onSubmit={submit} onChange={() => setStatus('')} className="mt-3 grid gap-2 border-t border-blue-100 pt-3">
    <h3 className="text-sm font-semibold">{en ? 'Contact form' : 'İletişim formu'}</h3>
    <fieldset aria-busy={busy} disabled={busy} className="relative grid gap-2">
      <input className={field} required name="name" maxLength={80} autoComplete="name" aria-label={en ? 'Name' : 'Adın'} placeholder={en ? 'Name' : 'Adın'} />
      <input className={field} required name="contact" type="email" autoComplete="email" maxLength={200} aria-label={en ? 'Your email address' : 'E-posta adresin'} placeholder={en ? 'Your email address' : 'E-posta adresin'} />
      <textarea className={field} required name="message" maxLength={2000} aria-label={en ? 'Your note' : 'Bırakmak istediğin mesaj'} placeholder={en ? 'Your message' : 'Mesajın'} />
      <button className="justify-self-start rounded-lg bg-blue-600 px-3 py-2 text-sm text-white">{en ? 'Send message' : 'Mesajı gönder'}</button>
      {busy && <div aria-hidden="true" className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-xl border border-blue-100 bg-white/90 text-sm text-blue-800 backdrop-blur-sm">
        <span className="size-7 rounded-full border-2 border-sky-100 border-t-blue-600 border-r-sky-400 motion-safe:animate-spin" />
        {en ? 'Sending message…' : 'Mesaj gönderiliyor…'}
      </div>}
    </fieldset>
    <span role="status" className={busy ? 'sr-only' : 'text-xs'}>{busy ? (en ? 'Sending message…' : 'Mesaj gönderiliyor…') : status}</span>
  </form>
}
