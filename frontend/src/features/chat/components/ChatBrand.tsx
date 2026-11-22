import { useEffect, useState } from 'react'

// Keep the original six-row ANSI Shadow lettering, with extra rows for Ö and Ç.
const rows = [
  '                                            ' + '             ██ ██',
  '██╗   ██╗██╗   ██╗███████╗██╗   ██╗███████╗' + '   ██████╗  ██████╗  ██████╗███████╗███╗   ██╗',
  '╚██╗ ██╔╝██║   ██║██╔════╝██║   ██║██╔════╝' + '  ██╔════╝ ██╔═══██╗██╔════╝██╔════╝████╗  ██║',
  ' ╚████╔╝ ██║   ██║███████╗██║   ██║█████╗  ' + '  ██║  ███╗██║   ██║██║     █████╗  ██╔██╗ ██║',
  '  ╚██╔╝  ██║   ██║╚════██║██║   ██║██╔══╝  ' + '  ██║   ██║██║   ██║██║     ██╔══╝  ██║╚██╗██║',
  '   ██║   ╚██████╔╝███████║╚██████╔╝██║     ' + '  ╚██████╔╝╚██████╔╝╚██████╗███████╗██║ ╚████║',
  '   ╚═╝    ╚═════╝ ╚══════╝ ╚═════╝ ╚═╝     ' + '   ╚═════╝  ╚═════╝  ╚═════╝╚══════╝╚═╝  ╚═══╝',
  '                                            ' + '                       ▀█',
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

export function ChatBrand({ animate = false }: { animate?: boolean }) {
  const [frame, setFrame] = useState(() =>
    !animate || window.matchMedia?.(motionPreference).matches ? duration : 0,
  )

  useEffect(() => {
    const preference = window.matchMedia?.(motionPreference)
    if (!animate || preference?.matches) return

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
  }, [animate])

  const settled = frame >= duration

  return (
    <span className="chat-brand">
      <span className="sr-only">Yusuf Göçen</span>
      <span aria-hidden="true" className="chat-brand__banner">{settled ? wordmark : scramble(frame)}</span>
    </span>
  )
}
