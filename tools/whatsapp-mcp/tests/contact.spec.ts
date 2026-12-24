import { beforeEach, describe, expect, test } from 'bun:test'
import { ingestMessages } from '../src/ingest.ts'
import { Store } from '../src/store.ts'
import { saveFailure } from '../src/sync.ts'
import { checkContact } from '../src/tools.ts'

const JID = '60123456789@s.whatsapp.net'

let store: Store
beforeEach(() => {
  store = new Store(':memory:')
})

describe('saving a contact', () => {
  test('a number with no chat yet can be saved, in local or international form', () => {
    const expected = { jid: JID, label: '+60123456789', name: 'B1 DA Ali' }
    expect(checkContact(store, { chat: '0123456789', name: ' B1 DA Ali ' })).toEqual(expected)
    expect(checkContact(store, { chat: '+60 12-345 6789', name: 'B1 DA Ali' })).toEqual(expected)
  })

  test('a group and an empty name are refused', () => {
    expect(checkContact(store, { chat: '120363@g.us', name: 'x' })).toHaveProperty('error')
    expect(checkContact(store, { chat: '0123456789', name: '  ' })).toHaveProperty('error')
  })

  test('a later rename from the phone shows over the one saved here', () => {
    ingestMessages(store, [{ key: { id: 'M1', remoteJid: JID, fromMe: false }, messageTimestamp: 100, message: { conversation: 'hai' } }])
    store.renameContact(JID, 'B1 DA Ali')
    store.upsertContact(JID, 'Ali from the phone')
    expect(store.labelOf(JID)).toBe('Ali from the phone')
  })

  test('a failure before anything was sent is not reported as unsure', () => {
    expect(saveFailure('app-state collection is not synchronized', ['page failed']).state).toBe('not-sent')
    expect(saveFailure('timed out', []).state).toBe('unsure')
  })

  test('a save is refused when the label or the number differs from the preview', () => {
    ingestMessages(store, [{ key: { id: 'M1', remoteJid: JID, fromMe: false }, messageTimestamp: 100, pushName: 'Ali', message: { conversation: 'hai' } }])
    const was = store.labelOf(JID)
    expect(checkContact(store, { chat: JID, name: 'B1 DA Ali', was, recipient: '+60123456789' })).not.toHaveProperty('error')
    expect(checkContact(store, { chat: JID, name: 'B1 DA Ali', was: 'someone else' })).toHaveProperty('error')
    expect(checkContact(store, { chat: JID, name: 'B1 DA Ali', recipient: '+60199999999' })).toHaveProperty('error')
  })

  test('the new name shows on the chat at once', () => {
    ingestMessages(store, [{ key: { id: 'M1', remoteJid: JID, fromMe: false }, messageTimestamp: 100, pushName: 'Ali', message: { conversation: 'hai' } }])
    store.renameContact(JID, 'B1 DA Ali')
    expect(store.labelOf(JID)).toBe('B1 DA Ali')
  })
})
