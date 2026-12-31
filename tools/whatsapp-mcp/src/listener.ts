import baileys, { DisconnectReason, useMultiFileAuthState } from '@whiskeysockets/baileys'
import pino from 'pino'
import { ingestChats, ingestContacts, ingestDeletes, ingestEdits, ingestMappings, ingestMessages, isDeletedStub, isUnreadableStub } from './ingest.ts'
import { writeStatus, type Status } from './lock.ts'
import { ON_DEMAND_HISTORY } from './format.ts'
import { authDir } from './paths.ts'
import type { Store } from './store.ts'

export type ExitReason = 'logged-out' | 'replaced' | 'refused' | 'stopped'

export interface ListenerOptions {
  store: Store
  signal?: AbortSignal
  historyMessages?: 'all' | 'on-demand'
  onQr?: (qr: string) => void
  onOpen?: (selfId: string) => void
  onHistory?: (messages: number, syncType?: number | null) => void
  onCaughtUp?: () => void
  onUnreadable?: () => void
  onSocket?: (sock: ReturnType<typeof baileys>) => void | Promise<void>
  onUploadError?: (why: string) => void
  onWarning?: (why: string) => void
  log: (line: string) => void
}

type Loose = Record<string, any>

export function uploadErrorOf(line: string): string | undefined {
  const { msg, trace } = JSON.parse(line) as { msg?: string; trace?: string }
  const host = msg?.match(/^Error in uploading to (\S+)/)?.[1]
  if (!host) return
  const cause = (trace?.split('\n')[0] || 'no answer (the connection failed or timed out)').replace(/(auth|token)=[^&\s"]+/g, '$1=…')
  return `${host}: ${cause.slice(0, 200)}`
}

export function warningOf(line: string): string {
  const { msg, name, err } = JSON.parse(line) as { msg?: string; name?: string; err?: { message?: string } }
  return [msg, name, err?.message].filter(Boolean).join(' · ').slice(0, 200)
}

function newestPerChat(messages: Loose[]): Loose[] {
  const newest = new Map<string, Loose>()
  for (const m of messages) {
    if (isDeletedStub(m)) continue
    const chat = m?.key?.remoteJid
    if (chat && Number(m.messageTimestamp ?? 0) >= Number(newest.get(chat)?.messageTimestamp ?? -1)) newest.set(chat, m)
  }
  return [...newest.values()]
}

const BACKOFF_MS = [2000, 5000, 15000, 30000, 60000]
const REFUSED = new Set<number>([DisconnectReason.forbidden, DisconnectReason.badSession, DisconnectReason.multideviceMismatch])

function pause(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, ms)
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer)
        resolve()
      },
      { once: true },
    )
  })
}

