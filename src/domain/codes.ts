import type { KidId } from './types'

// Familien-Codes: kleine Nachrichten zwischen den Handys, verschickt per WhatsApp.
// Ein Code ist "LEVELUP:" + Base64url(JSON). Kein Server nötig.

export type CodeMsg =
  | { t: 'swap'; id: string; d: string; to: KidId; at: number }
  | { t: 'fix'; id: string; d: string; kid: KidId; task: string; title: string; note: string; at: number }
  | { t: 'plan'; id: string; s: string; f: KidId; lat: number; lon: number; at: number }

const PREFIX = 'LEVELUP:'

export function codeId(): string {
  return Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4)
}

export function encodeCode(m: CodeMsg): string {
  const bytes = new TextEncoder().encode(JSON.stringify(m))
  let bin = ''
  bytes.forEach((b) => (bin += String.fromCharCode(b)))
  return PREFIX + btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

/** Findet den Code auch mitten in einer weitergeleiteten Nachricht. */
export function decodeCode(text: string): CodeMsg | null {
  const m = text.match(/LEVELUP:([A-Za-z0-9_-]+)/)
  if (!m) return null
  try {
    const b64 = m[1].replace(/-/g, '+').replace(/_/g, '/')
    const bin = atob(b64 + '==='.slice((b64.length + 3) % 4))
    const json = new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)))
    const o = JSON.parse(json) as CodeMsg
    if (!o || typeof o !== 'object' || typeof o.id !== 'string') return null
    if (o.t === 'swap' && /^\d{4}-\d{2}-\d{2}$/.test(o.d) && (o.to === 'elias' || o.to === 'melena')) return o
    if (o.t === 'fix' && typeof o.task === 'string' && (o.kid === 'elias' || o.kid === 'melena')) return o
    if (o.t === 'plan' && /^\d{4}-\d{2}-\d{2}$/.test(o.s) && (o.f === 'elias' || o.f === 'melena')) return o
    return null
  } catch {
    return null
  }
}
