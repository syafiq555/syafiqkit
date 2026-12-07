import { beforeEach, describe, expect, test } from 'bun:test'
import { extensionFor, packRaw, unpackRaw } from '../src/format.ts'
import { ingestChats, ingestMessages } from '../src/ingest.ts'
import { Store } from '../src/store.ts'
import { checkSend, messageLine } from '../src/tools.ts'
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

describe('send guards', () => {
  beforeEach(() => void ingestMessages(store, [msg('M1', 100, { conversation: 'hai' })]))

  test('a matching preview passes', () => {
    expect(checkSend(store, { chat: GROUP, recipient: 'Dev group', text: 'ok', afterMessage: 'M1' })).toEqual({ jid: GROUP, label: 'Dev group', newest: 'M1' })
  })

  test('a newer message, a wrong recipient, empty and overlong text are refused', () => {
    ingestMessages(store, [msg('M2', 101, { conversation: 'baru' })])
    expect(checkSend(store, { chat: GROUP, recipient: 'Dev group', text: 'ok', afterMessage: 'M1' })).toHaveProperty('error', expect.stringContaining('newer message'))
    expect(checkSend(store, { chat: GROUP, recipient: 'Someone else', text: 'ok', afterMessage: 'M2' })).toHaveProperty('error', expect.stringContaining('does not match'))
    expect(checkSend(store, { chat: GROUP, text: '  ' })).toHaveProperty('error')
    expect(checkSend(store, { chat: GROUP, text: 'x'.repeat(1001) })).toHaveProperty('error')
  })

  test('the same send always gets the same message id, a changed text a different one', () => {
    expect(messageIdFor(GROUP, 'M1', 'ok')).toBe(messageIdFor(GROUP, 'M1', 'ok'))
    expect(messageIdFor(GROUP, 'M1', 'ok')).not.toBe(messageIdFor(GROUP, 'M1', 'ok!'))
    expect(messageIdFor(GROUP, 'M1', 'ok', 'a1')).not.toBe(messageIdFor(GROUP, 'M1', 'ok', 'b2'))
  })
})
