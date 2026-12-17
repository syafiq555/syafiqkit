import { describe, expect, test } from 'bun:test'
import { grantedScopesMatch, SCOPES } from '../src/auth.ts'
import { localTime, mapLimit, matchesAll, messageLine, parseWhen, safeFileName, terms } from '../src/format.ts'

function inZone<T>(zone: string, run: () => T): T {
  const was = process.env.SYAFIQKIT_TZ
  process.env.SYAFIQKIT_TZ = zone
  try {
    return run()
  } finally {
    if (was === undefined) delete process.env.SYAFIQKIT_TZ
    else process.env.SYAFIQKIT_TZ = was
  }
}

describe('dates', () => {
  const now = new Date('2026-11-13T04:00:00Z')

  test('a bare date is midnight in the configured zone, daylight saving included', () => {
    inZone('America/New_York', () => {
      expect(parseWhen('2026-07-01')).toBe('2026-07-01T04:00:00.000Z')
      expect(parseWhen('2026-12-01')).toBe('2026-12-01T05:00:00.000Z')
      expect(localTime('2026-12-01T05:30:00Z')).toBe('01/12/2026 00:30')
    })
    inZone('America/Sao_Paulo', () => {
      expect(parseWhen('2018-11-04')).toBe('2018-11-04T03:00:00.000Z')
    })
    inZone('Asia/Gaza', () => {
      expect(parseWhen('2018-10-27')).toBe('2018-10-26T21:00:00.000Z')
    })
  })

  test('an unknown zone name says so', () => {
    expect(() => inZone('Mars/Olympus', () => parseWhen('2026-07-01'))).toThrow('not a time zone')
  })

  test('relative windows count back from now', () => {
    expect(parseWhen('7d', now)).toBe('2026-11-06T04:00:00.000Z')
    expect(parseWhen('12h', now)).toBe('2026-11-12T16:00:00.000Z')
    expect(parseWhen('2w', now)).toBe('2026-10-30T04:00:00.000Z')
  })

  test('a bare date means Kuala Lumpur midnight, in either written order', () => {
    expect(parseWhen('13/11/2026')).toBe('2026-11-12T16:00:00.000Z')
    expect(parseWhen('2026-11-13')).toBe('2026-11-12T16:00:00.000Z')
    expect(parseWhen('3/1/2026')).toBe('2026-01-02T16:00:00.000Z')
  })

  test('nonsense and impossible dates are refused with the accepted shapes', () => {
    for (const bad of ['last tuesday', '31/02/2026', '13/13/2026', '0/0/2026', '1/1/26', '2026-02-31T10:00', '2026-11-13T24:00']) {
      expect(() => parseWhen(bad)).toThrow('7d, 12h')
    }
    expect(parseWhen('2026-11-13T10:00:00+08:00')).toBe('2026-11-13T02:00:00.000Z')
  })

  test('a time without an offset is read in the configured zone', () => {
    expect(parseWhen('2026-11-13T10:00')).toBe('2026-11-13T02:00:00.000Z')
    expect(parseWhen('2026-11-13T10:00:30')).toBe('2026-11-13T02:00:30.000Z')
  })

  test('shows the time in the configured zone as dd/MM/yyyy HH:mm', () => {
    expect(localTime('2026-11-12T16:05:00Z')).toBe('13/11/2026 00:05')
    expect(localTime(undefined)).toBe('-')
  })
})

describe('search matching', () => {
  test('quoted phrases stay whole and matching ignores case', () => {
    expect(terms('SST "quarterly filing" Hong')).toEqual(['sst', 'quarterly filing', 'hong'])
    expect(matchesAll('Hong said the SST quarterly filing is due', terms('sst "quarterly filing"'))).toBe(true)
    expect(matchesAll('quarterly SST, filing later', terms('"quarterly filing"'))).toBe(false)
  })
})

