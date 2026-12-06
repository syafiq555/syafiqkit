import { describe, expect, test } from 'bun:test'
import { HostLimiter, hostKey } from '../src/limits.ts'

function clock(start = 1_000_000) {
  const state = { t: start }
  return { state, now: () => state.t }
}

describe('HostLimiter', () => {
  test('a burst of eight passes and the ninth is told how long until a token', () => {
    const { now } = clock()
    const limiter = new HostLimiter(now)
    for (let i = 0; i < 8; i++) expect(limiter.admit('a.test').ok).toBe(true)
    const ninth = limiter.admit('a.test')
    expect(ninth.ok).toBe(false)
    if (!ninth.ok) {
      expect(ninth.reason).toBe('tokens')
      expect(ninth.retryInMs).toBe(7_500)
    }
  })

  test('refills one token per 7.5 s, exactly one after 7.5 s', () => {
    const { now, state } = clock()
    const limiter = new HostLimiter(now)
    for (let i = 0; i < 8; i++) limiter.admit('a.test')
    state.t += 7_499
    expect(limiter.admit('a.test').ok).toBe(false)
    state.t += 1
    expect(limiter.admit('a.test').ok).toBe(true)
    expect(limiter.admit('a.test').ok).toBe(false)
  })

  test('never holds more than eight tokens however long the host rests', () => {
    const { now, state } = clock()
    const limiter = new HostLimiter(now)
    limiter.admit('a.test')
    state.t += 10 * 60_000
    for (let i = 0; i < 8; i++) expect(limiter.admit('a.test').ok).toBe(true)
    expect(limiter.admit('a.test').ok).toBe(false)
  })

  test('a 429 cooldown overrides a full bucket', () => {
    const limiter = new HostLimiter(clock().now)
    limiter.tooManyRequests('a.test')
    const denied = limiter.admit('a.test')
    expect(denied.ok).toBe(false)
    if (!denied.ok) expect(denied.reason).toBe('cooldown')
  })

  test('a trailing dot, upper case and a leading www share one bucket', () => {
    const limiter = new HostLimiter(clock().now)
    for (let i = 0; i < 8; i++) expect(limiter.admit(i % 2 ? 'example.com.' : 'Example.COM').ok).toBe(true)
    expect(limiter.admit('www.example.com').ok).toBe(false)
    expect(limiter.admit('example.com.').ok).toBe(false)
    limiter.tooManyRequests('example.com.')
    expect(limiter.coolingDown('example.com')).toBe(true)
  })

  test('other subdomains stay separate, reddit hosts collapse', () => {
    expect(hostKey('old.example.com')).toBe('old.example.com')
    expect(hostKey('old.reddit.com.')).toBe('reddit.com')
    expect(hostKey('np.reddit.com')).toBe('reddit.com')
    expect(hostKey('new.reddit.com')).toBe('reddit.com')
    expect(hostKey('m.reddit.com')).toBe('reddit.com')
    expect(hostKey('evilreddit.com')).toBe('evilreddit.com')
    expect(hostKey('www.reddit.com')).toBe('reddit.com')
    expect(hostKey('notreddit.com')).toBe('notreddit.com')
  })

  test('counts hosts separately', () => {
    const limiter = new HostLimiter(clock().now)
    for (let i = 0; i < 8; i++) limiter.admit('a.test')
    expect(limiter.admit('b.test').ok).toBe(true)
  })

  test('a 429 blocks the host for 10 minutes, then lifts', () => {
    const { now, state } = clock()
    const limiter = new HostLimiter(now)
    limiter.tooManyRequests('a.test')
    const denied = limiter.admit('a.test')
    expect(denied.ok).toBe(false)
    if (!denied.ok) expect(denied.reason).toBe('cooldown')
    state.t += 9 * 60_000
    expect(limiter.coolingDown('a.test')).toBe(true)
    state.t += 61_000
    expect(limiter.admit('a.test').ok).toBe(true)
  })
})
