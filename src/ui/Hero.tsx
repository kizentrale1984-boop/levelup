import { memo } from 'react'
import heroImg from '../assets/hero.jpg'

// Kopfbild hinter der Begrüßung. Verläufe oben und unten halten Text und Symbole lesbar.
function HeroInner({ title, subtitle, variant = 'elias' }: { title: string; subtitle: string; variant?: 'elias' | 'melena' }) {
  return (
    <header className={`hero hero-${variant}`}>
      {variant === 'melena' ? <AuroraArt /> : <img src={heroImg} alt="" decoding="async" />}
      <div className="hero-text">
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
    </header>
  )
}

export const Hero = memo(HeroInner)

/** Melenas Kopfbild: Polarlicht über Bergen, Sterne und Kristalle. Reines SVG, keine Bilddatei. */
function AuroraArt() {
  return (
    <svg className="aurora-art" viewBox="0 0 400 252" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="au-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a0b3d" />
          <stop offset=".55" stopColor="#3a1670" />
          <stop offset="1" stopColor="#6b2a8f" />
        </linearGradient>
        <linearGradient id="au-a" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3ff2d8" stopOpacity="0" />
          <stop offset=".3" stopColor="#3ff2d8" stopOpacity=".85" />
          <stop offset=".7" stopColor="#ff7ad9" stopOpacity=".8" />
          <stop offset="1" stopColor="#ff7ad9" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="au-b" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#b18cff" stopOpacity="0" />
          <stop offset=".5" stopColor="#b18cff" stopOpacity=".75" />
          <stop offset="1" stopColor="#3ff2d8" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="au-cr" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffd6f5" />
          <stop offset=".5" stopColor="#c59bff" />
          <stop offset="1" stopColor="#5fe9ff" />
        </linearGradient>
        <filter id="au-blur" x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>
      <rect width="400" height="252" fill="url(#au-sky)" />
      <g className="au-stars" fill="#fff">
        {[[22, 20, 1.2], [70, 46, 0.9], [118, 14, 1.4], [168, 38, 0.8], [212, 18, 1.1], [262, 50, 0.9], [300, 12, 1.3], [352, 34, 1], [384, 62, 0.8], [40, 84, 0.8], [330, 92, 0.9], [150, 70, 0.7]].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} style={{ animationDelay: `${(i % 5) * 0.7}s` }} />
        ))}
      </g>
      <g filter="url(#au-blur)">
        <path className="au-wave a" d="M-40 120 C 60 40, 140 150, 230 80 S 380 40, 460 100 L 460 140 C 380 90, 300 150, 220 120 S 60 100, -40 160 Z" fill="url(#au-a)" />
        <path className="au-wave b" d="M-40 90 C 80 20, 180 110, 260 60 S 400 30, 460 70 L 460 96 C 380 70, 280 120, 200 96 S 40 70, -40 120 Z" fill="url(#au-b)" />
      </g>
      <path d="M0 210 L60 150 L100 185 L160 120 L215 178 L270 132 L330 190 L400 150 L400 252 L0 252 Z" fill="#2a0f52" />
      <path d="M0 232 L50 196 L110 226 L180 180 L240 222 L310 192 L370 220 L400 206 L400 252 L0 252 Z" fill="#1a0838" />
      <g className="au-crystal" transform="translate(318 150)">
        <path d="M0 -42 L18 -8 L10 40 L-10 40 L-18 -8 Z" fill="url(#au-cr)" opacity=".95" />
        <path d="M0 -42 L18 -8 L0 0 Z" fill="#fff" opacity=".55" />
        <path d="M0 0 L10 40 L-10 40 Z" fill="#3a1670" opacity=".25" />
        <path d="M-26 6 L-16 -14 L-8 10 L-14 40 L-24 40 Z" fill="url(#au-cr)" opacity=".8" />
        <path d="M24 8 L32 -6 L38 14 L34 40 L26 40 Z" fill="url(#au-cr)" opacity=".75" />
      </g>
      <g className="au-spark" fill="#fff">
        <path d="M300 104 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2z" />
        <path d="M352 128 l1.4 4 4 1.4 -4 1.4 -1.4 4 -1.4 -4 -4 -1.4 4 -1.4z" />
      </g>
    </svg>
  )
}
