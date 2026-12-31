import { Database } from 'bun:sqlite'
import { chmodSync, existsSync, statSync } from 'node:fs'
import { dbPath, ensureConfigDir } from './paths.ts'
import { cleanLabel, phoneOf } from './format.ts'

export interface MessageRow {
  chat: string
  id: string
  ts: number
  fromMe: boolean
  sender: string
  senderName: string
  body: string
  kind: string
  raw?: string | null
  hasMedia?: boolean
  quote?: string | null
  edited?: boolean
  deleted?: boolean
  deletedBy?: string | null
}

export interface ChatInfo {
  jid: string
  label: string
  lastTs: number
}

export interface MessageQuery {
  chat?: string
  since?: number
  until?: number
  from?: string
  kind?: string
  words?: string[]
  limit: number
}

interface RawChat {
  jid: string
  last_ts: number
}

interface RawMessage {
  chat: string
  id: string
  ts: number
  from_me: number
  sender: string
  sender_name: string
  body: string
  kind: string
  raw: string | null
  quote?: string | null
  edited?: string | null
  deleted?: string | null
}

const VACUUM_AFTER = 1000

const SCHEMA = `
CREATE TABLE IF NOT EXISTS chats (jid TEXT PRIMARY KEY, name TEXT, last_ts INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS contacts (jid TEXT PRIMARY KEY, name TEXT, push TEXT);
CREATE TABLE IF NOT EXISTS aliases (lid TEXT PRIMARY KEY, pn TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS messages (
  chat TEXT NOT NULL, id TEXT NOT NULL, ts INTEGER NOT NULL, from_me INTEGER NOT NULL,
  sender TEXT NOT NULL, sender_name TEXT NOT NULL DEFAULT '', body TEXT NOT NULL, kind TEXT NOT NULL, raw TEXT, quote TEXT, edited TEXT, deleted TEXT,
  PRIMARY KEY (chat, id)
);
CREATE INDEX IF NOT EXISTS messages_chat_ts ON messages (chat, ts);
CREATE INDEX IF NOT EXISTS messages_ts ON messages (ts);
`

let reader: { store: Store; inode: number } | null = null

export function readerStore(): Store {
  const path = dbPath()
  const inode = statSync(path, { throwIfNoEntry: false })?.ino
  if (inode === undefined) throw new Error(`no message store at ${path} yet: run whatsapp-mcp auth`)
  if (reader?.inode === inode) return reader.store
  reader?.store.close()
  reader = { store: new Store(path, true), inode }
  return reader.store
}

export class Store {
  readonly db: Database

  constructor(path = dbPath(), readonly = false) {
    if (readonly) {
      if (!existsSync(path)) throw new Error(`no message store at ${path} yet: run whatsapp-mcp auth`)
      this.db = new Database(path, { readonly: true })
      this.db.run('PRAGMA busy_timeout = 3000')
      return
    }
    if (path !== ':memory:') ensureConfigDir()
    this.db = new Database(path)
    this.db.run('PRAGMA journal_mode = WAL')
    this.db.run('PRAGMA busy_timeout = 5000')
    this.db.run(SCHEMA)
    const columns = this.db.query('PRAGMA table_info(messages)').all() as { name: string }[]
    for (const column of ['raw', 'quote', 'edited', 'deleted']) if (!columns.some((c) => c.name === column)) this.addColumn(column)
    if (path !== ':memory:') for (const file of [path, `${path}-wal`, `${path}-shm`]) if (existsSync(file)) chmodSync(file, 0o600)
  }

  setMeta(key: string, value: string): void {
    this.db.query('INSERT OR REPLACE INTO meta (key, value) VALUES (?1, ?2)').run(key, value)
  }

  getMeta(key: string): string | null {
    try {
      return (this.db.query('SELECT value FROM meta WHERE key = ?1').get(key) as { value: string } | null)?.value ?? null
    } catch {
      return null
    }
  }

  upsertChat(jid: string, name?: string | null, ts?: number): void {
    this.db
      .query(
        `INSERT INTO chats (jid, name, last_ts) VALUES (?1, ?2, ?3)
         ON CONFLICT(jid) DO UPDATE SET name = COALESCE(excluded.name, name), last_ts = MAX(last_ts, excluded.last_ts)`,
      )
      .run(jid, name || null, ts ?? 0)
  }

