import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { TokenSource, configDir, consent } from './auth.ts'
import { DRIVE, Google, SHEETS, query } from './google.ts'
import { registerTools } from './tools.ts'

async function serve(): Promise<void> {
  const server = new McpServer(
    { name: 'gsheets', version: '1.0.0' },
    {
      instructions:
        'Google Sheets and Drive through the syafiqkit sign-in (scopes: spreadsheets, drive.file, drive.readonly). Ranges are A1 with the sheet name (Tracker!F34). To check which rows of a shared tracker wait for your reply, run cells_awaiting_reply on the reply column (statusColumn leaves out Closed rows; alsoRead adds each row\'s other columns; askColumn catches new rows asked in another column, myNames catches a client line typed in your colour) rather than reading every cell and scripting over the dump; then read the rows you still owe something on without a new client line yourself. To reply in a shared tracker cell, read it with cells_read_rich and add your line with cell_append_line, and change your own earlier text with cell_replace_text: values_update replaces whole cells and wipes other people\'s text colours. Pass colour as the writer\'s own (the tracker config\'s person_colours entry, or the colour their earlier lines in that column carry): both tools write black when it is left out. A cell holding a Drive file chip is rewritten only when this sign-in can open the linked file; when the tool says it cannot, hand the user the text to paste. In a merged block only the top-left cell shows, so reply there. Owners rename tabs: re-list with sheets_list when a sheet name stops working. After uploading a deck or document converted to a Google file, check Google\'s own layout with drive_file_export (pdf) or slides_thumbnails, not the local file. To let others open a file this sign-in created, ask the user who should see it, then call drive_file_share (anyone with the link, a domain, or one person) rather than handing them Drive\'s Share dialog. To re-send a folder of files someone already has links to, use drive_folder_sync (dry run, then apply) rather than drive_file_upload, which makes new files. To remove a file this sign-in made (a draft nobody picked), ask the user, then call drive_file_trash.',
    },
  )
  registerTools(server, new Google(new TokenSource()))
  await server.connect(new StdioServerTransport())
}

const [command, ...rest] = process.argv.slice(2)

if (command === 'auth') {
  const i = rest.indexOf('--client')
  await consent(i >= 0 ? rest[i + 1] : undefined).catch((err) => {
    console.error(err.message)
    process.exit(1)
  })
} else if (command === 'check') {
  try {
    const tokens = new TokenSource()
    await tokens.get()
    console.error(`gsheets: signed in (config ${configDir()})`)
    if (rest.includes('--read')) {
      const google = new Google(tokens)
      const files = await google.call('GET', `${DRIVE}${query({ pageSize: 1, fields: 'files(name)' })}`)
      console.error(`gsheets: Drive answered (${files.files?.length ? 'files visible' : 'no files yet'})`)
      await google.call('GET', `${SHEETS}/setup-check-no-such-sheet${query({ fields: 'spreadsheetId' })}`).catch((err: Error) => {
        if (!/Google API 404/.test(err.message)) throw err
      })
      console.error('gsheets: Sheets API answered')
    }
  } catch (err) {
    console.error((err as Error).message)
    process.exit(1)
  }
} else if (command === undefined || command === 'serve') {
  await serve()
} else {
  console.error('usage: gsheets-mcp [serve | auth [--client <client.json>] | check [--read]]')
  process.exit(2)
}
