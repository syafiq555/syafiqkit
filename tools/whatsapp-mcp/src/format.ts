type Msg = Record<string, any> | null | undefined

export const ON_DEMAND_HISTORY = 6

const WRAPPERS = ['ephemeralMessage', 'viewOnceMessage', 'viewOnceMessageV2', 'documentWithCaptionMessage', 'editedMessage']
const MEDIA: [key: string, label: string, caption: string][] = [
  ['imageMessage', 'image', 'caption'],
  ['videoMessage', 'video', 'caption'],
  ['ptvMessage', 'video note', ''],
  ['documentMessage', 'document', 'fileName'],
  ['audioMessage', 'voice note', ''],
  ['stickerMessage', 'sticker', ''],
  ['contactMessage', 'contact', 'displayName'],
  ['locationMessage', 'location', 'name'],
  ['liveLocationMessage', 'live location', 'caption'],
  ['pollCreationMessage', 'poll', 'name'],
  ['pollCreationMessageV3', 'poll', 'name'],
]

export function unwrap(message: Msg): Msg {
  let current = message
  for (let depth = 0; depth < 5 && current; depth++) {
    const inner = WRAPPERS.map((key) => current?.[key]?.message).find(Boolean)
    if (!inner) break
    current = inner
  }
  return current
}

export function describe(message: Msg): { kind: string; body: string } | null {
  const m = unwrap(message)
  if (!m) return null
  if (typeof m.conversation === 'string' && m.conversation) return { kind: 'text', body: m.conversation }
  if (typeof m.extendedTextMessage?.text === 'string' && m.extendedTextMessage.text) {
    return { kind: 'text', body: m.extendedTextMessage.text }
  }
  for (const [key, label, caption] of MEDIA) {
    const part = m[key]
    if (!part) continue
    const text = caption && typeof part[caption] === 'string' ? part[caption] : ''
    return { kind: label, body: text ? `[${label}] ${text}` : `[${label}]` }
  }
  const unknown = Object.keys(m).find((key) => key.endsWith('Message') && !SILENT.includes(key))
  return unknown ? { kind: 'unsupported', body: `[unsupported message: ${unknown}]` } : null
}

const SILENT = ['protocolMessage', 'reactionMessage', 'senderKeyDistributionMessage', 'pollUpdateMessage', 'keepInChatMessage', 'encReactionMessage', 'messageHistoryBundle', 'pinInChatMessage', 'callLogMesssage', 'bcallMessage', 'deviceSentMessage', 'requestPhoneNumberMessage']

const QUOTE_CHARS = 100

export function quoteOf(message: Msg): string | null {
  const m = unwrap(message)
  if (!m) return null
  for (const part of Object.values(m)) {
    const info = (part as Record<string, any> | null)?.contextInfo
    if (!info?.quotedMessage) continue
    const quoted = describe(info.quotedMessage)
    if (!quoted) return null
    return JSON.stringify({ sender: typeof info.participant === 'string' ? info.participant : '', text: quoted.body.replace(LINE_BREAKS, ' ').slice(0, QUOTE_CHARS), id: typeof info.stanzaId === 'string' ? info.stanzaId : undefined })
  }
  return null
}

export function seconds(value: unknown): number {
  if (typeof value === 'number') return value
  if (value && typeof (value as { toNumber?: unknown }).toNumber === 'function') return (value as { toNumber(): number }).toNumber()
  return Number(value) || 0
}

export function zone(): string {
  return process.env.SYAFIQKIT_TZ || Intl.DateTimeFormat().resolvedOptions().timeZone
}

function parts(ms: number): Record<string, number> {
  const out: Record<string, number> = {}
  const format = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone(),
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
  for (const p of format.formatToParts(new Date(ms))) if (p.type !== 'literal') out[p.type] = Number(p.value)
  return out
}

function offsetMs(ms: number): number {
  const p = parts(ms)
  return Date.UTC(p.year!, p.month! - 1, p.day!, p.hour!, p.minute!, p.second!) - Math.floor(ms / 1000) * 1000
}

const two = (n: number): string => String(n).padStart(2, '0')

export function localTime(sec: number): string {
  const p = parts(sec * 1000)
  return `${two(p.day!)}/${two(p.month!)}/${p.year} ${two(p.hour!)}:${two(p.minute!)}`
}

