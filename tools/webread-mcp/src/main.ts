import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { PageReader } from './read.ts'
import { renderResult } from './render.ts'
import { INSTRUCTIONS, registerTools } from './tools.ts'

async function serve(): Promise<void> {
  const server = new McpServer({ name: 'webread', version: '1.0.0' }, { instructions: INSTRUCTIONS })
  registerTools(server, new PageReader())
  await server.connect(new StdioServerTransport())
}

const [command, ...rest] = process.argv.slice(2)

if (command === 'read') {
  const url = rest[0]
  const i = rest.indexOf('--offset')
  const offset = i >= 0 ? Number(rest[i + 1]) : 0
  if (!url || !Number.isInteger(offset) || offset < 0) {
    console.error('usage: webread-mcp read <url> [--offset <n>]')
    process.exit(2)
  }
  console.log(renderResult(url, await new PageReader().read(url, offset), offset))
} else if (command === undefined || command === 'serve') {
  await serve()
} else {
  console.error('usage: webread-mcp [serve | read <url> [--offset <n>]]')
  process.exit(2)
}
