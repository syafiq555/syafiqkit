import { describe, expect, test } from 'bun:test'
import { existsSync, mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import type { Chat } from '../src/chat.ts'
import { MAX_SEND_CHARS, registerTools, sendId } from '../src/tools.ts'
import { sendPreview } from '../src/format.ts'

const SPACE = { name: 'spaces/AAA', displayName: 'Autorentic', spaceType: 'SPACE' as const }
const OLD = { name: 'spaces/AAA/messages/old', createTime: '2026-11-13T01:00:00Z', text: 'earlier', sender: { name: 'users/9' } }
const NEW = { name: 'spaces/AAA/messages/new', createTime: '2026-11-13T01:05:00Z', text: 'actually never mind', sender: { name: 'users/9' } }

const ROOT = { name: 'spaces/AAA/messages/root', createTime: '2026-11-13T05:13:00Z', text: 'Maybe meta has different format, content not fit in screen. Might need different format for different platform', sender: { name: 'users/7' }, thread: { name: 'spaces/AAA/threads/root' } }
const EDITED = { ...ROOT, name: 'spaces/AAA/messages/edited', lastUpdateTime: '2026-11-13T05:20:00Z' }
const REPLY = { name: 'spaces/AAA/messages/reply', createTime: '2026-11-13T05:15:00Z', text: 'in a thread', sender: { name: 'users/7' }, thread: { name: 'spaces/AAA/threads/root' }, threadReply: true }
const GONE = { ...ROOT, name: 'spaces/AAA/messages/gone', deletionMetadata: {} }
const SHOT = { name: 'spaces/AAA/messages/shot', createTime: '2026-11-13T05:13:00Z', sender: { name: 'users/7' }, attachment: [{ contentName: 'fb-feed.png' }], thread: { name: 'spaces/AAA/threads/shot' } }
const BY_NAME: Record<string, unknown> = Object.fromEntries([ROOT, EDITED, REPLY, GONE, SHOT].map((m) => [m.name, m]))
const ROOT_LABEL = 'Man Hou, 13/11/2026 13:13: "Maybe meta has different format, content not fit in screen. …"'
const EDITED_LABEL = 'Man Hou, 13/11/2026 13:13, edited 13/11/2026 13:20: "Maybe meta has different format, content not fit in screen. …"'

async function connect(latest: typeof OLD | null = OLD) {
  const sent: { space: string; text: string; thread?: string; quote?: { name: string; lastUpdateTime: string } }[] = []
  let current = latest
  const chat = {
    resolveSpace: async () => SPACE,
    label: async () => 'Autorentic',
    senderOf: async () => 'Man Hou',
    latest: async () => current,
    first: async (_space: string, thread: string) => (thread === ROOT.thread.name ? ROOT : null),
    message: async (name: string) => {
      if (!BY_NAME[name]) throw new Error('Google API 404: not found')
      return BY_NAME[name]
    },
    send: async (space: string, { text, thread, quote }: { text: string; thread?: string; quote?: { name: string; lastUpdateTime: string } }) => {
      sent.push(quote ? { space, text, thread, quote } : { space, text, thread })
      return { name: 'spaces/AAA/messages/m1', createTime: '2026-11-13T02:00:00Z', thread: { name: 'spaces/AAA/threads/t1' } }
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
  return { client, call, sent, log, moveOn: () => (current = NEW) }
}

describe('message_send is a hard lock in Claude Code', () => {
  test('only message_send carries requiresUserInteraction, as the JSON boolean true', async () => {
    const { client } = await connect()
    const tools = (await client.listTools()).tools
    const meta = (name: string) => tools.find((t) => t.name === name)?._meta ?? {}
    expect(meta('message_send')['anthropic/requiresUserInteraction']).toBe(true)
    expect(meta('message_send_preview')['anthropic/requiresUserInteraction']).toBeUndefined()
    expect(meta('messages_list')['anthropic/requiresUserInteraction']).toBeUndefined()
  })
})

describe('message_send_preview', () => {
  test('returns who, size and last message, plus the newest message name, and sends nothing', async () => {
    const { call, sent } = await connect()
    const { text } = await call('message_send_preview', { space: 'spaces/AAA', text: 'Deploy done' })
    expect(text).toBe(
      'Send as you to Autorentic (spaces/AAA) [space], as a new top-level message. 1 line, 11 chars. Last message there: Man Hou, 13/11/2026 09:00.\nCall message_send on its own: a note, card or commit that says this was sent waits until it returns Sent, since a refused send is often reworded.\nrecipient: Autorentic\nafterMessage: spaces/AAA/messages/old',
    )
    expect(sent).toEqual([])
  })

  test('an empty chat reports afterMessage none', async () => {
    const { call } = await connect(null)
    const { text } = await call('message_send_preview', { space: 'spaces/AAA', text: 'hi' })
    expect(text.endsWith('afterMessage: none')).toBe(true)
  })
})

describe('message_send', () => {
  test('posts when afterMessage is still the newest message, and logs it', async () => {
    const { call, sent, log } = await connect()
    const { text } = await call('message_send', { recipient: 'Autorentic', space: 'spaces/AAA', text: 'Deploy done', afterMessage: 'spaces/AAA/messages/old' })
    expect(text).toContain('Sent to Autorentic (spaces/AAA)')
    expect(text).toContain('daily work log')
    expect(sent).toEqual([{ space: 'spaces/AAA', text: 'Deploy done', thread: undefined }])
    expect(readFileSync(log, 'utf8')).toContain('"Deploy done"')
  })

  test('a thread reply is not sent if the thread moved on after the preview', async () => {
    const { call, sent, log, moveOn } = await connect()
    moveOn()
    const { text } = await call('message_send', {
      recipient: 'Autorentic',
      space: 'spaces/AAA',
      thread: 'spaces/AAA/threads/t',
      text: 'ok sure',
      afterMessage: 'spaces/AAA/messages/old',
    })
    expect(text).toContain('NOT SENT: the chat moved on since the preview')
    expect(text).toContain('actually never mind')
    expect(sent).toEqual([])
    expect(existsSync(log)).toBe(false)
  })

  test('a new top-level post in a space is not held back by chatter elsewhere', async () => {
    const { call, sent, moveOn } = await connect()
    moveOn()
    const { text } = await call('message_send', { recipient: 'Autorentic', space: 'spaces/AAA', text: 'Release note', afterMessage: 'spaces/AAA/messages/old' })
    expect(text).toContain('Sent to Autorentic')
    expect(sent.length).toBe(1)
  })

  test('the same text after the same preview carries the same message id, so Google can refuse a double post', () => {
    const a = sendId('spaces/AAA', 'spaces/AAA/messages/old', { body: 'hi', files: [] })
    expect(a).toMatch(/^client-[0-9a-f]{56}$/)
    expect(sendId('spaces/AAA', 'spaces/AAA/messages/old', { body: 'hi', files: [] })).toBe(a)
    expect(sendId('spaces/AAA', 'spaces/AAA/messages/old', { body: 'hi again', files: [] })).not.toBe(a)
    expect(sendId('spaces/AAA', 'spaces/AAA/messages/old', { body: 'hi', files: [], quote: ROOT.name })).not.toBe(a)
  })

  test('text over the cap is refused with a nudge to split it, and nothing is sent', async () => {
    const { call, sent } = await connect()
    const { text, isError } = await call('message_send', { recipient: 'Autorentic', space: 'spaces/AAA', text: 'x'.repeat(MAX_SEND_CHARS + 1), afterMessage: 'spaces/AAA/messages/old' })
    expect(isError).toBe(true)
    expect(text).toContain('split it at a section boundary into several messages')
    expect(sent).toEqual([])
  })

  test('a recipient that does not match the space is refused', async () => {
    const { call, sent } = await connect()
    const { text } = await call('message_send', { recipient: 'Man Hou', space: 'spaces/AAA', text: 'x', afterMessage: 'spaces/AAA/messages/old' })
    expect(text).toBe('NOT SENT: recipient "Man Hou" does not match Autorentic (spaces/AAA). Preview again with the same text and show the user the right name.')
    expect(sent).toEqual([])
  })

  test('afterMessage none on an empty chat sends', async () => {
    const { call, sent } = await connect(null)
    await call('message_send', { recipient: 'Autorentic', space: 'spaces/AAA', text: 'first!', afterMessage: 'none' })
    expect(sent.length).toBe(1)
  })

  test('a display name instead of a space name is refused, so the prompt names the real target', async () => {
    const { call, sent } = await connect()
    const out = await call('message_send', { space: 'Autorentic', text: 'x', afterMessage: 'spaces/AAA/messages/old' })
    expect(out.isError).toBe(true)
    expect(sent).toEqual([])
  })

  test('a thread from another space is refused', async () => {
    const { call, sent } = await connect()
    const { text } = await call('message_send', { recipient: 'Autorentic', space: 'spaces/AAA', text: 'x', thread: 'spaces/BBB/threads/t', afterMessage: 'spaces/AAA/messages/old' })
    expect(text).toContain('not in spaces/AAA')
    expect(sent).toEqual([])
  })
})

describe('thread reply', () => {
  test('the preview names the post that opened the thread, so the user can tell which thread the reply lands in', async () => {
    const { call } = await connect()
    const { text } = await call('message_send_preview', { space: 'spaces/AAA', text: 'answers', thread: ROOT.thread.name })
    expect(text).toContain(`as a reply in the thread under ${ROOT_LABEL}.`)
  })

  test('a thread whose opening post cannot be read still says it is a thread reply', async () => {
    const { call } = await connect()
    const { text } = await call('message_send_preview', { space: 'spaces/AAA', text: 'answers', thread: 'spaces/AAA/threads/gone' })
    expect(text).toContain('as a reply in a thread.')
  })
})

describe('quote in reply', () => {
  test('the preview names whose message is quoted, when, and its opening words, as the quoting value', async () => {
    const { call, sent } = await connect()
    const { text } = await call('message_send_preview', { space: 'spaces/AAA', text: 'post it as a reel', quote: ROOT.name })
    expect(text).toContain('as a new top-level message')
    expect(text.endsWith(`quoting: ${ROOT_LABEL}`)).toBe(true)
    expect(sent).toEqual([])
  })

  test('a post that is only a file is named by its file', async () => {
    const { call } = await connect()
    const { text } = await call('message_send_preview', { space: 'spaces/AAA', text: 'nice', quote: SHOT.name })
    expect(text).toContain('quoting: Man Hou, 13/11/2026 13:13: files: fb-feed.png')
  })

  test('a send whose quoting no longer matches the message (edited, or left out) is refused', async () => {
    const { call, sent } = await connect()
    const base = { recipient: 'Autorentic', space: 'spaces/AAA', text: 'reel', quote: EDITED.name, afterMessage: 'spaces/AAA/messages/old' }
    expect((await call('message_send', { ...base, quoting: ROOT_LABEL })).text).toContain('NOT SENT: the quoted message now reads')
    expect((await call('message_send', base)).text).toContain('NOT SENT: the quoted message now reads')
    expect(sent).toEqual([])
  })

  test('the send carries the quoted name and its createTime, or its lastUpdateTime once edited', async () => {
    const { call, sent } = await connect()
    await call('message_send', { recipient: 'Autorentic', space: 'spaces/AAA', text: 'reel', quote: ROOT.name, quoting: ROOT_LABEL, afterMessage: 'spaces/AAA/messages/old' })
    await call('message_send', { recipient: 'Autorentic', space: 'spaces/AAA', text: 'reel', quote: EDITED.name, quoting: EDITED_LABEL, afterMessage: 'spaces/AAA/messages/old' })
    expect(sent.map((m) => m.quote)).toEqual([
      { name: ROOT.name, lastUpdateTime: ROOT.createTime },
      { name: EDITED.name, lastUpdateTime: EDITED.lastUpdateTime },
    ])
  })

  test('a thread reply can quote a message in its own thread', async () => {
    const { call, sent } = await connect()
    const { text } = await call('message_send', { recipient: 'Autorentic', space: 'spaces/AAA', thread: 'spaces/AAA/threads/root', text: 'ok', quote: REPLY.name, quoting: 'Man Hou, 13/11/2026 13:15: "in a thread"', afterMessage: 'spaces/AAA/messages/old' })
    expect(text).toContain('Sent to')
    expect(sent[0]?.quote?.name).toBe(REPLY.name)
  })

  for (const [what, args, refusal] of [
    ['a reply inside a thread, quoted by a new top-level message', { quote: REPLY.name }, 'is a reply inside a thread'],
    ['a message outside the given thread', { quote: ROOT.name, thread: 'spaces/AAA/threads/other' }, 'is not in thread'],
    ['a message from another chat', { quote: 'spaces/BBB/messages/x' }, 'only a message in the same chat'],
    ['a deleted message', { quote: GONE.name }, 'was deleted'],
  ] as const) {
    test(`${what} is refused and nothing is sent`, async () => {
      const { call, sent } = await connect()
      const { text } = await call('message_send', { recipient: 'Autorentic', space: 'spaces/AAA', text: 'x', afterMessage: 'spaces/AAA/messages/old', ...args })
      expect(text).toContain(refusal)
      expect(sent).toEqual([])
    })
  }
})

describe('preview line', () => {
  test('says who, what kind, size and the last message', () => {
    expect(
      sendPreview({
        to: 'Autorentic (spaces/AAA)',
        space: { spaceType: 'SPACE', membershipCount: { joinedDirectHumanUserCount: 12 } },
        thread: false,
        body: 'line one\nline two',
        last: { who: 'Man Hou', at: '2026-11-13T10:47:00Z' },
      }),
    ).toBe('Send as you to Autorentic (spaces/AAA) [space, 12 people], as a new top-level message. 2 lines, 17 chars. Last message there: Man Hou, 13/11/2026 18:47.')
  })

  test('a DM says DM, a thread says so, and files-only says no text', () => {
    expect(sendPreview({ to: 'DM: Man Hou (spaces/D)', space: { spaceType: 'DIRECT_MESSAGE' }, thread: true, body: '', last: null, files: [{ name: 'a.png', bytes: 2048 }] })).toBe(
      'Send as you to DM: Man Hou (spaces/D) [DM], as a reply in a thread. No text. With 1 file: a.png (2 KB).',
    )
  })
})

test('a chat whose members could not be read is never sent to, since the recipient cannot be checked', async () => {
  const sent: unknown[] = []
  const chat = {
    resolveSpace: async () => ({ name: 'spaces/D', spaceType: 'DIRECT_MESSAGE' }),
    label: async () => 'DM (members unknown)',
    latest: async () => null,
    send: async () => sent.push(1),
  } as unknown as Chat
  const server = new McpServer({ name: 'gchat', version: 't' })
  registerTools(server, chat, join(mkdtempSync(join(tmpdir(), 'gchat-')), 'sent.log'))
  const client = new Client({ name: 't', version: '1' })
  const [a, b] = InMemoryTransport.createLinkedPair()
  await Promise.all([server.connect(a), client.connect(b)])
  const res: any = await client.callTool({ name: 'message_send', arguments: { recipient: 'DM (members unknown)', space: 'spaces/D', text: 'x', afterMessage: 'none' } })
  expect(String(res.content[0].text)).toContain('Could not tell who is in spaces/D')
  expect(sent).toEqual([])
})
