import { describe, expect, test } from 'bun:test'
import { describe as describeMessage, localTime, mediaPart, parseWhen, phoneOf, seconds, terms } from '../src/format.ts'

describe('describeMessage', () => {
  test('plain and extended text', () => {
    expect(describeMessage({ conversation: 'hi' })).toEqual({ kind: 'text', body: 'hi' })
    expect(describeMessage({ extendedTextMessage: { text: 'link https://x.test' } })?.body).toBe('link https://x.test')
  })
  test('media keeps its caption, and a bare voice note is labelled', () => {
    expect(describeMessage({ imageMessage: { caption: 'invoice' } })?.body).toBe('[image] invoice')
    expect(describeMessage({ audioMessage: {} })?.body).toBe('[voice note]')
    expect(describeMessage({ ptvMessage: { seconds: 12 } })).toEqual({ kind: 'video note', body: '[video note]' })
    expect(mediaPart({ ptvMessage: { seconds: 12 } })).toEqual({ ptvMessage: { seconds: 12 } })
  })

  test('an unknown message type shows as unsupported, while protocol noise stays out', () => {
    expect(describeMessage({ albumMessage: { expectedImageCount: 3 } })).toEqual({ kind: 'unsupported', body: '[unsupported message: albumMessage]' })
    expect(describeMessage({ reactionMessage: { text: 'x' } })).toBeNull()
    expect(describeMessage({ protocolMessage: { type: 0 } })).toBeNull()
    expect(describeMessage({ messageContextInfo: {} })).toBeNull()
    expect(describeMessage({ documentMessage: { fileName: 'quote.pdf' } })?.body).toBe('[document] quote.pdf')
  })
  test('unwraps disappearing and view-once wrappers', () => {
    expect(describeMessage({ ephemeralMessage: { message: { conversation: 'secret' } } })?.body).toBe('secret')
    expect(describeMessage({ viewOnceMessage: { message: { imageMessage: {} } } })?.body).toBe('[image]')
  })
  test('reactions and protocol messages are not stored', () => {
    expect(describeMessage({ reactionMessage: { text: '👍' } })).toBeNull()
    expect(describeMessage({ protocolMessage: {} })).toBeNull()
    expect(describeMessage(null)).toBeNull()
  })
})

describe('time', () => {
  test('shows Kuala Lumpur time', () => {
    expect(localTime(Date.UTC(2026, 11, 7, 2, 30) / 1000)).toBe('07/12/2026 10:30')
  })
  test('a bare date is local midnight', () => {
    expect(parseWhen('07/12/2026')).toBe(Date.UTC(2026, 11, 6, 16, 0) / 1000)
    expect(parseWhen('2026-12-07')).toBe(Date.UTC(2026, 11, 6, 16, 0) / 1000)
  })
  test('relative windows count back from now', () => {
    expect(parseWhen('2w', 1_000_000)).toBe(1_000_000 - 14 * 86400)
    expect(parseWhen('12h', 1_000_000)).toBe(1_000_000 - 12 * 3600)
  })
  test('rubbish and impossible dates are refused', () => {
    for (const bad of ['last tuesday-ish', '12', '31/02/2026', '13/13/2026', '2026-02-31', '2026-02-31T10:00', '2026-11-13T24:00', '2026-11-13T10:60']) expect(parseWhen(bad)).toBeNull()
  })
  test('an ISO time with its zone keeps that zone', () => {
    expect(parseWhen('2026-12-07T10:30:00+08:00')).toBe(Date.UTC(2026, 11, 7, 2, 30) / 1000)
  })
  test('an ISO time without a zone is local time', () => {
    expect(parseWhen('2026-12-17T16:00')).toBe(Date.UTC(2026, 11, 17, 8, 0) / 1000)
    expect(parseWhen('2026-12-17T16:00:30')).toBe(Date.UTC(2026, 11, 17, 8, 0, 30) / 1000)
  })
  test('an until date includes that whole day', () => {
    expect(parseWhen('13/11/2026', undefined, true)).toBe(parseWhen('14/11/2026'))
  })
  test('protobuf Long timestamps convert', () => {
    expect(seconds({ toNumber: () => 42 })).toBe(42)
    expect(seconds(7)).toBe(7)
  })
})

describe('terms and numbers', () => {
  test('quoted phrases stay whole, case folded', () => {
    expect(terms('Invoice "Final Quote" paid')).toEqual(['invoice', 'final quote', 'paid'])
  })
  test('a stray quote does not poison a term', () => {
    expect(terms('"foo bar')).toEqual(['foo', 'bar'])
  })
  test('a phone jid shows as a number', () => {
    expect(phoneOf('60123456789@s.whatsapp.net')).toBe('+60123456789')
  })
})
