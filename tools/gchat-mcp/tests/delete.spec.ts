import { describe, expect, test } from 'bun:test'
import { mkdtempSync, readFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { Chat } from '../src/chat.ts'
import type { Google } from '../src/google.ts'
import { registerTools } from '../src/tools.ts'

const MINE = {
  name: 'spaces/AAA/messages/m1',
  createTime: '2026-11-13T23:57:00Z',
  text: 'Old post',
  sender: { name: 'users/1' },
  attachment: [{ contentName: 'v1.pdf' }],
}
const ARGS = { recipient: 'CRP45', message: MINE.name, version: MINE.createTime, was: 'Old post', sent: '14/11/2026 07:57', files: 'v1.pdf' }

async function connect(message: Record<string, unknown> = MINE, failure?: string) {
  const removed: string[] = []
  const chat = {
    message: async () => message,
    self: async () => ({ id: 'users/1', name: 'Syafiq' }),
    senderOf: async () => 'Hong Liang',
    resolveSpace: async () => ({ name: 'spaces/AAA', displayName: 'CRP45', spaceType: 'SPACE' }),
    label: async () => 'CRP45',
    remove: async (name: string) => {
      if (failure) throw new Error(failure)
      removed.push(name)
    },
  } as unknown as Chat
  const log = join(mkdtempSync(join(tmpdir(), 'gchat-')), 'sent.log')
  const server = new McpServer({ name: 'gchat', version: 't' })
  registerTools(server, chat, log)
  const client = new Client({ name: 't', version: '1' })
  const [a, b] = InMemoryTransport.createLinkedPair()
  await Promise.all([server.connect(a), client.connect(b)])
  const call = async (name: string, args: Record<string, unknown>) => {
    const res: any = await client.callTool({ name, arguments: args })
    return { text: String(res.content[0].text), isError: !!res.isError }
  }
  return { client, call, removed, log }
}

describe('message_delete', () => {
  test('only the delete itself is locked behind the permission prompt', async () => {
    const { client } = await connect()
    const tools = (await client.listTools()).tools
    const meta = (name: string) => tools.find((t) => t.name === name)?._meta ?? {}
    expect(meta('message_delete')['anthropic/requiresUserInteraction']).toBe(true)
    expect(meta('message_delete_preview')['anthropic/requiresUserInteraction']).toBeUndefined()
  })

  test('the preview shows the text and files, and deletes nothing', async () => {
    const { call, removed } = await connect()
    const { text } = await call('message_delete_preview', { message: MINE.name })
    expect(text).toContain('Delete your message in CRP45 (spaces/AAA), sent 14/11/2026 07:57.')
    expect(text).toContain('cannot be brought back')
    expect(text).toContain('Deleted with it: 1 file (v1.pdf).')
    expect(text).toContain('sent: 14/11/2026 07:57\nfiles: v1.pdf\n')
    expect(text).toContain('Text to be deleted:\nOld post')
    expect(removed).toEqual([])
  })

  test('deletes when everything matches, and keeps the text in the log', async () => {
    const { call, removed, log } = await connect()
    const { text } = await call('message_delete', ARGS)
    expect(text).toStartWith('Deleted your message in CRP45 (spaces/AAA)')
    expect(removed).toEqual([MINE.name])
    expect(readFileSync(log, 'utf8')).toContain('\tDELETED\tspaces/AAA/messages/m1\t"Old post"\t"v1.pdf"')
  })

  for (const [field, value] of [['recipient', 'Dourr'], ['was', 'Another post'], ['version', '2026-01-01T00:00:00Z'], ['sent', '14/11/2026 08:30'], ['files', 'v2.pdf']] as const) {
    test(`refuses a wrong ${field}`, async () => {
      const { call, removed, log } = await connect()
      const { text } = await call('message_delete', { ...ARGS, [field]: value })
      expect(text).toStartWith('NOT DELETED')
      expect(removed).toEqual([])
      expect(existsSync(log)).toBe(false)
    })
  }

  test("refuses someone else's message", async () => {
    const { call, removed } = await connect({ ...MINE, sender: { name: 'users/2' } })
    const { text, isError } = await call('message_delete', ARGS)
    expect(isError).toBe(true)
    expect(text).toContain('Only your own messages can be deleted')
    expect(removed).toEqual([])
  })

  test('a Google refusal says the message is still there', async () => {
    const { call } = await connect(MINE, 'Google API 400: message has replies')
    expect((await call('message_delete', ARGS)).text).toStartWith('NOT DELETED: Google refused')
  })

  test('a message that vanished meanwhile is never called still there', async () => {
    const { call } = await connect(MINE, 'Google API 404: not found')
    const { text } = await call('message_delete', ARGS)
    expect(text).toContain('already deleted or not found')
    expect(text).not.toContain('still there')
  })

  test('retrying after an unsure delete that worked says an earlier attempt may have done it', async () => {
    const { call, removed } = await connect({ ...MINE, deletionMetadata: {} })
    const { text, isError } = await call('message_delete', ARGS)
    expect(isError).toBe(true)
    expect(text).toContain('an earlier attempt may have')
    expect(removed).toEqual([])
  })

  test('a timeout is unsure, never reported as deleted', async () => {
    const { call } = await connect(MINE, 'No answer from Google within 30 s')
    expect((await call('message_delete', ARGS)).text).toStartWith('UNSURE WHETHER DELETED')
  })

  test('the request never forces threaded replies away', async () => {
    const calls: unknown[][] = []
    const chat = new Chat({ call: async (...args: unknown[]) => (calls.push(args), {}) } as unknown as Google)
    await chat.remove(MINE.name)
    expect(calls).toEqual([['DELETE', 'https://chat.googleapis.com/v1/spaces/AAA/messages/m1?force=false']])
  })
})
