import { expect, test } from 'bun:test'
import { join } from 'node:path'

test('the server starts and answers initialize, so a syntax slip in main.ts fails here and not at connect', async () => {
  const proc = Bun.spawn(['bun', join(import.meta.dir, '../src/main.ts')], { stdin: 'pipe', stdout: 'pipe', stderr: 'pipe' })
  proc.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '1' } } })}\n`)
  proc.stdin.flush()
  const reader = proc.stdout.getReader()
  const { value } = await Promise.race([reader.read(), Bun.sleep(8000).then(() => ({ value: undefined }))])
  proc.kill()
  const out = value ? new TextDecoder().decode(value) : await new Response(proc.stderr).text()
  expect(out).toContain('"serverInfo":{"name":"gsheets"')
  expect(out).toContain('drive_folder_sync')
}, 15000)