test('deleted, card-only and quoting messages say so', () => {
  expect(messageLine({ createTime: '2026-11-13T02:30:00Z', deletionMetadata: {} }, 'A')).toContain('A: (deleted)')
  expect(messageLine({ createTime: '2026-11-13T02:30:00Z', cardsV2: [{ card: { header: { title: 'Deploy passed' } } }] }, 'Bot')).toContain('Bot: (card: Deploy passed)')
  expect(messageLine({ createTime: '2026-11-13T02:30:00Z', text: 'yes', quotedMessageMetadata: {} }, 'A')).toContain('A (quoting an earlier message): yes')
  expect(messageLine({ createTime: '2026-11-13T02:30:00Z', text: 'yes', quotedMessageMetadata: { name: 'spaces/A/messages/q' } }, 'A')).toContain('A (quoting spaces/A/messages/q): yes')
})

test('a quote names the quoted message and a short snippet of it', () => {
  const long = 'Setup walkthrough, now 6 short posts.\nThe 2 to 3 minute walkthrough is split into 6 posts'
  const line = messageLine(
    { createTime: '2026-11-13T02:30:00Z', text: 'manual track?', quotedMessageMetadata: { name: 'spaces/A/messages/q', quotedMessageSnapshot: { text: long } } },
    'Hong',
  )
  expect(line).toContain('Hong (quoting "Setup walkthrough, now 6 short posts. The 2 to 3 minute walk…" · spaces/A/messages/q): manual track?')
  const filesOnly = messageLine(
    { createTime: '2026-11-13T02:30:00Z', text: 'this one?', quotedMessageMetadata: { name: 'spaces/A/messages/f', quotedMessageSnapshot: { attachments: [{ contentName: 'film.mp4' }] } } },
    'Hong',
  )
  expect(filesOnly).toContain('Hong (quoting files: film.mp4 · spaces/A/messages/f): this one?')
})

test('message line carries time, sender, files and thread', () => {
  const line = messageLine(
    { name: 'spaces/A/messages/m', createTime: '2026-11-13T02:30:00Z', text: 'see attached', threadReply: true, thread: { name: 'spaces/A/threads/t' }, attachment: [{ contentName: 'quote.pdf' }] },
    'Alya',
  )
  expect(line).toBe('[13/11/2026 10:30] Alya (in thread): see attached\n    files: quote.pdf · message: spaces/A/messages/m · thread: spaces/A/threads/t')
})

test('a message without files still prints its name, so it can be edited', () => {
  expect(messageLine({ name: 'spaces/A/messages/m', createTime: '2026-11-13T02:30:00Z', text: 'hi', thread: { name: 'spaces/A/threads/t' } }, 'Alya')).toBe(
    '[13/11/2026 10:30] Alya: hi\n    message: spaces/A/messages/m · thread: spaces/A/threads/t',
  )
})

test('attachment names cannot climb out of the download folder', () => {
  expect(safeFileName('../../etc/passwd', 0)).toBe('passwd')
  expect(safeFileName('..\\x\\shot.png', 0)).toBe('shot.png')
  expect(safeFileName('.hidden', 1)).toBe('hidden')
  expect(safeFileName('', 2)).toBe('attachment-3')
  expect(safeFileName(undefined, 0)).toBe('attachment-1')
})

test('mapLimit keeps order and caps concurrency', async () => {
  let live = 0
  let peak = 0
  const out = await mapLimit([5, 1, 3, 2], 2, async (n) => {
    live++
    peak = Math.max(peak, live)
    await Bun.sleep(n)
    live--
    return n * 10
  })
  expect(out).toEqual([50, 10, 30, 20])
  expect(peak).toBe(2)
})

test('scope check is exact', () => {
  expect(grantedScopesMatch([...SCOPES].reverse().join(' '))).toBe(true)
  expect(grantedScopesMatch(SCOPES.slice(1).join(' '))).toBe(false)
  expect(grantedScopesMatch([...SCOPES, 'https://www.googleapis.com/auth/chat.spaces'].join(' '))).toBe(false)
  expect(SCOPES).toContain('https://www.googleapis.com/auth/chat.messages')
  expect(SCOPES).not.toContain('https://www.googleapis.com/auth/chat.messages.create')
})
