import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { afterAll, beforeEach, describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { extensionFor, packRaw, unpackRaw } from '../src/format.ts'
import { ingestChats, ingestMessages } from '../src/ingest.ts'
import { Store } from '../src/store.ts'
import { checkChange, checkSelfSend, checkSend, excerptOf, FIRST_MESSAGE_NOTE, liveActions, messageLine, numberJid, registerTools } from '../src/tools.ts'
import { messageIdFor } from '../src/sync.ts'

const GROUP = '120363@g.us'
const msg = (id: string, ts: number, message: Record<string, unknown>, participant = '60111@s.whatsapp.net') => ({
  key: { id, remoteJid: GROUP, fromMe: false, participant },
  messageTimestamp: ts,
  pushName: 'Aina',
  message,
})

let store: Store
beforeEach(() => {
  store = new Store(':memory:')
  ingestChats(store, [{ id: GROUP, name: 'Dev group' }])
})

describe('media and anchors', () => {
  test('a voice note keeps its download details, a text message does not', () => {
    ingestMessages(store, [
      msg('V1', 100, { audioMessage: { mimetype: 'audio/ogg; codecs=opus', mediaKey: new Uint8Array([1, 2, 3]), directPath: '/v/x' } }),
      msg('T1', 101, { conversation: 'hai' }),
    ])
    const voice = store.mediaOf(GROUP, 'V1')!
    const part = unpackRaw(voice.raw!).audioMessage
    expect(Buffer.from(part.mediaKey)).toEqual(Buffer.from([1, 2, 3]))
    expect(part.directPath).toBe('/v/x')
    expect(store.mediaOf(GROUP, 'T1')!.raw).toBeNull()
    expect(messageLine(store, store.messages({ chat: GROUP, limit: 5 })[0]!)).toContain('{media id V1}')
  })

  test('the anchor is the oldest stored message', () => {
    ingestMessages(store, [msg('B', 200, { conversation: 'b' }), msg('A', 100, { conversation: 'a' })])
    expect(store.anchor(GROUP)).toEqual({ id: 'A', ts: 100, fromMe: false, sender: '60111@s.whatsapp.net' })
    expect(store.anchor('nobody@g.us')).toBeNull()
  })

  test('packRaw round-trips bytes and extensions come from name or type', () => {
    expect(Buffer.from(unpackRaw(packRaw({ a: { k: new Uint8Array([9, 8]) } })).a.k)).toEqual(Buffer.from([9, 8]))
    expect(extensionFor('application/pdf', undefined)).toBe('pdf')
    expect(extensionFor('application/octet-stream', 'Quote.XLSX')).toBe('xlsx')
    expect(extensionFor(undefined, undefined)).toBe('bin')
  })
})

describe('retention', () => {
  test('old messages go, the newest of each chat stays as the fetch anchor', () => {
    ingestMessages(store, [msg('O1', 100, { conversation: 'old' }), msg('O2', 200, { conversation: 'older newest' }), msg('N1', 5000, { conversation: 'new' })])
    expect(store.prune(1000)).toBe(2)
    expect(store.messages({ chat: GROUP, limit: 10 }).map((m) => m.id)).toEqual(['N1'])
    ingestChats(store, [{ id: 'quiet@g.us', name: 'Quiet' }])
    ingestMessages(store, [{ key: { id: 'Q1', remoteJid: 'quiet@g.us', fromMe: false, participant: 'x@s.whatsapp.net' }, messageTimestamp: 50, message: { conversation: 'only one, long ago' } }])
    expect(store.prune(1000)).toBe(0)
    expect(store.anchor('quiet@g.us')?.id).toBe('Q1')
  })
})

describe('gap fetch', () => {
  test('fetch with before anchors at that message, not the oldest one', async () => {
    ingestMessages(store, [msg('G1', 100, { conversation: 'first' }), msg('G2', 500, { conversation: 'after the gap' })])
    expect(store.anchorAt(GROUP, 'G2')?.ts).toBe(500)
    expect(store.anchorAt(GROUP, 'nope')).toBeNull()
    const calls: unknown[][] = []
    const fake = { ...liveActions, fetchHistory: async (...args: unknown[]) => { calls.push(args); return { ok: true as const, added: 0 } } }
    const server = new McpServer({ name: 'whatsapp', version: 't' })
    registerTools(server, () => store, async () => undefined, fake as never)
    const client = new Client({ name: 't', version: '1' })
    const [a, b] = InMemoryTransport.createLinkedPair()
    await Promise.all([server.connect(a), client.connect(b)])
    const res: any = await client.callTool({ name: 'messages_list', arguments: { chat: GROUP, fetch: 5, before: 'G2' } })
    expect(calls[0]?.[0]).toBe(GROUP)
    expect(calls[0]?.[3]).toBe('G2')
    expect(res.content[0].text).toContain('older than message G2')
    const missing: any = await client.callTool({ name: 'messages_list', arguments: { chat: GROUP, fetch: 5, before: 'nope' } })
    expect(missing.content[0].text).toContain('No stored message with id nope')
    expect(calls).toHaveLength(1)
  })
})

describe('send guards', () => {
  beforeEach(() => void ingestMessages(store, [msg('M1', 100, { conversation: 'hai' })]))

  test('the preview says to send alone and record it only after Sent', async () => {
    const server = new McpServer({ name: 'whatsapp', version: 't' })
    registerTools(server, () => store)
    const client = new Client({ name: 't', version: '1' })
    const [a, b] = InMemoryTransport.createLinkedPair()
    await Promise.all([server.connect(a), client.connect(b)])
    const res: any = await client.callTool({ name: 'message_send_preview', arguments: { chat: GROUP, text: 'ok' } })
    const lines = String(res.content[0].text).split('\n')
    expect(lines.slice(0, 3)).toEqual([
      'To: Dev group (120363@g.us)',
      'Call message_send on its own: a note, card or commit that says this was sent waits until it returns Sent, since a refused send is often reworded.',
      'recipient: Dev group',
    ])
  })

  test('a matching preview passes', () => {
    expect(checkSend(store, { chat: GROUP, recipient: 'Dev group', text: 'ok', afterMessage: 'M1' })).toEqual({ jid: GROUP, label: 'Dev group', newest: 'M1' })
  })

  test('a newer message, a wrong recipient, empty and overlong text are refused', () => {
    ingestMessages(store, [msg('M2', 101, { conversation: 'baru' })])
    expect(checkSend(store, { chat: GROUP, recipient: 'Dev group', text: 'ok', afterMessage: 'M1' })).toHaveProperty('error', expect.stringContaining('newer message'))
    expect(checkSend(store, { chat: GROUP, recipient: 'Someone else', text: 'ok', afterMessage: 'M2' })).toHaveProperty('error', expect.stringContaining('does not match'))
    expect(checkSend(store, { chat: GROUP, text: '  ' })).toHaveProperty('error')
    expect(checkSend(store, { chat: GROUP, text: 'x'.repeat(65537) })).toHaveProperty('error', expect.stringContaining('over 65536'))
    expect(checkSend(store, { chat: GROUP, recipient: 'Dev group', text: 'x'.repeat(65536), afterMessage: 'M2' })).toEqual({ jid: GROUP, label: 'Dev group', newest: 'M2' })
  })

  test('a phone number with no stored chat is a first message, a name with no chat is still refused', () => {
    expect(numberJid('0108450715')).toBe('60108450715@s.whatsapp.net')
    expect(numberJid('+60 10-845 0715')).toBe('60108450715@s.whatsapp.net')
    expect(numberJid('60108450715@s.whatsapp.net')).toBe('60108450715@s.whatsapp.net')
    expect(numberJid('B130')).toBeNull()
    expect(numberJid('12345')).toBeNull()
    expect(numberJid('900101015555')).toBeNull()
    expect(numberJid('20261218')).toBeNull()
    expect(numberJid('0060108450715')).toBeNull()
    expect(checkSend(store, { chat: '0108450715', text: 'Salam' })).toEqual({ jid: '60108450715@s.whatsapp.net', label: '+60108450715', newest: 'none', newChat: true })
    expect(checkSend(store, { chat: '60108450715@s.whatsapp.net', recipient: 'Someone else', text: 'Salam' })).toHaveProperty('error', expect.stringContaining('does not match'))
    expect(checkSend(store, { chat: 'Nobody Here', text: 'Salam' })).toHaveProperty('error', expect.stringContaining('No chat matches'))
    expect(FIRST_MESSAGE_NOTE).toContain('NEW CHAT')
  })

  test('a number that already has a stored chat is that chat, not a new one', () => {
    ingestChats(store, [{ id: '60108450715@s.whatsapp.net', name: 'Alya' }])
    ingestMessages(store, [{ key: { id: 'A1', remoteJid: '60108450715@s.whatsapp.net', fromMe: false }, messageTimestamp: 50, pushName: 'Alya', message: { conversation: 'hai' } }])
    expect(checkSend(store, { chat: '0108450715', text: 'Salam' })).toEqual({ jid: '60108450715@s.whatsapp.net', label: 'Alya', newest: 'A1' })
    expect(checkSend(store, { chat: '+60 10-845 0715', text: 'Salam' })).toEqual({ jid: '60108450715@s.whatsapp.net', label: 'Alya', newest: 'A1' })
  })

  test('the same send always gets the same message id, a changed text a different one', () => {
    expect(messageIdFor(GROUP, 'M1', 'ok')).toBe(messageIdFor(GROUP, 'M1', 'ok'))
    expect(messageIdFor(GROUP, 'M1', 'ok')).not.toBe(messageIdFor(GROUP, 'M1', 'ok!'))
    expect(messageIdFor(GROUP, 'M1', 'ok', 'a1')).not.toBe(messageIdFor(GROUP, 'M1', 'ok', 'b2'))
  })
})

describe('reply quotes and kind filter', () => {
  test('a reply shows the message it answers, a plain message shows nothing extra', () => {
    ingestMessages(store, [
      msg('Q1', 100, { conversation: 'siapa boleh hantar quotation?' }),
      msg('Q2', 101, { extendedTextMessage: { text: 'saya', contextInfo: { participant: '60222333444@s.whatsapp.net', quotedMessage: { conversation: 'siapa boleh hantar quotation?' } } } }),
    ])
    const [first, reply] = store.messages({ chat: GROUP, limit: 5 })
    expect(messageLine(store, first!)).not.toContain('replying')
    expect(messageLine(store, reply!)).toContain('(replying to +60222333444: "siapa boleh hantar quotation?")')
  })

  test('a reply to one of several videos names which one by time and media id', () => {
    const video = { videoMessage: { mimetype: 'video/mp4', mediaKey: new Uint8Array([1]), directPath: '/v' } }
    const reply = (id: string, stanzaId: string) => msg(id, 102, { extendedTextMessage: { text: 'yg ni ok', contextInfo: { stanzaId, quotedMessage: { videoMessage: {} } } } })
    ingestMessages(store, [msg('VID1', 100, video), msg('VID2', 101, video), reply('R1', 'VID2'), reply('R2', 'GONE')])
    const lines = store.messages({ chat: GROUP, limit: 5 }).map((m) => messageLine(store, m))
    expect(lines[2]).toContain('{media id VID2})')
    expect(lines[2]).not.toContain('VID1')
    expect(lines[3]).toContain('(replying to a message: "[video]")')
  })

  test('kind narrows to voice notes', () => {
    ingestMessages(store, [msg('T1', 100, { conversation: 'hai' }), msg('V1', 101, { audioMessage: { mimetype: 'audio/ogg' } }), msg('V2', 102, { audioMessage: { mimetype: 'audio/ogg' } })])
    expect(store.messages({ chat: GROUP, kind: 'voice note', limit: 5 }).map((m) => m.id)).toEqual(['V1', 'V2'])
  })
})

describe('sending a file', () => {
  beforeEach(() => {
    ingestMessages(store, [msg('M1', 100, { conversation: 'hai' })])
  })
  const dir = mkdtempSync(join(tmpdir(), 'wa-attach-'))
  afterAll(() => rmSync(dir, { recursive: true, force: true }))
  const write = (name: string, body = 'content') => {
    const path = join(dir, name)
    writeFileSync(path, body)
    return path
  }

  test('a file passes with its sha, and a changed file is refused', () => {
    const path = write('quote.pdf')
    const checked = checkSend(store, { chat: GROUP, file: path, afterMessage: 'M1' })
    expect(checked).toHaveProperty('file.kind', 'document')
    const sha = (checked as { file: { sha: string } }).file.sha
    expect(checkSend(store, { chat: GROUP, file: path, fileSha: sha })).toHaveProperty('file.name', 'quote.pdf')
    writeFileSync(path, 'edited after the preview')
    expect(checkSend(store, { chat: GROUP, file: path, fileSha: sha })).toHaveProperty('error', expect.stringContaining('changed since the preview'))
  })

  test('images are sent as images, credentials and relative paths are refused', () => {
    expect(checkSend(store, { chat: GROUP, file: write('pic.png') })).toHaveProperty('file.kind', 'image')
    expect(checkSend(store, { chat: GROUP, file: write('.env') })).toHaveProperty('error')
    for (const name of ['id_rsa', '.env.local', '.npmrc', 'token.json', 'service-account.json', 'api-key.txt', 'kubeconfig']) expect(checkSend(store, { chat: GROUP, file: write(name) })).toHaveProperty('error')
    expect(checkSend(store, { chat: GROUP, file: write('gif-ok.gif') })).toHaveProperty('file.kind', 'image')
    expect(checkSend(store, { chat: GROUP, file: write('empty.pdf', '') })).toHaveProperty('error', expect.stringContaining('empty'))
    expect(checkSend(store, { chat: GROUP, file: 'pic.png' })).toHaveProperty('error', expect.stringContaining('full path'))
    expect(checkSend(store, { chat: GROUP, file: join(dir, 'missing.pdf') })).toHaveProperty('error', expect.stringContaining('no file'))
  })

  test('the file hash is part of the message id', () => {
    expect(messageIdFor(GROUP, 'M1', '', 'n1', 'aaa')).not.toBe(messageIdFor(GROUP, 'M1', '', 'n1', 'bbb'))
  })

  test('sending to yourself takes a picture with a caption or a note, and keeps the credential filter', () => {
    expect(checkSelfSend({ file: write('slide.png'), text: 'Slide 1' })).toMatchObject({ body: 'Slide 1', file: { kind: 'image', name: 'slide.png' } })
    expect(checkSelfSend({ text: 'just a note' })).toEqual({ body: 'just a note' })
    expect(checkSelfSend({})).toHaveProperty('error', expect.stringContaining('pass a file'))
    expect(checkSelfSend({ text: 'x'.repeat(65536) })).toEqual({ body: 'x'.repeat(65536) })
    expect(checkSelfSend({ text: 'x'.repeat(65537) })).toHaveProperty('error', expect.stringContaining('over 65536'))
    expect(checkSelfSend({ file: write('.env') })).toHaveProperty('error')
    expect(checkSelfSend({ file: 'slide.png' })).toHaveProperty('error', expect.stringContaining('full path'))
    expect(checkSelfSend({ file: write('.npmrc') })).toHaveProperty('error', expect.stringContaining('credential'))
    expect(checkSelfSend({ file: write('api-key.txt') })).toHaveProperty('error', expect.stringContaining('credential'))
  })

  test('sending to yourself also takes a video and other files', () => {
    expect(checkSelfSend({ file: write('demo.mp4'), text: 'Demo' })).toMatchObject({ body: 'Demo', file: { kind: 'video', name: 'demo.mp4' } })
    expect(checkSelfSend({ file: write('contract.pdf') })).toMatchObject({ file: { kind: 'document', name: 'contract.pdf' } })
    expect(checkSelfSend({ file: write('empty.mp4', '') })).toHaveProperty('error', expect.stringContaining('empty'))
  })

  test('"me" and "self" are not chats: a gated send points to send_to_self, a real chat of that name still works', () => {
    for (const word of ['me', 'Self', 'Message yourself']) expect(checkSend(store, { chat: word, text: 'hi' })).toHaveProperty('error', expect.stringContaining('send_to_self'))
    ingestChats(store, [{ id: '999@g.us', name: 'me' }])
    expect(checkSend(store, { chat: 'me', text: 'hi' })).toHaveProperty('jid', '999@g.us')
  })
})

describe('editing and deleting your own messages', () => {
  const mine = (id: string, ts: number, message: Record<string, unknown>) => ({ key: { id, remoteJid: GROUP, fromMe: true }, messageTimestamp: ts, message })
  const NOW = 10000

  beforeEach(() => {
    ingestMessages(store, [mine('E1', NOW - 60, { conversation: 'lama' }), mine('E2', NOW - 3600, { conversation: 'terlalu lama' }), mine('E3', NOW - 60, { audioMessage: { mimetype: 'audio/ogg' } }), msg('T1', NOW - 30, { conversation: 'orang lain' })])
  })

  test('a recent own text message can be edited, with the old and new text checked', () => {
    expect(checkChange(store, { chat: GROUP, id: 'E1', text: 'baru', was: excerptOf(store.ownMessage(GROUP, 'E1')!), recipient: 'Dev group' }, 'edit', NOW)).toHaveProperty('row.id', 'E1')
    expect(checkChange(store, { chat: GROUP, id: 'E1', text: 'lama' }, 'edit', NOW)).toHaveProperty('error', expect.stringContaining('same'))
    expect(checkChange(store, { chat: GROUP, id: 'E1', text: 'x'.repeat(65537) }, 'edit', NOW)).toHaveProperty('error', expect.stringContaining('over 65536'))
    expect(checkChange(store, { chat: GROUP, id: 'E1', text: 'x'.repeat(65536), was: excerptOf(store.ownMessage(GROUP, 'E1')!), recipient: 'Dev group' }, 'edit', NOW)).toHaveProperty('row.id', 'E1')
    expect(checkChange(store, { chat: GROUP, id: 'E1', text: 'baru', was: 'bukan itu' }, 'edit', NOW)).toHaveProperty('error', expect.stringContaining('no longer reads'))
  })

  test('someone else\'s message, an old edit, a voice note and an empty text are refused', () => {
    expect(checkChange(store, { chat: GROUP, id: 'T1', text: 'x' }, 'edit', NOW)).toHaveProperty('error', expect.stringContaining('Only your own'))
    expect(checkChange(store, { chat: GROUP, id: 'E2', text: 'x' }, 'edit', NOW)).toHaveProperty('error', expect.stringContaining('14 minutes'))
    expect(checkChange(store, { chat: GROUP, id: 'E3', text: 'x' }, 'edit', NOW)).toHaveProperty('error', expect.stringContaining('plain text'))
    expect(checkChange(store, { chat: GROUP, id: 'E1', text: ' ' }, 'edit', NOW)).toHaveProperty('error')
  })

  test('a delete reaches back two days, not three, and only for own messages', () => {
    expect(checkChange(store, { chat: GROUP, id: 'E2' }, 'delete', NOW)).toHaveProperty('row.id', 'E2')
    expect(checkChange(store, { chat: GROUP, id: 'E2' }, 'delete', NOW + 3 * 86400)).toHaveProperty('error', expect.stringMatching(/^NOT DELETED: .*2 days/))
    expect(checkChange(store, { chat: GROUP, id: 'T1' }, 'delete', NOW)).toHaveProperty('error')
  })

  test('the store follows an edit and a delete, and own messages show their id', () => {
    store.rewriteBody(GROUP, 'E1', 'baru')
    expect(store.ownMessage(GROUP, 'E1')?.body).toBe('baru')
    expect(messageLine(store, store.ownMessage(GROUP, 'E1')!)).toContain('{id E1}')
    store.removeMessage(GROUP, 'E1')
    expect(store.ownMessage(GROUP, 'E1')).toBeNull()
  })
})
