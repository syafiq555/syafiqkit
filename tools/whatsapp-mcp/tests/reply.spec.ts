import { describe, expect, test } from 'bun:test'
import { ingestChats, ingestMessages } from '../src/ingest.ts'
import { applyReply } from '../src/reply.ts'
import { Store } from '../src/store.ts'
import { checkSend } from '../src/tools.ts'

const GROUP = '120363@g.us'
const LID = '236528@lid'

function seeded(): Store {
  const store = new Store(':memory:')
  ingestChats(store, [{ id: GROUP, name: 'Support' }])
  ingestMessages(store, [
    { key: { id: 'M1', remoteJid: GROUP, fromMe: false, participant: LID }, messageTimestamp: 100, pushName: 'izram', message: { conversation: 'boleh export excel?' } },
    { key: { id: 'M2', remoteJid: GROUP, fromMe: false, participant: LID }, messageTimestamp: 101, pushName: 'izram', message: { conversation: 'export pdf pun' } },
  ])
  return store
}

describe('quote and tag', () => {
  test('a quote and a tag resolve, then become the group id on send', () => {
    const checked = checkSend(seeded(), { chat: GROUP, text: 'Hi @izram, boleh', quote: 'excel', mentions: ['izram'] })
    if ('error' in checked) throw new Error(checked.error)
    expect(checked.quoteId).toBe('M1')
    expect(checked.quoting).toContain('izram: boleh export excel?')
    const out = applyReply(GROUP, { text: 'Hi @izram, boleh' }, checked.reply!, () => LID)
    expect(out).toMatchObject({ content: { text: 'Hi @236528, boleh', mentions: [LID] }, quoted: { key: { id: 'M1', participant: LID } } })
  })

  test('an ambiguous quote, an unknown name, a missing @ and a left member are refused', () => {
    const store = seeded()
    expect(checkSend(store, { chat: GROUP, text: 'ok', quote: 'export' })).toHaveProperty('error', expect.stringContaining('2 messages'))
    expect(checkSend(store, { chat: GROUP, text: '@ali ok', mentions: ['ali'] })).toHaveProperty('error', expect.stringContaining('matches 0'))
    expect(checkSend(store, { chat: GROUP, text: 'ok', mentions: ['izram'] })).toHaveProperty('error', expect.stringContaining('no "@izram"'))
    expect(applyReply(GROUP, { text: '@izram' }, { mentions: [{ name: 'izram', jid: LID }] }, () => null)).toHaveProperty('error')
  })

  test('only the whole @name is rewritten, and a part of a name tags nobody', () => {
    const mentions = [{ name: 'ali', jid: LID }]
    expect(applyReply(GROUP, { text: '@ali mail x@alia.com cc @alia' }, { mentions }, () => '9@lid')).toMatchObject({ content: { text: '@9 mail x@alia.com cc @alia' } })
    expect(checkSend(seeded(), { chat: GROUP, text: '@izr ok', mentions: ['izr'] })).toHaveProperty('error', expect.stringContaining('matches 0'))
  })

  test('the preview names who is tagged and a changed line is refused', () => {
    const args = { chat: GROUP, text: '@izram ok', mentions: ['izram'] }
    expect(checkSend(seeded(), args)).toHaveProperty('tagging', '@izram = izram (tagged by WhatsApp id 236528, no phone number shown)')
    expect(checkSend(seeded(), { ...args, tagging: '@izram = someone' })).toHaveProperty('error', expect.stringContaining('no longer match'))
  })

  test('two people with one name are told apart by the id the error lists', () => {
    const store = seeded()
    ingestMessages(store, [{ key: { id: 'M3', remoteJid: GROUP, fromMe: false, participant: '771122@lid' }, messageTimestamp: 102, pushName: 'izram', message: { conversation: 'me too' } }])
    const refused = checkSend(store, { chat: GROUP, text: '@izram ok', mentions: ['izram'] })
    expect(refused).toHaveProperty('error', expect.stringContaining('(id 236528)'))
    expect(refused).toHaveProperty('error', expect.stringContaining('(id 771122)'))
    expect(checkSend(store, { chat: GROUP, text: '@771122 ok', mentions: ['771122'] })).toHaveProperty('tagging', expect.stringContaining('@771122 = izram'))
  })
})
