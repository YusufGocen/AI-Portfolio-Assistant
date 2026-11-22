import { useId } from 'react'

export function OrbitalCodeMark() {
  const id = useId()
  const track = `#${id}-track`
  const light = `#${id}-light`

  return (
    <svg className="orbital-code-mark" viewBox="0 0 80 64" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-glass`} x2="1" y2="1" gradientUnits="objectBoundingBox">
          <stop stopColor="#fff" />
          <stop offset=".48" stopColor="#aac9ff" />
          <stop offset="1" stopColor="#edfaff" />
        </linearGradient>
        <linearGradient id={`${id}-face`} x1="0" y1="0" x2=".7" y2="1">
          <stop stopColor="#83d7ff" />
          <stop offset=".48" stopColor="#2552ef" />
          <stop offset=".72" stopColor="#006afb" />
          <stop offset="1" stopColor="#08d9ec" />
        </linearGradient>
        <linearGradient id={`${id}-ring`}>
          <stop stopColor="#83aaff" />
          <stop offset=".24" stopColor="#e9faff" />
          <stop offset=".7" stopColor="#abd7ff" />
          <stop offset="1" stopColor="#5c9dfc" />
        </linearGradient>
        <path id={`${id}-track`} pathLength="100" d="M74 32a34 10 0 1 1-68 0a34 10 0 1 1 68 0Z" />
        <clipPath id={`${id}-front`}><rect x="0" y="32" width="80" height="32" /></clipPath>
        <g id={`${id}-light`} fill="none" strokeLinecap="round">
          <use href={track} stroke={`url(#${id}-ring)`} strokeWidth="1.55" />
          <g className="orbital-code-mark__light">
            <use href={track} stroke="#7edfff" strokeWidth="2" strokeDasharray="0 94 6 0" />
            <g strokeDasharray=".01 99.99">
              <use href={track} stroke="#7adfff" strokeWidth="7.5" opacity=".28" />
              <use href={track} stroke="#087bf7" strokeWidth="5.4" />
              <use href={track} stroke="#3ed8ff" strokeWidth="3.7" />
              <use href={track} stroke="#edffff" strokeWidth="1.6" transform="translate(-.55 -.65)" />
            </g>
          </g>
        </g>
      </defs>
      <g transform="rotate(-16 40 32)"><use href={light} /></g>
      <g transform="translate(0 11) skewY(-15)" strokeWidth="1">
        <rect x="15" y="16" width="34" height="34" rx="5" fill="#c9dcfd" opacity=".62" />
        <rect x="21" y="6" width="35" height="47" rx="6" fill={`url(#${id}-glass)`} stroke="#eaf4ff" />
        <rect x="28" y="15" width="31" height="37" rx="4.8" fill={`url(#${id}-face)`} stroke="#c9f0ff" />
        <path d="m38 30-4 4 4 3m7-9-3.7 12m8-10 4.2 3.8-4.2 3.8" fill="none" stroke="white" strokeWidth="2.45" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g transform="rotate(-16 40 32)">
        <use href={light} clipPath={`url(#${id}-front)`} />
      </g>
    </svg>
  )
}
