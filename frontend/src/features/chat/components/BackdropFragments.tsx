import type { CSSProperties } from 'react'

const fragments = [
  { x: 5, y: 13, terms: ['0x08AF', 'async iterator', 'cache: hit'] },
  { x: 26, y: 7, terms: ['UTF-8', 'HTTP/2', 'content-type'] },
  { x: 62, y: 10, terms: ['stream: open', 'event: ready', 'status 200'] },
  { x: 87, y: 16, terms: ['0x2F3A', 'edge: ready', 'keep-alive'] },
  { x: 2, y: 34, terms: ['json → object', 'parse: ok', 'type: string'] },
  { x: 89, y: 43, terms: ['request-id', '0x12BC', 'accept: json'] },
  { x: 3, y: 60, terms: ['build: ready', 'vite: hmr', 'module: esm'] },
  { x: 88, y: 68, terms: ['cache: miss', 'max-age: 60', 'etag: W/'] },
  { x: 15, y: 89, terms: ['Promise', 'task: queued', 'await: done'] },
  { x: 50, y: 92, terms: ['SSE / stream', 'event: message', 'event: done'] },
  { x: 77, y: 87, terms: ['sha256', '0x73D1', 'trace: idle'] },
] as const

export function BackdropFragments() {
  return (
    <div className="code-backdrop__fragments">
      {fragments.map(({ x, y, terms }, index) => (
        <div
          key={x}
          className="backdrop-fragment"
          style={{
            '--fragment-x': x + '%',
            '--fragment-y': y + '%',
            '--fragment-phase': -(index % 5) * 0.19 + 's',
          } as CSSProperties}
        >
          {terms.map((term) => <span key={term}>{term}</span>)}
        </div>
      ))}
    </div>
  )
}
