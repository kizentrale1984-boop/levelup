import type { CSSProperties } from 'react'

// Eigenes Linien-Icon-Set (24er Raster, 1.8px Kontur). Keine externen Abhängigkeiten.
const P: Record<string, string> = {
  // Aufgaben
  bed: 'M3 18V7M3 13h18v5M21 18v-3a3 3 0 0 0-3-3h-7v1M7 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  broom: 'M14 4l-4 7M7.5 10.5l6 3.5-2 6.5c-3-.5-6.5-2.5-8-5.5l4-4.5zM9 16l-1.5 2M12 17.5l-.8 2.2',
  droplet: 'M12 3.5c3 4 6 7.2 6 10.5a6 6 0 0 1-12 0c0-3.3 3-6.5 6-10.5zM9.5 14.5a2.5 2.5 0 0 0 2.5 2.5',
  utensils: 'M6 3v7a2 2 0 0 0 4 0V3M8 3v18M17 21V3c-2 1-3 3.5-3 7 0 1.5 1 2 3 2',
  backpack: 'M6 9a6 6 0 0 1 12 0v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2zM9 3.5h6M8 21v-6h8v6M10 9h4',
  grain: 'M12 21V9M12 13c-2.5 0-4-1.5-4-4 2.5 0 4 1.5 4 4zM12 13c2.5 0 4-1.5 4-4-2.5 0-4 1.5-4 4zM12 17.5c-2.5 0-4-1.5-4-4 2.5 0 4 1.5 4 4zM12 17.5c2.5 0 4-1.5 4-4-2.5 0-4 1.5-4 4zM12 8.5c-1.4-1-2-2.3-1.4-4.5 1.6.7 2 2.5 1.4 4.5z',
  egg: 'M12 3c-3.5 0-6.5 6-6.5 10.5a6.5 6.5 0 0 0 13 0C18.5 9 15.5 3 12 3z',
  book: 'M3 5.5c3-1 6-1 9 1v13c-3-2-6-2-9-1zM21 5.5c-3-1-6-1-9 1v13c3-2 6-2 9-1z',
  sparkles: 'M10 3l1.6 4.4L16 9l-4.4 1.6L10 15l-1.6-4.4L4 9l4.4-1.6zM18 14l.8 2.2 2.2.8-2.2.8L18 20l-.8-2.2L15 17l2.2-.8z',
  door: 'M5 21V4.5A1.5 1.5 0 0 1 6.5 3h11A1.5 1.5 0 0 1 19 4.5V21M3 21h18M15 12h.01',
  lock: 'M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11M12 15v2',
  shirt: 'M8 3l-5 3 2 5 2-1v11h10V10l2 1 2-5-5-3c-.5 1.5-2 2.5-4 2.5S8.5 4.5 8 3z',
  tooth: 'M7.5 3C5 3 4 5 4 7.5c0 3 1.5 4.5 2 7.5.4 2.5 1 6 2.5 6s1.5-4.5 3.5-4.5 2 4.5 3.5 4.5 2.1-3.5 2.5-6c.5-3 2-4.5 2-7.5C20 5 19 3 16.5 3 14.5 3 14 4 12 4S9.5 3 7.5 3z',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  sunrise: 'M17 18a5 5 0 0 0-10 0M12 3v6M8.5 6.5L12 3l3.5 3.5M4.2 10.2l1.4 1.4M2 18h2M20 18h2M18.4 11.6l1.4-1.4M2 22h20',
  dumbbell: 'M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11M3.5 12h3M17.5 12h3',
  gamepad: 'M6 8h12a4 4 0 0 1 3.9 4.8l-.8 4A2.5 2.5 0 0 1 17 18l-2-2H9l-2 2a2.5 2.5 0 0 1-4.1-1.2l-.8-4A4 4 0 0 1 6 8zM8 11v3M6.5 12.5h3M15 12h.01M17.5 13.5h.01',
  music: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  paw: 'M12 21c-2.5 0-5-1-5-3.5S9.5 12 12 12s5 3 5 5.5S14.5 21 12 21zM5.5 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18.5 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM9 7.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM15 7.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  leaf: 'M5 19c0-8 5-14 15-15-1 10-7 15-15 15zM5 19l8-8',
  run: 'M14 5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM6 21l3.5-6 3 2.5V22M8 11l3-3 4 3 3 1M10.5 9l-1.5 6',
  heart: 'M12 20s-8-4.6-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.4 12 20 12 20z',
  pencil: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3',
  calculator: 'M6 2.5h12v19H6zM9 6h6M9 11h.01M12 11h.01M15 11h.01M9 14.5h.01M12 14.5h.01M15 14.5v3.5M9 18h3',
  phone: 'M8 2.5h8a1 1 0 0 1 1 1v17a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1v-17a1 1 0 0 1 1-1zM11 18.5h2',
  bin: 'M4 7h16M10 11v6M14 11v6M5.5 7l1 13h11l1-13M9 7V4h6v3',
  plant: 'M12 21v-9M12 12c0-4 3-6 7-6 0 4-3 6-7 6zM12 15c0-3-2.5-5-6-5 0 3 2.5 5 6 5zM8 21h8',
  cart: 'M3 4h2.5l2.2 11h10.6L20.5 8H6.6M9 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM18 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  mountain: 'M2 20l7-11 4 6 2.5-3.5L22 20zM9 9l1.6 2.4',
  rocket: 'M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2M9 15l-3-3c1-3 4-8 11-9 0 7-6 10-9 11zM14.5 9.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM6 12H3l2.5-3.5H9M12 18v3l3.5-2.5V15',
  headphones: 'M3 17v-4a9 9 0 0 1 18 0v4M3 15h4v6H4a1 1 0 0 1-1-1zM21 15h-4v6h3a1 1 0 0 0 1-1z',
  // Erfolge / System
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
  target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM12 12.5a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1z',
  flame: 'M12 22c4 0 7-2.8 7-7 0-4.5-3.5-7-4.5-11-1.5 2-2 4-2 5.5C11 8 9.5 6.5 9 5c-2 2.5-4 6-4 10 0 4.2 3 7 7 7zM12 22c-1.7 0-3-1.3-3-3 0-2 1.5-3 3-5 1.5 2 3 3 3 5 0 1.7-1.3 3-3 3z',
  'check-badge': 'M12 2.5l2.4 1.8 3-.2.9 2.9 2.4 1.8-.9 2.9.9 2.9-2.4 1.8-.9 2.9-3-.2L12 21.5l-2.4-1.8-3 .2-.9-2.9-2.4-1.8.9-2.9-.9-2.9 2.4-1.8.9-2.9 3 .2zM8.5 12l2.5 2.5 4.5-5',
  'chevrons-up': 'M7 13l5-5 5 5M7 19l5-5 5 5M7 7l5-5 5 5',
  'calendar-check': 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4M9 15.5l2 2 4-4',
  crown: 'M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5zM5 19h14',
  gem: 'M6 3h12l4 6-10 12L2 9zM2 9h20M12 21L8 9l4-6 4 6z',
  cpu: 'M6 6h12v12H6zM9.5 9.5h5v5h-5zM9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4',
  shield: 'M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10zM8.5 12l2.5 2.5 4.5-5',
  trophy: 'M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1.5A3.5 3.5 0 0 0 7.5 11M17 6h3v1.5a3.5 3.5 0 0 1-3.5 3.5M12 14v3M8 21h8M9 21c0-2 1-4 3-4s3 2 3 4',
  star: 'M12 2.8l2.8 5.8 6.4.9-4.6 4.5 1.1 6.3L12 17.3l-5.7 3 1.1-6.3-4.6-4.5 6.4-.9z',
  home: 'M3 11l9-7.5 9 7.5M5.5 9v11.5h13V9M10 20.5v-6h4v6',
  chart: 'M4 20V10M10 20V4M16 20v-8M21 20H3',
  award: 'M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8.5 13.8L7 22l5-3 5 3-1.5-8.2',
  layers: 'M12 2.5l9.5 5-9.5 5-9.5-5zM2.5 12l9.5 5 9.5-5M2.5 16.5l9.5 5 9.5-5',
  gear: 'M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4zM19.4 13.5l1.6 1.2-1.9 3.3-1.9-.7a7.4 7.4 0 0 1-2.2 1.3L14.7 21h-3.8l-.3-2.4a7.4 7.4 0 0 1-2.2-1.3l-1.9.7-1.9-3.3 1.6-1.2a7.6 7.6 0 0 1 0-3l-1.6-1.2L6.5 6l1.9.7a7.4 7.4 0 0 1 2.2-1.3L10.9 3h3.8l.3 2.4c.8.3 1.6.8 2.2 1.3l1.9-.7L21 9.3l-1.6 1.2a7.6 7.6 0 0 1 0 3z',
  plus: 'M12 5v14M5 12h14',
  edit: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
  trash: 'M4 7h16M10 11v6M14 11v6M5.5 7l1 13h11l1-13M9 7V4h6v3',
  pause: 'M8 5v14M16 5v14',
  play: 'M7 4.5v15l12-7.5z',
  x: 'M6 6l12 12M18 6L6 18',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  'chevron-down': 'M6 9l6 6 6-6',
  'chevron-up': 'M6 15l6-6 6 6',
  'chevron-right': 'M9 6l6 6-6 6',
  'arrow-up': 'M12 19V5M6 11l6-6 6 6',
  'arrow-down': 'M12 5v14M6 13l6 6 6-6',
  volume: 'M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11',
  'volume-x': 'M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16.5 9.5l5 5M21.5 9.5l-5 5',
  user: 'M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5',
  download: 'M12 4v11M7 10l5 5 5-5M4 20h16',
  upload: 'M12 15V4M7 9l5-5 5 5M4 20h16',
  refresh: 'M4 12a8 8 0 0 1 13.7-5.7L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 0 1-13.7 5.7L4 15.5M4 20v-4.5h4.5',
  repeat: 'M17 2.5l3 3-3 3M4 11.5v-2a4 4 0 0 1 4-4h12M7 21.5l-3-3 3-3M20 12.5v2a4 4 0 0 1-4 4H4',
  list: 'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01',
  motion: 'M3 12h4l2-6 4 12 2-6h6',
}

/** Icons, die für Aufgaben auswählbar sind. */
export const TASK_ICONS = [
  'bed', 'broom', 'droplet', 'utensils', 'backpack', 'grain', 'egg', 'book', 'sparkles', 'door',
  'lock', 'shirt', 'tooth', 'moon', 'sun', 'dumbbell', 'run', 'gamepad', 'music', 'headphones',
  'paw', 'leaf', 'plant', 'heart', 'pencil', 'calculator', 'phone', 'bin', 'cart', 'clock',
  'bolt', 'target', 'star', 'rocket', 'mountain', 'trophy',
]

export const AVATAR_ICONS = ['mountain', 'rocket', 'bolt', 'flame', 'gamepad', 'headphones', 'star', 'crown', 'shield', 'gem', 'paw', 'run']

interface Props {
  name: string
  size?: number
  stroke?: number
  className?: string
  style?: CSSProperties
  fill?: string
}

export function Icon({ name, size = 22, stroke = 1.8, className, style, fill = 'none' }: Props) {
  const d = P[name] ?? P.star
  return (
    <svg
      className={className}
      style={style}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill}
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  )
}
