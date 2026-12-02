import { describe, expect, test } from 'bun:test'
import { TokenSource, grantedScopesMatch } from '../src/auth.ts'
import { Google } from '../src/google.ts'

const creds = () => ({ clientId: 'c', clientSecret: 's' })
const refresh = () => 'r'

function tokenServer() {
  let n = 0
  const fetcher = async () => {
    n += 1
    return new Response(JSON.stringify({ access_token: `t${n}`, expires_in: 3600 }))
  }
  return { fetcher, count: () => n }
}

describe('TokenSource', () => {
  test('caches until a minute before expiry, then refreshes', async () => {
    let now = 0
    const server = tokenServer()
    const source = new TokenSource(server.fetcher, () => now, creds, refresh)
    expect(await source.get()).toBe('t1')
    now = 3_500_000
    expect(await source.get()).toBe('t1')
    now = 3_545_000
    expect(await source.get()).toBe('t2')
    expect(server.count()).toBe(2)
  })

  test('explains a revoked sign-in', async () => {
    const fetcher = async () => new Response(JSON.stringify({ error: 'invalid_grant', error_description: 'Token has been expired or revoked.' }), { status: 400 })
    const source = new TokenSource(fetcher, Date.now, creds, refresh)
    await expect(source.get()).rejects.toThrow('gsheets-mcp auth')
  })
})

describe('Google.call', () => {
  test('refreshes once on 401 and retries', async () => {
    const server = tokenServer()
    const source = new TokenSource(server.fetcher, Date.now, creds, refresh)
    const seen: string[] = []
    const api = async (_url: string, init?: RequestInit) => {
      const auth = (init?.headers as Record<string, string>).Authorization!
      seen.push(auth)
      return auth === 'Bearer t1' ? new Response('{"error":{"message":"expired"}}', { status: 401 }) : new Response('{"ok":true}')
    }
    const g = new Google(source, api)
    expect(await g.call('GET', 'https://example.test')).toEqual({ ok: true })
    expect(seen).toEqual(['Bearer t1', 'Bearer t2'])
  })

  test('waits and retries when the per-minute quota answers 429', async () => {
    const source = new TokenSource(tokenServer().fetcher, Date.now, creds, refresh)
    let calls = 0
    const waits: number[] = []
    const api = async () => (++calls < 3 ? new Response('{"error":{"message":"Quota exceeded"}}', { status: 429 }) : new Response('{"ok":true}'))
    const g = new Google(source, api, async (ms) => { waits.push(ms) })
    expect(await g.call('POST', 'https://example.test', { body: {} })).toEqual({ ok: true })
    expect(calls).toBe(3)
    expect(waits.length).toBe(2)
    expect(waits[0]!).toBeGreaterThanOrEqual(1_000)
    expect(waits[0]!).toBeLessThan(2_000)
    expect(waits[1]!).toBeGreaterThanOrEqual(2_000)
    expect(waits[1]!).toBeLessThan(3_000)
  })

  test('honours Retry-After when it asks for longer than the backoff', async () => {
    const source = new TokenSource(tokenServer().fetcher, Date.now, creds, refresh)
    let calls = 0
    const waits: number[] = []
    const api = async () => (++calls < 2 ? new Response('{}', { status: 429, headers: { 'Retry-After': '5' } }) : new Response('{"ok":true}'))
    const g = new Google(source, api, async (ms) => { waits.push(ms) })
    expect(await g.call('GET', 'https://example.test')).toEqual({ ok: true })
    expect(waits[0]!).toBeGreaterThanOrEqual(5_000)
    expect(waits[0]!).toBeLessThan(6_000)
  })

  test('refreshes the token when a 401 follows a 429', async () => {
    const server = tokenServer()
    const source = new TokenSource(server.fetcher, Date.now, creds, refresh)
    const seen: Array<[string, number]> = []
    let calls = 0
    const api = async (_url: string, init?: RequestInit) => {
      const auth = (init?.headers as Record<string, string>).Authorization!
      const status = ++calls === 1 ? 429 : auth === 'Bearer t1' ? 401 : 200
      seen.push([auth, status])
      return new Response(status === 200 ? '{"ok":true}' : '{}', { status })
    }
    const g = new Google(source, api, async () => {})
    expect(await g.call('GET', 'https://example.test')).toEqual({ ok: true })
    expect(seen).toEqual([['Bearer t1', 429], ['Bearer t1', 401], ['Bearer t2', 200]])
  })

  test('gives up with the quota error after the last backoff', async () => {
    const source = new TokenSource(tokenServer().fetcher, Date.now, creds, refresh)
    let calls = 0
    const g = new Google(source, async () => { calls++; return new Response('{"error":{"message":"Quota exceeded"}}', { status: 429 }) }, async () => {})
    await expect(g.call('GET', 'https://example.test')).rejects.toThrow('Google API 429: Quota exceeded')
    expect(calls).toBe(6)
  })

  test('surfaces Google error messages', async () => {
    const source = new TokenSource(tokenServer().fetcher, Date.now, creds, refresh)
    const g = new Google(source, async () => new Response('{"error":{"message":"Unable to parse range"}}', { status: 400 }))
    await expect(g.call('GET', 'https://example.test')).rejects.toThrow('Google API 400: Unable to parse range')
  })
})

test('scope check is exact and order-free', () => {
  expect(grantedScopesMatch('https://www.googleapis.com/auth/drive.readonly https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/spreadsheets')).toBe(true)
  expect(grantedScopesMatch('https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/spreadsheets')).toBe(false)
  expect(grantedScopesMatch('https://www.googleapis.com/auth/spreadsheets')).toBe(false)
  expect(grantedScopesMatch('https://www.googleapis.com/auth/spreadsheets https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/drive')).toBe(false)
})