  upsertContact(jid: string, name?: string | null, push?: string | null): void {
    if (!name && !push) return
    this.db
      .query(
        `INSERT INTO contacts (jid, name, push) VALUES (?1, ?2, ?3)
         ON CONFLICT(jid) DO UPDATE SET name = COALESCE(excluded.name, name), push = COALESCE(excluded.push, push)`,
      )
      .run(jid, name || null, push || null)
  }

  renameContact(jid: string, name: string): void {
    this.upsertContact(jid, name)
    this.db.query('UPDATE chats SET name = NULL WHERE jid = ?1').run(jid)
  }

  upsertAlias(lid: string, pn: string): void {
    if (!lid.endsWith('@lid') || !pn.endsWith('@s.whatsapp.net')) return
    this.db.transaction(() => {
      this.db.query('INSERT OR REPLACE INTO aliases (lid, pn) VALUES (?1, ?2)').run(lid, pn)
      this.db.query('UPDATE OR IGNORE messages SET chat = ?2 WHERE chat = ?1').run(lid, pn)
      this.db.query('DELETE FROM messages WHERE chat = ?1').run(lid)
      this.db.query('UPDATE messages SET sender = ?2 WHERE sender = ?1').run(lid, pn)
      this.db.query('UPDATE messages SET deleted = ?2 WHERE deleted = ?1').run(lid, pn)
      const chat = this.db.query('SELECT name, last_ts FROM chats WHERE jid = ?1').get(lid) as { name: string | null; last_ts: number } | null
      if (chat) this.upsertChat(pn, chat.name, chat.last_ts)
      this.db.query('DELETE FROM chats WHERE jid = ?1').run(lid)
      const contact = this.db.query('SELECT name, push FROM contacts WHERE jid = ?1').get(lid) as { name: string | null; push: string | null } | null
      if (contact) this.upsertContact(pn, contact.name, contact.push)
      this.db.query('DELETE FROM contacts WHERE jid = ?1').run(lid)
    })()
  }

  aliasesOf(jid: string): string[] {
    const rows = this.db.query('SELECT lid, pn FROM aliases WHERE lid = ?1 OR pn = ?1').all(jid) as { lid: string; pn: string }[]
    return rows.flatMap((r) => [r.lid, r.pn])
  }

  canonical(jid: string): string {
    if (!jid.endsWith('@lid')) return jid
    const row = this.db.query('SELECT pn FROM aliases WHERE lid = ?1').get(jid) as { pn: string } | null
    return row?.pn ?? jid
  }

  addMessage(row: MessageRow): boolean {
    const result = this.db
      .query(
        `INSERT INTO messages (chat, id, ts, from_me, sender, sender_name, body, kind, raw, quote, edited) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11)
         ON CONFLICT(chat, id) DO UPDATE SET body = excluded.body, kind = excluded.kind, raw = excluded.raw, quote = excluded.quote,
           sender_name = CASE WHEN excluded.sender_name != '' THEN excluded.sender_name ELSE messages.sender_name END
         WHERE messages.kind = 'unreadable' AND excluded.kind != 'unreadable'`,
      )
      .run(row.chat, row.id, row.ts, row.fromMe ? 1 : 0, row.sender, row.senderName, row.body, row.kind, row.raw ?? null, row.quote ?? null, row.edited ? '1' : null)
    this.upsertChat(row.chat, null, row.ts)
    if (!row.fromMe && row.senderName) this.upsertContact(row.sender, null, row.senderName)
    return result.changes > 0
  }

  missedChats(sinceSec: number): { jid: string; ts: number }[] {
    return this.db
      .query(
        `SELECT c.jid AS jid, c.last_ts AS ts FROM chats c
         WHERE c.last_ts >= ?1 AND c.jid NOT LIKE '%@newsletter' AND c.jid != 'status@broadcast'
           AND c.last_ts > COALESCE((SELECT MAX(m.ts) FROM messages m WHERE m.chat = c.jid), 0) + 60
           AND NOT (c.jid LIKE '%@lid'
             AND NOT EXISTS (SELECT 1 FROM messages m WHERE m.chat = c.jid)
             AND EXISTS (SELECT 1 FROM messages m WHERE m.chat LIKE '%@s.whatsapp.net' AND m.from_me = 0 AND m.ts BETWEEN c.last_ts - 5 AND c.last_ts + 5
               AND NOT EXISTS (SELECT 1 FROM aliases a WHERE a.pn = m.chat)))
         ORDER BY c.last_ts DESC`,
      )
      .all(sinceSec) as { jid: string; ts: number }[]
  }

