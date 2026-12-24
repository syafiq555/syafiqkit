import { existsSync } from 'node:fs'
import { type AttachedFile, contentOf } from './attach.ts'
import { ON_DEMAND_HISTORY } from './format.ts'
import { LockHeldError, releaseLock, takeLock } from './lock.ts'
import { type GroupMember, type Reply, addressedId, applyReply } from './reply.ts'
import { authDir, retentionDays } from './paths.ts'
import { Store, readerStore } from './store.ts'

export const SELF = 'self'
const FETCH_GRACE_SECONDS = 86400
const MIN_GAP_SECONDS = 120
const CAP_MS = 40000
const QUIET_MS = 3000
const RESEND_WAIT_MS = 15000
const SEND_SETTLE_MS = 5000

export interface SyncResult {
  ok: boolean
  detail: string
  held?: boolean
}

export type SendState = 'sent' | 'not-sent' | 'unsure'

export interface SendResult {
  state: SendState
  detail: string
}

const NOT_LINKED: SyncResult = { ok: false, detail: 'not linked: run whatsapp-mcp auth' }

function linked(): boolean {
  return existsSync(`${authDir()}/creds.json`)
}

let connectionQueue: Promise<unknown> = Promise.resolve()

function withConnection(run: (store: Store, controller: AbortController) => Promise<SyncResult>): Promise<SyncResult> {
  const turn = connectionQueue.then(() => connectOnce(run))
  connectionQueue = turn.catch(() => undefined)
  return turn
}

async function connectOnce(run: (store: Store, controller: AbortController) => Promise<SyncResult>): Promise<SyncResult> {
  if (!linked()) return NOT_LINKED
  try {
    takeLock()
  } catch (err) {
    if (err instanceof LockHeldError) return { ok: true, held: true, detail: err.message }
    return { ok: false, detail: (err as Error).message }
  }
  let store: Store | undefined
  const controller = new AbortController()
  const cap = setTimeout(() => controller.abort(), CAP_MS)
  try {
    store = new Store()
    const now = Math.floor(Date.now() / 1000)
    if (now - Number(store.getMeta('fetch_at') ?? 0) > FETCH_GRACE_SECONDS) {
      try {
        store.prune(now - retentionDays() * 86400)
      } catch (err) {
        console.error(`whatsapp: retention sweep failed: ${(err as Error).message}`)
      }
    }
    return await run(store, controller)
  } finally {
    clearTimeout(cap)
    store?.close()
    releaseLock()
  }
}

export function syncNow(log: (line: string) => void = () => {}): Promise<SyncResult> {
  return withConnection(async (store, controller) => {
    const { runListener } = await import('./listener.ts')
    let quiet: ReturnType<typeof setTimeout> | undefined
    let caughtUp = false
    let waitMs = QUIET_MS
    const settle = (): void => {
      if (!caughtUp) return
      clearTimeout(quiet)
      quiet = setTimeout(() => controller.abort(), waitMs)
    }
    try {
      const reason = await runListener({
        store,
        signal: controller.signal,
        historyMessages: 'on-demand',
        log,
        onCaughtUp: () => {
          caughtUp = true
          settle()
        },
        onUnreadable: () => {
          waitMs = RESEND_WAIT_MS
          settle()
        },
      })
      if (reason === 'logged-out' || reason === 'refused' || reason === 'replaced') return { ok: false, detail: `WhatsApp session ended (${reason}): run whatsapp-mcp auth again` }
      if (!caughtUp) return { ok: false, detail: `could not reach WhatsApp within ${CAP_MS / 1000}s` }
      store.setMeta('synced_at', String(Math.floor(Date.now() / 1000)))
      return { ok: true, detail: 'synced' }
    } finally {
      clearTimeout(quiet)
    }
  })
}

export function messageIdFor(...parts: string[]): string {
  return `3EB0${new Bun.CryptoHasher('sha256').update(parts.join('\u0000')).digest('hex').slice(0, 28).toUpperCase()}`
}

interface PayloadOptions {
  messageId?: string
  log?: (line: string) => void
  record?: (store: Store, sent: unknown) => void
  reply?: Reply
  verifyNumber?: boolean
}

type GroupReader = { groupMetadata: (jid: string) => Promise<{ participants: GroupMember[] }> }

async function prepareReply(sock: GroupReader, store: Store, to: string, content: Record<string, unknown>, reply: Reply): Promise<ReturnType<typeof applyReply>> {
  try {
    const members = to.endsWith('@g.us') ? (await sock.groupMetadata(to)).participants : []
    return applyReply(to, content, reply, (jid) => addressedId(jid, store.aliasesOf(jid), members))
  } catch (err) {
    return { error: `could not read the group members: ${(err as Error).message}` }
  }
}

export function failedSend(message: string, uploadError: string): SendResult {
  if (!message.startsWith('Media upload failed')) return { state: 'unsure', detail: `send failed: ${message}` }
  const why = uploadError ? ` (last upload error, ${uploadError})` : ''
  return { state: 'not-sent', detail: `WhatsApp's upload servers did not take the file, so nothing was sent${why}. Try again in a few minutes` }
}

