import { afterAll, beforeAll, expect, test } from 'bun:test'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { defaultRoutes } from '../src/fetcher.ts'
import { makeGuard } from '../src/guard.ts'
import { HostLimiter } from '../src/limits.ts'
import { ALL_ON } from '../src/options.ts'
import { PageReader } from '../src/read.ts'
import { INSTRUCTIONS, registerTools } from '../src/tools.ts'

let upstream: ReturnType<typeof Bun.serve>
let client: Client

beforeAll(async () => {
  upstream = Bun.serve({
    port: 0,
    hostname: '127.0.0.1',
    fetch: () => new Response('plain words', { headers: { 'content-type': 'text/plain' } }),
  })
  const reader = new PageReader({
    guard: makeGuard({ allowAddresses: ['127.0.0.1'] }),
    limiter: new HostLimiter(),
    routes: defaultRoutes(true),
    readPdf: async () => ({ ok: true, text: '' }),
    deadlineMs: 10_000,
    now: Date.now,
  })
  const server = new McpServer({ name: 'webread', version: '1.0.0' }, { instructions: INSTRUCTIONS })
  registerTools(server, ALL_ON, reader)
  const [a, b] = InMemoryTransport.createLinkedPair()
  client = new Client({ name: 'test', version: '1' })
  await Promise.all([server.connect(a), client.connect(b)])
})

afterAll(() => upstream.stop(true))

test('the instructions stay under 1,000 characters and name the rule', () => {
  expect(INSTRUCTIONS.length).toBeLessThan(1000)
  expect(INSTRUCTIONS).toContain('verdict: real')
})

test('read_page is read-only, open-world and always loaded', async () => {
  const { tools } = await client.listTools()
  const tool = tools.find((t) => t.name === 'read_page')!
  expect(tools.length).toBe(1)
  expect(tool.annotations?.readOnlyHint).toBe(true)
  expect(tool.annotations?.openWorldHint).toBe(true)
  expect(tool._meta?.['anthropic/alwaysLoad']).toBe(true)
})

test('a call returns one text block marked untrusted', async () => {
  const result = await client.callTool({ name: 'read_page', arguments: { url: `http://127.0.0.1:${upstream.port}/` } })
  const content = result.content as { type: string; text: string }[]
  expect(content.length).toBe(1)
  expect(content[0]!.text).toContain('verdict: real')
  expect(content[0]!.text).toContain('plain words')
  expect(result._meta).toEqual({ provenance: { untrusted_content: true } })
})
