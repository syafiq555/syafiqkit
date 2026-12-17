import { afterAll, beforeAll, expect, test } from 'bun:test'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { defaultRoutes } from '../src/fetcher.ts'
import { makeGuard } from '../src/guard.ts'
import { HostLimiter } from '../src/limits.ts'
import { optionsFrom } from '../src/options.ts'
import { PageReader, defaultDeps } from '../src/read.ts'
import { instructions } from '../src/tools.ts'

const OFF = optionsFrom({})
const agents: string[] = []
let upstream: ReturnType<typeof Bun.serve>

beforeAll(() => {
  upstream = Bun.serve({
    port: 0,
    hostname: '127.0.0.1',
    fetch: (request) => {
      agents.push(request.headers.get('user-agent') ?? '')
      return new Response('no', { status: 403 })
    },
  })
})

afterAll(() => upstream.stop(true))

async function connect(env: Record<string, string>): Promise<Client> {
  const client = new Client({ name: 'test', version: '1' })
  await client.connect(new StdioClientTransport({ command: process.execPath, args: [`${import.meta.dir}/../src/main.ts`], env: { PATH: process.env.PATH ?? '', HOME: process.env.HOME ?? '', ...env } }))
  return client
}

test('both switches are off unless set to exactly 1', () => {
  expect(OFF).toEqual({ linkPreview: false, screenshots: false })
  expect(optionsFrom({ WEBREAD_LINK_PREVIEW: 'true', WEBREAD_SCREENSHOTS: '0' })).toEqual(OFF)
  expect(optionsFrom({ WEBREAD_LINK_PREVIEW: '1' })).toEqual({ linkPreview: true, screenshots: false })
})

test('with link preview off a refused page is asked once, never as Facebook or Slack', async () => {
  expect(defaultRoutes(false).map((r) => r.name)).toEqual(['impit-chrome'])
  const deps = { ...defaultDeps(OFF), guard: makeGuard({ allowAddresses: ['127.0.0.1'] }), limiter: new HostLimiter() }
  const result = await new PageReader(deps).read(`http://127.0.0.1:${upstream.port}/`, 0)
  expect(result.verdict).toBe('blocked')
  expect(agents.length).toBe(1)
  expect(agents[0]).not.toMatch(/facebook|slack/i)
})

test('with link preview off a Reddit thread skips the JSON recipe', async () => {
  const asked: string[] = []
  const routes = defaultRoutes(false).map((route) => ({
    ...route,
    send: async (url: string) => {
      asked.push(url)
      return { status: 403, headers: new Headers(), body: new Uint8Array(0), truncated: false }
    },
  }))
  await new PageReader({ ...defaultDeps(OFF), guard: async () => undefined as never, routes }).read('https://www.reddit.com/r/malaysia/', 0)
  expect(asked).toEqual(['https://www.reddit.com/r/malaysia/'])
})

test('with screenshots off the reader refuses one even when asked directly', async () => {
  const reader = new PageReader({ ...defaultDeps(OFF), guard: makeGuard({ allowAddresses: ['127.0.0.1'] }) })
  const page = await reader.read(`http://127.0.0.1:${upstream.port}/`, 0)
  expect(await reader.screenshot('http://127.0.0.1/', page, 0)).toEqual({ ok: false, reason: 'screenshots are switched off' })
})

test('a server started with no settings offers no screenshot and names no walled site', async () => {
  const client = await connect({})
  const tool = (await client.listTools()).tools[0]!
  expect(Object.keys(tool.inputSchema.properties ?? {})).toEqual(['url', 'offset'])
  expect(JSON.stringify(tool)).not.toMatch(/screenshot|bot-protected/)
  expect(client.getInstructions()).toBe(instructions(OFF))
  expect(client.getInstructions()).not.toMatch(/screenshot|Zillow/)
  await client.close()
}, 20_000)

test('the settings reach a started server', async () => {
  const client = await connect({ WEBREAD_LINK_PREVIEW: '1', WEBREAD_SCREENSHOTS: '1' })
  const tool = (await client.listTools()).tools[0]!
  expect(Object.keys(tool.inputSchema.properties ?? {})).toContain('screenshot')
  expect(client.getInstructions()).toContain('Zillow')
  await client.close()
}, 20_000)