async function sendPayload(target: string, content: Record<string, unknown>, { messageId, log = () => {}, record, reply, verifyNumber }: PayloadOptions = {}): Promise<SendResult> {
  let outcome: SendResult = { state: 'not-sent', detail: `could not reach WhatsApp within ${CAP_MS / 1000}s` }
  let attempted = false
  let uploadError = ''
  const ran = await withConnection(async (store, controller) => {
    const { runListener } = await import('./listener.ts')
    const { ingestMessages } = await import('./ingest.ts')
    const keep = record ?? ((db: Store, sent: unknown) => void ingestMessages(db, [sent as never]))
    const reason = await runListener({
      store,
      signal: controller.signal,
      historyMessages: 'on-demand',
      log,
      onUploadError: (why) => {
        uploadError = why
      },
      onSocket: async (sock) => {
        if (attempted) return
        attempted = true
        const to = target === SELF ? sock.user?.id?.replace(/:\d+@/, '@') : target
        if (!to) {
          attempted = false
          outcome = { state: 'not-sent', detail: 'could not tell which number is yours' }
          controller.abort()
          return
        }
        if (verifyNumber) {
          const answers = await sock.onWhatsApp(to).catch(() => null)
          if (answers?.[0]?.exists !== true) {
            outcome = { state: 'not-sent', detail: answers === null ? `could not check whether ${to.split('@')[0]} is on WhatsApp, so nothing was sent` : `${to.split('@')[0]} is not registered on WhatsApp, so nothing was sent` }
            controller.abort()
            return
          }
        }
        const prepared = reply?.quoted || reply?.mentions?.length ? await prepareReply(sock, store, to, content, reply) : { content, quoted: undefined }
        if (controller.signal.aborted) return
        if ('error' in prepared) {
          outcome = { state: 'not-sent', detail: prepared.error }
          controller.abort()
          return
        }
        const options = { ...(messageId ? { messageId } : {}), ...(prepared.quoted ? { quoted: prepared.quoted as never } : {}) }
        outcome = { state: 'unsure', detail: 'the send was started but WhatsApp did not confirm it' }
        sock
          .sendMessage(to, prepared.content as never, options)
          .then((sent) => {
            if (!sent?.key?.id) return
            outcome = { state: 'sent', detail: `handed to WhatsApp for ${to}, id ${sent.key.id}` }
            keep(store, sent)
          })
          .catch((err: Error) => {
            outcome = failedSend(err.message, uploadError)
          })
          .finally(() => setTimeout(() => controller.abort(), SEND_SETTLE_MS))
      },
    })
    return { ok: true, detail: reason }
  })
  if (ran.held || !ran.ok) return { state: 'not-sent', detail: ran.detail }
  return outcome
}

export function sendText(target: string, text: string, messageId?: string, reply?: Reply, log?: (line: string) => void, verifyNumber?: boolean): Promise<SendResult> {
  return sendPayload(target, { text }, { messageId, log, reply, verifyNumber })
}

export async function sendFile(target: string, file: AttachedFile, caption: string, messageId?: string, reply?: Reply, log?: (line: string) => void, verifyNumber?: boolean): Promise<SendResult> {
  return sendPayload(target, contentOf(file, caption), { messageId, log, reply, verifyNumber })
}

const ownKey = (chat: string, id: string) => ({ remoteJid: chat, fromMe: true, id })

export function editMessage(chat: string, id: string, text: string, log?: (line: string) => void): Promise<SendResult> {
  return sendPayload(chat, { text, edit: ownKey(chat, id) }, { log, record: (store) => store.rewriteBody(chat, id, text) })
}

export function deleteMessage(chat: string, id: string, log?: (line: string) => void): Promise<SendResult> {
  return sendPayload(chat, { delete: ownKey(chat, id) }, { log, record: (store) => store.removeMessage(chat, id) })
}

export function saveFailure(message: string, warnings: string[]): SendResult {
  const why = warnings.length ? ` (WhatsApp library said: ${warnings.slice(-3).join('; ')})` : ''
  const beforeSending = /not synchronized|App state key|app state key/.test(message)
  return { state: beforeSending ? 'not-sent' : 'unsure', detail: `save failed: ${message}${why}` }
}

