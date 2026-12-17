import { zoneMidnight, zoneParts, zoneWallTime } from './zone.ts'

export function localTime(iso: string | undefined): string {
  if (!iso) return '-'
  const parts = zoneParts(new Date(iso))
  return `${parts.day}/${parts.month}/${parts.year} ${parts.hour}:${parts.minute}`
}

export function parseWhen(input: string, now: Date = new Date()): string {
  const s = input.trim()
  const ago = s.match(/^(\d+)\s*([dhw])$/i)
  if (ago) {
    const unit = { d: 86_400_000, h: 3_600_000, w: 604_800_000 }[ago[2]!.toLowerCase() as 'd' | 'h' | 'w']
    return new Date(now.getTime() - Number(ago[1]) * unit).toISOString()
  }
  const unreadable = new Error(`Can't read the date "${input}". Use 7d, 12h, 2w, 13/11/2026, 2026-11-13, 2026-11-13T10:00 (local) or an ISO timestamp with an offset.`)
  const dmy = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)
  const ymd = s.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  const parts = dmy ? [dmy[3]!, dmy[2]!, dmy[1]!] : ymd ? [ymd[1]!, ymd[2]!, ymd[3]!] : null
  if (parts) {
    const [y, m, d] = parts.map(Number) as [number, number, number]
    const check = new Date(Date.UTC(y, m - 1, d))
    if (check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) throw unreadable
    return zoneMidnight(y, m, d).toISOString()
  }
  const local = s.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/)
  if (local) {
    const [y, mo, d, h, mi, sec] = local.slice(1).map((n) => Number(n ?? 0)) as [number, number, number, number, number, number]
    const check = new Date(Date.UTC(y, mo - 1, d))
    if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== d || h > 23 || mi > 59 || sec > 59) throw unreadable
    return zoneWallTime(y, mo, d, h, mi, sec).toISOString()
  }
  if (!/^\d{4}-\d{2}-\d{2}T.+(Z|[+-]\d{2}:?\d{2})$/i.test(s)) throw unreadable
  const d = new Date(s)
  if (Number.isNaN(d.getTime())) throw unreadable
  return d.toISOString()
}

export function terms(text: string): string[] {
  const out: string[] = []
  for (const m of text.matchAll(/"([^"]+)"|(\S+)/g)) out.push((m[1] ?? m[2]!).toLowerCase())
  return out
}

export function matchesAll(haystack: string, needles: string[]): boolean {
  const h = haystack.toLowerCase()
  return needles.every((n) => h.includes(n))
}

export function count(n: number, noun: string): string {
  return `${n} ${noun}${n === 1 ? '' : 's'}`
}

export interface PreviewSpace {
  spaceType?: string
  membershipCount?: { joinedDirectHumanUserCount?: number }
}

function audience(space: PreviewSpace): string {
  if (space.spaceType === 'DIRECT_MESSAGE') return 'DM'
  const people = space.membershipCount?.joinedDirectHumanUserCount
  const kind = space.spaceType === 'GROUP_CHAT' ? 'group chat' : 'space'
  return people ? `${kind}, ${count(people, 'person').replace('persons', 'people')}` : kind
}

export function fileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function sendPreview(p: {
  to: string
  space: PreviewSpace
  thread: boolean
  threadStart?: string
  body: string
  last: { who: string; at?: string } | null
  files?: { name: string; bytes: number }[]
}): string {
  const files = p.files ?? []
  const size = p.body ? `${count(p.body.split('\n').length, 'line')}, ${count(p.body.length, 'char')}.` : 'No text.'
  const attached = files.length ? ` With ${count(files.length, 'file')}: ${files.map((f) => `${f.name} (${fileSize(f.bytes)})`).join(', ')}.` : ''
  const thread = p.threadStart ? `, as a reply in the thread under ${p.threadStart}` : ', as a reply in a thread'
  const where = p.thread ? thread : p.space.spaceType === 'SPACE' ? ', as a new top-level message' : ''
  return `Send as you to ${p.to} [${audience(p.space)}]${where}. ${size}${attached}${p.last ? ` Last message there: ${p.last.who}, ${localTime(p.last.at)}.` : ''}`
}

export interface Attachment {
  name?: string
  contentName?: string
  contentType?: string
  source?: 'UPLOADED_CONTENT' | 'DRIVE_FILE' | string
  attachmentDataRef?: { resourceName?: string }
  driveDataRef?: { driveFileId?: string }
}

export function safeFileName(name: string | undefined, index: number): string {
  const base = (name ?? '').split(/[\\/]/).pop() ?? ''
  const cleaned = base.replace(/[\x00-\x1f<>:"|?*]/g, '_').replace(/^\.+/, '').trim()
  return cleaned || `attachment-${index + 1}`
}

export interface ChatMessage {
  name?: string
  createTime?: string
  lastUpdateTime?: string
  text?: string
  sender?: { name?: string; displayName?: string; type?: string }
  thread?: { name?: string }
  threadReply?: boolean
  attachment?: Attachment[]
  quotedMessageMetadata?: { name?: string; quotedMessageSnapshot?: { text?: string; attachments?: Attachment[] } }
  deletionMetadata?: unknown
  cardsV2?: { card?: { header?: { title?: string } } }[]
}

const QUOTE_SNIPPET_CHARS = 60

function quotedWords(raw: string | undefined, attachments: Attachment[] | undefined): string {
  const text = (raw ?? '').replace(/\s+/g, ' ').trim()
  if (text) return `"${text.length > QUOTE_SNIPPET_CHARS ? `${text.slice(0, QUOTE_SNIPPET_CHARS)}…` : text}"`
  const files = (attachments ?? []).map((a) => a.contentName).filter(Boolean)
  return files.length ? `files: ${files.join(', ')}` : ''
}

export function quoteLabel(m: ChatMessage, who: string): string {
  const edited = m.lastUpdateTime ? `, edited ${localTime(m.lastUpdateTime)}` : ''
  return `${who}, ${localTime(m.createTime)}${edited}: ${quotedWords(m.text, m.attachment) || '(no text)'}`
}

function quoteNote(q: NonNullable<ChatMessage['quotedMessageMetadata']>): string {
  const snippet = quotedWords(q.quotedMessageSnapshot?.text, q.quotedMessageSnapshot?.attachments)
  return ` (quoting ${[snippet, q.name].filter(Boolean).join(' · ') || 'an earlier message'})`
}

function body(m: ChatMessage, hasFiles: boolean): string {
  if (m.deletionMetadata) return '(deleted)'
  const text = (m.text ?? '').trim()
  if (text) return text
  const card = m.cardsV2?.[0]?.card?.header?.title
  if (m.cardsV2?.length) return card ? `(card: ${card})` : '(card message)'
  return hasFiles ? '' : '(no text)'
}

export function messageLine(m: ChatMessage, who: string): string {
  const files = (m.attachment ?? []).map((a) => a.contentName).filter(Boolean)
  const head = `[${localTime(m.createTime)}] ${who}${m.threadReply ? ' (in thread)' : ''}${m.quotedMessageMetadata ? quoteNote(m.quotedMessageMetadata) : ''}: ${body(m, files.length > 0)}`
  const tail = [files.length ? `files: ${files.join(', ')}` : '', m.name ? `message: ${m.name}` : '', `thread: ${m.thread?.name ?? '-'}`]
    .filter(Boolean)
    .join(' · ')
  return `${head}\n    ${tail}`
}

export async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length)
  let next = 0
  const worker = async () => {
    while (next < items.length) {
      const i = next++
      out[i] = await fn(items[i]!)
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker))
  return out
}
