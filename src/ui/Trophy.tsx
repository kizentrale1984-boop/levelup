import { memo } from 'react'

// Massiver Gold-Pokal mit Lichtstreifen und sprühenden Funken.
const SPARKS = [
  { x: -22, y: -16, d: 0, dot: false },
  { x: 20, y: -20, d: 0.35, dot: true },
  { x: 24, y: 4, d: 0.7, dot: false },
  { x: -20, y: 10, d: 1.05, dot: true },
  { x: 4, y: -26, d: 1.4, dot: false },
  { x: -8, y: -24, d: 1.75, dot: true },
]

function TrophyInner({ size = 38 }: { size?: number }) {
  return (
    <div className="trophy" style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 34 34" width={size} height={size}>
        <defs>
          <linearGradient id="tr-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff4c2" />
            <stop offset=".35" stopColor="#ffd35c" />
            <stop offset=".7" stopColor="#f0a92a" />
            <stop offset="1" stopColor="#b9771a" />
          </linearGradient>
          <linearGradient id="tr-shine" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset=".5" stopColor="#fff" stopOpacity=".95" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <clipPath id="tr-clip">
            <path d="M9 4h16v8.5a8 8 0 0 1-16 0zM15 20h4v4h-4zM10.5 27c0-2 2.5-3.5 6.5-3.5s6.5 1.5 6.5 3.5v2h-13z" />
          </clipPath>
        </defs>
        <path d="M9 6.5H5v2a5 5 0 0 0 5 5M25 6.5h4v2a5 5 0 0 1-5 5" fill="none" stroke="url(#tr-gold)" strokeWidth="2.4" strokeLinecap="round" />
        <g clipPath="url(#tr-clip)">
          <rect width="34" height="34" fill="url(#tr-gold)" />
          <path d="M12 6v6a5 5 0 0 0 3 4.6" stroke="#fff8d8" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity=".8" />
          <rect className="shine" x="0" y="-4" width="9" height="42" fill="url(#tr-shine)" transform="skewX(-20)" />
        </g>
        <path d="M17 7.2l1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.3-2.4 1.3.5-2.6-1.9-1.8 2.6-.4z" fill="#fff6cf" opacity=".9" />
      </svg>
      {SPARKS.map((s, i) => (
        <span key={i} className={`spark ${s.dot ? 'dot' : ''}`} style={{ ['--x' as string]: `${s.x}px`, ['--y' as string]: `${s.y}px`, animationDelay: `${s.d}s` }} />
      ))}
    </div>
  )
}

export const Trophy = memo(TrophyInner)
