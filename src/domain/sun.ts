import { parseKey } from './dates'

// Sonnenuntergang nach der NOAA-Näherung (auf wenige Minuten genau).
export function sunset(key: string, lat: number, lon: number): Date | null {
  const d = parseKey(key)
  const start = new Date(d.getFullYear(), 0, 0)
  const N = Math.round((d.getTime() - start.getTime()) / 86400000)
  const rad = Math.PI / 180
  const g = ((2 * Math.PI) / 365) * (N - 1)
  const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g))
  const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g)
  const cosH = (Math.cos(90.833 * rad) - Math.sin(lat * rad) * Math.sin(decl)) / (Math.cos(lat * rad) * Math.cos(decl))
  if (cosH < -1 || cosH > 1) return null
  const ha = Math.acos(cosH) / rad
  const utcMin = 720 - 4 * (lon - ha) - eq
  const out = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0))
  out.setUTCMinutes(Math.round(utcMin))
  return out
}

export function sunsetLabel(key: string, lat: number, lon: number): string {
  const s = sunset(key, lat, lon)
  return s ? s.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) : ''
}
