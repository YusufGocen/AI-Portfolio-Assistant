const glyphs = [
  ['10001', '01010', '00100', '00100', '00100'],
  ['10001', '10001', '10001', '10001', '01110'],
  ['01111', '10000', '01110', '00001', '11110'],
  ['10001', '10001', '10001', '10001', '01110'],
  ['11111', '10000', '11110', '10000', '10000'],
] as const

export function WelcomeWordmark() {
  return (
    <h1 id="welcome-title" className="welcome-wordmark">
      <span className="sr-only">Yusuf</span>
      <span aria-hidden="true" className="welcome-wordmark__letters">
        {glyphs.map((glyph, index) => (
          <span key={index} className="welcome-wordmark__glyph">
            {glyph.join('').split('').map((pixel, position) => (
              <span key={position} className={pixel === '1' ? 'welcome-wordmark__pixel' : undefined} />
            ))}
          </span>
        ))}
      </span>
    </h1>
  )
}