export async function saveContact(jid: string, name: string, log: (line: string) => void = () => {}): Promise<SendResult> {
  let outcome: SendResult = { state: 'not-sent', detail: `could not reach WhatsApp within ${CAP_MS / 1000}s` }
  let attempted = false
  const warnings: string[] = []
  const ran = await withConnection(async (store, controller) => {
    const { runListener } = await import('./listener.ts')
    let sock: Parameters<NonNullable<Parameters<typeof runListener>[0]['onSocket']>>[0] | undefined
    let caughtUp = false
    let pending: ReturnType<typeof setTimeout> | undefined
    const save = (): void => {
      if (attempted || !sock || !caughtUp) return
      attempted = true
      pending = setTimeout(() => {
        const live = sock
        if (controller.signal.aborted || !live) return
        outcome = { state: 'unsure', detail: 'the save was started but WhatsApp did not confirm it' }
        const lid = store.aliasesOf(jid).find((alias) => alias.endsWith('@lid'))
        live
          .addOrEditContact(jid, { fullName: name, firstName: name.split(' ')[0], saveOnPrimaryAddressbook: true, ...(lid ? { lidJid: lid } : {}) } as never)
          .then(() => {
            outcome = { state: 'sent', detail: `${jid.split('@')[0]} saved as "${name}"` }
            try {
              store.renameContact(jid, name)
            } catch (err) {
              log(`could not rename locally: ${(err as Error).message}`)
            }
          })
          .catch((err: Error) => {
            outcome = saveFailure(err.message, warnings)
          })
          .finally(() => setTimeout(() => controller.abort(), SEND_SETTLE_MS))
      }, QUIET_MS)
    }
    const reason = await runListener({
      store,
      signal: controller.signal,
      historyMessages: 'on-demand',
      log,
      onWarning: (why) => {
        warnings.push(why)
      },
      onSocket: (live) => {
        sock = live
        save()
      },
      onCaughtUp: () => {
        caughtUp = true
        save()
      },
    })
    clearTimeout(pending)
    return { ok: true, detail: reason }
  })
  if (ran.held || !ran.ok) return { state: 'not-sent', detail: ran.detail }
  return outcome
}

export async function sendToSelf(text: string, log: (line: string) => void = () => {}): Promise<SyncResult> {
  const r = await sendText(SELF, text, undefined, undefined, log)
  return { ok: r.state === 'sent', detail: r.state === 'sent' ? `${r.detail}; confirm it on your phone` : r.detail }
}

const FETCH_WAIT_MS = 20000
const FETCH_SETTLE_MS = 1500
const FETCH_DELAY_MS = 4000
export const FETCH_MAX = 100

export interface FetchResult {
  ok: boolean
  added: number
  detail: string
}

export function fetchHistory(chat: string, count: number, log: (line: string) => void = () => {}, before?: string): Promise<FetchResult> {
  let added = 0
  return withConnection(async (store, controller) => {
    const anchor = before ? store.anchorAt(chat, before) : store.anchor(chat)
    if (!anchor && before) return { ok: false, detail: `no stored message with id ${before} in this chat to fetch before` }
    if (!anchor) return { ok: false, detail: 'this chat has no stored message to fetch before: WhatsApp needs one known message as the starting point' }
    const { runListener } = await import('./listener.ts')
    let requested = false
    let answered = false
    let timer: ReturnType<typeof setTimeout> | undefined
    const reason = await runListener({
      store,
      signal: controller.signal,
      historyMessages: 'on-demand',
      log,
      onHistory: (n, syncType) => {
        if (!requested || syncType !== ON_DEMAND_HISTORY) return
        added += n
        answered = true
        clearTimeout(timer)
        timer = setTimeout(() => controller.abort(), FETCH_SETTLE_MS)
      },
      onSocket: (sock) => {
        if (requested) return
        requested = true
        setTimeout(() => {
          const participant = chat.endsWith('@g.us') && !anchor.fromMe ? anchor.sender : undefined
          sock
            .fetchMessageHistory(Math.min(count, FETCH_MAX), { remoteJid: chat, id: anchor.id, fromMe: anchor.fromMe, participant }, anchor.ts)
            .then(() => {
              timer = setTimeout(() => controller.abort(), FETCH_WAIT_MS)
            })
            .catch((err: Error) => {
              log(`history request failed: ${err.message}`)
              controller.abort()
            })
        }, FETCH_DELAY_MS)
      },
    })
    clearTimeout(timer)
    if (reason === 'logged-out' || reason === 'refused' || reason === 'replaced') return { ok: false, detail: `WhatsApp session ended (${reason}): run whatsapp-mcp auth again` }
    if (answered) store.setMeta('fetch_at', String(Math.floor(Date.now() / 1000)))
    return answered ? { ok: true, detail: 'fetched' } : { ok: false, detail: 'WhatsApp returned no older messages for this chat' }
  }).then((r) => ({ ok: r.ok, added, detail: r.detail }))
}

let lastAttempt = 0
let inflight: Promise<SyncResult> | null = null
let lastResult: SyncResult | null = null

function syncedRecently(nowSec: number): boolean {
  try {
    return nowSec - Number(readerStore().getMeta('synced_at') ?? 0) < MIN_GAP_SECONDS
  } catch {
    return false
  }
}

export async function syncIfStale(force = false, nowSec = Math.floor(Date.now() / 1000)): Promise<string | undefined> {
  if (!inflight && (force || (nowSec - lastAttempt >= MIN_GAP_SECONDS && !syncedRecently(nowSec)))) {
    lastAttempt = nowSec
    inflight = syncNow()
      .catch((err): SyncResult => ({ ok: false, detail: (err as Error).message }))
      .finally(() => {
        inflight = null
      })
    lastResult = await inflight
  } else if (inflight) {
    lastResult = await inflight
  }
  if (force && lastResult?.held) return lastResult.detail
  return lastResult && !lastResult.ok ? lastResult.detail : undefined
}