export async function runListener(o: ListenerOptions): Promise<ExitReason> {
  const { state, saveCreds } = await useMultiFileAuthState(authDir())
  const logger = pino(
    { level: 'warn' },
    {
      write: (line: string) => {
        const why = uploadErrorOf(line)
        if (why) o.onUploadError?.(why)
        const warning = warningOf(line)
        if (warning) o.onWarning?.(warning)
      },
    },
  )
  let attempt = 0
  let connection: Status['connection'] = 'connecting'
  let stateSince = Math.floor(Date.now() / 1000)
  const publish = (next: Status['connection'], why?: string): void => {
    if (next !== connection) stateSince = Math.floor(Date.now() / 1000)
    connection = next
    writeStatus(connection, why, stateSince)
  }
  const guard =
    <T>(name: string, fn: (value: T) => void) =>
    (value: T): void => {
      try {
        fn(value)
      } catch (err) {
        o.log(`${name} failed: ${(err as Error).message}`)
      }
    }

  try {
    for (;;) {
      if (o.signal?.aborted) return 'stopped'
      publish('connecting')
      const outcome = await new Promise<ExitReason | 'retry'>((resolve) => {
        const sock = baileys({ auth: state, browser: ['syafiqkit', 'Chrome', '1.0'], logger, syncFullHistory: false, markOnlineOnConnect: false })
        const stop = (): void => {
          sock.end(undefined)
          resolve('stopped')
        }
        o.signal?.addEventListener('abort', stop, { once: true })
        const done = (value: ExitReason | 'retry'): void => {
          o.signal?.removeEventListener('abort', stop)
          resolve(value)
        }

        sock.ev.on('creds.update', () => {
          saveCreds().catch((err: Error) => o.log(`saving credentials failed: ${err.message}`))
        })
        sock.ev.on('connection.update', (u) => {
          if (u.qr) o.onQr?.(u.qr)
          if (u.receivedPendingNotifications) o.onCaughtUp?.()
          if (u.connection === 'open') {
            attempt = 0
            publish('open')
            o.onOpen?.(sock.user?.id ?? 'unknown')
            o.onSocket?.(sock)
          }
          if (u.connection === 'close') {
            const code = (u.lastDisconnect?.error as { output?: { statusCode?: number } } | undefined)?.output?.statusCode
            const text = `closed (${code ?? 'no code'}): ${u.lastDisconnect?.error?.message ?? ''}`
            o.log(text)
            if (code === DisconnectReason.loggedOut) {
              publish('closed', 'logged out: run whatsapp-mcp auth again')
              done('logged-out')
            } else if (code === DisconnectReason.connectionReplaced) {
              publish('closed', 'replaced by another session using this linked device')
              done('replaced')
            } else if (code !== undefined && REFUSED.has(code)) {
              publish('closed', `WhatsApp refused this session (${code}): run whatsapp-mcp auth again, and expect a restriction if it repeats`)
              done('refused')
            } else {
              publish('closed', text)
              done('retry')
            }
          }
        })

        sock.ev.on(
          'messaging-history.set',
          guard('history', (h) => {
            ingestMappings(o.store, h.lidPnMappings)
            ingestContacts(o.store, h.contacts as never[])
            ingestChats(o.store, h.chats as never[])
            const keep = o.historyMessages !== 'on-demand' || h.syncType === ON_DEMAND_HISTORY
            const added = ingestMessages(o.store, (keep ? h.messages : newestPerChat(h.messages as Loose[])) as never[])
            o.log(`history: ${h.chats.length} chats, ${added} new messages`)
            o.onHistory?.(added, h.syncType as number | null | undefined)
          }),
        )
        sock.ev.on('lid-mapping.update', guard('lid-mapping', (m) => ingestMappings(o.store, [m])))
        sock.ev.on(
          'messages.upsert',
          guard('messages', ({ messages }) => {
            const stubs = (messages as Loose[]).filter(isUnreadableStub)
            ingestMessages(o.store, (messages as Loose[]).filter((m) => !isUnreadableStub(m)) as never[])
            if (ingestMessages(o.store, stubs as never[]) > 0) o.onUnreadable?.()
          }),
        )
        sock.ev.on('messages.update', guard('edits', (updates) => void ingestEdits(o.store, updates as never[])))
        sock.ev.on('messages.update', guard('deletes', (updates) => void ingestDeletes(o.store, updates as never[])))
        sock.ev.on('chats.upsert', guard('chats', (chats) => ingestChats(o.store, chats as never[])))
        sock.ev.on('chats.update', guard('chats', (chats) => ingestChats(o.store, chats as never[])))
        sock.ev.on('contacts.upsert', guard('contacts', (contacts) => ingestContacts(o.store, contacts as never[])))
        sock.ev.on('contacts.update', guard('contacts', (contacts) => ingestContacts(o.store, contacts as never[])))
        sock.ev.on('groups.upsert', guard('groups', (groups) => ingestChats(o.store, groups as never[])))
        sock.ev.on('groups.update', guard('groups', (groups) => ingestChats(o.store, groups as never[])))
      })
      if (outcome !== 'retry') return outcome
      const wait = BACKOFF_MS[Math.min(attempt++, BACKOFF_MS.length - 1)]!
      o.log(`reconnecting in ${wait / 1000}s`)
      await pause(wait, o.signal)
    }
  } finally {
    connection = 'closed'
  }
}