function wallTime(year: number, month: number, day: number, hour = 0, minute = 0, second = 0): number {
  const guess = Date.UTC(year, month - 1, day, hour, minute, second)
  const first = guess - offsetMs(guess)
  return Math.floor((guess - offsetMs(first)) / 1000)
}

function midnight(year: number, month: number, day: number): number {
  return wallTime(year, month, day)
}

const UNITS: Record<string, number> = { h: 3600, d: 86400, w: 604800 }

function calendarDay(year: number, month: number, day: number, endOfDay: boolean): number | null {
  const probe = new Date(Date.UTC(year, month - 1, day))
  if (probe.getUTCFullYear() !== year || probe.getUTCMonth() !== month - 1 || probe.getUTCDate() !== day) return null
  return midnight(year, month, day + (endOfDay ? 1 : 0))
}

export function parseWhen(text: string, nowSec = Math.floor(Date.now() / 1000), endOfDay = false): number | null {
  const value = text.trim()
  const relative = /^(\d+)([hdw])$/i.exec(value)
  if (relative) return nowSec - Number(relative[1]) * UNITS[relative[2]!.toLowerCase()]!
  const dmy = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value)
  if (dmy) return calendarDay(Number(dmy[3]), Number(dmy[2]), Number(dmy[1]), endOfDay)
  const ymd = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (ymd) return calendarDay(Number(ymd[1]), Number(ymd[2]), Number(ymd[3]), endOfDay)
  const local = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value)
  if (local) {
    const [y, mo, d, h, mi, s] = local.slice(1).map((n) => Number(n ?? 0)) as [number, number, number, number, number, number]
    if (calendarDay(y, mo, d, false) === null || h > 23 || mi > 59 || s > 59) return null
    return wallTime(y, mo, d, h, mi, s)
  }
  const iso = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/.test(value) ? Date.parse(value) : Number.NaN
  return Number.isNaN(iso) ? null : Math.floor(iso / 1000)
}

export function terms(text: string): string[] {
  return Array.from(text.matchAll(/"([^"]*)"|(\S+)/g), (m) => (m[1] ?? m[2] ?? '').replace(/"/g, '').trim().toLowerCase()).filter(Boolean)
}

const LINE_BREAKS = /[\u0000-\u001f\u007f-\u009f\u2028\u2029]+/g

export function flatten(text: string): string {
  return text.replace(LINE_BREAKS, ' / ').trim()
}

export function cleanLabel(text: string): string {
  return text.replace(LINE_BREAKS, ' ').trim().slice(0, 80)
}

export function phoneOf(jid: string): string {
  const user = jid.split('@')[0] ?? jid
  return /^\d{6,}$/.test(user) ? `+${user}` : user
}

export function chatKind(jid: string): 'group' | 'dm' | 'other' {
  if (jid.endsWith('@g.us')) return 'group'
  if (jid.endsWith('@s.whatsapp.net') || jid.endsWith('@lid')) return 'dm'
  return 'other'
}

const DOWNLOADABLE = ['imageMessage', 'videoMessage', 'ptvMessage', 'documentMessage', 'audioMessage', 'stickerMessage']

export function mediaPart(message: Msg): Record<string, unknown> | null {
  const m = unwrap(message)
  for (const key of DOWNLOADABLE) if (m?.[key]) return { [key]: m[key] }
  return null
}

export function packRaw(value: unknown): string {
  return JSON.stringify(value, function (this: Record<string, unknown>, key: string, v: unknown) {
    const original = this[key]
    return original instanceof Uint8Array ? { __b64: Buffer.from(original).toString('base64') } : v
  })
}

export function unpackRaw(text: string): Record<string, any> {
  return JSON.parse(text, (_key, v) => (v && typeof v === 'object' && typeof v.__b64 === 'string' ? Buffer.from(v.__b64, 'base64') : v))
}

const EXTENSIONS: Record<string, string> = { 'audio/ogg': 'ogg', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'video/mp4': 'mp4', 'application/pdf': 'pdf' }

export function extensionFor(mime: string | undefined, fileName: string | undefined): string {
  const named = /\.([a-z0-9]{1,5})$/i.exec(fileName ?? '')?.[1]
  if (named) return named.toLowerCase()
  const base = (mime ?? '').split(';')[0]!.trim().toLowerCase()
  return EXTENSIONS[base] ?? 'bin'
}
