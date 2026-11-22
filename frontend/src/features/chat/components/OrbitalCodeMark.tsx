import { useId } from 'react'

export function OrbitalCodeMark() {
  const id = useId()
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
        <clipPath id={`${id}-back`}><rect width="80" height="32" /></clipPath>
        <clipPath id={`${id}-front`}><rect x="0" y="32" width="80" height="32" /></clipPath>
        <g id={`${id}-light`} transform="translate(40 32) scale(1 .3)">
          <circle className="orbital-code-mark__ring" r="34" fill="none"
            stroke={`url(#${id}-ring)`} strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
        </g>
      </defs>
      <g transform="rotate(-16 40 32)">
        <use href={light} clipPath={`url(#${id}-back)`} />
      </g>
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
