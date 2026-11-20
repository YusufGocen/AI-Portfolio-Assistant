import type { CSSProperties } from 'react'
import { BackdropFragments } from './BackdropFragments'

const terms = [
  'function', 'class', 'method', 'if', 'else', 'return', 'const', 'let',
  'async', 'await', 'import', 'export', 'interface', 'type', 'extends',
  'new', 'this', 'super', 'try', 'catch', 'throw', 'finally', 'for',
  'while', 'switch', 'case', 'break', 'continue', 'yield', 'lambda',
  'def', 'from', 'public', 'private', 'static', 'enum', 'struct',
  'match', 'where', 'package', 'module', 'trait', 'override',
] as const

const lanes = Array.from({ length: 28 }, (_, index) => {
  const duration = 3.1 + ((index * 7) % 15) * 0.15
  const phase = ((index * 17 + 5) % 29) / 29
  const offset = index * 5

  return {
    key: index,
    words: [0, 1, 2].map((step) => terms[(offset + step) % terms.length]),
    style: {
      '--rain-x': ((index + 0.5) / 28) * 100 + '%',
      '--rain-duration': duration + 's',
      '--rain-delay': -duration * phase + 's',
      '--rain-rest': phase * 80 + 'vh',
    } as CSSProperties,
  }
})

export function CodeBackdrop() {
  return (
    <div className="code-backdrop" aria-hidden="true">
      {lanes.map(({ key, words, style }) => (
        <div key={key} className="code-backdrop__lane" style={style}>
          {words.map((word) => <span key={word}>{word}</span>)}
        </div>
      ))}
      <BackdropFragments />
    </div>
  )
}
