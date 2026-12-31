import { describe, mediaPart, packRaw, quoteOf, seconds } from './format.ts'
import type { MessageRow, Store } from './store.ts'

type Loose = Record<string, any>
type Resolve = (jid: string) => string

const SKIPPED_CHATS = ['status@broadcast']
const REVOKE_STUB = 1
const CIPHERTEXT_STUB = 2
export const UNREADABLE = { kind: 'unreadable', body: '[message not received on this device: read it on the phone]' }

export function isUnreadableStub(msg: Loose): boolean {
  return Number(msg?.messageStubType) === CIPHERTEXT_STUB && !msg?.message && msg?.category !== 'peer'
}

export const DELETED = { kind: 'deleted', body: '[deleted a message before this device read it]' }

export function isDeletedStub(msg: Loose): boolean {
  return Number(msg?.messageStubType) === REVOKE_STUB && !msg?.message
}

function pick(primary: string | undefined, alternate: string | undefined, resolve: Resolve): string {
  if (primary?.endsWith('@lid') && alternate && !alternate.endsWith('@lid')) return alternate
  return resolve(primary ?? alternate ?? '')
}

const senderOf = (key: Loose, chat: string, resolve: Resolve): string => (key.fromMe ? 'me' : pick(key.participant, key.participantAlt, resolve) || chat)

const canonicalOf =
  (store: Store): Resolve =>
  (jid) =>
    store.canonical(jid)

export function rowFromMessage(msg: Loose, resolve: Resolve = (jid) => jid): MessageRow | null {
  const key = msg.key
  if (!key?.id || !key.remoteJid) return null
  const chat = pick(key.remoteJid, key.remoteJidAlt, resolve)
  if (!chat || SKIPPED_CHATS.includes(chat) || chat.endsWith('@newsletter')) return null
  const deleted = isDeletedStub(msg)
  const content = describe(msg.message) ?? (deleted ? DELETED : isUnreadableStub(msg) ? UNREADABLE : null)
  const media = mediaPart(msg.message)
  if (!content || (deleted && !seconds(msg.messageTimestamp))) return null
  const fromMe = Boolean(key.fromMe)
  const sender = senderOf(key, chat, resolve)
  return {
    chat,
    id: String(key.id),
    ts: seconds(msg.messageTimestamp),
    fromMe,
    sender,
    senderName: fromMe || deleted ? '' : String(msg.pushName ?? ''),
    body: content.body,
    kind: content.kind,
    raw: media ? packRaw(media) : null,
    quote: quoteOf(msg.message),
    edited: Boolean(msg.message?.editedMessage),
  }
}

export function ingestMappings(store: Store, mappings: Loose[] | undefined): void {
  for (const m of mappings ?? []) {
    const lid = m?.lid
    const pn = m?.pn
    if (typeof lid === 'string' && typeof pn === 'string' && lid.endsWith('@lid') && pn.endsWith('@s.whatsapp.net')) store.upsertAlias(lid, pn)
  }
}

function learnAlias(store: Store, key: Loose | undefined): void {
  const lid = key?.remoteJid
  const pn = key?.remoteJidAlt
  if (typeof lid === 'string' && typeof pn === 'string' && store.canonical(lid) === lid) store.upsertAlias(lid, pn)
}

export function ingestMessages(store: Store, messages: Loose[]): number {
  let added = 0
  const resolve = canonicalOf(store)
  store.db.transaction(() => {
    for (const msg of messages) {
      try {
        learnAlias(store, msg.key)
        const row = rowFromMessage(msg, resolve)
        if (row && store.addMessage(row)) added++
        else if (row?.kind === DELETED.kind) store.markDeleted({ chat: row.chat, id: row.id, by: row.sender })
      } catch (err) {
        console.error(`whatsapp: skipped one message: ${(err as Error).message}`)
      }
    }
  })()
  return added
}

export function ingestEdits(store: Store, updates: Loose[]): number {
  let edits = 0
  const resolve = canonicalOf(store)
  store.db.transaction(() => {
    for (const { key, update } of updates) {
      const content = update?.message?.editedMessage ? describe(update.message) : null
      if (!content || !key?.id || !key.remoteJid) continue
      const chat = pick(key.remoteJid, key.remoteJidAlt, resolve)
      const sender = !key.fromMe && key.participant ? pick(key.participant, key.participantAlt, resolve) : null
      if (store.applyEdit({ chat, id: String(key.id), fromMe: Boolean(key.fromMe), sender, ...content })) edits++
    }
  })()
  return edits
}

export function ingestDeletes(store: Store, updates: Loose[]): number {
  let deletes = 0
  const resolve = canonicalOf(store)
  store.db.transaction(() => {
    for (const { key, update } of updates) {
      if (!isDeletedStub(update) || !key?.id || !key.remoteJid) continue
      learnAlias(store, key)
      const chat = pick(key.remoteJid, key.remoteJidAlt, resolve)
      const by = senderOf(key, chat, resolve)
      if (store.markDeleted({ chat, id: String(key.id), by })) deletes++
    }
  })()
  return deletes
}

export function ingestChats(store: Store, chats: Loose[]): void {
  const resolve = canonicalOf(store)
  store.db.transaction(() => {
    for (const chat of chats) {
      if (!chat?.id || SKIPPED_CHATS.includes(chat.id)) continue
      const jid = pick(chat.id, chat.pnJid, resolve)
      store.upsertChat(jid, chat.name ?? chat.subject, seconds(chat.conversationTimestamp))
    }
  })()
}

export function ingestContacts(store: Store, contacts: Loose[]): void {
  const resolve = canonicalOf(store)
  store.db.transaction(() => {
    for (const contact of contacts) {
      if (!contact?.id) continue
      if (contact.lid && contact.phoneNumber) store.upsertAlias(contact.lid, contact.phoneNumber)
      const jid = pick(contact.id, contact.phoneNumber, resolve)
      store.upsertContact(jid, contact.name, contact.notify)
    }
  })()
}
