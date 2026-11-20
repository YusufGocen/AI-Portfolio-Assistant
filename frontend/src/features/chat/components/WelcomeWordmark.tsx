import { useEffect, useState } from 'react'

// YUSUF rendered with FIGlet's ANSI Shadow font.
const rows = [
  '██╗   ██╗██╗   ██╗███████╗██╗   ██╗███████╗',
  '╚██╗ ██╔╝██║   ██║██╔════╝██║   ██║██╔════╝',
  ' ╚████╔╝ ██║   ██║███████╗██║   ██║█████╗',
  '  ╚██╔╝  ██║   ██║╚════██║██║   ██║██╔══╝',
  '   ██║   ╚██████╔╝███████║╚██████╔╝██║',
  '   ╚═╝    ╚═════╝ ╚══════╝ ╚═════╝ ╚═╝',
] as const

const columns = Math.max(...rows.map((row) => row.length))
const wordmark = rows.map((row) => row.padEnd(columns)).join('\n')
const symbols = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789?!<>[]{}'
const duration = 950
const motionPreference = '(prefers-reduced-motion: reduce)'

function scramble(frame: number) {
  const resolved = Math.floor(columns * Math.min(frame, duration) / duration)
  const tick = Math.floor(frame / 40)

  return rows.map((row, rowIndex) => {
    const remaining = columns - resolved
    const noise = Array.from({ length: remaining }, (_, offset) => {
      const column = offset + resolved
      const seed = (column * 53 + tick * 19 + rowIndex * 29) ^ (column * tick * 7 + rowIndex * 11)
      return seed % 7 < 2 ? ' ' : symbols[seed % symbols.length]
    })

    return row.padEnd(columns).slice(0, resolved) + noise.join('')
  }).join('\n')
}

export function WelcomeWordmark() {
  const [frame, setFrame] = useState(() =>
    window.matchMedia?.(motionPreference).matches ? duration : 0,
  )

  useEffect(() => {
    const preference = window.matchMedia?.(motionPreference)
    if (preference?.matches) return

    const start = performance.now()
    const timer = window.setInterval(() => {
      const elapsed = performance.now() - start

      if (elapsed >= duration || preference?.matches) {
        setFrame(duration)
        window.clearInterval(timer)
        return
      }

      setFrame(elapsed)
    }, 40)

    return () => window.clearInterval(timer)
  }, [])

  const settled = frame >= duration

  return (
    <h1 id="welcome-title" className="welcome-wordmark">
      <span className="sr-only">Yusuf AI Assistant</span>
      <span aria-hidden="true" className="welcome-wordmark__track">
        <span className="welcome-wordmark__banner" data-settled={settled}>
          {settled ? wordmark : scramble(frame)}
        </span>
        <span className="welcome-wordmark__accent">AI Assistant</span>
      </span>
    </h1>
  )
}
