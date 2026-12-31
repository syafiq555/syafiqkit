import { flatten, localTime, phoneOf } from './format.ts'
import type { MessageRow, Store } from './store.ts'

const EXCERPT = 80
const LOOKBACK = 1000
const WORD = '[\\p{L}\\p{N}_]'

const tagPattern = (names: string[]): RegExp => {
  const escaped = [...names].sort((a, b) => b.length - a.length).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  return new RegExp(`(?<!${WORD})@(${escaped.join('|')})(?!${WORD})`, 'giu')
}

export const taggingLine = (store: Store, mentions: Mention[]): string => mentions.map((m) => `@${m.name} = ${store.labelOf(m.jid)} (${m.jid.endsWith('@lid') ? `tagged by WhatsApp id ${m.jid.split('@')[0]}, no phone number shown` : phoneOf(m.jid)})`).join(', ')

export interface Mention {
  name: string
  jid: string
}

export interface Quoted {
  id: string
  fromMe: boolean
  sender: string
  body: string
}

export interface Reply {
  quoted?: Quoted
  mentions?: Mention[]
}

export interface GroupMember {
  id: string
  lid?: string
  phoneNumber?: string
}

export const clip = (body: string): string => flatten(body).slice(0, EXCERPT).trim()

export const quotingLine = (store: Store, row: MessageRow): string => `[${localTime(row.ts)}] ${store.speaker(row)}: ${clip(row.body)}`

export function findQuoted(store: Store, chat: string, quote: string): { row: MessageRow } | { error: string } {
  const wantedId = quote.trim()
  const needle = wantedId.toLowerCase()
  if (!needle) return { error: 'quote is empty.' }
  const stored = store.messages({ chat, limit: LOOKBACK })
  if (stored.some((m) => m.deleted && m.id === wantedId)) return { error: 'that message was deleted, so it cannot be quoted.' }
  const rows = stored.filter((m) => !m.deleted)
  const byId = rows.find((m) => m.id === wantedId)
  if (byId) return { row: byId }
  const hits = rows.filter((m) => flatten(m.body).toLowerCase().includes(needle))
  if (hits.length === 1) return { row: hits[0]! }
  if (!hits.length) return { error: `no stored message here contains "${quote}". Pass words copied from it.` }
  return { error: `${hits.length} messages contain "${quote}"; pass more of its words, or the id of one:\n${hits.slice(-5).map((m) => `${m.id} ${quotingLine(store, m)}`).join('\n')}` }
}

export function findMentions(store: Store, chat: string, names: string[], body: string): { mentions: Mention[] } | { error: string } {
  if (!chat.endsWith('@g.us')) return { error: 'mentions work only in a group.' }
  const senders = [...new Set(store.messages({ chat, limit: LOOKBACK }).filter((m) => !m.fromMe).map((m) => m.sender))]
  const labelled = senders.map((jid) => ({ jid, label: store.labelOf(jid).toLowerCase() }))
  const mentions: Mention[] = []
  for (const raw of names) {
    const name = raw.replace(/^@/, '').trim()
    const needle = name.toLowerCase()
    const byId = labelled.filter((s) => digitsOf(s.jid) === name)
    const exact = byId.length ? byId : labelled.filter((s) => s.label === needle || phoneOf(s.jid) === name)
    const found = exact.length ? exact : labelled.filter((s) => s.label.split(/\s+/).includes(needle))
    if (found.length > 1) return { error: `"${name}" matches ${found.length} people who have spoken here: ${found.map((s) => `${store.labelOf(s.jid)} (id ${digitsOf(s.jid)})`).join(', ')}. Pass one id as the mention and write @ followed by that id in the text.` }
    if (!found.length) return { error: `"${name}" matches 0 people who have spoken here. Known: ${senders.map((jid) => store.labelOf(jid)).join(', ') || 'nobody'}. Someone who has not spoken cannot be tagged: send without the tag and tell the user it will not notify them.` }
    if (!body.match(tagPattern([name]))) return { error: `the text has no "@${name}" for that mention.` }
    mentions.push({ name, jid: found[0]!.jid })
  }
  return { mentions }
}

const bare = (jid: string): string => jid.replace(/:\d+@/, '@')

const digitsOf = (jid: string): string => bare(jid).split('@')[0]!


export function addressedId(jid: string, aliases: string[], members: GroupMember[]): string | null {
  const wanted = new Set([jid, ...aliases].map(bare))
  const member = members.find((p) => [p.id, p.lid, p.phoneNumber].some((v) => v && wanted.has(bare(v))))
  return member ? bare(member.id) : null
}

export function applyReply(chat: string, content: Record<string, unknown>, reply: Reply, idOf: (jid: string) => string | null): { content: Record<string, unknown>; quoted?: Record<string, unknown> } | { error: string } {
  const out = { ...content }
  const field = typeof out.text === 'string' ? 'text' : 'caption'
  const ids = new Map<string, string>()
  for (const { name, jid } of reply.mentions ?? []) {
    const id = idOf(jid)
    if (!id) return { error: `${name} is not a member of this group any more.` }
    ids.set(name.toLowerCase(), id)
  }
  if (ids.size) {
    out[field] = String(out[field]).replace(tagPattern(reply.mentions!.map((m) => m.name)), (whole, name: string) => {
      const id = ids.get(name.toLowerCase())
      return id ? `@${id.split('@')[0]}` : whole
    })
    out.mentions = [...ids.values()]
  }
  const q = reply.quoted
  if (!q) return { content: out }
  const participant = chat.endsWith('@g.us') && !q.fromMe ? (idOf(q.sender) ?? q.sender) : undefined
  return { content: out, quoted: { key: { remoteJid: chat, id: q.id, fromMe: q.fromMe, participant }, message: { conversation: q.body } } }
}
