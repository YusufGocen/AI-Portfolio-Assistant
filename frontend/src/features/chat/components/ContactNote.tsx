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
  const [draftLink, setDraftLink] = useState('')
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
    setDraftLink('')
    try {
      const response = await fetch('/api/v1/notes', { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(note) })
      if (response.status === 204) {
        setStatus(en ? 'Message sent to Yusuf.' : 'Mesajın Yusuf’a gönderildi.')
        form.reset()
      } else if (response.status === 503 && (await response.json()).detail === 'mail_unconfigured') {
        setDraftLink('mailto:yusufgocenn0@gmail.com?subject=Portfolio&body=' + encodeURIComponent([note.name, note.contact, note.message].join('\n\n')))
        setStatus(en ? 'Open the draft and send it from your email app.' : 'Taslağı açıp e-posta uygulamandan gönderebilirsin.')
      } else if (response.status === 429) {
        setStatus(en ? 'Message limit reached. Please try again later.' : 'Mesaj sınırına ulaştın. Daha sonra tekrar deneyebilirsin.')
      } else throw new Error()
    } catch {
      setStatus(en ? 'Delivery could not be confirmed.' : 'Gönderim doğrulanamadı.')
    } finally {
      sending.current = false
      setBusy(false)
    }
  }
  const field = 'w-full rounded-lg border border-slate-200 bg-white p-2 text-sm'
  return <form onSubmit={submit} onChange={() => { setDraftLink(''); setStatus('') }} className="mt-3 grid gap-2 border-t border-blue-100 pt-3">
    <h3 className="text-sm font-semibold">{en ? 'You can leave Yusuf a message here.' : 'İstersen Yusuf’a buradan mesaj bırakabilirsin.'}</h3>
    <fieldset disabled={busy} className="grid gap-2">
      <input className={field} required name="name" maxLength={80} autoComplete="name" aria-label={en ? 'Name' : 'Adın'} placeholder={en ? 'Name' : 'Adın'} />
      <input className={field} required name="contact" maxLength={200} aria-label={en ? 'Contact details' : 'İletişim bilgin'} placeholder={en ? 'How can Yusuf reach you?' : 'Yusuf sana nasıl ulaşabilir?'} />
      <textarea className={field} required name="message" maxLength={2000} aria-label={en ? 'Your note' : 'Bırakmak istediğin mesaj'} placeholder={en ? 'Your message' : 'Mesajın'} />
      <button className="justify-self-start rounded-lg bg-blue-600 px-3 py-2 text-sm text-white">{en ? 'Send message' : 'Mesajı gönder'}</button>
    </fieldset>
    <span role="status" className="text-xs">{status}</span>
    {draftLink && <a className="text-sm text-blue-700 underline" href={draftLink}>{en ? 'Open email draft' : 'E-posta taslağını aç'}</a>}
  </form>
}
