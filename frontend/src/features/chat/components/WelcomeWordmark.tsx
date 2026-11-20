import { useEffect, useState } from 'react'

const glyphs = [
  ['10001', '01010', '00100', '00100', '00100'],
  ['10001', '10001', '10001', '10001', '01110'],
  ['01111', '10000', '01110', '00001', '11110'],
  ['10001', '10001', '10001', '10001', '01110'],
  ['11111', '10000', '11110', '10000', '10000'],
] as const

const symbols = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@?!#'
const frameInterval = 55
const framesPerLetter = 4
const lastFrame = glyphs.length * framesPerLetter

export function WelcomeWordmark() {
  const [frame, setFrame] = useState(() =>
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? lastFrame : 0,
  )

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return

    let nextFrame = 0
    const timer = window.setInterval(() => {
      nextFrame += 1
      setFrame(nextFrame)

      if (nextFrame === lastFrame) window.clearInterval(timer)
    }, frameInterval)

    return () => window.clearInterval(timer)
  }, [])

  return (
    <h1 id="welcome-title" className="welcome-wordmark">
      <span className="sr-only">Yusuf</span>
      <span aria-hidden="true" className="welcome-wordmark__letters">
        {glyphs.map((glyph, index) => {
          const resolved = frame >= (index + 1) * framesPerLetter

          return (
            <span key={index} className="welcome-wordmark__glyph" data-resolved={resolved}>
              {[...glyph.join('')].map((pixel, position) => {
                const seed = (frame + 1) * (position * 7 + 11) + index * 13 + position * position
                const symbol = seed % 5 === 0 ? '' : symbols[seed % symbols.length]

                return (
                  <span
                    key={position}
                    className={resolved
                      ? pixel === '1' ? 'welcome-wordmark__pixel' : undefined
                      : 'welcome-wordmark__symbol'}
                  >
                    {resolved ? null : symbol}
                  </span>
                )
              })}
            </span>
          )
        })}
      </span>
    </h1>
  )
}
