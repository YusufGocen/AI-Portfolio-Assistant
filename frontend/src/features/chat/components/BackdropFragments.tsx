import { useEffect, useRef, type CSSProperties } from 'react'

const labels = [
  'content-type', 'cache: hit', 'HTTP/2', 'event: ready', 'keep-alive',
  'parse: ok', 'accept: json', 'module: esm', 'cache: miss', 'max-age: 60',
  'task: queued', 'SSE / stream', 'trace: idle', 'application/json',
  'await', 'interface', 'export', 'runtime', 'etag: W/', 'UTF-8',
] as const

function hex(value: number, length: number) {
  return (Math.imul(value, 0x9e3779b1) >>> 0).toString(16).toUpperCase().padStart(8, '0').slice(0, length)
}

const fragments = Array.from({ length: 48 }, (_, index) => {
  const duration = .24 + (index % 6) * .024

  return {
    prefix: '0x' + (0x1000 + index * 29).toString(16).toUpperCase(),
    variants: [0, 1, 2].map((step) => {
      const seed = index * 23 + step * 11 + 1

      return step === (index % 3)
        ? hex(seed, 3) + '  ' + labels[index % labels.length]
        : [hex(seed, 3), hex(seed + 2, 8), hex(seed + 5, 8), hex(seed + 7, 5)].join(' ')
    }),
    style: {
      '--fragment-x': ((index * 37 + 7) % 101) - 4 + '%',
      '--fragment-y': ((index * 61 + 3) % 103) + '%',
      '--fragment-duration': duration + 's',
      '--fragment-phase': -(index % 13) * .137 + 's',
    } as CSSProperties,
  }
})

export function BackdropFragments() {
  const field = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = field.current
    const scene = element?.closest<HTMLElement>('.chat-scene')

    if (!element || !scene) return

    let hoveredFragment: string | undefined

    const setHoveredFragment = (fragment: string | undefined) => {
      if (fragment === hoveredFragment) return

      const updateRate = (id: string | undefined, rate: number) => {
        if (!id) return

        for (const animation of element.getAnimations({ subtree: true })) {
          if (!(animation instanceof CSSAnimation) || animation.animationName !== 'fragment-cycle') continue

          const effect = animation.effect
          if (effect instanceof KeyframeEffect &&
            effect.target?.closest<HTMLElement>('[data-fragment]')?.dataset.fragment === id) {
            animation.updatePlaybackRate(rate)
          }
        }
      }

      updateRate(hoveredFragment, 1)
      updateRate(fragment, .55)
      hoveredFragment = fragment
    }

    const updateSpotlight = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return

      const bounds = element.getBoundingClientRect()
      element.style.setProperty('--cursor-x', event.clientX - bounds.left + 'px')
      element.style.setProperty('--cursor-y', event.clientY - bounds.top + 'px')

      const target = event.target instanceof Element ? event.target : null
      setHoveredFragment(target?.closest<HTMLElement>('[data-fragment]')?.dataset.fragment)
    }

    const clearSpotlight = () => {
      setHoveredFragment(undefined)
      element.style.removeProperty('--cursor-x')
      element.style.removeProperty('--cursor-y')
    }

    scene.addEventListener('pointermove', updateSpotlight)
    scene.addEventListener('pointerleave', clearSpotlight)

    return () => {
      scene.removeEventListener('pointermove', updateSpotlight)
      scene.removeEventListener('pointerleave', clearSpotlight)
    }
  }, [])

  return (
    <div ref={field} className="code-backdrop__fragments">
      {['neutral', 'highlight'].map((layer) => (
        <div key={layer} className={`backdrop-fragments backdrop-fragments--${layer}`}>
          {fragments.map(({ prefix, variants, style }) => (
            <div key={prefix} className="backdrop-fragment" data-fragment={prefix} style={style}>
              <span>{prefix}</span>
              <div className="backdrop-fragment__variants">
                {variants.map((variant) => <span key={variant}>{variant}</span>)}
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