  labelOf(jid: string): string {
    const chat = this.db.query('SELECT name FROM chats WHERE jid = ?1').get(jid) as { name: string | null } | null
    if (chat?.name) return cleanLabel(chat.name)
    const contact = this.db.query('SELECT name, push FROM contacts WHERE jid = ?1').get(jid) as { name: string | null; push: string | null } | null
    const known = contact?.name || contact?.push
    if (known) return cleanLabel(known)
    return jid.endsWith('@g.us') ? `group ${jid.split('@')[0]}` : phoneOf(jid)
  }

  chats(query?: string, limit = 30): ChatInfo[] {
    const rows = this.db.query('SELECT jid, last_ts FROM chats ORDER BY last_ts DESC').all() as RawChat[]
    const needle = query?.trim().toLowerCase()
    const matchJid = Boolean(needle && (needle.includes('@') || /^\d{7,}$/.test(needle)))
    const out: ChatInfo[] = []
    for (const row of rows) {
      const info = this.toChatInfo(row)
      if (needle && !info.label.toLowerCase().includes(needle) && !(matchJid && row.jid.toLowerCase().includes(needle))) continue
      out.push(info)
      if (out.length >= limit) break
    }
    return out
  }

  findChat(query: string): ChatInfo[] {
    const exact = this.db.query('SELECT jid, last_ts FROM chats WHERE jid = ?1').get(query) as RawChat | null
    if (exact) return [this.toChatInfo(exact)]
    const all = this.chats(query, 1000)
    const whole = all.filter((c) => c.label.toLowerCase() === query.trim().toLowerCase())
    return whole.length === 1 ? whole : all
  }

  messages(q: MessageQuery): MessageRow[] {
    const where: string[] = []
    const args: (string | number)[] = []
    const add = (clause: string, value: string | number): void => {
      args.push(value)
      where.push(clause.replace('?', `?${args.length}`))
    }
    if (q.chat) add('chat = ?', q.chat)
    if (q.since !== undefined) add('ts >= ?', q.since)
    if (q.until !== undefined) add('ts < ?', q.until)
    if (q.kind) add('kind = ?', q.kind)
    for (const word of q.words ?? []) add("lower(body) LIKE ? ESCAPE '\\'", `%${word.replace(/[\\%_]/g, '\\$&')}%`)
    const sql = `SELECT * FROM messages ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY ts DESC, rowid DESC`
    const needle = q.from?.trim().toLowerCase()
    const out: MessageRow[] = []
    const statement = this.db.prepare(sql)
    try {
      for (const r of statement.iterate(...args) as Iterable<RawMessage>) {
        const row = this.toRow(r)
        if (needle && !this.speaker(row).toLowerCase().includes(needle)) continue
        out.push(row)
        if (out.length >= q.limit) break
      }
    } finally {
      statement.finalize()
    }
    return out.reverse()
  }

  prune(olderThan: number): number {
    const removed = this.db
      .query(
        `DELETE FROM messages WHERE ts < ?1 AND rowid NOT IN (
           SELECT rowid FROM (SELECT rowid, ROW_NUMBER() OVER (PARTITION BY chat ORDER BY kind = 'deleted', ts DESC, rowid DESC) AS n FROM messages) WHERE n = 1)`,
      )
      .run(olderThan).changes
    if (removed > VACUUM_AFTER) this.db.run('VACUUM')
    return removed
  }

  quotedAt(chat: string, id: string): { ts: number; hasMedia: boolean } | null {
    const row = this.db.query('SELECT ts, raw FROM messages WHERE chat = ?1 AND id = ?2').get(chat, id) as { ts: number; raw: string | null } | null
    return row ? { ts: row.ts, hasMedia: row.raw != null } : null
  }

  ownMessage(chat: string, id: string): MessageRow | null {
    const r = this.db.query('SELECT * FROM messages WHERE chat = ?1 AND id = ?2 AND from_me = 1').get(chat, id) as RawMessage | null
    return r ? this.toRow(r) : null
  }

  rewriteBody(chat: string, id: string, body: string): void {
    this.db.query("UPDATE messages SET body = ?3, edited = '1' WHERE chat = ?1 AND id = ?2 AND kind = 'text'").run(chat, id, body)
  }

