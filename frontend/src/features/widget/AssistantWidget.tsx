import { useEffect, useRef, useState } from 'react'
import { Minus, X } from 'lucide-react'
import '../../styles/assistant-widget.css'

export function AssistantWidget() {
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const launcher = useRef<HTMLButtonElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)

  function closePanel() {
    setOpen(false)
    launcher.current?.focus()
  }

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closePanel()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  function connectFrame() {
    // The local preview is same-origin; keyboard events inside an iframe
    // do not bubble to the host window.
    frame.current?.contentWindow?.addEventListener('keydown', event => {
      if (event.key === 'Escape') closePanel()
    })
  }

  return (
    <aside className="assistant-widget" aria-label="Yusuf’un yapay zekâ asistanı">
      {mounted && (
        <section id="assistant-panel" role="dialog" aria-label="Asistan sohbeti"
          className="assistant-widget-panel" hidden={!open}>
          <div className="assistant-widget-controls">
            <span>AI Assistant</span>
            <button type="button" onClick={closePanel} aria-label="Sohbeti küçült"><Minus size={18} /></button>
            <button type="button" onClick={closePanel} aria-label="Sohbeti kapat"><X size={18} /></button>
          </div>
          <iframe ref={frame} src="/embed" title="Yusuf’un AI Asistanı"
            onLoad={connectFrame} className="assistant-widget-frame" />
        </section>
      )}
      <button ref={launcher} type="button" className="assistant-widget-launcher"
        aria-label={open ? 'Asistanı küçült' : 'Asistana sor'}
        aria-expanded={open} aria-controls="assistant-panel"
        onClick={() => {
          if (open) closePanel()
          else {
            setMounted(true)
            setOpen(true)
          }
        }}>
        <img src="/assistant-launcher.png" alt="" />
        <span className="assistant-widget-label">Asistana sor</span>
      </button>
    </aside>
  )
}
