import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { defaultRoutes } from '../src/fetcher.ts'
import { makeGuard } from '../src/guard.ts'
import { HostLimiter } from '../src/limits.ts'
import { PageReader, type ReaderDeps } from '../src/read.ts'
import { SHOT_MAX_BYTES, findChromium, takeScreenshot } from '../src/screenshot.ts'
import { ALL_ON } from '../src/options.ts'
import { INSTRUCTIONS, registerTools } from '../src/tools.ts'

const chromium = findChromium()
const paragraph = 'The committee met on Tuesday to review the proposal in detail and recorded each objection raised by members. '.repeat(10)
const html = { 'content-type': 'text/html; charset=utf-8' }
const hits: string[] = []
let server: ReturnType<typeof Bun.serve>
let base = ''

beforeAll(() => {
  server = Bun.serve({
    port: 0,
    hostname: '127.0.0.1',
    fetch(req) {
      const url = new URL(req.url)
      hits.push(url.pathname)
      switch (url.pathname) {
        case '/open':
          return new Response(`<html><head><title>Budget</title></head><body><article><p>${paragraph}</p></article></body></html>`, { headers: html })
        case '/tall':
          return new Response(`<html><body style="margin:0"><div style="height:5000px;background:linear-gradient(red,blue)">tall</div></body></html>`, { headers: html })
        case '/sneaky':
          return new Response(
            `<html><body><p>${paragraph}</p><img src="http://localhost:${server.port}/via-localhost.png"><img src="/hop"><img src="/to-data"><script>fetch('http://10.0.0.1/admin').catch(()=>{})</script></body></html>`,
            { headers: html },
          )
        case '/hop':
          return new Response(null, { status: 302, headers: { location: `http://localhost:${server.port}/after-hop.png` } })
        case '/to-private':
          return new Response(null, { status: 302, headers: { location: 'http://10.0.0.1/admin' } })
        case '/bot-check':
          return new Response('<html><head><title>Access</title></head><body><div id="px-captcha"></div><p>Press and hold to confirm you are a human.</p></body></html>', { headers: html })
        case '/spin':
          return new Response('<html><body><p>busy</p><script>while (true) {}</script></body></html>', { headers: html })
        case '/limited':
          return new Response('slow down', { status: 429 })
        case '/moved':
          return new Response(null, { status: 302, headers: { location: '/open' } })
        case '/late':
          return new Response(`<html><body><p>${paragraph}</p><script>setTimeout(() => { location.href = '/late-hop' }, 300)</script></body></html>`, { headers: html })
        case '/late-hop':
          return new Response(null, { status: 302, headers: { location: '/open' } })
        case '/loop':
          return new Response(null, { status: 302, headers: { location: '/loop' } })
        case '/to-file':
          return new Response(null, { status: 302, headers: { location: 'file:///etc/hosts' } })
        case '/to-data':
          return new Response(null, { status: 302, headers: { location: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=' } })
        case '/missing':
          return new Response('gone', { status: 404 })
        default:
          return new Response('nothing', { status: 404 })
      }
    },
  })
  base = `http://127.0.0.1:${server.port}`
})

afterAll(() => server.stop(true))

function deps(overrides: Partial<ReaderDeps> = {}): ReaderDeps {
  return {
    guard: makeGuard({ allowAddresses: ['127.0.0.1'] }),
    limiter: new HostLimiter(),
    routes: defaultRoutes(true),
    readPdf: async () => ({ ok: true, text: '' }),
    deadlineMs: 10_000,
    now: Date.now,
    screenshots: true,
    ...overrides,
  }
}

async function client(reader: PageReader): Promise<Client> {
  const mcp = new McpServer({ name: 'webread', version: '1.0.0' }, { instructions: INSTRUCTIONS })
  registerTools(mcp, ALL_ON, reader)
  const [a, b] = InMemoryTransport.createLinkedPair()
  const c = new Client({ name: 'test', version: '1' })
  await Promise.all([mcp.connect(a), c.connect(b)])
  return c
}

type Block = { type: string; text?: string; data?: string; mimeType?: string }

describe('without a browser', () => {
  test('a default call returns text only and never looks for a browser', async () => {
    let looked = false
    const c = await client(new PageReader(deps({ browser: () => ((looked = true), null) })))
    const result = await c.callTool({ name: 'read_page', arguments: { url: `${base}/open` } })
    const content = result.content as Block[]
    expect(content).toHaveLength(1)
    expect(content[0]?.text).not.toContain('screenshot:')
    expect(looked).toBe(false)
  })

  test('a missing browser says so and leaves the text verdict alone', async () => {
    const c = await client(new PageReader(deps({ browser: () => null })))
    const result = await c.callTool({ name: 'read_page', arguments: { url: `${base}/open`, screenshot: true } })
    const content = result.content as Block[]
    expect(content).toHaveLength(1)
    expect(content[0]?.text).toContain('verdict: real')
    expect(content[0]?.text).toContain('screenshot: not taken (no Chromium found; run: bunx playwright install chromium-headless-shell)')
  })

  test('skips a not_found page, a later page and an unfetched URL', async () => {
    const reader = new PageReader(deps({ browser: () => '/should/not/launch' }))
    const missing = await reader.read(`${base}/missing`, 0)
    expect(await reader.screenshot(`${base}/missing`, missing, 0)).toEqual({ ok: false, reason: 'skipped because the verdict is not_found' })
    const open = await reader.read(`${base}/open`, 0)
    expect(await reader.screenshot(`${base}/open`, open, 100)).toEqual({ ok: false, reason: 'only taken on the first page (offset 0)' })
    const refused = await reader.read(`${base}/to-private`, 0)
    expect(refused.fetched).toBe(false)
    expect(await reader.screenshot(`${base}/to-private`, refused, 0)).toEqual({ ok: false, reason: 'the page was not fetched' })
  })
})

describe.skipIf(!chromium)('with Chromium', () => {
  test('returns a JPEG image block under the size cap', async () => {
    const c = await client(new PageReader(deps()))
    const result = await c.callTool({ name: 'read_page', arguments: { url: `${base}/open`, screenshot: true } })
    const content = result.content as Block[]
    expect(content).toHaveLength(2)
    expect(content[0]?.text).toContain('screenshot: taken (1280x800 JPEG')
    expect(content[0]?.text).toContain('screenshot_verdict: real')
    expect(content[1]?.type).toBe('image')
    expect(content[1]?.mimeType).toBe('image/jpeg')
    const bytes = Buffer.from(content[1]?.data ?? '', 'base64')
    expect(bytes[0]).toBe(0xff)
    expect(bytes[1]).toBe(0xd8)
    expect(bytes.length).toBeLessThanOrEqual(SHOT_MAX_BYTES)
  }, 30_000)

  test('a bot check is shot but judged blocked, and the line says the picture is not the page', async () => {
    const c = await client(new PageReader(deps()))
    const result = await c.callTool({ name: 'read_page', arguments: { url: `${base}/bot-check`, screenshot: true } })
    const text = (result.content as Block[])[0]?.text ?? ''
    expect(text).toContain('screenshot_verdict: blocked')
    expect(text).toContain('not the page itself')
  }, 30_000)

  test('a tall page is cut at two screens', async () => {
    const shot = await takeScreenshot(`${base}/tall`, { guard: makeGuard({ allowAddresses: ['127.0.0.1'] }), limiter: new HostLimiter(), budgetMs: 20_000, executable: findChromium })
    expect(shot.ok && shot.height).toBe(1600)
  }, 30_000)

  test('subresources, scripted fetches and redirect hops to private addresses are refused', async () => {
    hits.length = 0
    const shot = await takeScreenshot(`${base}/sneaky`, { guard: makeGuard({ allowAddresses: ['127.0.0.1'] }), limiter: new HostLimiter(), budgetMs: 20_000, executable: findChromium })
    expect(shot.ok).toBe(true)
    expect(shot.ok && shot.refused).toBeGreaterThanOrEqual(3)
    expect(hits).toContain('/hop')
    expect(hits).toContain('/to-data')
    expect(hits).not.toContain('/via-localhost.png')
    expect(hits).not.toContain('/after-hop.png')
  }, 30_000)

  test('a page that redirects to a private address is not shot', async () => {
    const shot = await takeScreenshot(`${base}/to-private`, { guard: makeGuard({ allowAddresses: ['127.0.0.1'] }), limiter: new HostLimiter(), budgetMs: 20_000, executable: findChromium })
    expect(shot.ok).toBe(false)
    expect(!shot.ok && shot.reason).toContain('refused')
  }, 30_000)

  test('the real guard refuses the loopback page itself', async () => {
    const shot = await takeScreenshot(`${base}/open`, { guard: makeGuard(), limiter: new HostLimiter(), budgetMs: 20_000, executable: findChromium })
    expect(!shot.ok && shot.reason).toContain('refused')
  }, 30_000)

  const shotOf = (path: string, limiter = new HostLimiter(), budgetMs = 20_000) =>
    takeScreenshot(`${base}${path}`, { guard: makeGuard({ allowAddresses: ['127.0.0.1'] }), limiter, budgetMs, executable: findChromium })

  test('a page that never stops running is cut off at the budget', async () => {
    const started = Date.now()
    const shot = await shotOf('/spin', new HostLimiter(), 4_000)
    expect(shot.ok).toBe(false)
    expect(Date.now() - started).toBeLessThan(12_000)
  }, 30_000)

  test('a 429 sets the host cooldown', async () => {
    const limiter = new HostLimiter()
    const shot = await shotOf('/limited', limiter)
    expect(shot.ok).toBe(false)
    expect(limiter.coolingDown('127.0.0.1')).toBe(true)
  }, 30_000)

  test('a main-page redirect lands the browser on the new address', async () => {
    const shot = await shotOf('/moved')
    expect(shot.ok && shot.finalUrl).toBe(`${base}/open`)
  }, 30_000)

  test('a redirect the page makes after loading is followed', async () => {
    const shot = await shotOf('/late')
    expect(shot.ok && shot.finalUrl).toBe(`${base}/open`)
  }, 30_000)

  test('a redirect loop stops after five hops', async () => {
    const shot = await shotOf('/loop', new HostLimiter(Date.now, 20))
    expect(!shot.ok && shot.reason).toBe('more than 5 redirects')
  }, 30_000)

  test('a spent budget says so instead of blaming the page', async () => {
    const shot = await shotOf('/open', new HostLimiter(), 1)
    expect(!shot.ok && shot.reason).toContain('time budget ran out')
  }, 30_000)

  test('the tool saves the picture and says how much of the page it covers', async () => {
    const c = await client(new PageReader(deps()))
    const result = await c.callTool({ name: 'read_page', arguments: { url: `${base}/tall`, screenshot: true } })
    const text = (result.content as Block[])[0]?.text ?? ''
    expect(text).toContain('the top 1600 of 5000 px')
    const file = text.match(/screenshot_file: (\S+)/)?.[1] ?? ''
    expect(await Bun.file(file).exists()).toBe(true)
  }, 30_000)

  test('a main-page redirect to a file: URL is refused', async () => {
    const shot = await shotOf('/to-file')
    expect(!shot.ok && shot.reason).toContain('file: URL, which is refused')
  }, 30_000)

  test('an empty bucket stops the navigation without fetching', async () => {
    const limiter = new HostLimiter(Date.now, 0)
    hits.length = 0
    const shot = await takeScreenshot(`${base}/open`, { guard: makeGuard({ allowAddresses: ['127.0.0.1'] }), limiter, budgetMs: 20_000, executable: findChromium })
    expect(shot.ok).toBe(false)
    expect(!shot.ok && shot.reason).toContain('rate limit')
    expect(hits).not.toContain('/open')
  }, { timeout: 30_000, retry: 2 })
})