  applyEdit(edit: { chat: string; id: string; fromMe: boolean; sender: string | null; kind: string; body: string }): boolean {
    const result = this.db
      .query("UPDATE messages SET body = ?5, edited = '1' WHERE chat = ?1 AND id = ?2 AND from_me = ?3 AND kind = ?4 AND (?6 IS NULL OR sender = ?6)")
      .run(edit.chat, edit.id, edit.fromMe ? 1 : 0, edit.kind, edit.body, edit.sender)
    return result.changes > 0
  }

  markDeleted({ chat, id, by }: { chat: string; id: string; by: string }): boolean {
    const anyoneMay = chat.endsWith('@g.us') ? 1 : 0
    const result = this.db.query('UPDATE messages SET deleted = ?3 WHERE chat = ?1 AND id = ?2 AND (sender = ?3 OR ?4 = 1)').run(chat, id, by, anyoneMay)
    return result.changes > 0
  }

  removeMessage(chat: string, id: string): void {
    this.db.query('DELETE FROM messages WHERE chat = ?1 AND id = ?2').run(chat, id)
  }

  anchor(chat: string): { id: string; ts: number; fromMe: boolean; sender: string } | null {
    const r = this.db.query("SELECT id, ts, from_me, sender FROM messages WHERE chat = ?1 AND kind != 'deleted' ORDER BY ts ASC, rowid ASC LIMIT 1").get(chat) as { id: string; ts: number; from_me: number; sender: string } | null
    return r ? { id: r.id, ts: r.ts, fromMe: r.from_me === 1, sender: r.sender } : null
  }

  anchorAt(chat: string, id: string): { id: string; ts: number; fromMe: boolean; sender: string } | null {
    const r = this.db.query('SELECT id, ts, from_me, sender FROM messages WHERE chat = ?1 AND id = ?2 LIMIT 1').get(chat, id) as { id: string; ts: number; from_me: number; sender: string } | null
    return r ? { id: r.id, ts: r.ts, fromMe: r.from_me === 1, sender: r.sender } : null
  }

  newestId(chat: string): string | null {
    return (this.db.query('SELECT id FROM messages WHERE chat = ?1 ORDER BY ts DESC, rowid DESC LIMIT 1').get(chat) as { id: string } | null)?.id ?? null
  }

  mediaOf(chat: string, id: string): { raw: string | null; fromMe: boolean } | null {
    try {
      const r = this.db.query('SELECT raw, from_me FROM messages WHERE chat = ?1 AND id = ?2').get(chat, id) as { raw: string | null; from_me: number } | null
      return r ? { raw: r.raw, fromMe: r.from_me === 1 } : null
    } catch {
      const exists = this.db.query('SELECT from_me FROM messages WHERE chat = ?1 AND id = ?2').get(chat, id) as { from_me: number } | null
      return exists ? { raw: null, fromMe: exists.from_me === 1 } : null
    }
  }

  speaker(row: MessageRow): string {
    return row.fromMe ? 'You' : this.labelOf(row.sender) || cleanLabel(row.senderName)
  }

  counts(): { chats: number; messages: number; oldest: number; newest: number } {
    const chats = (this.db.query('SELECT COUNT(*) AS n FROM chats').get() as { n: number }).n
    const m = this.db.query('SELECT COUNT(*) AS n, COALESCE(MIN(ts), 0) AS oldest, COALESCE(MAX(ts), 0) AS newest FROM messages').get() as { n: number; oldest: number; newest: number }
    return { chats, messages: m.n, oldest: m.oldest, newest: m.newest }
  }

  private addColumn(column: string): void {
    try {
      this.db.run(`ALTER TABLE messages ADD COLUMN ${column} TEXT`)
    } catch (err) {
      if (!/duplicate column/i.test((err as Error).message)) throw err
    }
  }

  close(): void {
    this.db.close()
  }

  private toChatInfo(r: RawChat): ChatInfo {
    return { jid: r.jid, label: this.labelOf(r.jid), lastTs: r.last_ts }
  }

  private toRow(r: RawMessage): MessageRow {
    return { chat: r.chat, id: r.id, ts: r.ts, fromMe: r.from_me === 1, sender: r.sender, senderName: r.sender_name, body: r.body, kind: r.kind, hasMedia: r.raw != null, quote: r.quote ?? null, edited: r.edited != null, deleted: r.deleted != null || r.kind === 'deleted', deletedBy: r.deleted ?? null }
  }
}
