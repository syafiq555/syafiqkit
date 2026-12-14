import { expect, test } from 'claude-code/testing'
import { clipPath, cutLineAt, refreshRequest, shownOffset, taskDocShrinkRequest, withCutLine } from './src/core/format.js'
import { entriesOfText } from './src/docs/markdown.js'
import { countLines, globToRegExp, literalPrefixOf, nestedListName, parseTokenCounts, taskDocPatternsOf } from './src/docs/discovery.js'
import { foldLabel, folderTree, scanCutNote, sourceLabel, treeRows } from './src/views/list.js'
import { answerPictureBounds, fitImage, pictureImages, widePieceCount } from './src/docs/images.js'

test('a nested CLAUDE.md row is named by its folder, and a long one drops whole leading folders', () => {
  expect(nestedListName('tools/gchat-mcp', 'CLAUDE.md')).toBe('tools/gchat-mcp/')
  expect(nestedListName('tools/gchat-mcp', 'CLAUDE.local.md')).toBe('tools/gchat-mcp/ local')
  expect(clipPath('tasks/plugin-maintenance/', 24)).toBe('…/plugin-maintenance/')
  expect(clipPath('hooks/', 24)).toBe('hooks/')
  expect(clipPath('a/an-extremely-long-folder-name-here/', 12)).toBe('…/an-e…here/')
  expect(clipPath('resources/js/components/ local', 18)).toBe('…/comp…ents/ local')
  expect(clipPath('backend/payment-gateway-integration/README.md', 26)).toBe('…/paymen…gration/README.md')
  expect(clipPath('docs/internal-engineering-handbook-2024/', 20)).not.toBe(clipPath('docs/internal-engineering-handbook-2025/', 20))
  expect(foldLabel(true, 'order-management-service-eu/', ' (2)', 30)).toMatch(/^▾ .*-eu\/ \(2\)$/)
  expect(foldLabel(true, 'order-management-service-eu/', ' (2)', 30).length).toBeLessThanOrEqual(30)
})

test('a doc line count matches wc -l and adds no line for the final newline', () => {
  expect(countLines('a\nb\n')).toBe(2)
  expect(countLines('a\nb')).toBe(2)
  expect(countLines('a\n\n')).toBe(2)
  expect(countLines('')).toBe(0)
  expect(countLines('a\r\nb\r\n')).toBe(2)
  expect(countLines('x\n'.repeat(300))).toBe(300)
  expect(countLines('x\n'.repeat(300) + 'x')).toBe(301)
})

const PANE = {
  plugin: 'syafiqkit',
  component: 'Pane',
  requestId: 'doc-pane',
  viewport: { columns: 120, rows: 40 },
  props: {
    title: 'syafiqkit',
    isFocused: true,
    bodyColumns: 100,
    placement: 'inline',
    scroll: { offset: 0, bodyRows: 30 },
    view: {},
  },
} as const

const BAND = {
  plugin: 'syafiqkit',
  component: 'AbovePrompt',
  requestId: 'band',
  viewport: { columns: 120, rows: 40 },
  props: {},
} as const

const stubSession = (on: any, sent: string[], opened: string[], names: string[] = [], skip: string[] = []) => {
  on('session.start', () => ({ cwd: '/work' }))
  on('command.register', (_$: any, e: any) => {
    names.push(e.name)
    return { value: undefined }
  })
  if (!skip.includes('session.cwd')) on('session.cwd', () => ({ value: '/work' }))
  if (!skip.includes('env.get')) on('env.get', () => ({ value: '/home/test' }))
  if (!skip.includes('fs.list')) on('fs.list', () => ({ value: [] }))
  if (!skip.includes('fs.exists')) on('fs.exists', () => ({ value: false }))
  on('clock.now', () => ({ value: 1_000_000 }))
  if (!skip.includes('clock.sleep')) on('clock.sleep', () => ({ value: undefined }))
  if (!skip.includes('clock.every')) on('clock.every', () => ({ value: {} }))
  if (!skip.includes('ui.open'))
    on('ui.open', (_$: any, e: any) => {
      opened.push(e.id)
      return { value: { isPlaced: true } }
    })
  if (!skip.includes('ui.close')) on('ui.close', () => ({ value: undefined }))
  if (!skip.includes('ui.toast')) on('ui.toast', () => ({ value: undefined }))
  on('prompt.submit', (_$: any, e: any) => {
    sent.push(e.text)
    return { text: e.text }
  })
}

const stubRender = (on: any) => on('ui.render', () => ({ type: 'Text', props: {}, children: ['drawn by Claude Code'] }))

const stubTree = (on: any, tree: Record<string, any[]>) => on('fs.list', (_$: any, e: any) => ({ value: tree[e.path] ?? [] }))

test('session start registers the docs and changes commands, and no /sk menu', async ($, on) => {
  const names: string[] = []
  stubSession(on, [], [], names)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  expect(names).toEqual(['task-docs', 'changes'])
})

test('the docs list shows the version read from plugin.json at session start', async ($, on) => {
  const reads: string[] = []
  stubSession(on, [], [])
  stubRender(on)
  on('fs.read', (_$: any, e: any) => {
    reads.push(e.path)
    return { value: String(e.path).endsWith('/.claude-plugin/plugin.json') ? '{ "name": "syafiqkit", "version": "9.8.7" }' : '' }
  })
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  expect(reads.some((path) => path.endsWith('/.claude-plugin/plugin.json'))).toBe(true)
  await $.command.run({ command: 'task-docs', args: '' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect((await ui.findAll({ type: 'Text', text: /mod v9\.8\.7/ })).length).toBe(1)
  await ui.unmount()
})

test('the band offers quiet tools and the wrap-up chips, with no Menu button', async ($, on) => {
  stubSession(on, [], [])
  stubRender(on)
  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect(await ui.find({ key: 'open-menu' })).toBeUndefined()
  const keys = { 'band-enhance': 'e', 'open-docs': 'd', 'open-changes': 'g', 'band-done': 'w', 'band-commit': 'c', 'band-push': 'p', 'band-ship': 's' }
  for (const [key, hotkey] of Object.entries(keys)) {
    const button = await ui.find({ key })
    expect(button?.props.plain).toBe(true)
    expect(button?.props.hotkey).toBe(hotkey)
  }
  expect((await ui.findAll({ type: 'Text', text: /^ › $/ })).length).toBe(3)
  expect((await ui.findAll({ type: 'Text', text: /keys go to the pane/ })).length).toBe(0)
  await ui.unmount()
  const desktop = await $.ui.mount({ ...BAND, surface: 'desktop' })
  expect((await desktop.findAll({ type: 'Text', text: /^ › $/ })).length).toBe(0)
  expect((await desktop.find({ key: 'band-ship' }))?.props.label).toBe('○ ship')
  await desktop.unmount()
})

test('the band stays beside an open pane, without hotkeys so the pane keeps its letters', async ($, on) => {
  stubSession(on, [], [])
  stubRender(on)
  await $.command.run({ command: 'task-docs', args: '' })
  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ ...BAND, surface })
    for (const key of ['band-enhance', 'open-docs', 'open-changes', 'band-commit', 'band-done', 'band-ship']) {
      const button = await ui.find({ key })
      expect(button).toBeDefined()
      expect(button?.props.hotkey).toBeUndefined()
    }
    expect((await ui.findAll({ type: 'Text', text: /keys go to the pane/ })).length).toBe(1)
    await ui.unmount()
  }
})

test('band presses beside an open pane switch the view in place, while a typed command still opens and focuses the pane', async ($, on) => {
  const opened: string[] = []
  stubSession(on, [], opened)
  stubRender(on)
  await $.command.run({ command: 'task-docs', args: '' })
  expect(opened.length).toBe(1)
  const band = await $.ui.mount({ ...BAND, surface: 'terminal' })
  await band.press({ key: 'open-docs' })
  await band.press({ key: 'open-changes' })
  await band.press({ key: 'open-docs' })
  expect(opened.length).toBe(1)
  await $.command.run({ command: 'task-docs', args: '' })
  expect(opened.length).toBe(2)
  await band.unmount()
})

test('the band hotkeys come back once the pane closes', async ($, on) => {
  stubSession(on, [], [])
  on('fs.stat', () => ({ value: { size: 100, mtimeMs: 0, isLink: false, kind: 'file' } }))
  on('fs.read', () => ({ value: { base64: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==' } }))
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  await $.tool.call({ tool: 'mcp__syafiqkit__show_image', paths: ['/tmp/a.png'] })
  const band = await $.ui.mount({ ...BAND, surface: 'terminal' })
  await band.press({ key: 'open-images' })
  await band.unmount()
  const pane = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await pane.press({ key: 'img-close' })
  await pane.unmount()
  const after = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect((await after.find({ key: 'open-docs' }))?.props.hotkey).toBe('d')
  await after.unmount()
})

test('the band yields to a survey, so a notice such as Heads up is never covered', async ($, on) => {
  stubSession(on, [], [])
  stubRender(on)
  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ ...BAND, surface, props: { hasSurvey: true } })
    expect(await ui.find({ key: 'open-docs' })).toBeUndefined()
    await ui.unmount()
  }
})

test('closing the pane brings the band back: a redraw is asked for once the pane is closed, on both surfaces', async ($, on) => {
  const redraws: string[] = []
  stubSession(on, [], [])
  on('fs.stat', () => ({ value: { size: 100, mtimeMs: 0, isLink: false, kind: 'file' } }))
  on('fs.read', () => ({ value: { base64: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==' } }))
  stubRender(on)
  on('ui.invalidate', (_$: any, e: any) => {
    redraws.push(String(e.event ?? e))
    return { value: undefined }
  })
  for (const surface of ['terminal', 'desktop'] as const) {
    await $.session.start({ surface, isInteractive: true, cwd: '/work' })
    await $.tool.call({ tool: 'mcp__syafiqkit__show_image', paths: ['/tmp/a.png'] })
    const band = await $.ui.mount({ ...BAND, surface })
    await band.press({ key: 'open-images' })
    const pane = await $.ui.mount({ ...PANE, surface })
    redraws.length = 0
    await pane.press({ key: 'img-close' })
    for (let waited = 0; waited < 50 && redraws.length === 0; waited += 1) await new Promise((resolve) => setTimeout(resolve, 10))
    expect(redraws.length).toBeGreaterThan(0)
    await pane.unmount()
    await band.unmount()
  }
})

test('the band sends commit and done in one press, and push only after the confirm', async ($, on) => {
  const sent: string[] = []
  const opened: string[] = []
  stubSession(on, sent, opened)
  stubRender(on)
  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })
  await ui.press({ key: 'band-commit' })
  expect(sent).toEqual(['Use the commit skill to commit the staged changes.'])
  await ui.press({ key: 'band-done' })
  expect(sent[1]).toBe('Use the done skill to wrap up this session. Invoke it now even if it ran earlier: this run covers everything since the last one. If the Skill tool answers that it is already loaded, open the done skill\'s SKILL.md with Read and run every step from it, not from memory.')
  expect(opened).toEqual([])
  await ui.press({ key: 'band-push' })
  expect(sent.length).toBe(2)
  expect(opened).toEqual(['doc-pane'])
  const pane = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await pane.press({ key: 'confirm-send' })
  expect(sent[2]).toContain('Push this branch')
  await pane.unmount()
  await ui.unmount()
})

const chipText = async (ui: any, pattern: RegExp) => (await ui.findAll({ type: 'Text', text: pattern })).length

test('the done chip turns green after a done turn and amber after a later edit', async ($, on) => {
  stubSession(on, [], [])
  stubRender(on)
  on('turn.start', (_$: any, e: any) => ({ turnId: e.turnId }))
  on('turn.complete', () => ({ text: '' }))
  on('tool.call', () => ({ result: 'ok' }))
  const fresh = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect(await chipText(fresh, /^○ done$/)).toBe(1)
  expect(await chipText(fresh, /^○ commit$/)).toBe(1)
  expect(await chipText(fresh, /^○ push$/)).toBe(1)
  await fresh.unmount()
  await $.prompt.submit({ text: '/syafiqkit:done' } as any)
  await $.turn.start({ turnId: 't1' } as any)
  const running = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect(await chipText(running, /^◌ done$/)).toBe(1)
  await running.unmount()
  await $.tool.call({ tool: 'Edit', file_path: '/work/tasks/a/current.md' } as any)
  await $.turn.complete({ turnId: 't1', answer: 'wrapped', durationMs: 5, isAborted: false, usage: null } as any)
  const done = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect(await chipText(done, /^✓ done$/)).toBe(1)
  await done.unmount()
  await $.tool.call({ tool: 'Write', file_path: '/work/src/a.js' } as any)
  const edited = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect(await chipText(edited, /^↻ done$/)).toBe(1)
  expect(await chipText(edited, /^○ commit$/)).toBe(1)
  await edited.unmount()
})

test('commit and push chips follow HEAD and the upstream, and an edit after push turns them amber', async ($, on) => {
  const git = { head: 'aaa', ahead: '2', upstream: true }
  stubSession(on, [], [])
  stubRender(on)
  on('turn.start', (_$: any, e: any) => ({ turnId: e.turnId }))
  on('turn.complete', () => ({ text: '' }))
  on('config.list', () => ({ value: [] }))
  on('tool.call', () => ({ result: 'ok' }))
  on('process.run', (_$: any, e: any) => {
    const argv = e.argv ?? e.command ?? []
    if (argv.includes('rev-list')) return { value: git.upstream ? { exitCode: 0, stdout: git.ahead + '\n', stderr: '' } : { exitCode: 128, stdout: '', stderr: 'no upstream' } }
    if (argv.includes('--abbrev-ref')) return { value: { exitCode: 0, stdout: 'main\n', stderr: '' } }
    if (argv.includes('merge-base')) return { value: { exitCode: 0, stdout: '', stderr: '' } }
    if (argv.includes('--format=%ct')) return { value: { exitCode: 0, stdout: String(Math.floor(Date.now() / 1000) + 60) + '\n', stderr: '' } }
    if (argv.includes('HEAD') && argv.includes('rev-parse')) return { value: { exitCode: 0, stdout: git.head + '\n', stderr: '' } }
    if (argv.includes('--show-toplevel')) return { value: { exitCode: 0, stdout: '/work\n', stderr: '' } }
    return { value: { exitCode: 0, stdout: '', stderr: '' } }
  })
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  const settle = () => new Promise((resolve) => setTimeout(resolve, 50))
  let turn = 0
  const poll = async () => {
    turn += 1
    await $.turn.start({ turnId: 't' + turn } as any)
    await $.turn.complete({ turnId: 't' + turn, answer: 'ok', durationMs: 5, isAborted: false, usage: null } as any)
  }
  await settle()
  await $.tool.call({ tool: 'Bash', command: 'git commit -m "feat: x"' } as any)
  git.head = 'bbb'
  await poll()
  await settle()
  const committed = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect(await chipText(committed, /^✓ commit$/)).toBe(1)
  expect(await chipText(committed, /^○ push$/)).toBe(1)
  await committed.unmount()
  git.ahead = '0'
  await poll()
  await settle()
  const pushed = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect(await chipText(pushed, /^✓ push$/)).toBe(1)
  await pushed.unmount()
  await new Promise((resolve) => setTimeout(resolve, 5))
  await $.tool.call({ tool: 'Edit', file_path: '/work/src/a.js' } as any)
  const edited = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect(await chipText(edited, /^↻ commit$/)).toBe(1)
  expect(await chipText(edited, /^↻ push$/)).toBe(1)
  await edited.unmount()
})

test('a commit and push made by another session in the same checkout leave this session\'s chips grey', async ($, on) => {
  const git = { head: 'aaa', ahead: '0' }
  stubSession(on, [], [])
  stubRender(on)
  on('turn.start', (_$: any, e: any) => ({ turnId: e.turnId }))
  on('turn.complete', () => ({ text: '' }))
  on('config.list', () => ({ value: [] }))
  on('tool.call', () => ({ result: 'ok' }))
  on('process.run', (_$: any, e: any) => {
    const argv = e.argv ?? e.command ?? []
    if (argv.includes('rev-list')) return { value: { exitCode: 0, stdout: git.ahead + '\n', stderr: '' } }
    if (argv.includes('--abbrev-ref')) return { value: { exitCode: 0, stdout: 'master\n', stderr: '' } }
    if (argv.includes('merge-base')) return { value: { exitCode: 0, stdout: '', stderr: '' } }
    if (argv.includes('--format=%ct')) return { value: { exitCode: 0, stdout: String(Math.floor(Date.now() / 1000) + 60) + '\n', stderr: '' } }
    if (argv.includes('HEAD') && argv.includes('rev-parse')) return { value: { exitCode: 0, stdout: git.head + '\n', stderr: '' } }
    if (argv.includes('--show-toplevel')) return { value: { exitCode: 0, stdout: '/work\n', stderr: '' } }
    return { value: { exitCode: 0, stdout: '', stderr: '' } }
  })
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  const settle = () => new Promise((resolve) => setTimeout(resolve, 50))
  await settle()
  await $.turn.start({ turnId: 't1' } as any)
  await $.tool.call({ tool: 'Agent', description: 'Inventory a report' } as any)
  git.head = 'bbb'
  await $.turn.complete({ turnId: 't1', answer: 'Agents started.', durationMs: 5, isAborted: false, usage: null } as any)
  await settle()
  const band = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect(await chipText(band, /^○ commit$/)).toBe(1)
  expect(await chipText(band, /^○ push$/)).toBe(1)
  await band.unmount()
  await $.turn.start({ turnId: 't2' } as any)
  await $.tool.call({ tool: 'Bash', command: 'git commit -m "fix: ours"' } as any)
  git.head = 'ccc'
  git.ahead = '1'
  await $.turn.complete({ turnId: 't2', answer: 'Committed.', durationMs: 5, isAborted: false, usage: null } as any)
  await settle()
  const ours = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect(await chipText(ours, /^✓ commit$/)).toBe(1)
  await ours.unmount()
})

test('a done skill call marks the done chip running even without a band press', async ($, on) => {
  stubSession(on, [], [])
  stubRender(on)
  on('turn.start', (_$: any, e: any) => ({ turnId: e.turnId }))
  on('turn.complete', () => ({ text: '' }))
  on('tool.call', () => ({ result: 'ok' }))
  await $.turn.start({ turnId: 't1' } as any)
  await $.tool.call({ tool: 'Skill', skill: 'syafiqkit:done' } as any)
  const running = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect(await chipText(running, /^◌ done$/)).toBe(1)
  await running.unmount()
  await $.tool.call({ tool: 'Bash', command: 'git push origin main' } as any)
  const pushing = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect(await chipText(pushing, /^◌ push$/)).toBe(1)
  await pushing.unmount()
  await $.turn.complete({ turnId: 't1', answer: 'wrapped', durationMs: 5, isAborted: false, usage: null } as any)
  const done = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect(await chipText(done, /^✓ done$/)).toBe(1)
  await done.unmount()
})

test('done stays running while its background agents work, and their edits do not turn it amber', async ($, on) => {
  stubSession(on, [], [])
  stubRender(on)
  on('turn.start', (_$: any, e: any) => ({ turnId: e.turnId }))
  on('turn.complete', () => ({ text: '' }))
  on('tool.call', () => ({ result: 'ok' }))
  await $.turn.start({ turnId: 't1' } as any)
  await $.tool.call({ tool: 'Skill', skill: 'done' } as any)
  await $.turn.start({ turnId: 'a1', agentId: 'simplifier' } as any)
  await $.turn.complete({ turnId: 't1', answer: 'Agents are running.', durationMs: 5, isAborted: false, usage: null } as any)
  await $.tool.call({ tool: 'Edit', file_path: '/work/src/a.js', agentId: 'simplifier' } as any)
  const waiting = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect(await chipText(waiting, /^◌ done$/)).toBe(1)
  await waiting.unmount()
  await $.turn.complete({ turnId: 'a1', agentId: 'simplifier', answer: 'simplified', durationMs: 5, isAborted: false, usage: null } as any)
  await $.turn.start({ turnId: 't2' } as any)
  await $.tool.call({ tool: 'Edit', file_path: '/work/tasks/a/current.md' } as any)
  await $.turn.complete({ turnId: 't2', answer: 'Wrapped up.', durationMs: 5, isAborted: false, usage: null } as any)
  const done = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect(await chipText(done, /^✓ done$/)).toBe(1)
  await done.unmount()
})

test('an unrelated prompt does not clear a running chip', async ($, on) => {
  stubSession(on, [], [])
  stubRender(on)
  on('turn.start', (_$: any, e: any) => ({ turnId: e.turnId }))
  await $.prompt.submit({ text: '/done' } as any)
  await $.prompt.submit({ text: 'also check the tests' } as any)
  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect(await chipText(ui, /^◌ done$/)).toBe(1)
  await ui.unmount()
})

test('the push chip asks before pushing', async ($, on) => {
  const sent: string[] = []
  const opened: string[] = []
  stubSession(on, sent, opened)
  stubRender(on)
  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect((await ui.find({ key: 'band-push' }))?.props.hotkey).toBe('p')
  await ui.press({ key: 'band-push' })
  expect(sent.length).toBe(0)
  const pane = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await pane.press({ key: 'confirm-send' })
  expect(sent).toEqual(['Push this branch to its remote, setting its upstream if it has none.'])
  await pane.unmount()
  await ui.unmount()
})

test('the ship chip asks first, runs with the ship skill, and turns amber after a later edit', async ($, on) => {
  const sent: string[] = []
  const opened: string[] = []
  stubSession(on, sent, opened)
  stubRender(on)
  on('turn.start', (_$: any, e: any) => ({ turnId: e.turnId }))
  on('turn.complete', () => ({ text: '' }))
  on('tool.call', () => ({ result: 'ok' }))
  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect(await chipText(ui, /^○ ship$/)).toBe(1)
  expect((await ui.find({ key: 'band-ship' }))?.props.hotkey).toBe('s')
  await ui.press({ key: 'band-ship' })
  expect(sent.length).toBe(0)
  const pane = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await pane.press({ key: 'confirm-send' })
  expect(sent).toEqual(["Use the ship skill. If the Skill tool answers that it is already loaded, open the ship skill's SKILL.md with Read and run every step from it, not from memory."])
  await pane.unmount()
  await ui.unmount()
  await $.turn.start({ turnId: 't1' } as any)
  await $.tool.call({ tool: 'Skill', skill: 'syafiqkit:ship' } as any)
  const running = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect(await chipText(running, /^◌ ship$/)).toBe(1)
  await running.unmount()
  await $.turn.complete({ turnId: 't1', answer: 'Shipped.', durationMs: 5, isAborted: false, usage: null } as any)
  const shipped = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect(await chipText(shipped, /^✓ ship$/)).toBe(1)
  await shipped.unmount()
  await new Promise((resolve) => setTimeout(resolve, 5))
  await $.tool.call({ tool: 'Edit', file_path: '/work/src/a.js' } as any)
  const edited = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect(await chipText(edited, /^↻ ship$/)).toBe(1)
  await edited.unmount()
})

test('the ship chip stays running while a background check is open, and turns green on the turn that confirms', async ($, on) => {
  stubSession(on, [], [])
  stubRender(on)
  on('turn.start', (_$: any, e: any) => ({ turnId: e.turnId }))
  on('turn.complete', () => ({ text: '' }))
  on('tool.call', () => ({ result: 'ok' }))
  await $.turn.start({ turnId: 't1' } as any)
  await $.tool.call({ tool: 'Skill', skill: 'ship' } as any)
  await $.tool.call({ tool: 'Bash', command: 'gh run watch', run_in_background: true } as any)
  await $.turn.complete({ turnId: 't1', answer: 'CI is running.', durationMs: 5, isAborted: false, usage: null } as any)
  const waiting = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect(await chipText(waiting, /^◌ ship$/)).toBe(1)
  await waiting.unmount()
  await $.turn.start({ turnId: 't2' } as any)
  await $.turn.complete({ turnId: 't2', answer: 'Deployed and live.', durationMs: 5, isAborted: false, usage: null } as any)
  const shipped = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect(await chipText(shipped, /^✓ ship$/)).toBe(1)
  await shipped.unmount()
})

test('a ship that asks a question while its background check runs stays blue until a later turn finishes', async ($, on) => {
  stubSession(on, [], [])
  stubRender(on)
  on('turn.start', (_$: any, e: any) => ({ turnId: e.turnId }))
  on('turn.complete', () => ({ text: '' }))
  on('tool.call', () => ({ result: 'ok' }))
  await $.turn.start({ turnId: 't1' } as any)
  await $.tool.call({ tool: 'Skill', skill: 'ship' } as any)
  await $.tool.call({ tool: 'Bash', command: 'gh run watch', run_in_background: true } as any)
  await $.turn.complete({ turnId: 't1', answer: 'CI is running. Post the release note to Chat?', durationMs: 5, isAborted: false, usage: null } as any)
  await $.turn.start({ turnId: 't2' } as any)
  await $.turn.complete({ turnId: 't2', answer: 'Noted, CI still running.', durationMs: 5, isAborted: false, usage: null } as any)
  const waiting = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect(await chipText(waiting, /^◌ ship$/)).toBe(1)
  await waiting.unmount()
  await $.turn.start({ turnId: 't3' } as any)
  await $.turn.complete({ turnId: 't3', answer: 'Deployed and live.', durationMs: 5, isAborted: false, usage: null } as any)
  const shipped = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect(await chipText(shipped, /^✓ ship$/)).toBe(1)
  await shipped.unmount()
})

test('a refused toast does not stop the session from starting', async ($, on) => {
  const names: string[] = []
  stubSession(on, [], [], names, ['ui.toast'])
  stubRender(on)
  on('ui.toast', () => {
    throw new Error('toasts are not allowed here')
  })
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  expect(names.length).toBeGreaterThan(0)
  const band = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect(await band.find({ key: 'band-ship' })).toBeDefined()
  await band.unmount()
})

test('a commit-and-push skill call leaves the ship chip alone', async ($, on) => {
  stubSession(on, [], [])
  stubRender(on)
  on('turn.start', (_$: any, e: any) => ({ turnId: e.turnId }))
  on('turn.complete', () => ({ text: '' }))
  on('tool.call', () => ({ result: 'ok' }))
  await $.turn.start({ turnId: 't1' } as any)
  await $.tool.call({ tool: 'Skill', skill: 'syafiqkit:commit', args: 'push' } as any)
  const running = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect(await chipText(running, /^◌ push$/)).toBe(1)
  expect(await chipText(running, /^○ ship$/)).toBe(1)
  await running.unmount()
})

test('after sending items the docs button returns to that doc, not the list', async ($, on) => {
  const sent: string[] = []
  stubSession(on, sent, [], [], ['fs.list'])
  stubTree(on, {
    '/work/tasks': [{ name: 'a', kind: 'directory', size: 0, mtimeMs: 999_000, isLink: false }],
    '/work/tasks/a': [{ name: 'current.md', kind: 'file', size: 60, mtimeMs: 999_000, isLink: false }],
  })
  on('fs.read', () => ({ value: '# T\n- [ ] one\n- [ ] two' }))
  stubRender(on)
  await $.command.run({ command: 'task-docs', args: '' })
  const first = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await first.press({ key: 'r0b' })
  await first.press({ key: 'o0' })
  await first.press({ key: 'send' })
  expect(sent.length).toBe(1)
  expect(sent[0]).toContain('/syafiqkit:read-summary')
  await first.unmount()

  await $.command.run({ command: 'task-docs', args: '' })
  const again = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await again.find({ key: 'back' })).toBeDefined()
  expect(await again.find({ key: 'r0b' })).toBeUndefined()
  await again.unmount()
})

test('a long open item is cut into rows no wider than the pane on the terminal, and pressing any row selects it', async ($, on) => {
  const sent: string[] = []
  stubSession(on, sent, [], [], ['fs.list'])
  stubTree(on, {
    '/work/tasks': [dirEntry('a')],
    '/work/tasks/a': [fileEntry('current.md', 600)],
  })
  const long = '🟡 Ask the client: who at HQ chases a quiet master outlet or an unconfirmed receipt (HQ can now act for a dealer that has not paid in two days), and what happens to the units held meanwhile?'
  const huge = [long, long, long].join(' ')
  on('fs.read', () => ({ value: '# T\n- [ ] short one\n- [ ] ' + long + '\n- [ ] ' + huge }))
  stubRender(on)
  await $.command.run({ command: 'task-docs', args: '' })

  const terminal = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await terminal.press({ key: 'r0b' })
  const gutters = async (ui: any, glyph: RegExp) => (await ui.findAll({ type: 'Text', text: glyph })).length
  const more = /more lines? *$/
  expect(await gutters(terminal, /^[┃╹]$/)).toBe(0)
  expect((await terminal.findAll({ type: 'Text', text: more })).length).toBe(1)
  expect(await terminal.find({ key: 'o1.1' })).toBeDefined()
  await terminal.press({ key: 'o1.1' })
  expect((await terminal.find({ key: 'send' }))?.props.label).toBe('Read-summary, then do 1 selected')
  expect(await gutters(terminal, /^[┃╹]$/)).toBe(2)
  expect(await gutters(terminal, /^╹$/)).toBe(1)
  await terminal.press({ key: 'o2.3' })
  expect((await terminal.findAll({ type: 'Text', text: more })).length).toBe(0)
  expect((await terminal.find({ key: 'send' }))?.props.label).toBe('Read-summary, then do 1 selected')
  expect((await terminal.find({ key: 'expand' }))?.props.label).toBe('Collapse long')
  await terminal.unmount()

  await $.command.run({ command: 'task-docs', args: '' })
  const desktop = await $.ui.mount({ ...PANE, surface: 'desktop' })
  if (await desktop.find({ key: 'r0b' })) await desktop.press({ key: 'r0b' })
  expect((await desktop.find({ key: 'o1' }))?.props.label).toContain(long)
  expect(await desktop.find({ key: 'o1.1' })).toBeUndefined()
  await desktop.unmount()
})

test('the terminal doc list draws a text gauge only for docs near or over their limit', async ($, on) => {
  stubSession(on, [], [], [], ['fs.list'])
  stubTree(on, {
    '/work/tasks': [dirEntry('a'), dirEntry('b')],
    '/work/tasks/a': [fileEntry('current.md', 600)],
    '/work/tasks/b': [fileEntry('current.md', 9000)],
  })
  on('fs.read', () => ({ value: '# T\n- [ ] one' + '\nline'.repeat(260) }))
  stubRender(on)
  await $.command.run({ command: 'task-docs', args: '' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  const gauges = await ui.findAll({ type: 'Text', text: /^[█░]{6}$/ })
  expect(gauges.length).toBeGreaterThan(0)
  expect(gauges.length).toBe((await ui.findAll({ type: 'Text', text: /262\/300/ })).length)
  expect(await ui.find({ type: 'Text', text: /0\.6 KB/ })).toBeDefined()
  await ui.unmount()
})

test('companion rows drop the shared CLAUDE- prefix and keep the end of a long name', async ($, on) => {
  stubSession(on, [], [], [], ['fs.list'])
  stubTree(on, {
    '/work/.claude-companions/shared': [fileEntry('CLAUDE-frontend-troubleshooting-gotchas.md', 500)],
  })
  on('fs.read', () => ({ value: '# T' }))
  stubRender(on)
  await $.command.run({ command: 'task-docs', args: '' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ text: /CLAUDE-frontend/ })).toBeUndefined()
  expect(await ui.find({ text: /frontend-tr…ting-gotchas/ })).toBeDefined()
  await ui.unmount()
})

test('a companion section puts files over or near the limit first, and one over on bytes alone still gets a bar', async ($, on) => {
  stubSession(on, [], [], [], ['fs.list'])
  stubTree(on, {
    '/work/.claude-companions/local': [fileEntry('aaa-small.md', 500), fileEntry('zzz-heavy.md', 45000)],
  })
  on('fs.read', () => ({ value: '# T\nline' }))
  stubRender(on)
  await $.command.run({ command: 'task-docs', args: '' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  const names = (await ui.findAll({ type: 'Button', text: /aaa-small|zzz-heavy/ })).map((node: any) => String(node.props.label))
  expect(names[0]).toContain('zzz-heavy')
  expect((await ui.findAll({ type: 'Text', text: /^█{5}▲$/ })).length).toBeGreaterThan(0)
  await ui.unmount()
  const search = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await search.input({ key: 'filter', text: 'small' })
  expect(await search.find({ text: /local project companion/ })).toBeDefined()
  await search.unmount()
})

test('SYAFIQKIT_MOD=0 turns the mod off: no commands and no band', async ($, on) => {
  const names: string[] = []
  stubSession(on, [], [], names, ['env.get'])
  on('env.get', (_$: any, e: any) => ({ value: e.name === 'SYAFIQKIT_MOD' ? '0' : '/home/test' }))
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  expect(names).toEqual([])
  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect(await ui.find({ key: 'open-menu' })).toBeUndefined()
  await ui.unmount()
})

test('the reader folds a doc\'s decisions in on demand, and the list shows only current.md', async ($, on) => {
  const reads: string[] = []
  stubSession(on, [], [], [], ['fs.list'])
  const dir = { size: 0, mtimeMs: 999_000, isLink: false }
  stubTree(on, {
    '/work/tasks': [{ name: 'a', kind: 'directory', ...dir }],
    '/work/tasks/a': [
      { name: 'current.md', kind: 'file', size: 60, mtimeMs: 999_000, isLink: false },
      { name: 'decisions', kind: 'directory', ...dir },
    ],
    '/work/tasks/a/decisions': [
      { name: 'x.md', kind: 'file', size: 40, mtimeMs: 999_000, isLink: false },
      { name: 'y.md', kind: 'file', size: 30, mtimeMs: 999_000, isLink: false },
    ],
  })
  on('fs.read', (_$: any, e: any) => {
    reads.push(e.path)
    if (e.path.endsWith('x.md')) return { value: '# X\nBecause.' }
    if (e.path.endsWith('y.md')) return { value: '# Y\nAlso because.' }
    return { value: '# T\n- [ ] one' }
  })
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  await $.command.run({ command: 'task-docs', args: '' })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ key: 'r0b' })).toBeDefined()
  expect(await ui.find({ key: 'r1b' })).toBeUndefined()
  await ui.press({ key: 'r0b' })
  expect(await ui.find({ key: 'decisions-toggle' })).toBeDefined()
  expect(reads).not.toContain('/work/tasks/a/decisions/x.md')
  await ui.press({ key: 'decisions-toggle' })
  expect(reads).not.toContain('/work/tasks/a/decisions/x.md')
  await ui.press({ key: 'dec0' })
  expect(reads).toContain('/work/tasks/a/decisions/x.md')
  expect(reads).not.toContain('/work/tasks/a/decisions/y.md')
  expect(await ui.find({ key: 'dec-back' })).toBeDefined()
  expect(await ui.find({ key: 'dec-prev' })).toBeUndefined()
  await ui.press({ key: 'dec-next' })
  expect(reads).toContain('/work/tasks/a/decisions/y.md')
  expect(await ui.find({ key: 'dec-next' })).toBeUndefined()
  await ui.press({ key: 'dec-back' })
  expect(await ui.find({ key: 'decisions-toggle' })).toBeDefined()
  await ui.unmount()
})

const fileEntry = (name: string, size: number) => ({ name, kind: 'file', size, mtimeMs: 999_000, isLink: false })
const dirEntry = (name: string) => ({ name, kind: 'directory', size: 0, mtimeMs: 999_000, isLink: false })

const stubTaskDoc = async ($: any, on: any, sent: string[], doc: string, currentSize: number, decisions: any[], read: string) => {
  stubSession(on, sent, [], [], ['fs.list'])
  stubTree(on, {
    '/work/tasks': [dirEntry(doc)],
    ['/work/tasks/' + doc]: [fileEntry('current.md', currentSize), dirEntry('decisions')],
    ['/work/tasks/' + doc + '/decisions']: decisions,
  })
  on('fs.read', () => ({ value: read }))
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
}

const openBigDecision = async ($: any, on: any, sent: string[]) => {
  await stubTaskDoc($, on, sent, 'a', 60, [fileEntry('plan.md', 47_000)], '# Plan\nBecause.')
  await $.command.run({ command: 'task-docs', args: '' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await ui.press({ key: 'r0b' })
  await ui.press({ key: 'decisions-toggle' })
  await ui.press({ key: 'dec0' })
  return ui
}

test('a short task doc with a decisions file over 40 KB is listed for shrinking, and Shrink asks task-summary to judge condense, split or a better shape', async ($, on) => {
  const sent: string[] = []
  await stubTaskDoc(
    $,
    on,
    sent,
    'brs',
    2000,
    [fileEntry('requirements.md', 185_000), fileEntry('small.md', 9_000)],
    '# T\n- [ ] one',
  )
  await $.command.run({ command: 'task-docs', args: '' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await ui.press({ key: 'show-heavy' })
  expect(await ui.find({ key: 'y0b' })).toBeDefined()
  await ui.press({ key: 'y0b' })
  await ui.press({ key: 'shrink' })
  expect(sent.length).toBe(1)
  expect(sent[0]).toContain('decisions/requirements.md')
  expect(sent[0]).not.toContain('small.md')
  expect(sent[0]).toContain('Use the task-summary skill')
  expect(sent[0]).toContain('propose it before changing anything')
  await ui.unmount()
})

test('an oversized decisions file with a fresh outline beside it is not flagged as over the limit', async ($, on) => {
  const sent: string[] = []
  await stubTaskDoc(
    $,
    on,
    sent,
    'quote',
    2000,
    [fileEntry('copy.md', 163_000), fileEntry('copy-outline.md', 4_000)],
    '# T\n- [ ] one',
  )
  await $.command.run({ command: 'task-docs', args: '' })
  const list = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await list.find({ key: 'r0b' })).toBeDefined()
  expect(await list.find({ key: 'show-heavy' })).toBeUndefined()
  await list.press({ key: 'r0b' })
  await list.press({ key: 'decisions-toggle' })
  const row = (await list.find({ key: 'dec0' }))?.props.label
  expect(row).toContain('(kept whole, outline current)')
  expect(row).not.toContain('⚠')
  await list.press({ key: 'dec0' })
  expect((await list.findAll({ type: 'Text', text: /^kept whole, outline current$/ })).length).toBe(1)
  expect((await list.findAll({ type: 'Text', text: /⚠/ })).length).toBe(0)
  await list.unmount()
  await $.command.run({ command: 'task-docs', args: '' })
  const desktop = await $.ui.mount({ ...DESKTOP_PANE, surface: 'desktop' })
  const drawn = JSON.stringify(await desktop.drawn())
  expect(drawn).toContain('quote')
  expect(drawn).not.toContain('⚠ decisions')
  expect(drawn).not.toContain('⚠ outline stale')
  await desktop.unmount()
})

test('an outline older than its copy by more than the slack reads as stale in the badge', async ($, on) => {
  const sent: string[] = []
  await stubTaskDoc(
    $,
    on,
    sent,
    'quote',
    2000,
    [
      { ...fileEntry('copy.md', 163_000), mtimeMs: 999_000 + 3_600_000 },
      fileEntry('copy-outline.md', 4_000),
    ],
    '# T\n- [ ] one',
  )
  await $.command.run({ command: 'task-docs', args: '' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await ui.press({ key: 'show-heavy' })
  expect((await ui.findAll({ type: 'Text', text: /decisions 159\.2 KB · outline stale/ })).length).toBe(1)
  await ui.unmount()
  await $.command.run({ command: 'task-docs', args: '' })
  const page = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await page.press({ key: 'r0b' })
  await page.press({ key: 'decisions-toggle' })
  const row = (await page.find({ key: 'dec0' }))?.props.label
  expect(row).toContain('⚠')
  expect(row).toContain('outline stale: Shrink regenerates it')
  await page.press({ key: 'dec0' })
  expect((await page.findAll({ type: 'Text', text: /^⚠ over 40 KB, outline stale: Shrink regenerates it$/ })).length).toBe(1)
  await page.unmount()
  await $.command.run({ command: 'task-docs', args: '' })
  const desktop = await $.ui.mount({ ...DESKTOP_PANE, surface: 'desktop' })
  expect(JSON.stringify(await desktop.drawn())).toContain(' ⚠ outline stale ')
  await desktop.unmount()
})

test('a copy kept whole with its outline offers no Split, and Shrink tells the session to leave it', async ($, on) => {
  const sent: string[] = []
  await stubTaskDoc(
    $,
    on,
    sent,
    'quote',
    60,
    [fileEntry('copy.md', 163_000), fileEntry('copy-outline.md', 4_000), fileEntry('plan.md', 47_000)],
    '# T\n- [ ] one',
  )
  await $.command.run({ command: 'task-docs', args: '' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await ui.press({ key: 'r0b' })
  await ui.press({ key: 'decisions-toggle' })
  await ui.press({ key: 'dec0' })
  expect(await ui.find({ key: 'dec-split' })).toBeUndefined()
  expect(await ui.find({ key: 'dec-condense' })).toBeDefined()
  await ui.unmount()
  await $.command.run({ command: 'task-docs', args: '' })
  const list = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await list.press({ key: 'show-heavy' })
  await list.press({ key: 'y0b' })
  await list.press({ key: 'shrink' })
  expect(sent.length).toBe(1)
  expect(sent[0]).toContain('Over the limit: decisions/plan.md (45.9 KB) is over the 40 KB limit')
  expect(sent[0]).toContain('decisions/copy.md (159.2 KB) is a copy kept whole with a generated outline beside it: do not split or condense it')
  expect(sent[0]).not.toContain('looks older than the file')
  await list.unmount()
})

test('Shrink on a doc whose only oversized file is kept whole with its outline asks for no split or condense', async ($, on) => {
  const sent: string[] = []
  await stubTaskDoc($, on, sent, 'quote', 60, [fileEntry('copy.md', 163_000), fileEntry('copy-outline.md', 4_000)], '# T\n- [ ] one')
  await $.command.run({ command: 'task-docs', args: '' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await ui.press({ key: 'r0b' })
  await ui.press({ key: 'shrink' })
  expect(sent.length).toBe(1)
  expect(sent[0]).not.toContain('Over the limit')
  expect(sent[0]).not.toContain('judge what fits')
  expect(sent[0]).toContain('change nothing and say so')
  await ui.unmount()
})

test('an oversized decisions file without an outline keeps the plain badge', async ($, on) => {
  const sent: string[] = []
  await stubTaskDoc($, on, sent, 'quote', 2000, [fileEntry('copy.md', 163_000)], '# T\n- [ ] one')
  await $.command.run({ command: 'task-docs', args: '' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await ui.press({ key: 'show-heavy' })
  expect((await ui.findAll({ type: 'Text', text: /decisions 159\.2 KB/ })).length).toBe(1)
  expect((await ui.findAll({ type: 'Text', text: /outline/ })).length).toBe(0)
  await ui.unmount()
})

test('a decisions page offers Split, which sends in one press and names that one file', async ($, on) => {
  const sent: string[] = []
  const ui = await openBigDecision($, on, sent)
  expect(await ui.find({ key: 'dec-split' })).toBeDefined()
  await ui.press({ key: 'dec-split' })
  expect(sent.length).toBe(1)
  expect(sent[0]).toContain('split decisions/plan.md')
  expect(sent[0]).toContain('Use the haiku skill')
  expect(sent[0]).toContain('/work/tasks/a/decisions/plan.md')
  expect(sent[0]).toContain('Only this file is in scope')
  await ui.unmount()
})

test('sending Split brings the doc back on the next Docs press', async ($, on) => {
  const sent: string[] = []
  const ui = await openBigDecision($, on, sent)
  await ui.press({ key: 'dec-split' })
  expect(sent.length).toBe(1)
  await ui.unmount()
  await $.command.run({ command: 'task-docs', args: '' })
  const again = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await again.find({ key: 'decisions-toggle' })).toBeDefined()
  await again.unmount()
})

test('Copy puts the decision and the doc on the clipboard, falling back to pbcopy where the surface cannot copy', async ($, on) => {
  const copied: string[] = []
  const runs: any[] = []
  let surfaceCopies = true
  on('ui.copy', (_$: any, e: any) => {
    copied.push(e.text)
    return { value: surfaceCopies ? { isCopied: true } : { isCopied: false, reason: 'remote' } }
  })
  on('process.run', (_$: any, e: any) => {
    runs.push(e)
    return { value: { exitCode: 0, stdout: e.argv[0] === 'uname' ? 'Darwin\n' : '', stderr: '' } }
  })
  const ui = await openBigDecision($, on, [])
  runs.length = 0
  await ui.press({ key: 'dec-copy' })
  expect(copied).toEqual(['# Plan\nBecause.'])
  expect(runs.filter((run) => run.argv[0] !== 'git')).toEqual([])
  surfaceCopies = false
  await ui.press({ key: 'dec-back' })
  await ui.press({ key: 'copy' })
  const pbcopy = runs.find((run) => run.argv[0] === 'pbcopy')
  expect(pbcopy.init.stdin).toBe('# Plan\nBecause.')
  await ui.press({ key: 'open' })
  expect(runs.some((run) => run.argv[0] === 'open' && run.argv[1] === '/work/tasks/a/current.md')).toBe(true)
  await ui.unmount()
})

test('Copy takes the file as written, not the reader\'s reshaped text, and a refused copy is not retried', async ($, on) => {
  const raw = '<!-- note -->\n# Plan\n\n| a | b |\n|---|---|\n| 1 | 2 |\n'
  const copied: string[] = []
  const runs: any[] = []
  on('ui.copy', (_$: any, e: any) => {
    copied.push(e.text)
    return { value: copied.length === 1 ? { isCopied: true } : { isCopied: false, reason: 'refused' } }
  })
  on('process.run', (_$: any, e: any) => {
    runs.push(e)
    return { value: { exitCode: 0, stdout: '', stderr: '' } }
  })
  const sent: string[] = []
  await stubTaskDoc($, on, sent, 'a', 60, [fileEntry('plan.md', 47_000)], raw)
  await $.command.run({ command: 'task-docs', args: '' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await ui.press({ key: 'r0b' })
  await ui.press({ key: 'decisions-toggle' })
  await ui.press({ key: 'dec0' })
  runs.length = 0
  await ui.press({ key: 'dec-copy' })
  expect(copied[0]).toBe(raw)
  await ui.press({ key: 'dec-copy' })
  expect(copied.length).toBe(2)
  expect(runs.some((run) => run.argv[0] === 'pbcopy' || run.argv[0] === 'xclip' || run.argv[0] === 'clip')).toBe(false)
  await ui.unmount()
})

test('a decisions page offers Condense, which sends in one press and condenses that one file on haiku', async ($, on) => {
  const sent: string[] = []
  const ui = await openBigDecision($, on, sent)
  await ui.press({ key: 'dec-condense' })
  expect(sent.length).toBe(1)
  expect(sent[0]).toContain('condense decisions/plan.md')
  expect(sent[0]).toContain('Use the haiku skill')
  expect(sent[0]).toContain('split it if it is over 40 KB')
  expect(sent[0]).toContain('changed the meaning of')
  await ui.unmount()
})

test('the docs list keeps a recent task doc in its folder too: folders are headers, a heavy doc is flagged in its folder, a folder collapses', async ($, on) => {
  stubSession(on, [], [], [], ['fs.list'])
  const doc = (name: string, size: number, mtimeMs: number) => ({ name, entry: { name: 'current.md', kind: 'file', size, mtimeMs, isLink: false } })
  const docs: Record<string, ReturnType<typeof doc>[]> = {
    tenant: [doc('a', 60, 999_000), doc('b', 60, 996_000), doc('c', 60, 995_000), doc('d', 9_000, 1_000)],
    auth: [doc('e', 60, 998_000), doc('f', 60, 997_000), doc('g', 60, 2_000)],
  }
  const tree: Record<string, any[]> = { '/work/tasks': Object.keys(docs).map(dirEntry) }
  Object.entries(docs).forEach(([folder, list]) => {
    tree['/work/tasks/' + folder] = list.map((item) => dirEntry(item.name))
    list.forEach((item) => (tree['/work/tasks/' + folder + '/' + item.name] = [item.entry]))
  })
  stubTree(on, tree)
  on('fs.read', () => ({ value: '# T\n' + '\n'.repeat(400) }))
  stubRender(on)
  await $.command.run({ command: 'task-docs', args: '' })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ key: 'r0b' })).toBeDefined()
  expect(await ui.find({ key: 'd0b' })).toBeDefined()
  expect(await ui.find({ key: 'd3b' })).toBeDefined()
  expect(await ui.find({ key: 'd6b' })).toBeDefined()
  expect(await ui.find({ key: 'fold-tenant' })).toBeDefined()
  expect(await ui.find({ key: 'fold-auth' })).toBeDefined()
  expect(await ui.find({ key: 'show-heavy' })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /NEEDS SHRINKING/ })).toBeUndefined()
  expect(await ui.find({ type: 'Text', text: /⚠ 401 lines/ })).toBeDefined()
  await ui.press({ key: 'fold-tenant' })
  expect(await ui.find({ key: 'd3b' })).toBeUndefined()
  expect(await ui.find({ key: 'd6b' })).toBeDefined()
  await ui.press({ key: 'fold-tenant' })
  expect(await ui.find({ key: 'd3b' })).toBeDefined()
  await ui.unmount()
})

test('on Desktop a docs list of 110 task docs opens with folders and skills folded, stays drawable, and a folder still opens', async ($, on) => {
  stubSession(on, [], [], [], ['fs.list'])
  const folders = Array.from({ length: 21 }, (_, index) => 'area' + index)
  const tree: Record<string, any[]> = { '/work/tasks': folders.map(dirEntry) }
  folders.forEach((folder, index) => {
    const names = Array.from({ length: index < 5 ? 10 : 4 }, (_, n) => folder + '-doc' + n)
    tree['/work/tasks/' + folder] = names.map(dirEntry)
    names.forEach((name) => (tree['/work/tasks/' + folder + '/' + name] = [fileEntry('current.md', 60)]))
  })
  stubTree(on, tree)
  on('fs.read', () => ({ value: '# T\n' }))
  stubRender(on)
  await $.command.run({ command: 'task-docs', args: '' })
  const ui = await $.ui.mount({ ...DESKTOP_PANE, surface: 'desktop' })
  expect(await ui.find({ key: 'fold-area0' })).toBeDefined()
  expect(await ui.find({ key: 'fold-area20' })).toBeDefined()
  expect(JSON.stringify(await ui.drawn()).length).toBeLessThan(95_000)
  const shown = async () => (JSON.stringify(await ui.drawn()).match(/area0-doc\d/g) || []).length
  const before = await shown()
  await ui.press({ key: 'fold-area0b' })
  expect(await shown()).toBeGreaterThanOrEqual(before + 10)
  await ui.unmount()
})

test('a doc whose Domain line says (hub is its folder main doc, named in the terminal folder header and tagged in Changed lately (Desktop tags the folder row too); a "detail hub" doc is not', async ($, on) => {
  stubSession(on, [], [], [], ['fs.list'])
  const doc = (name: string, mtimeMs: number) => ({ name, entry: { name: 'current.md', kind: 'file', size: 60, mtimeMs, isLink: false } })
  const list = [doc('back-office', 1_000), doc('delivery', 999_000), doc('pos', 2_000)]
  const tree: Record<string, any[]> = { '/work/tasks': [dirEntry('crp45')], '/work/tasks/crp45': list.map((item) => dirEntry(item.name)) }
  list.forEach((item) => (tree['/work/tasks/crp45/' + item.name] = [item.entry]))
  stubTree(on, tree)
  on('fs.read', (_$: any, e: any) => ({
    value: e.path.includes('/delivery/') ? '<!--\nDomain: crp45 / delivery (hub: phases)\n-->\n' : '<!--\nDomain: crp45 (detail hub UX)\n-->\n',
  }))
  stubRender(on)
  await $.command.run({ command: 'task-docs', args: '' })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ key: 'fold-crp45', text: /main: delivery/ })).toBeDefined()
  expect(await ui.find({ key: 'd1', text: /main doc/ })).toBeUndefined()
  expect(await ui.find({ key: 'r1', text: /main doc/ })).toBeDefined()
  expect(await ui.find({ key: 'd0', text: /main doc/ })).toBeUndefined()
  expect(await ui.find({ key: 'd2', text: /main doc/ })).toBeUndefined()
  await ui.unmount()

  const desktop = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await desktop.find({ key: 'd1', text: /main doc/ })).toBeDefined()
  expect(await desktop.find({ key: 'd2', text: /main doc/ })).toBeUndefined()
  await desktop.unmount()
})

test('CLAUDE.md files are named by scope and a file reached by two routes is listed once', async ($, on) => {
  stubSession(on, [], [], [], ['session.cwd', 'fs.exists'])
  on('session.cwd', () => ({ value: '/home/test/.claude/p' }))
  const present = new Set(['/home/test/.claude/p/CLAUDE.md', '/home/test/.claude/CLAUDE.md'])
  on('fs.exists', (_$: any, e: any) => ({ value: present.has(e.path) }))
  on('fs.stat', () => ({ value: { kind: 'file', size: 100, mtimeMs: 999_000, isLink: false } }))
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/home/test/.claude/p' })
  await $.command.run({ command: 'task-docs', args: '' })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ key: 'd0b' })).toBeDefined()
  expect(await ui.find({ key: 'd1b' })).toBeDefined()
  expect(await ui.find({ key: 'd2b' })).toBeUndefined()
  expect(await ui.find({ type: 'Text', text: /this project/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /your global/ })).toBeDefined()
  await ui.unmount()
})

test('the CLAUDE.md chain lists nested files and companions, skips vendored folders, and holds companions to the same limit', async ($, on) => {
  stubSession(on, [], [], [], ['fs.list'])
  const dir = { size: 0, mtimeMs: 999_000, isLink: false }
  const file = (name: string, size: number) => ({ name, kind: 'file', size, mtimeMs: 999_000, isLink: false })
  stubTree(on, {
    '/work': [
      { name: 'api', kind: 'directory', ...dir },
      { name: 'node_modules', kind: 'directory', ...dir },
    ],
    '/work/api': [file('CLAUDE.md', 100)],
    '/work/node_modules': [file('CLAUDE.md', 100)],
    '/home/test/.claude/.claude-companions/shared': [file('CLAUDE-shell-gotchas.md', 9000), file('notes.txt', 10)],
    '/work/.claude-companions/local': [file('ops-runbook.md', 500)],
  })
  on('fs.read', () => ({ value: '\n'.repeat(299) }))
  stubRender(on)
  await $.command.run({ command: 'task-docs', args: '' })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ key: 'fold-Nested · load when touched', text: /Nested · load when touched \(1\)/ })).toBeDefined()
  expect(await ui.find({ key: 'fold-Global companions · on demand', text: /Global companions · on demand \(1\)/ })).toBeDefined()
  expect(await ui.find({ key: 'fold-Project companions · on demand' })).toBeUndefined()
  expect(await ui.find({ key: 'fold-Project local companions · this machine only', text: /Project local companions · this machine only \(1\)/ })).toBeDefined()
  expect(await ui.find({ text: /ops-runbook/ })).toBeDefined()
  expect(await ui.find({ text: /^\s*api\/\s*$/ })).toBeDefined()
  expect(await ui.find({ text: /node_modules/ })).toBeUndefined()
  expect(await ui.find({ text: /notes\.txt/ })).toBeUndefined()
  expect(await ui.find({ type: 'Text', text: /299 lines/ })).toBeDefined()
  await ui.unmount()

  const desktop = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await desktop.find({ text: /Nested · load when touched/ })).toBeDefined()
  expect(await desktop.find({ label: 'api/' })).toBeDefined()
  expect(await desktop.find({ text: /nested: api/ })).toBeUndefined()
  expect(await desktop.find({ text: /299\/200/ })).toBeDefined()
  await desktop.unmount()
})

test('the CLAUDE.md chain finds nested files under any folder name, tasks/ included, and skips hidden folders', async ($, on) => {
  stubSession(on, [], [], [], ['fs.list'])
  const dir = { size: 0, mtimeMs: 999_000, isLink: false }
  const file = (name: string, size: number) => ({ name, kind: 'file', size, mtimeMs: 999_000, isLink: false })
  stubTree(on, {
    '/work': [
      { name: 'planning', kind: 'directory', ...dir },
      { name: 'tasks', kind: 'directory', ...dir },
      { name: '.claude', kind: 'directory', ...dir },
    ],
    '/work/planning': [{ name: 'billing', kind: 'directory', ...dir }],
    '/work/planning/billing': [file('CLAUDE.md', 100), { name: 'refunds', kind: 'directory', ...dir }],
    '/work/planning/billing/refunds': [file('CLAUDE.md', 100)],
    '/work/tasks': [{ name: 'auth', kind: 'directory', ...dir }],
    '/work/tasks/auth': [file('CLAUDE.md', 100)],
    '/work/.claude': [{ name: 'worktrees', kind: 'directory', ...dir }],
    '/work/.claude/worktrees': [file('CLAUDE.md', 100)],
  })
  on('fs.read', () => ({ value: '# x\n' }))
  stubRender(on)
  await $.command.run({ command: 'task-docs', args: '' })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ key: 'fold-Nested · load when touched', text: /Nested · load when touched \(3\)/ })).toBeDefined()
  expect((await ui.find({ key: 'tree-Nested · load when touched:planning/billing' }))?.props.label).toBe('  ▾ planning/billing/ (2)')
  expect(await ui.find({ text: /^ {4}refunds\/\s*$/ })).toBeDefined()
  expect(await ui.find({ text: /^ {4}CLAUDE\.md\s*$/ })).toBeDefined()
  expect(await ui.find({ text: /^ {2}tasks\/auth\/\s*$/ })).toBeDefined()
  expect(await ui.find({ text: /worktrees/ })).toBeUndefined()
  await ui.press({ key: 'tree-Nested · load when touched:planning/billing' })
  expect((await ui.find({ key: 'tree-Nested · load when touched:planning/billing' }))?.props.label).toBe('  ▸ planning/billing/ (2)')
  expect(await ui.find({ text: /refunds\// })).toBeUndefined()
  await ui.unmount()
})

test('other markdown files sit in a closed Other docs tree, keeping the project\'s own skill folders and skipping hidden folders and docs other sections list', async ($, on) => {
  stubSession(on, [], [], [], ['fs.list'])
  const dir = { size: 0, mtimeMs: 999_000, isLink: false }
  const file = (name: string, size: number) => ({ name, kind: 'file', size, mtimeMs: 999_000, isLink: false })
  stubTree(on, {
    '/work': [file('README.md', 100), file('CLAUDE.md', 100), { name: 'guides', kind: 'directory', ...dir }, { name: 'skills', kind: 'directory', ...dir }, { name: '.claude', kind: 'directory', ...dir }, { name: 'tasks', kind: 'directory', ...dir }],
    '/work/tasks': [{ name: 'auth', kind: 'directory', ...dir }],
    '/work/tasks/auth': [file('current.md', 100), { name: 'decisions', kind: 'directory', ...dir }],
    '/work/tasks/auth/decisions': [file('calls.md', 100)],
    '/work/guides': [file('setup.md', 100), { name: 'deep', kind: 'directory', ...dir }],
    '/work/guides/deep': [file('more.md', 100)],
    '/work/skills': [{ name: 'x', kind: 'directory', ...dir }],
    '/work/skills/x': [file('SKILL.md', 100), file('notes.md', 100)],
    '/work/.claude': [{ name: 'agent-memory', kind: 'directory', ...dir }],
    '/work/.claude/agent-memory': [file('memo.md', 100)],
  })
  on('fs.read', () => ({ value: '# x\n' }))
  stubRender(on)
  await $.command.run({ command: 'task-docs', args: '' })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect((await ui.find({ key: 'h-Other docs' }))?.props.label).toBe('▸ OTHER DOCS (5)')
  expect(await ui.find({ text: /README/ })).toBeUndefined()
  await ui.press({ key: 'h-Other docs' })
  expect(await ui.find({ text: /^README\.md\s*$/ })).toBeDefined()
  expect((await ui.find({ key: 'tree-o:guides' }))?.props.label).toBe('▾ guides/ (2)')
  expect((await ui.find({ key: 'tree-o:guides/deep' }))?.props.label).toBe('  ▾ deep/ (1)')
  expect(await ui.find({ text: /^ {4}more\.md\s*$/ })).toBeDefined()
  expect(await ui.find({ text: /^ {2}setup\.md\s*$/ })).toBeDefined()
  expect((await ui.find({ key: 'tree-o:skills/x' }))?.props.label).toBe('▾ skills/x/ (2)')
  expect(await ui.find({ text: /memo|^CLAUDE\.md|calls\.md/ })).toBeUndefined()
  expect(await ui.find({ key: 'tree-o:tasks/auth/decisions' })).toBeUndefined()
  await ui.unmount()
})

test('a deep repo header keeps the repo name, and the cut note names the loss and the remedy', () => {
  expect(sourceLabel('nested: Modernization/Notification Hub/notifications-services-2', 44)).toBe('nested: …/Noti… Hub/notifications-services-2')
  expect(sourceLabel('nested: Source Code/billing-api', 44)).toBe('nested: Source Code/billing-api')
  expect(sourceLabel('parent: ws', 44)).toBe('parent: ws')
  expect(sourceLabel('nested: Source Code/billing-api', 11)).toContain('bill')
  expect(sourceLabel('nested: Source Code/billing-api', 11).length).toBeLessThanOrEqual(11)
  expect(clipPath('x/ local', 5).length).toBeLessThanOrEqual(5)
  expect(scanCutNote()).toContain('stopped after 400 folders')
  expect(scanCutNote()).toContain('Start Claude in a smaller folder')
})

test('a folder tree merges single-folder chains and names a folder by its own CLAUDE.md', () => {
  const doc = (relDir: string, name: string) => ({ relDir, name })
  const rows = treeRows(folderTree([doc('apps/web', 'CLAUDE.md'), doc('apps/web/src', 'CLAUDE.md'), doc('tools/a', 'CLAUDE.local.md')]), { isOpen: () => true, ownFileNamesFolder: true })
  expect(rows.map((row: any) => '  '.repeat(row.depth) + row.name)).toEqual(['apps/web/', '  src/', '  CLAUDE.md', 'tools/a/ local'])
  const closed = treeRows(folderTree([doc('a/b', 'x.md'), doc('a/c', 'y.md')]), { isOpen: () => false, ownFileNamesFolder: false })
  expect(closed.map((row: any) => row.name + ' ' + row.count)).toEqual(['a/ 2'])
})

test('the docs list shows the plugin skills, each opening its SKILL.md', async ($, on) => {
  stubSession(on, [], [], [], ['fs.list'])
  on('fs.list', (_$: any, e: any) => ({
    value: e.path.endsWith('/skills')
      ? [
          { name: 'uiux', kind: 'directory', size: 0, mtimeMs: 999_000, isLink: false },
          { name: '_shared', kind: 'directory', size: 0, mtimeMs: 999_000, isLink: false },
          { name: 'commit', kind: 'directory', size: 0, mtimeMs: 999_000, isLink: false },
        ]
      : [],
  }))
  on('fs.stat', () => ({ value: { kind: 'file', size: 100, mtimeMs: 999_000, isLink: false } }))
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  await $.command.run({ command: 'task-docs', args: '' })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /SYAFIQKIT SKILLS \(2\)/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /_shared/ })).toBeUndefined()
  expect(await ui.find({ key: 'd0b' })).toBeDefined()
  expect(await ui.find({ key: 'd1b' })).toBeDefined()
  await ui.unmount()
})

const skillDir = (name: string, mtimeMs = 999_000) => ({ name, kind: 'directory', size: 0, mtimeMs, isLink: false })
const skillFile = (name: string, size: number) => ({ name, kind: 'file', size, mtimeMs: 999_000, isLink: false })
const skillText = (descChars: number, body = 'Body.') => '---\nname: x\ndescription: ' + 'd'.repeat(descChars) + '\n---\n\n# Skill\n\n' + body + '\n\n## Tail notes {#tail}\n\nEnd.\n'

const stubSkills = (on: any, runs: any[], answer: (argv: string[], stdin: string) => any) => {
  stubSession(on, [], [], [], ['fs.list'])
  on('fs.list', (_$: any, e: any) => {
    if (e.path.endsWith('/skills')) return { value: [skillDir('uiux'), skillDir('commit')] }
    if (e.path.endsWith('/uiux/references')) return { value: [skillFile('b-ref.md', 5000), skillFile('a-ref.md', 4000), skillFile('notes.txt', 10)] }
    return { value: [] }
  })
  on('fs.stat', (_$: any, e: any) => ({ value: { kind: 'file', size: e.path.includes('/uiux/') ? 23000 : 100, mtimeMs: 999_000, isLink: false } }))
  on('fs.read', (_$: any, e: any) => ({ value: e.path.endsWith('uiux/SKILL.md') ? skillText(1600, 'word '.repeat(2000)) : e.path.endsWith('commit/SKILL.md') ? skillText(1300) : '# Ref\n\n## One\n\nText.\n\n## Two\n\nMore text.\n' }))
  on('process.run', (_$: any, e: any) => {
    const argv = e.argv ?? []
    if (String(argv[2] || '').includes('tiktoken')) runs.push(e)
    return { value: answer(argv, (e.init && e.init.stdin) || '') }
  })
  stubRender(on)
}

const tiktokenAnswer = (argv: string[], stdin: string) =>
  String(argv[2] || '').includes('tiktoken')
    ? {
        exitCode: 0,
        stdout: stdin
          .split('\n')
          .filter((path) => path && !path.endsWith('commit/SKILL.md'))
          .map((path) => path + '\t' + (path.endsWith('uiux/SKILL.md') ? 5300 : path.endsWith('a-ref.md') ? 900 : 1200))
          .join('\n'),
        stderr: '',
      }
    : { exitCode: 1, stdout: '', stderr: '' }

test('skills show tokens against the 5k limit, description length near or over its cap, and their reference files', async ($, on) => {
  const runs: any[] = []
  stubSkills(on, runs, tiktokenAnswer)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  await $.command.run({ command: 'task-docs', args: '' })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(runs.length).toBe(1)
  expect(runs[0].argv[0]).toBe('python3')
  expect(await ui.find({ type: 'Text', text: /^\s*5300\/5k$/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /^\s*~22\/5k$/ })).toBeDefined()
  expect(await ui.find({ type: "Text", text: /^⚠ cut near "Skill" · description 1,600\/1,536, cut in list/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /description 1,300\/1,536/ })).toBeDefined()
  expect(await ui.find({ text: /⚠ 1 over the size limit/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /^N\/5k: tokens of the 5k kept after compaction · d: description chars of 1,536/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /~ estimated$/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /pip3 install/ })).toBeUndefined()
  const skillOrder = async () =>
    (await ui.findAll({ type: 'Button' })).map((node: any) => node.props.key ?? node.key).filter((key: any) => /^d\d+b$/.test(String(key)))
  expect((await ui.find({ key: 'skills-sort' }))?.props.label).toBe('⇅ Order: A to Z')
  expect(await skillOrder()).toEqual(['d0b', 'd1b'])
  await ui.press({ key: 'skills-sort' })
  expect((await ui.find({ key: 'skills-sort' }))?.props.label).toBe('⇅ Order: closest to a limit first')
  expect(await skillOrder()).toEqual(['d1b', 'd0b'])
  await ui.press({ key: 'skills-sort' })

  expect((await ui.find({ key: 'refs-toggle' }))?.props.label).toBe('▸ Reference files (2)')
  expect(await ui.find({ key: 'd1r0b' })).toBeUndefined()
  expect(await ui.find({ type: 'Text', text: /2 references/ })).toBeDefined()
  await ui.press({ key: 'refs-toggle' })
  expect((await ui.find({ key: 'refs-toggle' }))?.props.label).toBe('▾ Reference files (2)')
  expect((await ui.find({ key: 'd1r0b' }))?.props.label).toMatch(/↳ a-ref/)
  expect((await ui.find({ key: 'd1r1b' }))?.props.label).toMatch(/↳ b-ref/)
  expect(await ui.find({ type: 'Text', text: /^\s*1\.2k$/ })).toBeDefined()
  expect(await ui.find({ text: /notes/ })).toBeUndefined()

  await ui.press({ key: 'd1r1b' })
  expect(await ui.find({ type: 'Text', text: /uiux › b-ref/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /1\.2k tokens · 2 of 2/ })).toBeDefined()
  expect(await ui.find({ key: 'dec-condense' })).toBeUndefined()
  expect(await ui.find({ key: 'dec-split' })).toBeUndefined()
  await ui.press({ key: 'dec-prev' })
  expect(await ui.find({ type: 'Text', text: /uiux › a-ref/ })).toBeDefined()

  await ui.press({ key: 'dec-back' })
  expect((await ui.find({ key: 'decisions-toggle' }))?.props.label).toBe('▾ REFERENCES (2 files, 2.1k tokens)')
  expect(await ui.find({ type: 'Text', text: /^5,300 \/ 5,000 tokens: the last 300 are cut after compaction, from about "Skill"$/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /^description 1,600\/1,536 chars, cut in the skill list$/ })).toBeDefined()
  const pageTexts = (await ui.findAll({ type: 'Markdown' })).map((node: any) => node.props.text).join('\n')
  expect(pageTexts).toMatch(/Cut line, about here/)
  expect(pageTexts.indexOf('Cut line')).toBeLessThan(pageTexts.indexOf('word word'))
  expect(pageTexts.indexOf('Cut line')).toBeGreaterThan(pageTexts.indexOf('# Skill'))
  await ui.unmount()

  const narrow = await $.ui.mount({ ...PANE, props: { ...PANE.props, bodyColumns: 36 }, surface: 'terminal' })
  await narrow.press({ key: 'back' })
  expect(await narrow.find({ type: 'Text', text: /^\s*5300\/5k$/ })).toBeDefined()
  expect(await narrow.find({ type: 'Text', text: /^⚠ cut  ⚠ d 1600(  now)?$/ })).toBeDefined()
  expect(await narrow.find({ type: 'Text', text: /^d 1300\/1536(  now)?$/ })).toBeDefined()
  await narrow.unmount()

  await $.command.run({ command: 'task-docs', args: '' })
  expect(runs.length).toBe(1)
})

test('with no python3 that has tiktoken, skills show a marked estimate and the counter is not retried', async ($, on) => {
  const runs: any[] = []
  stubSkills(on, runs, () => ({ exitCode: 1, stdout: '', stderr: "ModuleNotFoundError: No module named 'tiktoken'" }))
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  await $.command.run({ command: 'task-docs', args: '' })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /^\s*~5157\/5k$/ })).toBeDefined()
  await ui.press({ key: 'refs-toggle' })
  expect(await ui.find({ type: 'Text', text: /^\s*~1\.1k$/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /~ estimated, pip3 install tiktoken for exact$/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /cut after compaction/ })).toBeUndefined()
  await ui.press({ key: 'd1b' })
  expect(await ui.find({ type: 'Text', text: /^about 5,157 \/ 5,000 tokens, estimated: pip3 install tiktoken for exact$/ })).toBeDefined()
  expect((await ui.findAll({ type: 'Markdown' })).map((node: any) => node.props.text).join('\n')).not.toMatch(/Cut line/)
  expect((await ui.find({ key: 'decisions-toggle' }))?.props.label).toBe('▾ REFERENCES (2 files, ~2.0k tokens)')
  await ui.unmount()

  const tried = runs.length
  expect(tried).toBe(5)
  await $.command.run({ command: 'task-docs', args: '' })
  expect(runs.length).toBe(tried)
})

test('the cut line lands at a paragraph break outside code fences, at or before the cut, and only on an exact count over the limit', async () => {
  const doc = (tokens: number, exact = true) => ({ group: 'Skills', scope: 'skill', tokens: exact ? tokens : undefined, size: tokens * 4.46 })
  const fenced = 'Intro paragraph.\n\nSecond paragraph.\n\n```\ncode\n\nmore code\n```\n\nAfter the fence.\n'
  const atFence = fenced.indexOf('```')
  const placed = cutLineAt(fenced, fenced, Math.round(5000 * fenced.length / (atFence + 12)))
  expect(placed).toBeLessThan(atFence)
  expect(fenced[placed]).toBe('\n')
  expect(cutLineAt('one long paragraph with no break at all', 'one long paragraph with no break at all', 6000)).toBe(-1)
  expect(withCutLine(fenced, fenced, doc(4900))).toBe(fenced)
  expect(withCutLine(fenced, fenced, doc(6000, false))).toBe(fenced)
  expect(withCutLine('', '', doc(6000))).toBe('')
  const marked = withCutLine(fenced, fenced, doc(Math.round(5000 * fenced.length / (atFence + 12))))
  expect(marked).toMatch(/Cut line, about here.*3,061 over/)
  expect(marked.indexOf('Cut line')).toBeLessThan(marked.indexOf('```'))
  const exactAfterFence = withCutLine(fenced, fenced, { ...doc(6000), cutAt: fenced.indexOf('After the fence') })
  expect(exactAfterFence.indexOf('Cut line')).toBeGreaterThan(exactAfterFence.lastIndexOf('```'))
  const exactBeforeFence = withCutLine(fenced, fenced, { ...doc(6000), cutAt: fenced.indexOf('Second') + 3 })
  expect(exactBeforeFence.indexOf('Cut line')).toBeLessThan(exactBeforeFence.indexOf('Second'))
  const withComments = '---\nname: x\n---\n<!-- early -->\nFirst.\n\nSecond.\n\n<!-- a long comment after the cut that must not pull the line earlier -->\nThird.\n'
  const shown = withComments.replace(/^---[\s\S]*?---\n/, '').replace(/<!--[\s\S]*?-->\n?/g, '')
  const rawCut = withComments.indexOf('Second') + 2
  expect(shownOffset(withComments, rawCut)).toBe(shown.indexOf('Second') + 2)
  expect(cutLineAt(shown, withComments, 6000, rawCut)).toBe(shown.indexOf('Second') - 1)
  expect(cutLineAt(shown, withComments, 6000, withComments.length + 50)).toBe(-1)
  const insideComment = withComments.indexOf('a long comment') + 5
  expect(shownOffset(withComments, insideComment)).toBe(shown.indexOf('Third'))
  const notFrontmatter = '---\nplain text, not a key\n---\nBody.\n'
  expect(shownOffset(notFrontmatter, notFrontmatter.indexOf('Body'))).toBe(notFrontmatter.indexOf('Body'))
  const counts = parseTokenCounts('/a/SKILL.md\t5300\t19736\n/b/SKILL.md\t2966\t-1\n/c/old.md\t120\n')
  expect(counts.get('/a/SKILL.md')).toEqual({ tokens: 5300, cutAt: 19736 })
  expect(counts.get('/b/SKILL.md')).toEqual({ tokens: 2966, cutAt: undefined })
  expect(counts.get('/c/old.md')).toEqual({ tokens: 120, cutAt: undefined })
})

test('the filter finds a reference file by its own name or its skill', async ($, on) => {
  stubSkills(on, [], tiktokenAnswer)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  await $.command.run({ command: 'task-docs', args: '' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await ui.input({ key: 'filter', text: 'b-ref' })
  expect((await ui.find({ key: 'f1r0b' }))?.props.label).toMatch(/↳ b-ref/)
  expect(await ui.find({ type: 'Text', text: /^uiux/ })).toBeDefined()
  await ui.press({ key: 'f1r0b' })
  expect(await ui.find({ type: 'Text', text: /uiux › b-ref/ })).toBeDefined()
  await ui.unmount()
})

const DIFF_TEXT = [
  'diff --git a/a.md b/a.md',
  'index 1..2 100644',
  '--- a/a.md',
  '+++ b/a.md',
  '@@ -3,2 +3,2 @@',
  ' keep',
  '-old line',
  '+new line',
  '',
].join('\n')

const fakeGit = (runs: string[][], status: string, diff: string = DIFF_TEXT) => (_$: any, e: any) => {
  runs.push([...e.argv])
  const line = e.argv.join(' ')
  const done = (stdout = '') => ({ value: { exitCode: 0, stdout, stderr: '', isStdoutTruncated: false, isStderrTruncated: false } })
  if (line.includes('rev-parse --show-toplevel')) return done('/work\n')
  if (line.includes('rev-parse --verify')) return done('abc\n')
  if (line.includes(' status ')) return done(status)
  if (line.includes(' diff ')) return done(diff)
  if (line.includes('ls-files')) return done('x')
  return done()
}

const NARROW = { ...PANE, props: { ...PANE.props, bodyColumns: 80 } }

const MIXED_STATUS = 'M  hooks/src/x.js\0 M a.md\0?? new.txt\0'

const openChangesPane = async ($: any, on: any, runs: string[][], pane: any = NARROW, status: string = MIXED_STATUS) => {
  stubSession(on, [], [])
  on('process.run', fakeGit(runs, status))
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  await $.command.run({ command: 'changes', args: '' })
  return $.ui.mount({ ...pane, surface: 'terminal' })
}

const ran = (runs: string[][], ...argv: string[]) => runs.some((run) => argv.every((part, index) => run[index] === part))

test('the changes pane lists staged and unstaged files, and stage, unstage and stage-all run the exact git command', async ($, on) => {
  const runs: string[][] = []
  const ui = await openChangesPane($, on, runs, PANE)
  expect(await ui.find({ key: 'staged-toggle' })).toBeDefined()
  expect(await ui.find({ key: 'worktree-toggle' })).toBeDefined()
  expect(await ui.find({ key: 'tb-stage' })).toBeUndefined()
  await ui.press({ key: 'worktree-0b' })
  await ui.press({ key: 'tb-stage' })
  expect(ran(runs, 'git', 'add', '--', 'a.md')).toBe(true)
  await ui.press({ key: 'staged-1b' })
  await ui.press({ key: 'tb-stage' })
  expect(ran(runs, 'git', 'restore', '--staged', '--', 'hooks/src/x.js')).toBe(true)
  await ui.press({ key: 'worktree-all' })
  expect(ran(runs, 'git', 'add', '-A')).toBe(true)
  await ui.press({ key: 'staged-all' })
  expect(ran(runs, 'git', 'restore', '--staged', '.')).toBe(true)
  await ui.unmount()
})

test('pressing a file shows its diff with hidden-line gaps, and Back returns to the list', async ($, on) => {
  const runs: string[][] = []
  const ui = await openChangesPane($, on, runs)
  await ui.press({ key: 'worktree-0b' })
  expect(await ui.find({ key: 'cf-back' })).toBeDefined()
  expect(ran(runs, 'git', '--no-optional-locks', 'diff')).toBe(true)
  expect(await ui.find({ key: 'l1' })).toBeDefined()
  expect(await ui.find({ key: 'l3' })).toBeDefined()
  expect(await ui.find({ key: 'cf-stage' })).toBeDefined()
  await ui.press({ key: 'cf-back' })
  expect(await ui.find({ key: 'worktree-toggle' })).toBeDefined()
  await ui.unmount()
})

test('Discard asks in the Claude Code question box, names the file, and an untracked file is removed with git clean', async ($, on) => {
  const runs: string[][] = []
  const asked: any[] = []
  const answers = ['Cancel', 'Discard']
  on('tool.call', { tool: 'AskUserQuestion' }, (_$: any, e: any) => {
    const question = e.questions[0]
    asked.push(question)
    return { result: { questions: e.questions, answers: { [question.question]: answers.shift() } } }
  })
  const ui = await openChangesPane($, on, runs, PANE)
  await ui.press({ key: 'worktree-0b' })
  await ui.press({ key: 'tb-discard' })
  expect(JSON.stringify(asked[0])).toContain('cannot be undone')
  expect(runs.some((run) => run[1] === 'restore' && !run.includes('--staged'))).toBe(false)
  expect(await ui.find({ key: 'worktree-toggle' })).toBeDefined()
  await ui.press({ key: 'worktree-1b' })
  expect(runs.some((run) => run[1] === 'clean')).toBe(false)
  await ui.press({ key: 'tb-discard' })
  expect(JSON.stringify(asked[1])).toContain('new.txt?')
  expect(ran(runs, 'git', 'clean', '-f', '--', 'new.txt')).toBe(true)
  await ui.unmount()
})

test('closing the Discard question discards nothing', async ($, on) => {
  const runs: string[][] = []
  on('tool.call', { tool: 'AskUserQuestion' }, () => ({ deny: 'dismissed' }))
  const ui = await openChangesPane($, on, runs, PANE)
  await ui.press({ key: 'worktree-1b' })
  await ui.press({ key: 'tb-discard' })
  expect(runs.some((run) => run[1] === 'clean' || (run[1] === 'restore' && !run.includes('--staged')))).toBe(false)
  expect(await ui.find({ key: 'worktree-toggle' })).toBeDefined()
  await ui.unmount()
})

test('a doc page has a Changes button that diffs that file against the last commit and returns to the doc', async ($, on) => {
  const runs: string[][] = []
  on('process.run', fakeGit(runs, ''))
  await stubTaskDoc($, on, [], 'a', 60, [], '# T\n- [ ] one')
  await $.command.run({ command: 'task-docs', args: '' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await ui.press({ key: 'r0b' })
  await ui.press({ key: 'changes' })
  expect(ran(runs, 'git', '--no-optional-locks', 'diff', 'HEAD')).toBe(true)
  expect(await ui.find({ key: 'l3' })).toBeDefined()
  expect(await ui.find({ key: 'cf-stage' })).toBeUndefined()
  await ui.press({ key: 'cf-back' })
  expect(await ui.find({ key: 'changes' })).toBeDefined()
  await ui.unmount()
})

test('a wide pane splits the tree from the diffs of every file, and pressing a file narrows the right side to it', async ($, on) => {
  const runs: string[][] = []
  const ui = await openChangesPane($, on, runs, PANE)
  expect(await ui.find({ key: 'ch-diffs' })).toBeDefined()
  expect(await ui.find({ key: 'ch-all' })).toBeUndefined()
  expect(await ui.find({ key: 'worktree-view' })).toBeUndefined()
  expect(await ui.find({ key: 'worktree:a.md#3' })).toBeDefined()
  expect(await ui.find({ key: 'staged:hooks/src/x.js#m' })).toBeUndefined()
  expect(await ui.find({ key: 'dc-all' })).toBeDefined()
  await ui.press({ key: 'dc-all' })
  expect(await ui.find({ key: 'dc-all' })).toBeUndefined()
  expect(await ui.find({ key: 'staged:hooks/src/x.js#m' })).toBeDefined()
  await ui.press({ key: 'worktree-0b' })
  expect(await ui.find({ key: 'dc-all' })).toBeDefined()
  expect(await ui.find({ key: 'cf-back' })).toBeUndefined()
  await ui.unmount()
})

test('the terminal reads the diff of every file past 40, never folds files to save room, and draws only the rows near the scroll position', async ($, on) => {
  const runs: string[][] = []
  const many = Array.from({ length: 45 }, (_, index) => ' M f' + index + '.md\0').join('')
  const ui = await openChangesPane($, on, runs, PANE, many)
  await new Promise((resolve) => setTimeout(resolve, 50))
  expect(runs.some((argv) => argv.includes('diff') && argv.includes('f44.md'))).toBe(true)
  expect(await ui.find({ key: 'dc-collapsed' })).toBeUndefined()
  expect(await ui.find({ key: 'worktree:f0.md#hd' })).toBeDefined()
  expect(await ui.find({ key: 'w-below' })).toBeDefined()
  await ui.unmount()
})

test('terminal All diffs sets each file apart: a blank row before every file but the first, and the header on the file strip', async ($, on) => {
  const runs: string[][] = []
  const ui = await openChangesPane($, on, runs, PANE, ' M f0.md\0 M f1.md\0')
  await new Promise((resolve) => setTimeout(resolve, 50))
  expect((await ui.find({ key: 'worktree:f0.md#hd' }))?.props.backgroundColor).toBe('#1f2633')
  expect((await ui.find({ key: 'worktree:f1.md#hd' }))?.props.backgroundColor).toBe('#1f2633')
  expect(await ui.find({ key: 'worktree:f1.md#gap' })).toBeDefined()
  expect(await ui.find({ key: 'worktree:f0.md#gap' })).toBeUndefined()
  await ui.unmount()
})

test('show_image puts PNG screenshots in the pane, names the files it refused, and the gallery draws the picture', async ($, on) => {
  const specs: any[] = []
  const opened: string[] = []
  stubSession(on, [], opened)
  on('tool.register', (_$: any, e: any) => {
    specs.push(e)
    return { value: { tool: 'mcp__syafiqkit__show_image' } }
  })
  on('fs.stat', () => ({ value: { size: 100, mtimeMs: 0, isLink: false, kind: 'file' } }))
  on('fs.read', (_$: any, e: any) => ({ value: { base64: String(e.path).endsWith('.png') ? 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==' : 'AAAA' } }))
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  const spec = specs[0].tool ?? specs[0]
  expect(spec.name).toBe('show_image')
  expect(spec.isDeferred).toBe(false)
  const out: any = await $.tool.call({ tool: 'mcp__syafiqkit__show_image', paths: ['/tmp/a.png', '/tmp/b.jpg', 'rel.png'] })
  expect(String(out.result)).toContain('Added 1 image')
  expect(String(out.result)).toContain('/tmp/b.jpg')
  expect(String(out.result)).toContain('rel.png (not an absolute path)')
  const band = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect(opened).toEqual([])
  await band.press({ key: 'open-images' })
  expect(opened).toEqual(['doc-pane'])
  await band.unmount()
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ key: 'img-close' })).toBeDefined()
  await ui.press({ key: 'img-clear' })
  expect(await ui.find({ key: 'img-clear' })).toBeUndefined()
  await ui.unmount()
})

test('a picture over 4096 pixels on a side does not blank the terminal gallery: the pane still draws, the tall one offers the viewer', async ($, on) => {
  const tall = 'iVBORw0KGgoAAAANSUhEUgAAAAEAABOICAYAAABwnAfKAAAAPklEQVR42u3EQREAAAwCIPuX1uXYwYP0RJIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIk6X8D4R7WZNqnhEAAAAAASUVORK5CYII='
  const small = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='
  stubSession(on, [], [])
  on('fs.stat', () => ({ value: { size: 100, mtimeMs: 0, isLink: false, kind: 'file' } }))
  on('fs.read', (_$: any, e: any) => ({ value: { base64: String(e.path).endsWith('tall.png') ? tall : small } }))
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  const out: any = await $.tool.call({ tool: 'mcp__syafiqkit__show_image', paths: ['/tmp/tall.png', '/tmp/small.png'] })
  expect(String(out.result)).toContain('4096 pixels on a side')
  const band = await $.ui.mount({ ...BAND, surface: 'terminal' })
  await band.press({ key: 'open-images' })
  await band.unmount()
  const pane = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await pane.find({ key: 'img-close' })).toBeDefined()
  expect(await pane.find({ key: 'gallery-img-/tmp/small.png' })).toBeDefined()
  expect(await pane.find({ key: 'gallery-img-/tmp/tall.png' })).toBeUndefined()
  await pane.unmount()
})

test('a terminal gallery past 2 MiB of picture data still draws: the newest pictures draw, the older ones wait behind a note', async ($, on) => {
  const big = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJgggAA' + 'A'.repeat(900_000)
  stubSession(on, [], [])
  on('fs.stat', () => ({ value: { size: 700_000, mtimeMs: 0, isLink: false, kind: 'file' } }))
  on('fs.read', () => ({ value: { base64: big } }))
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  const out: any = await $.tool.call({ tool: 'mcp__syafiqkit__show_image', paths: ['/tmp/1.png', '/tmp/2.png', '/tmp/3.png'] })
  expect(String(out.result)).toContain('1 older pictures in the gallery are not drawn')
  expect(String(out.result)).not.toContain('4096')
  const band = await $.ui.mount({ ...BAND, surface: 'terminal' })
  await band.press({ key: 'open-images' })
  await band.unmount()
  const pane = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await pane.find({ key: 'img-close' })).toBeDefined()
  expect(await pane.find({ key: 'gallery-img-/tmp/3.png' })).toBeDefined()
  expect(await pane.find({ key: 'gallery-img-/tmp/2.png' })).toBeDefined()
  expect(await pane.find({ key: 'gallery-img-/tmp/1.png' })).toBeUndefined()
  await pane.unmount()
})

test('one picture past the pane budget on its own is called too large, never an older picture', async ($, on) => {
  const big = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJgggAA' + 'A'.repeat(2_400_000)
  stubSession(on, [], [])
  on('fs.stat', () => ({ value: { size: 1_800_000, mtimeMs: 0, isLink: false, kind: 'file' } }))
  on('fs.read', () => ({ value: { base64: big } }))
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  const out: any = await $.tool.call({ tool: 'mcp__syafiqkit__show_image', paths: ['/tmp/solo.png'] })
  expect(String(out.result)).toContain('1 of them are over about 1.5 MiB')
  expect(String(out.result)).not.toContain('older pictures')
  const band = await $.ui.mount({ ...BAND, surface: 'terminal' })
  await band.press({ key: 'open-images' })
  await band.unmount()
  const pane = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await pane.find({ key: 'img-close' })).toBeDefined()
  expect(await pane.find({ key: 'gallery-img-/tmp/solo.png' })).toBeUndefined()
  await pane.unmount()
})

test('a render that arrives after the pane closed draws nothing of ours, so an expanded pane cannot be left redrawing the docs list', async ($, on) => {
  const opened: string[] = []
  stubSession(on, [], opened)
  on('fs.stat', () => ({ value: { size: 100, mtimeMs: 0, isLink: false, kind: 'file' } }))
  on('fs.read', () => ({ value: { base64: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==' } }))
  stubRender(on)
  await $.session.start({ surface: 'desktop', isInteractive: true, cwd: '/work' })
  await $.tool.call({ tool: 'mcp__syafiqkit__show_image', paths: ['/tmp/a.png'] })
  const band = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await band.press({ key: 'open-images' })
  const open = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await open.find({ key: 'img-close' })).toBeDefined()
  await open.press({ key: 'img-close' })
  await open.unmount()
  const late = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await late.find({ key: 'img-close' })).toBeUndefined()
  expect(await late.find({ key: 'filter' })).toBeUndefined()
  await late.unmount()
  await band.unmount()
})

test('a narrow pane keeps the heading as a fold and gives each section its own view button, which shows only that section', async ($, on) => {
  const runs: string[][] = []
  const ui = await openChangesPane($, on, runs)
  expect(await ui.find({ key: 'worktree-view' })).toBeDefined()
  expect(await ui.find({ key: 'staged-view' })).toBeDefined()
  await ui.press({ key: 'worktree-toggle' })
  expect(await ui.find({ key: 'worktree-0b' })).toBeUndefined()
  expect(await ui.find({ key: 'worktree-view' })).toBeDefined()
  await ui.press({ key: 'worktree-view' })
  expect(await ui.find({ key: 'ca-back' })).toBeDefined()
  expect(await ui.find({ key: 'worktree:a.md#m' })).toBeDefined()
  expect(await ui.find({ key: 'staged:hooks/src/x.js#m' })).toBeUndefined()
  await ui.press({ key: 'ca-back' })
  expect(await ui.find({ key: 'worktree-toggle' })).toBeDefined()
  await ui.unmount()
})

test('a narrow folder row folds on its name and shows only its own diffs from its view button', async ($, on) => {
  const runs: string[][] = []
  const ui = await openChangesPane($, on, runs)
  await ui.press({ key: 'staged-0b' })
  expect(await ui.find({ key: 'staged-0v' })).toBeDefined()
  await ui.press({ key: 'staged-0v' })
  expect(await ui.find({ key: 'ca-back' })).toBeDefined()
  expect(await ui.find({ key: 'staged:hooks/src/x.js#m' })).toBeDefined()
  expect(await ui.find({ key: 'worktree:a.md#m' })).toBeUndefined()
  await ui.press({ key: 'ca-back' })
  await ui.press({ key: 'staged-0s' })
  expect(ran(runs, 'git', 'restore', '--staged', '--', 'hooks/src/x.js')).toBe(true)
  await ui.unmount()
})

test('the narrow All changes screen has collapsible sections and a stage button on each file header, Changes first', async ($, on) => {
  const runs: string[][] = []
  const ui = await openChangesPane($, on, runs)
  await ui.press({ key: 'ch-all' })
  expect(await ui.find({ key: 'dt-worktree' })).toBeDefined()
  expect(await ui.find({ key: 'dt-staged' })).toBeDefined()
  expect(await ui.find({ key: 'worktree:a.md#m' })).toBeDefined()
  expect(await ui.find({ key: 'staged:hooks/src/x.js#m' })).toBeDefined()
  await ui.press({ key: 'worktree:a.md#m' })
  expect(ran(runs, 'git', 'add', '--', 'a.md')).toBe(true)
  await ui.press({ key: 'dt-worktree' })
  expect(await ui.find({ key: 'worktree:a.md#m' })).toBeUndefined()
  expect(await ui.find({ key: 'staged:hooks/src/x.js#m' })).toBeDefined()
  await ui.unmount()
})

test('pressing a section title in the wide tree focuses the diffs on that section only, and Show all restores both', async ($, on) => {
  const runs: string[][] = []
  const ui = await openChangesPane($, on, runs, PANE)
  expect(await ui.find({ key: 'worktree:a.md#m' })).toBeDefined()
  expect(await ui.find({ key: 'staged:hooks/src/x.js#m' })).toBeUndefined()
  expect(await ui.find({ key: 'dt-worktree' })).toBeUndefined()
  await ui.press({ key: 'staged-focus' })
  expect(await ui.find({ key: 'staged:hooks/src/x.js#m' })).toBeDefined()
  expect(await ui.find({ key: 'worktree:a.md#m' })).toBeUndefined()
  await ui.press({ key: 'dc-all' })
  expect(await ui.find({ key: 'worktree:a.md#m' })).toBeDefined()
  expect(await ui.find({ key: 'staged:hooks/src/x.js#m' })).toBeDefined()
  await ui.unmount()
})

test('the right side opens on the unstaged changes, and shows both sections when nothing is unstaged', async ($, on) => {
  const runs: string[][] = []
  const ui = await openChangesPane($, on, runs, PANE, 'M  hooks/src/x.js\0A  b.md\0')
  expect(await ui.find({ key: 'staged:hooks/src/x.js#m' })).toBeDefined()
  expect(await ui.find({ key: 'dc-all' })).toBeUndefined()
  await ui.unmount()
})

test('the gallery has an Open button that hands the file to the system viewer', async ($, on) => {
  const runs: string[][] = []
  stubSession(on, [], [])
  on('tool.register', () => ({ value: { tool: 'mcp__syafiqkit__show_image' } }))
  on('fs.stat', () => ({ value: { size: 100, mtimeMs: 0, isLink: false, kind: 'file' } }))
  on('fs.read', () => ({ value: { base64: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==' } }))
  on('process.run', (_$: any, e: any) => {
    runs.push([...e.argv])
    return { value: { exitCode: 0, stdout: e.argv[0] === 'uname' ? 'Darwin\n' : '', stderr: '', isStdoutTruncated: false, isStderrTruncated: false } }
  })
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  await $.tool.call({ tool: 'mcp__syafiqkit__show_image', paths: ['/tmp/a.png', '/tmp/c.png'] })
  const band = await $.ui.mount({ ...BAND, surface: 'terminal' })
  await band.press({ key: 'open-images' })
  await band.unmount()
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ key: 'img-open-/tmp/c.png' })).toBeDefined()
  await ui.press({ key: 'img-open-/tmp/a.png' })
  expect(ran(runs, 'open', '/tmp/a.png')).toBe(true)
  await ui.unmount()
})

test('on Desktop the gallery draws each picture as an Svg, and the terminal keeps its Image', async ($, on) => {
  stubSession(on, [], [])
  on('tool.register', () => ({ value: { tool: 'mcp__syafiqkit__show_image' } }))
  on('fs.stat', () => ({ value: { size: 100, mtimeMs: 0, isLink: false, kind: 'file' } }))
  on('fs.read', () => ({ value: { base64: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==' } }))
  stubRender(on)
  await $.session.start({ surface: 'desktop', isInteractive: true, cwd: '/work' })
  await $.tool.call({ tool: 'mcp__syafiqkit__show_image', paths: ['/tmp/a.png'] })
  const band = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await band.press({ key: 'open-images' })
  await band.unmount()
  const desktop = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await desktop.find({ key: 'gallery-svg-/tmp/a.png' })).toBeDefined()
  expect(await desktop.find({ key: 'gallery-img-/tmp/a.png' })).toBeUndefined()
  await desktop.unmount()
  const terminal = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await terminal.find({ key: 'gallery-img-/tmp/a.png' })).toBeDefined()
  expect(await terminal.find({ key: 'gallery-svg-/tmp/a.png' })).toBeUndefined()
  await terminal.unmount()
})

test('a reloaded mod brings back the session gallery from its saved list and keeps adding to it', async ($, on) => {
  const writes: any[] = []
  stubSession(on, [], [])
  on('tool.register', () => ({ value: { tool: 'mcp__syafiqkit__show_image' } }))
  on('session.id', () => ({ value: 'sess-1' }))
  on('fs.stat', () => ({ value: { size: 100, mtimeMs: 0, isLink: false, kind: 'file' } }))
  on('fs.read', (_$: any, e: any) => ({
    value: e.path.endsWith('/gallery-sess-1.json')
      ? JSON.stringify([{ path: '/tmp/old.png', caption: 'before the reload' }])
      : { base64: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==' },
  }))
  on('fs.write', (_$: any, e: any) => {
    writes.push(e)
    return { value: undefined }
  })
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  await $.tool.call({ tool: 'mcp__syafiqkit__show_image', paths: ['/tmp/new.png'] })
  const band = await $.ui.mount({ ...BAND, surface: 'terminal' })
  const images: any = await band.find({ key: 'open-images' })
  expect(images).toBeDefined()
  expect((await band.findAll({ type: 'Text', text: /^ 2$/ })).length).toBe(1)
  await band.unmount()
  const saved = writes.filter((w) => w.path.endsWith('/gallery-sess-1.json')).pop()
  expect(JSON.parse(saved.content ?? saved.text ?? saved.data).map((i: any) => i.path)).toEqual(['/tmp/old.png', '/tmp/new.png'])
})

test('showing a picture again without a caption keeps the caption it already had', async ($, on) => {
  const writes: any[] = []
  stubSession(on, [], [])
  on('tool.register', () => ({ value: { tool: 'mcp__syafiqkit__show_image' } }))
  on('session.id', () => ({ value: 'sess-2' }))
  on('fs.stat', () => ({ value: { size: 100, mtimeMs: 0, isLink: false, kind: 'file' } }))
  on('fs.read', (_$: any, e: any) => ({
    value: e.path.endsWith('/gallery-sess-2.json')
      ? '[]'
      : { base64: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==' },
  }))
  on('fs.write', (_$: any, e: any) => {
    writes.push(e)
    return { value: undefined }
  })
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  await $.tool.call({ tool: 'mcp__syafiqkit__show_image', paths: ['/tmp/a.png'], caption: 'login screen' })
  await $.tool.call({ tool: 'mcp__syafiqkit__show_image', paths: ['/tmp/a.png', '/tmp/b.png'] })
  await $.tool.call({ tool: 'mcp__syafiqkit__show_image', paths: ['/tmp/b.png'], caption: 'checkout' })
  const saved = writes.filter((w) => w.path.endsWith('/gallery-sess-2.json')).pop()
  const list = JSON.parse(saved.content ?? saved.text ?? saved.data)
  expect(list.map((i: any) => [i.path, i.caption])).toEqual([['/tmp/a.png', 'login screen'], ['/tmp/b.png', 'checkout']])
})

test('on Desktop a picture too big for an Svg falls back to the viewer button instead of a broken drawing', async ($, on) => {
  stubSession(on, [], [])
  on('tool.register', () => ({ value: { tool: 'mcp__syafiqkit__show_image' } }))
  on('fs.stat', () => ({ value: { size: 100, mtimeMs: 0, isLink: false, kind: 'file' } }))
  on('fs.read', () => ({ value: { base64: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==' + 'A'.repeat(140000) } }))
  stubRender(on)
  await $.session.start({ surface: 'desktop', isInteractive: true, cwd: '/work' })
  await $.tool.call({ tool: 'mcp__syafiqkit__show_image', paths: ['/tmp/big.png'] })
  const band = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await band.press({ key: 'open-images' })
  await band.unmount()
  const desktop = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await desktop.find({ key: 'img-open-/tmp/big.png' })).toBeDefined()
  expect(await desktop.find({ key: 'gallery-svg-/tmp/big.png' })).toBeUndefined()
  await desktop.unmount()
})

test('pressing a folder selects it: the toolbar stages the whole folder and git runs with literal pathspecs', async ($, on) => {
  const runs: string[][] = []
  const envs: any[] = []
  stubSession(on, [], [])
  const inner = fakeGit(runs, 'M  hooks/src/x.js\0M  hooks/src/y.js\0 M a.md\0')
  on('process.run', (_$: any, e: any) => {
    if (e.argv[1] === 'restore' || e.argv[1] === 'add') envs.push(e.init && e.init.env)
    return inner(_$, e)
  })
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  await $.command.run({ command: 'changes', args: '' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await ui.press({ key: 'staged-0b' })
  await ui.press({ key: 'tb-stage' })
  expect(ran(runs, 'git', 'restore', '--staged', '--', 'hooks/src/x.js', 'hooks/src/y.js')).toBe(true)
  expect(envs[0]).toEqual({ GIT_LITERAL_PATHSPECS: '1' })
  await ui.unmount()
})

test('a staged file offers Unstage but no Discard', async ($, on) => {
  const runs: string[][] = []
  const ui = await openChangesPane($, on, runs, PANE)
  await ui.press({ key: 'staged-1b' })
  expect(await ui.find({ key: 'tb-stage' })).toBeDefined()
  expect(await ui.find({ key: 'tb-discard' })).toBeUndefined()
  await ui.unmount()
})

test('diffs load only for the files in focus, and pressing the staged section loads its files then', async ($, on) => {
  const runs: string[][] = []
  const ui = await openChangesPane($, on, runs, PANE)
  const diffed = (path: string) => runs.some((run) => run.includes('diff') && run.includes(path))
  expect(diffed('a.md')).toBe(true)
  expect(diffed('hooks/src/x.js')).toBe(false)
  await ui.press({ key: 'staged-focus' })
  expect(diffed('hooks/src/x.js')).toBe(true)
  await ui.unmount()
})

test('focusing a file again re-reads its diff, so an edit that kept the same line counts shows up', async ($, on) => {
  const runs: string[][] = []
  const ui = await openChangesPane($, on, runs, PANE)
  const reads = () => runs.filter((run) => run.includes('diff') && run.includes('a.md')).length
  expect(reads()).toBe(1)
  await ui.press({ key: 'worktree-focus' })
  await ui.press({ key: 'worktree-focus' })
  expect(reads()).toBeGreaterThan(1)
  await ui.unmount()
})

test('Add repo opens a path field', async ($, on) => {
  const runs: string[][] = []
  const ui = await openChangesPane($, on, runs, PANE)
  await ui.press({ key: 'ch-add' })
  expect(await ui.find({ key: 'repo-path' })).toBeDefined()
  await ui.unmount()
})

const openNestedRepos = async ($: any, on: any, runs: string[][], cwds: string[]) => {
  stubSession(on, [], [], [], ['fs.list'])
  on('fs.list', (_$: any, e: any) => ({
    value:
      e.path === '/work'
        ? [dirEntry('api'), dirEntry('web'), dirEntry('node_modules'), dirEntry('docs')]
        : e.path === '/work/api' || e.path === '/work/web'
          ? [dirEntry('.git')]
          : [],
  }))
  const inner = fakeGit(runs, ' M a.md\0')
  on('process.run', (_$: any, e: any) => {
    cwds.push((e.init && e.init.cwd) || '')
    const line = e.argv.join(' ')
    const cwd = (e.init && e.init.cwd) || ''
    if (line.includes('rev-parse --show-toplevel')) {
      runs.push([...e.argv])
      return { value: { exitCode: cwd === '/work' || cwd === '/work/api' || cwd === '/work/web' ? 0 : 128, stdout: cwd + '\n', stderr: '', isStdoutTruncated: false, isStderrTruncated: false } }
    }
    return inner(_$, e)
  })
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  await $.command.run({ command: 'changes', args: '' })
  return $.ui.mount({ ...PANE, surface: 'terminal' })
}

test('nested repos under the folder are listed as groups, and stage-all runs inside the repo that was picked', async ($, on) => {
  const runs: string[][] = []
  const cwds: string[] = []
  const ui = await openNestedRepos($, on, runs, cwds)
  expect(await ui.find({ key: 'repo-b-/work' })).toBeDefined()
  expect(await ui.find({ key: 'repo-b-/work/api' })).toBeDefined()
  expect(await ui.find({ key: 'repo-b-/work/web' })).toBeDefined()
  expect(await ui.find({ key: 'repo-b-/work/node_modules' })).toBeUndefined()
  expect(await ui.find({ key: 'repo-b-/work/docs' })).toBeUndefined()
  await ui.press({ key: 'repo-b-/work/api' })
  await ui.press({ key: 'worktree-all' })
  const at = runs.findIndex((run) => run[1] === 'add' && run[2] === '-A')
  expect(at).toBeGreaterThan(-1)
  expect(cwds[at]).toBe('/work/api')
  await ui.unmount()
})

test('removing a repo from the list only forgets it: nothing is deleted, and Show brings it back', async ($, on) => {
  const runs: string[][] = []
  const ui = await openNestedRepos($, on, runs, [])
  await ui.press({ key: 'repo-x-/work/web' })
  expect(await ui.find({ key: 'repo-b-/work/web' })).toBeUndefined()
  expect(runs.some((run) => ['clean', 'rm', 'restore'].includes(run[1]))).toBe(false)
  await ui.press({ key: 'ch-unhide' })
  expect(await ui.find({ key: 'repo-b-/work/web' })).toBeDefined()
  await ui.unmount()
})

test('a folder with one repo shows no repo headers', async ($, on) => {
  const runs: string[][] = []
  const ui = await openChangesPane($, on, runs, PANE)
  expect(await ui.find({ key: 'repo-b-/work' })).toBeUndefined()
  expect(await ui.find({ key: 'ch-add' })).toBeDefined()
  await ui.unmount()
})

test('removing the active repo moves to the next, the last repo cannot be removed, and Show brings the others back', async ($, on) => {
  const runs: string[][] = []
  const ui = await openNestedRepos($, on, runs, [])
  await ui.press({ key: 'repo-x-/work/web' })
  await ui.press({ key: 'repo-x-/work' })
  expect(await ui.find({ key: 'repo-b-/work' })).toBeUndefined()
  expect(await ui.find({ key: 'repo-b-/work/api' })).toBeUndefined()
  expect(await ui.find({ key: 'worktree-toggle' })).toBeDefined()
  expect(await ui.find({ key: 'ch-unhide' })).toBeDefined()
  await ui.press({ key: 'ch-unhide' })
  expect(await ui.find({ key: 'repo-b-/work' })).toBeDefined()
  expect(await ui.find({ key: 'worktree-toggle' })).toBeDefined()
  await ui.unmount()
})

test('the changes-only view says how many staged files it hides, and pressing the line shows them', async ($, on) => {
  const runs: string[][] = []
  const ui = await openChangesPane($, on, runs, PANE, 'M  hooks/src/x.js\0 M a.md\0')
  expect(await ui.find({ key: 'dc-hidden' })).toBeDefined()
  await ui.press({ key: 'dc-hidden' })
  expect(await ui.find({ key: 'dc-hidden' })).toBeUndefined()
  expect(await ui.find({ key: 'dc-all' })).toBeUndefined()
  await ui.unmount()
})

test('a changed task doc opens in the reader from /changes and Back returns to the same changes view, while a source file has no Doc button', async ($, on) => {
  const runs: string[][] = []
  stubSession(on, [], [], [], ['fs.list'])
  stubTree(on, {
    '/work/tasks': [dirEntry('a')],
    '/work/tasks/a': [fileEntry('current.md', 60)],
  })
  on('fs.read', () => ({ value: '# T\n- [ ] one' }))
  on('process.run', fakeGit(runs, ' M tasks/a/current.md\0 M x.js\0'))
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  await $.command.run({ command: 'changes', args: '' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ key: 'worktree:x.js#o' })).toBeUndefined()
  await ui.press({ key: 'worktree:tasks/a/current.md#o' })
  expect(await ui.find({ key: 'back' })).toBeDefined()
  await ui.press({ key: 'back' })
  expect(await ui.find({ key: 'dc-head' })).toBeDefined()
  await ui.unmount()
})

test('a changed doc the docs list has never seen still opens in the reader, so the Doc button is never a dead end', async ($, on) => {
  const runs: string[][] = []
  stubSession(on, [], [], [], ['fs.list'])
  stubTree(on, {})
  on('fs.read', () => ({ value: '# New\n- [ ] one' }))
  on('process.run', fakeGit(runs, '?? tasks/fresh/current.md\0'))
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  await $.command.run({ command: 'changes', args: '' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await ui.press({ key: 'worktree:tasks/fresh/current.md#o' })
  expect(await ui.find({ key: 'back' })).toBeDefined()
  await ui.press({ key: 'back' })
  expect(await ui.find({ key: 'dc-head' })).toBeDefined()
  await ui.unmount()
})

test('a file focused under Changes says its staged half is hidden, and pressing the line switches to that half', async ($, on) => {
  const runs: string[][] = []
  stubSession(on, [], [], [], ['fs.list'])
  stubTree(on, { '/work/tasks': [dirEntry('a')], '/work/tasks/a': [fileEntry('current.md', 60)] })
  on('fs.read', () => ({ value: '# T\n- [ ] one' }))
  on('process.run', fakeGit(runs, 'MM tasks/a/current.md\0'))
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  await $.command.run({ command: 'changes', args: '' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await ui.press({ key: 'worktree-0b' })
  expect(await ui.find({ key: 'dc-hidden' })).toBeDefined()
  await ui.press({ key: 'dc-hidden' })
  expect(await ui.find({ key: 'dc-hidden' })).toBeDefined()
  await ui.unmount()
})

const DESKTOP_PANE = { ...PANE, props: { ...PANE.props, bodyColumns: undefined } }

const openDesktopChanges = async ($: any, on: any, runs: string[][], status: string = MIXED_STATUS) => {
  stubSession(on, [], [])
  on('process.run', fakeGit(runs, status))
  stubRender(on)
  await $.session.start({ surface: 'desktop', isInteractive: true, cwd: '/work' })
  await $.command.run({ command: 'changes', args: '' })
  return $.ui.mount({ ...DESKTOP_PANE, surface: 'desktop' })
}

test('Desktop /changes draws section strips, a change map and file rows, and stage-all runs the exact git command', async ($, on) => {
  const runs: string[][] = []
  const ui = await openDesktopChanges($, on, runs)
  expect(await ui.find({ key: 'sec-staged' })).toBeDefined()
  expect(await ui.find({ key: 'sec-worktree' })).toBeDefined()
  expect(await ui.find({ key: 'map-worktree:a.md' })).toBeDefined()
  expect(await ui.find({ key: 'staged-toggle' })).toBeUndefined()
  await ui.press({ key: 'sec-worktree-all' })
  expect(ran(runs, 'git', 'add', '-A')).toBe(true)
  await ui.press({ key: 'sec-staged-all' })
  expect(ran(runs, 'git', 'restore', '--staged', '.')).toBe(true)
  await ui.unmount()
})

test('Desktop: pressing a change-map block opens that file with tinted diff rows, and Back returns', async ($, on) => {
  const runs: string[][] = []
  const ui = await openDesktopChanges($, on, runs)
  await ui.press({ key: 'map-worktree:a.md-b' })
  expect(await ui.find({ key: 'cf-back' })).toBeDefined()
  expect(await ui.find({ key: 'cf-rows' })).toBeDefined()
  expect(await ui.find({ key: 'l1' })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /new/ })).toBeDefined()
  await ui.press({ key: 'cf-back' })
  expect(await ui.find({ key: 'sec-worktree' })).toBeDefined()
  await ui.unmount()
})

const TINY_PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='

const mediaGit = (status: string, diff: string, runs: string[][], tracked: boolean) => (_$: any, e: any) => {
  runs.push([...e.argv])
  const line = e.argv.join(' ')
  const done = (stdout = '', exitCode = 0) => ({ value: { exitCode, stdout, stderr: '', isStdoutTruncated: false, isStderrTruncated: false } })
  if (e.argv[0] === 'sips' && e.argv[1] === '-g') return done('  pixelWidth: 800\n  pixelHeight: 600\n')
  if (e.argv[0] === 'sips' || e.argv[0] === 'sh') return done()
  if (line.includes('rev-parse --show-toplevel')) return done('/work\n')
  if (line.includes('rev-parse --verify')) return done('abc\n')
  if (line.includes(' status ')) return done(status)
  if (line.includes('--no-index')) return done(diff)
  if (line.includes(' diff ')) return done(tracked ? diff : '')
  if (line.includes('ls-files')) return done('x', tracked ? 0 : 1)
  return done()
}

const openMediaFile = async ($: any, on: any, runs: string[][], status: string, diff: string, tracked: boolean, size: number, key: string) => {
  stubSession(on, [], [])
  on('fs.stat', () => ({ value: { kind: 'file', size, mtimeMs: 5, isLink: false } }))
  on('fs.read', () => ({ value: { base64: TINY_PNG } }))
  on('fs.write', () => ({ value: undefined }))
  on('process.run', mediaGit(status, diff, runs, tracked))
  stubRender(on)
  await $.session.start({ surface: 'desktop', isInteractive: true, cwd: '/work' })
  await $.command.run({ command: 'changes', args: '' })
  const ui = await $.ui.mount({ ...DESKTOP_PANE, surface: 'desktop' })
  await ui.press({ key })
  return ui
}

test('Desktop: a changed picture shows its before and after instead of "Binary file", with an Open in viewer button', async ($, on) => {
  const runs: string[][] = []
  const binary = 'Binary files a/shot.png and b/shot.png differ\n'
  const ui = await openMediaFile($, on, runs, ' M shot.png\0', binary, true, 5000, 'map-worktree:shot.png-b')
  expect(await ui.find({ key: 'cf#m-open' })).toBeDefined()
  expect((await ui.findAll({ type: 'Svg' })).length).toBe(2)
  expect(await ui.find({ type: 'Text', text: /Binary file/ })).toBeUndefined()
  expect(ran(runs, 'sh', '-c')).toBe(true)
  await ui.unmount()
})

test('Desktop: a large new PDF shows its first page and a viewer button, never "too large to show here"', async ($, on) => {
  const runs: string[][] = []
  const ui = await openMediaFile($, on, runs, '?? guide.pdf\0', '', false, 1_500_000, 'map-worktree:guide.pdf-b')
  expect(await ui.find({ key: 'cf#m-open' })).toBeDefined()
  expect((await ui.findAll({ type: 'Svg' })).length).toBe(1)
  expect(await ui.find({ type: 'Text', text: /too large/ })).toBeUndefined()
  expect(runs.some((run) => run[0] === 'qlmanage' && run.includes('/work/guide.pdf'))).toBe(true)
  await ui.unmount()
})

const TALL_PNG = 'iVBORw0KGgoAAAANSUhEUgAABkAAABBoCAIAAAA='

test('Desktop gallery: a tall picture picked alone is cut into readable parts, and Down shows the next part', async ($, on) => {
  const runs: string[][] = []
  stubSession(on, [], [])
  on('fs.stat', () => ({ value: { size: 100, mtimeMs: 0, isLink: false, kind: 'file' } }))
  on('fs.read', (_$: any, e: any) => ({ value: { base64: String(e.path).endsWith('.jpg') ? TINY_PNG : TALL_PNG } }))
  on('fs.write', () => ({ value: undefined }))
  on('process.run', (_$: any, e: any) => {
    runs.push([...e.argv])
    return { value: { exitCode: 0, stdout: '', stderr: '', isStdoutTruncated: false, isStderrTruncated: false } }
  })
  stubRender(on)
  await $.session.start({ surface: 'desktop', isInteractive: true, cwd: '/work' })
  await $.tool.call({ tool: 'mcp__syafiqkit__show_image', paths: ['/tmp/tall.png'] })
  const band = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await band.press({ key: 'open-images' })
  const ui = await $.ui.mount({ ...DESKTOP_PANE, surface: 'desktop' })
  expect(await ui.find({ key: 'img-down-/tmp/tall.png' })).toBeUndefined()
  await ui.press({ key: 'img-pick-/tmp/tall.png' })
  expect(await ui.find({ key: 'img-down-/tmp/tall.png' })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /1600 x 4200 · part 1 of 6/ })).toBeDefined()
  expect(runs.some((run) => run[0] === 'sips' && run.includes('--cropOffset') && run.includes('0'))).toBe(true)
  await ui.press({ key: 'img-down-/tmp/tall.png' })
  expect(await ui.find({ type: 'Text', text: /part 2 of 6/ })).toBeDefined()
  expect(runs.some((run) => run[0] === 'sips' && run[run.indexOf('--cropOffset') + 1] === '520')).toBe(true)
  await ui.unmount()
  await band.unmount()
})

const NEW_MD_DIFF = ['diff --git a/guide.md b/guide.md', '--- /dev/null', '+++ b/guide.md', '@@ -0,0 +1,3 @@', '+# Guide', '+', '+Hello **world**', ''].join('\n')

test('Desktop: a new markdown file draws rendered, and Raw switches to the added lines and back', async ($, on) => {
  const ui = await openMediaFile($, on, [], '?? guide.md\0', NEW_MD_DIFF, false, 200, 'map-worktree:guide.md-b')
  expect(await ui.find({ key: 'cf#t-md' })).toBeDefined()
  expect(await ui.find({ type: 'Markdown' })).toBeDefined()
  expect(await ui.find({ key: 'l1' })).toBeUndefined()
  await ui.press({ key: 'cf#t-raw' })
  expect(await ui.find({ type: 'Markdown' })).toBeUndefined()
  expect(await ui.find({ key: 'l1' })).toBeDefined()
  await ui.press({ key: 'cf#t-md' })
  expect(await ui.find({ type: 'Markdown' })).toBeDefined()
  await ui.unmount()
})

const PHP_DIFF = [
  'diff --git a/src/Plan.php b/src/Plan.php',
  '--- a/src/Plan.php',
  '+++ b/src/Plan.php',
  '@@ -3,2 +3,2 @@',
  " // keep 'this'",
  "-        return $start->addDays(14);",
  "+        return $start->startOfDay(14);",
  '',
].join('\n')

const coloured = async (ui: any, text: RegExp) => (await ui.findAll({ type: 'Text', text })).map((node: any) => node.props.color).filter(Boolean)

test('Desktop diff rows colour code by language on flat rows and mark changed words in plain text', async ($, on) => {
  stubSession(on, [], [])
  on('process.run', fakeDesktopGit(' M src/Plan.php\0', PHP_DIFF))
  stubRender(on)
  await $.session.start({ surface: 'desktop', isInteractive: true, cwd: '/work' })
  await $.command.run({ command: 'changes', args: '' })
  const desk = await $.ui.mount({ ...DESKTOP_PANE, surface: 'desktop' })
  await desk.press({ key: 'map-worktree:src/Plan.php-b' })
  expect(await desk.find({ type: 'Code' })).toBeUndefined()
  expect(await coloured(desk, /^return$/)).toEqual(['#c678dd', '#c678dd'])
  expect(await coloured(desk, /^startOfDay$/)).toEqual([])
  expect(await coloured(desk, /^\/\/ keep 'this'$/)).toEqual(['#7f848e'])
  expect((await desk.find({ type: 'Text', text: /^startOfDay$/ }))?.props.backgroundColor).toBe('#215932')
  await desk.unmount()
})

test('markdown diffs colour headings and code spans', async ($, on) => {
  const md = ['diff --git a/x/current.md b/x/current.md', '--- a/x/current.md', '+++ b/x/current.md', '@@ -1,1 +1,2 @@', ' ## Status', '+- [ ] run `mod.log` check', ''].join('\n')
  stubSession(on, [], [])
  on('process.run', fakeGit([], ' M x/current.md\0', md))
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  await $.command.run({ command: 'changes', args: '' })
  const ui = await $.ui.mount({ ...NARROW, surface: 'terminal' })
  await ui.press({ key: 'worktree-1b' })
  expect(await coloured(ui, /^## Status$/)).toEqual(['#c678dd'])
  expect(await coloured(ui, /^`mod\.log`$/)).toEqual(['#e5a56b'])
  await ui.unmount()
})

test('terminal diff rows colour code by language and mark changed words in plain text on the shared palette', async ($, on) => {
  stubSession(on, [], [])
  on('process.run', fakeGit([], ' M src/Plan.php\0', PHP_DIFF))
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  await $.command.run({ command: 'changes', args: '' })
  const ui = await $.ui.mount({ ...NARROW, surface: 'terminal' })
  await ui.press({ key: 'worktree-1b' })
  expect(await ui.find({ key: 'cf-back' })).toBeDefined()
  expect(await ui.find({ type: 'Code' })).toBeUndefined()
  expect(await coloured(ui, /^return$/)).toEqual(['#c678dd', '#c678dd'])
  const word = await ui.find({ type: 'Text', text: /^startOfDay$/ })
  expect(word?.props.backgroundColor).toBe('#215932')
  expect(word?.props.color).toBeUndefined()
  await ui.unmount()
})

test('Desktop All diffs draws each file under a file strip with Stage and its diff rows', async ($, on) => {
  const runs: string[][] = []
  const ui = await openDesktopChanges($, on, runs)
  await ui.press({ key: 'ch-all' })
  expect(await ui.find({ key: 'worktree:a.md#hd' })).toBeDefined()
  expect(await ui.find({ key: 'staged:hooks/src/x.js#hd' })).toBeDefined()
  expect(await ui.find({ key: 'worktree:a.md#0' })).toBeDefined()
  await ui.press({ key: 'worktree:a.md#m' })
  expect(ran(runs, 'git', 'add', '--', 'a.md')).toBe(true)
  await ui.unmount()
})

const fakeDesktopGit = (status: string, diff: string) => (_$: any, e: any) => {
  const line = e.argv.join(' ')
  const done = (stdout = '') => ({ value: { exitCode: 0, stdout, stderr: '', isStdoutTruncated: false, isStderrTruncated: false } })
  if (line.includes('rev-parse --show-toplevel')) return done('/work\n')
  if (line.includes('rev-parse --verify')) return done('abc\n')
  if (line.includes(' status ')) return done(status)
  if (line.includes(' diff ')) return done(diff)
  return done()
}

const openLoggedDesktop = async ($: any, on: any, writes: any[], status: string, diff: string) => {
  stubSession(on, [], [])
  on('fs.write', (_$: any, e: any) => {
    writes.push(e)
    return { value: undefined }
  })
  on('process.run', fakeDesktopGit(status, diff))
  on('fs.read', () => ({ value: '{ "version": "0.0.0" }' }))
  stubRender(on)
  await $.session.start({ surface: 'desktop', isInteractive: true, cwd: '/work' })
  await $.command.run({ command: 'changes', args: '' })
  return $.ui.mount({ ...DESKTOP_PANE, surface: 'desktop' })
}

const modLogText = (writes: any[]) =>
  writes
    .filter((write) => String(write.path).endsWith('/.claude/doc-pane-cache/mod.log'))
    .map((write) => String(write.content ?? write.data ?? write.text ?? ''))
    .join('\n')

test('a Desktop page that repeats a key shows why instead of a blank pane, and the reason goes to the mod log', async ($, on) => {
  const writes: any[] = []
  const ui = await openLoggedDesktop($, on, writes, ' M a.md\0 M a.md\0', DIFF_TEXT)
  expect(await ui.find({ key: 'draw-close' })).toBeDefined()
  expect(await ui.find({ key: 'ch-all' })).toBeUndefined()
  await new Promise((resolve) => setTimeout(resolve, 20))
  expect(modLogText(writes)).toContain('pane changes (desktop): two elements share the key')
  await ui.unmount()
})

test('a Desktop page of 200 dense coloured PHP lines stays under the size Desktop draws', async ($, on) => {
  const writes: any[] = []
  const dense = "        $total = $this->calculator->sum($items, 'net', 14) + Carbon::today()->diffInDays($start, false); // keep"
  const rows = Array.from({ length: 200 }, () => '+' + dense)
  const php = ['diff --git a/src/Plan.php b/src/Plan.php', '--- a/src/Plan.php', '+++ b/src/Plan.php', '@@ -0,0 +1,200 @@', ...rows, ''].join('\n')
  const ui = await openLoggedDesktop($, on, writes, ' M src/Plan.php\0', php)
  await ui.press({ key: 'map-worktree:src/Plan.php-b' })
  expect(await ui.find({ key: 'cf-back' })).toBeDefined()
  expect((await ui.findAll({ type: 'Text', text: /^sum$/ })).length).toBeGreaterThan(20)
  await new Promise((resolve) => setTimeout(resolve, 20))
  expect(modLogText(writes)).not.toContain('pane change-file (desktop): about')
  await ui.unmount()
})

test('a Desktop page past the size Desktop draws still draws, and the mod log warns about it', async ($, on) => {
  const writes: any[] = []
  const giant = ['diff --git a/a.md b/a.md', '--- a/a.md', '+++ b/a.md', '@@ -1,1 +1,2 @@', ' line', '+' + 'x'.repeat(120000), ''].join('\n')
  const ui = await openLoggedDesktop($, on, writes, ' M a.md\0', giant)
  await ui.press({ key: 'r-worktree-0b' })
  expect(await ui.find({ key: 'cf-back' })).toBeDefined()
  await new Promise((resolve) => setTimeout(resolve, 20))
  expect(modLogText(writes)).toContain('pane change-file (desktop): about')
  await ui.unmount()
})

test('Desktop pages stay drawable with 200 changed files: the overview, All diffs and a file', async ($, on) => {
  const writes: any[] = []
  const many = Array.from({ length: 200 }, (_, index) => ' M dir' + (index % 7) + '/f' + index + '.md\0').join('')
  const ui = await openLoggedDesktop($, on, writes, many, DIFF_TEXT)
  await ui.press({ key: 'ch-all' })
  await new Promise((resolve) => setTimeout(resolve, 50))
  expect(await ui.find({ key: 'w-below' })).toBeDefined()
  await ui.press({ key: 'ca-back' })
  await ui.press({ key: 'r-worktree-1b' })
  expect(await ui.find({ key: 'cf-back' })).toBeDefined()
  expect(modLogText(writes)).toBe('')
  await ui.unmount()
})

test('Desktop pages stay drawable with 313 changed files whose diffs are long and dense', async ($, on) => {
  const writes: any[] = []
  const dense = "        $total = $this->calculator->sum($items, 'net', 14) + Carbon::today()->diffInDays($start, false); // keep"
  const rows = Array.from({ length: 60 }, () => '+' + dense)
  const php = ['diff --git a/src/Plan.php b/src/Plan.php', '--- a/src/Plan.php', '+++ b/src/Plan.php', '@@ -0,0 +1,60 @@', ...rows, ''].join('\n')
  const many = Array.from({ length: 313 }, (_, index) => ' M app/dir' + (index % 9) + '/Service' + index + '.php\0').join('')
  const ui = await openLoggedDesktop($, on, writes, many, php)
  await ui.press({ key: 'ch-all' })
  await new Promise((resolve) => setTimeout(resolve, 100))
  expect(await ui.find({ key: 'w-below' })).toBeDefined()
  expect(await ui.find({ key: 'w-below1' })).toBeDefined()
  expect(modLogText(writes)).toBe('')
  await ui.unmount()
})

test('Desktop All diffs reads every file, Hide folds one and Show diff brings it back', async ($, on) => {
  const runs: string[][] = []
  const ui = await openDesktopChanges($, on, runs)
  await ui.press({ key: 'ch-all' })
  expect(runs.some((argv) => argv.includes('diff') && argv.includes('hooks/src/x.js'))).toBe(true)
  expect(await ui.find({ key: 'staged:hooks/src/x.js#0' })).toBeDefined()
  await ui.press({ key: 'staged:hooks/src/x.js#t' })
  expect(await ui.find({ key: 'staged:hooks/src/x.js#0' })).toBeUndefined()
  expect(await ui.find({ key: 'staged:hooks/src/x.js#hd' })).toBeDefined()
  await ui.press({ key: 'staged:hooks/src/x.js#t' })
  expect(await ui.find({ key: 'staged:hooks/src/x.js#0' })).toBeDefined()
  await ui.unmount()
})

test('Desktop Changes only has Stage all, which runs git add -A and moves the page to Staged Changes only', async ($, on) => {
  const runs: string[][] = []
  const ui = await openDesktopChanges($, on, runs)
  await ui.press({ key: 'sec-worktree-view' })
  expect(await ui.find({ key: 'ca-staged-all' })).toBeUndefined()
  await ui.press({ key: 'ca-worktree-all' })
  expect(ran(runs, 'git', 'add', '-A')).toBe(true)
  expect(await ui.find({ type: 'Text', text: /Staged Changes only/ })).toBeDefined()
  await ui.press({ key: 'ca-staged-all' })
  expect(ran(runs, 'git', 'restore', '--staged', '.')).toBe(true)
  await ui.unmount()
})

test('Desktop All changes offers Stage all and Unstage all, each naming how many files it moves', async ($, on) => {
  const runs: string[][] = []
  const ui = await openDesktopChanges($, on, runs)
  await ui.press({ key: 'ch-all' })
  expect((await ui.find({ key: 'ca-worktree-all' }))?.props.label).toBe('Stage all 2')
  expect((await ui.find({ key: 'ca-staged-all' }))?.props.label).toBe('Unstage all 1')
  await ui.unmount()
})

test('a Top button floats over the pane once it is scrolled down, and is absent at the top', async ($, on) => {
  const runs: string[][] = []
  const many = Array.from({ length: 45 }, (_, index) => ' M f' + index + '.md\0').join('')
  const ui = await openChangesPane($, on, runs, PANE, many)
  expect(await ui.find({ key: 'pane-top' })).toBeUndefined()
  await ui.unmount()
  const down = await $.ui.mount({ ...PANE, surface: 'terminal', props: { ...PANE.props, scroll: { offset: 40, bodyRows: 30 } } })
  expect(await down.find({ key: 'pane-top' })).toBeDefined()
  await down.unmount()
})

test('long pages draw the rows where the pane is actually scrolled, so jumping to the top is never blank', async ($, on) => {
  const runs: string[][] = []
  const many = Array.from({ length: 45 }, (_, index) => ' M f' + index + '.md\0').join('')
  const ui = await openChangesPane($, on, runs, PANE, many)
  await ui.unmount()
  const down = await $.ui.mount({ ...PANE, surface: 'terminal', props: { ...PANE.props, scroll: { offset: 400, bodyRows: 30 } } })
  expect(await down.find({ key: 'worktree:f0.md#h' })).toBeUndefined()
  await down.unmount()
  const top = await $.ui.mount({ ...PANE, surface: 'terminal', props: { ...PANE.props, scroll: { offset: 0, bodyRows: 30 } } })
  expect(await top.find({ key: 'worktree:f0.md#h' })).toBeDefined()
  await top.unmount()
})

test('Desktop All diffs pins the page bar and the file being read while scrolling, and the pinned Stage stages that file', async ($, on) => {
  const runs: string[][] = []
  const ui = await openDesktopChanges($, on, runs, ' M a.md\0 M b.md\0')
  await ui.press({ key: 'ch-all' })
  expect(await ui.find({ key: 'pane-sticky' })).toBeUndefined()
  await ui.unmount()
  const down = await $.ui.mount({ ...DESKTOP_PANE, surface: 'desktop', props: { ...DESKTOP_PANE.props, scroll: { offset: 7, bodyRows: 3 } } })
  expect(await down.find({ key: 'pane-sticky' })).toBeDefined()
  expect(await down.find({ key: 'stk-ca-back' })).toBeDefined()
  expect(await down.find({ key: 'stk-worktree:a.md#hd' })).toBeDefined()
  expect(await down.find({ key: 'draw-refused' })).toBeUndefined()
  await down.press({ key: 'stk-worktree:a.md#m' })
  expect(ran(runs, 'git', 'add', '--', 'a.md')).toBe(true)
  await down.unmount()
})

test('the terminal pane pins nothing, since it has no page colour to cover the rows underneath', async ($, on) => {
  const runs: string[][] = []
  const many = Array.from({ length: 45 }, (_, index) => ' M f' + index + '.md\0').join('')
  const ui = await openChangesPane($, on, runs, PANE, many)
  await ui.unmount()
  const down = await $.ui.mount({ ...PANE, surface: 'terminal', props: { ...PANE.props, scroll: { offset: 40, bodyRows: 30 } } })
  expect(await down.find({ key: 'pane-sticky' })).toBeUndefined()
  await down.unmount()
})

test('Desktop /task-docs pins the Filter, and typing in the pinned Filter filters the list', async ($, on) => {
  stubSession(on, [], [], [], ['fs.list'])
  const docs = Array.from({ length: 12 }, (_, index) => dirEntry('d' + index))
  const tree: any = { '/work/tasks': docs }
  docs.forEach((_, index) => (tree['/work/tasks/d' + index] = [fileEntry('current.md', 60)]))
  stubTree(on, tree)
  on('fs.read', () => ({ value: '# T\n- [ ] one' }))
  stubRender(on)
  await $.session.start({ surface: 'desktop', isInteractive: true, cwd: '/work' })
  await $.command.run({ command: 'task-docs', args: '' })
  await (await $.ui.mount({ ...DESKTOP_PANE, surface: 'desktop' })).unmount()
  const down = await $.ui.mount({ ...DESKTOP_PANE, surface: 'desktop', props: { ...DESKTOP_PANE.props, scroll: { offset: 6, bodyRows: 4 } } })
  expect(await down.find({ key: 'stk-filter' })).toBeDefined()
  expect(await down.find({ key: 'draw-refused' })).toBeUndefined()
  await down.input({ key: 'stk-filter', text: 'd1' })
  expect(await down.find({ key: 'sec-h-match' })).toBeDefined()
  await down.unmount()
})

test('the doc toolbar wraps onto more lines in a narrow pane instead of running off the edge', async ($, on) => {
  stubSession(on, [], [], [], ['fs.list'])
  stubTree(on, {
    '/work/tasks': [{ name: 'a', kind: 'directory', size: 0, mtimeMs: 999_000, isLink: false }],
    '/work/tasks/a': [{ name: 'current.md', kind: 'file', size: 60, mtimeMs: 999_000, isLink: false }],
  })
  on('fs.read', () => ({ value: '# T\n- [ ] one' }))
  stubRender(on)
  await $.session.start({ surface: 'desktop', isInteractive: true, cwd: '/work' })
  await $.command.run({ command: 'task-docs', args: '' })
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop', props: { ...PANE.props, bodyColumns: 40 } })
  await ui.press({ key: 'r0b' })
  const rows = (await ui.findAll({ type: 'Box' })).filter((box: any) =>
    JSON.stringify(box.children ?? []).includes('"copy"'),
  )
  const toolbar = rows[rows.length - 1]
  expect(toolbar).toBeDefined()
  expect(toolbar.props.flexWrap).toBe('wrap')
})

test('under 60 columns the terminal doc list drops the age and gauge so the name and status fit', async ($, on) => {
  stubSession(on, [], [], [], ['fs.list'])
  stubTree(on, {
    '/work/tasks': [dirEntry('a')],
    '/work/tasks/a': [fileEntry('current.md', 600)],
  })
  on('fs.read', () => ({ value: '# T\n- [ ] one' }))
  stubRender(on)
  await $.command.run({ command: 'task-docs', args: '' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal', props: { ...PANE.props, bodyColumns: 40 } })
  expect((await ui.findAll({ type: 'Text', text: /^[█░]{6}$/ })).length).toBe(0)
  const name = await ui.find({ key: 'r0b' })
  expect(name).toBeDefined()
  expect(String(name?.props.label).length).toBeLessThanOrEqual(18)
  await ui.unmount()
})

test('a 40-column changes pane keeps view and stage-all beside the section name', async ($, on) => {
  const runs: string[][] = []
  const ui = await openChangesPane($, on, runs, { ...PANE, props: { ...PANE.props, bodyColumns: 40 } })
  const toggle = await ui.find({ key: 'worktree-toggle' })
  expect(String(toggle?.props.label).length).toBeLessThanOrEqual(20)
  expect(await ui.find({ key: 'worktree-view' })).toBeDefined()
  expect(await ui.find({ key: 'worktree-all' })).toBeDefined()
  await ui.unmount()
})

test('a narrow terminal list still names each CLAUDE.md by scope, now in the row tail', async ($, on) => {
  stubSession(on, [], [], [], ['session.cwd', 'fs.exists'])
  on('session.cwd', () => ({ value: '/home/test/.claude/p' }))
  const present = new Set(['/home/test/.claude/p/CLAUDE.md', '/home/test/.claude/CLAUDE.md'])
  on('fs.exists', (_$: any, e: any) => ({ value: present.has(e.path) }))
  on('fs.stat', () => ({ value: { kind: 'file', size: 100, mtimeMs: 999_000, isLink: false } }))
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/home/test/.claude/p' })
  await $.command.run({ command: 'task-docs', args: '' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal', props: { ...PANE.props, bodyColumns: 40 } })
  expect(await ui.find({ type: 'Text', text: /this project/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /your global/ })).toBeDefined()
  await ui.unmount()
})

const DRAFT = 'fix the band hiding after the pane closes on desktop'

const DOC_TEXT = '<!--\nStatus: 🔨 Built\n-->\n# The Mod\n\n**Where we are**: a band above the prompt and a pane.\n'
const SKILL_TEXT = '---\nname: uiux\ndescription: >\n  Design judgement for UI work,\n  and research on real products.\n---\nbody'

const stubEnhance = (
  on: any,
  box: { text: string },
  toasts: string[],
  reply: (box: { text: string }) => any,
  digest: () => any = () => answered('{"facts": []}'),
  headless: ((argv: string[]) => any) | null = null,
  cwd = '/work',
  extraTree: Record<string, any[]> = {},
) => {
  const calls: any[] = []
  const digests: any[] = []
  const runs: string[][] = []
  on('process.spawn', async function* (_$: any, e: any) {
    runs.push(e.argv)
    if (!headless) throw new Error('spawn ' + e.argv[0] + ' ENOENT')
    for await (const event of headless(e.argv)) yield event.stderr === undefined ? { stream: 'stdout', text: JSON.stringify(event) + '\n' } : { stream: 'stderr', text: event.stderr }
    return { value: { code: 0, signal: null } }
  })
  on('ui.toast', (_$: any, e: any) => {
    toasts.push(e.text)
    return { value: undefined }
  })
  stubSession(on, [], [], [], ['fs.list', 'ui.toast', ...(cwd === '/work' ? [] : ['session.cwd'])])
  if (cwd !== '/work') on('session.cwd', () => ({ value: cwd }))
  stubTree(on, {
    '/work/tasks': [{ name: 'mod', kind: 'directory', size: 0, mtimeMs: 999_000, isLink: false }],
    '/work/tasks/mod': [{ name: 'current.md', kind: 'file', size: 60, mtimeMs: 999_000, isLink: false }],
    '/work/tasks/mod/decisions': [{ name: 'builds.md', kind: 'file', size: 60, mtimeMs: 999_000, isLink: false }],
    '/work/.claude/skills': [{ name: 'uiux', kind: 'directory', size: 0, mtimeMs: 999_000, isLink: false }],
    ...extraTree,
  })
  on('fs.read', (_$: any, e: any) => {
    if (/\/work\/.*\/work\//.test(String(e.path))) throw new Error('ENOENT ' + e.path)
    return { value: String(e.path).endsWith('SKILL.md') ? SKILL_TEXT : DOC_TEXT }
  })
  on('prompt.read', () => ({ value: { text: box.text, cursor: box.text.length } }))
  on('prompt.fill', (_$: any, e: any) => {
    box.text = e.text
    return { isFilled: true, text: e.text }
  })
  on('model.complete', (_$: any, e: any) => {
    if (String(e.system).includes('"facts"')) {
      digests.push(e)
      return { value: digest() }
    }
    calls.push(e)
    return { value: reply(box) }
  })
  stubRender(on)
  return Object.assign(calls, { digests, runs })
}

const answered = (text: string) => ({
  isAnswered: true,
  text,
  usage: { input_tokens: 10, output_tokens: 5, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 },
})

const rewrite = (fields: Record<string, any>) => answered(JSON.stringify({ goal: '', docs: [], skills: [], scope: '', outOfScope: '', checkAgainst: '', doneWhen: '', open: [], ...fields }))

test('enhance skips a short draft without calling the model', async ($, on) => {
  const box = { text: 'fix it' }
  const toasts: string[] = []
  const calls = stubEnhance(on, box, toasts, () => rewrite({}))
  const band = await $.ui.mount({ ...BAND, surface: 'terminal' })
  await band.press({ key: 'band-enhance' })
  expect(calls.length).toBe(0)
  expect(box.text).toBe('fix it')
  expect(toasts.some((t) => /needs a few words/.test(t))).toBe(true)
  await band.unmount()
})

test('enhance rewrites the draft with the doc, the skill, scope, proof and open points, and undo restores it', async ($, on) => {
  const box = { text: DRAFT }
  const calls = stubEnhance(on, box, [], () =>
    rewrite({
      goal: 'Fix: the band stays hidden after the pane closes on Desktop.',
      docs: ['tasks/mod/current.md', 'tasks/invented/current.md'],
      skills: [{ name: 'syafiqkit:uiux', why: 'check the band against the design.' }, { name: 'made-up', why: 'x' }],
      scope: 'the band redraw after close only',
      doneWhen: 'a screenshot of the band after closing the pane',
      open: ['[Terminal, Desktop, or both?]'],
    }),
    () => answered('{"facts": ["The band is hidden while a pane is open; redrawBandAfterClose brings it back.", "A reload does not swap a running mod."]}'),
  )
  const band = await $.ui.mount({ ...BAND, surface: 'terminal' })
  await band.press({ key: 'band-enhance' })
  expect(calls.length).toBe(1)
  expect(calls[0].model).toBe('haiku')
  expect(String(calls[0].prompt)).toContain('tasks/mod/current.md | The Mod')
  expect(String(calls[0].prompt)).toContain('a band above the prompt')
  expect(String(calls[0].prompt)).toContain('uiux | Design judgement for UI work, and research on real products.')
  expect(calls.digests.length).toBe(1)
  expect(String(calls.digests[0].prompt)).toContain('=== tasks/mod/current.md\n<!--')
  expect(String(calls.digests[0].prompt)).toContain('=== tasks/mod/decisions/builds.md\n')
  expect(String(calls.digests[0].prompt)).toContain('=== The ask\nFix: the band stays hidden')
  expect(box.text).toBe(
    [
      'Fix: the band stays hidden after the pane closes on Desktop.',
      '',
      'Context from tasks/mod/current.md:',
      '- The band is hidden while a pane is open; redrawBandAfterClose brings it back.',
      '- A reload does not swap a running mod.',
      '',
      'Use /uiux: check the band against the design.',
      'Scope: the band redraw after close only',
      'Done when: a screenshot of the band after closing the pane',
      '',
      'Open:',
      '- [Terminal, Desktop, or both?]',
    ].join('\n'),
  )
  expect((await band.findAll({ type: 'Text', text: /mod · \/uiux/ })).length).toBe(1)
  await band.press({ key: 'enhance-undo' })
  expect(box.text).toBe(DRAFT)
  expect(await band.find({ key: 'enhance-undo' })).toBeFalsy()
  await band.unmount()
})

test('enhance leaves the draft alone when nothing is added or the model fails', async ($, on) => {
  const box = { text: DRAFT }
  const toasts: string[] = []
  let reply: any = rewrite({ goal: DRAFT })
  stubEnhance(on, box, toasts, () => reply)
  const band = await $.ui.mount({ ...BAND, surface: 'terminal' })
  await band.press({ key: 'band-enhance' })
  expect(box.text).toBe(DRAFT)
  expect(toasts.some((t) => /Nothing to add/.test(t))).toBe(true)
  reply = { isAnswered: false, reason: 'api-error', status: 500, error: 'api_error', usage: answered('').usage }
  await band.press({ key: 'band-enhance' })
  expect(box.text).toBe(DRAFT)
  expect(toasts.some((t) => /failed/.test(t))).toBe(true)
  reply = answered('not json at all')
  await band.press({ key: 'band-enhance' })
  expect(box.text).toBe(DRAFT)
  expect(await band.find({ key: 'enhance-undo' })).toBeFalsy()
  await band.unmount()
})

test('enhance does not overwrite a draft typed into while it ran', async ($, on) => {
  const box = { text: DRAFT }
  stubEnhance(on, box, [], (current) => {
    current.text = DRAFT + ' and the gallery'
    return rewrite({ goal: 'Rewritten.' })
  })
  const band = await $.ui.mount({ ...BAND, surface: 'terminal' })
  await band.press({ key: 'band-enhance' })
  expect(box.text).toBe(DRAFT + ' and the gallery')
  expect(await band.find({ key: 'enhance-use' })).toBeTruthy()
  await band.press({ key: 'enhance-use' })
  expect(box.text).toBe('Rewritten.')
  await band.press({ key: 'enhance-undo' })
  expect(box.text).toBe(DRAFT + ' and the gallery')
  await band.unmount()
})

test('enhance accepts a picked doc written as an absolute path, a ./ path or the folder name', async ($, on) => {
  const box = { text: DRAFT }
  let written = ''
  stubEnhance(on, box, [], () => rewrite({ docs: [written] }))
  const band = await $.ui.mount({ ...BAND, surface: 'terminal' })
  for (const form of ['/work/tasks/mod/current.md', './tasks/mod/current.md', 'mod', 'tasks/mod']) {
    written = form
    box.text = DRAFT
    await band.press({ key: 'band-enhance' })
    expect(box.text).toBe(DRAFT + '\n\nStart with /syafiqkit:read-summary on tasks/mod/current.md.')
  }
  await band.unmount()
})

test('enhance runs read-summary in a headless haiku claude and fills its rewrite, with no model call of its own', async ($, on) => {
  const box = { text: DRAFT }
  const result = JSON.stringify({
    goal: 'Fix the band hiding when the pane closes.',
    docs: ['tasks/mod/current.md', '/work/tasks/mod/decisions/live-checks.md'],
    skills: [{ name: 'plugin-authoring', why: 'mod edits go through it' }, { name: 'syafiqkit:read-summary', why: 'x' }],
    scope: '',
    outOfScope: 'The blank Desktop frame after close.',
    checkAgainst: '',
    doneWhen: '',
    open: [],
    facts: ['live-checks.md item 000: 1.396.2 brought the band back after close.'],
  })
  const calls = stubEnhance(on, box, [], () => rewrite({}), undefined, () => [
    { type: 'system', subtype: 'init' },
    { type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Skill', input: { skill: 'syafiqkit:read-summary' } }] } },
    { type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Read', input: { file_path: '/work/tasks/mod/current.md' } }] } },
    { type: 'result', is_error: false, result },
  ])
  const band = await $.ui.mount({ ...BAND, surface: 'terminal' })
  await band.press({ key: 'band-enhance' })
  expect(calls.length).toBe(0)
  expect(calls.runs.length).toBe(1)
  const argv = calls.runs[0]
  expect(argv[0]).toBe('claude')
  expect(argv.slice(1, 11)).toEqual([
    '-p',
    '--model',
    'haiku',
    '--permission-mode',
    'auto',
    '--disallowedTools',
    'Edit,Write,NotebookEdit',
    '--output-format',
    'stream-json',
    '--verbose',
  ])
  expect(argv[11]).toContain('Run /syafiqkit:read-summary')
  expect(argv[11]).toContain(DRAFT)
  expect(box.text).toBe(
    [
      'Fix the band hiding when the pane closes.',
      '',
      'Context from tasks/mod/current.md and tasks/mod/decisions/live-checks.md:',
      '- live-checks.md item 000: 1.396.2 brought the band back after close.',
      '',
      'Use /plugin-authoring: mod edits go through it.',
      'Out of scope: The blank Desktop frame after close.',
    ].join('\n'),
  )
  await band.unmount()
})

test('enhance falls back to the quick read when the headless run reports an error', async ($, on) => {
  const box = { text: DRAFT }
  const calls = stubEnhance(on, box, [], () => rewrite({ goal: 'Quick rewrite.' }), undefined, () => [
    { type: 'result', is_error: true, result: 'Failed to authenticate' },
  ])
  const band = await $.ui.mount({ ...BAND, surface: 'terminal' })
  await band.press({ key: 'band-enhance' })
  expect(calls.runs.length).toBe(1)
  expect(calls.length).toBe(1)
  expect(box.text).toBe('Quick rewrite.')
  await band.unmount()
})

test('enhance quick read finds and reads a task doc in a folder above the session', async ($, on) => {
  const box = { text: DRAFT }
  const calls = stubEnhance(on, box, [], () => rewrite({ goal: 'Quick rewrite.', docs: ['/work/tasks/mod/current.md'] }), undefined, null, '/work/app')
  const band = await $.ui.mount({ ...BAND, surface: 'terminal' })
  await band.press({ key: 'band-enhance' })
  expect(String(calls[0].prompt)).toContain('/work/tasks/mod/current.md | The Mod')
  expect(calls.digests.length).toBe(1)
  expect(String(calls.digests[0].prompt)).toContain('=== /work/tasks/mod/current.md\n<!--')
  expect(String(calls.digests[0].prompt)).toContain('=== /work/tasks/mod/decisions/builds.md\n')
  expect((await band.findAll({ type: 'Text', text: /quick read · mod/ })).length).toBe(1)
  await band.unmount()
})

const docEntry = fileEntry('current.md', 60)

test('enhance quick read reads a child repo task doc and labels it with the repo name', async ($, on) => {
  const box = { text: DRAFT }
  const calls = stubEnhance(on, box, [], () => rewrite({ goal: 'Quick rewrite.', docs: ['be/tasks/billing/current.md'] }), undefined, null, '/work', {
    '/work': [dirEntry('tasks'), dirEntry('be'), dirEntry('fe')],
    '/work/be/tasks': [dirEntry('billing')],
    '/work/be/tasks/billing': [docEntry],
    '/work/fe/tasks': [dirEntry('billing')],
    '/work/fe/tasks/billing': [docEntry],
  })
  const band = await $.ui.mount({ ...BAND, surface: 'terminal' })
  await band.press({ key: 'band-enhance' })
  expect(String(calls[0].prompt)).toContain('be/tasks/billing/current.md | The Mod')
  expect(String(calls[0].prompt)).toContain('fe/tasks/billing/current.md | The Mod')
  expect(String(calls.digests[0].prompt)).toContain('=== be/tasks/billing/current.md\n<!--')
  expect((await band.findAll({ type: 'Text', text: /quick read · be\/billing/ })).length).toBe(1)
  await band.unmount()
})

test('enhance quick read checks at most 400 child folders for task docs', async ($, on) => {
  const box = { text: DRAFT }
  const names = Array.from({ length: 401 }, (_, i) => 'd' + String(i).padStart(3, '0'))
  const calls = stubEnhance(on, box, [], () => rewrite({ goal: 'Quick rewrite.' }), undefined, null, '/work', {
    '/work': names.map(dirEntry),
    '/work/d399/tasks': [dirEntry('kept')],
    '/work/d399/tasks/kept': [docEntry],
    '/work/d400/tasks': [dirEntry('past')],
    '/work/d400/tasks/past': [docEntry],
  })
  const band = await $.ui.mount({ ...BAND, surface: 'terminal' })
  await band.press({ key: 'band-enhance' })
  expect(String(calls[0].prompt)).toContain('d399/tasks/kept/current.md')
  expect(String(calls[0].prompt)).not.toContain('d400/tasks/past')
  await band.unmount()
})

test('enhance forks this session into the headless run so the draft is read against the conversation', async ($, on) => {
  const box = { text: DRAFT }
  const calls = stubEnhance(on, box, [], () => rewrite({}), undefined, () => [
    { type: 'result', is_error: false, result: JSON.stringify({ goal: 'Session rewrite.', docs: [], skills: [], open: [], facts: [] }) },
  ])
  on('session.id', () => ({ value: 'sess-1' }))
  const band = await $.ui.mount({ ...BAND, surface: 'terminal' })
  await band.press({ key: 'band-enhance' })
  expect(calls.runs.length).toBe(1)
  const argv = calls.runs[0]
  expect(argv.slice(4, 6)).toEqual(['--permission-mode', 'dontAsk'])
  expect(argv[7]).toContain('Skill')
  expect(argv[7]).toContain('Agent')
  expect(argv[7]).toContain('Bash(git * --output*)')
  expect(argv[11]).toBe('--allowedTools')
  expect(argv[12]).toContain('Bash(git log *)')
  expect(argv[12]).not.toMatch(/Bash\(\*\)|Bash,|Edit|Write|Agent|Skill|git branch/)
  expect(argv.slice(13, 17)).toEqual(['--resume', 'sess-1', '--fork-session', '--no-session-persistence'])
  expect(argv[17]).toContain('The conversation above is the session this draft was typed in')
  expect(argv[17]).not.toContain('Run /syafiqkit:read-summary')
  expect(argv[17]).toContain('read-summary')
  expect(argv[17]).toContain(DRAFT)
  expect(calls.length).toBe(0)
  expect(box.text).toBe('Session rewrite.')
  expect(await band.findAll({ type: 'Text', text: /read this chat/ })).not.toHaveLength(0)
  expect(await band.findAll({ type: 'Text', text: /chat not read/ })).toHaveLength(0)
  await band.unmount()
})

test('enhance keeps forking after a passing error such as an overload, and credits facts to the chat', async ($, on) => {
  const box = { text: DRAFT }
  let forkedRuns = 0
  const calls = stubEnhance(on, box, [], () => rewrite({ goal: 'Quick rewrite.' }), undefined, (argv: string[]) => {
    if (!argv.includes('--resume')) return [{ type: 'result', is_error: false, result: JSON.stringify({ goal: 'Fresh rewrite.', docs: [], skills: [], open: [], facts: [] }) }]
    forkedRuns += 1
    return forkedRuns === 1
      ? [{ type: 'result', is_error: true, result: 'Overloaded' }]
      : [{ type: 'result', is_error: false, result: JSON.stringify({ goal: 'Session rewrite.', docs: [], skills: [], open: [], facts: ['Week 2 is yours.'] }) }]
  })
  on('session.id', () => ({ value: 'sess-busy' }))
  const band = await $.ui.mount({ ...BAND, surface: 'terminal' })
  await band.press({ key: 'band-enhance' })
  expect(calls.runs.length).toBe(2)
  expect(box.text).toBe('Fresh rewrite.')
  box.text = DRAFT
  await band.press({ key: 'enhance-undo' }).catch(() => {})
  box.text = DRAFT
  await band.press({ key: 'band-enhance' })
  expect(calls.runs.length).toBe(3)
  expect(calls.runs[2]).toContain('--resume')
  expect(box.text).toBe('Session rewrite.\n\nContext from this chat:\n- Week 2 is yours.\n')
  await band.unmount()
})

test('enhance retries without the session when the forked run fails, before the quick read', async ($, on) => {
  const box = { text: DRAFT }
  const calls = stubEnhance(on, box, [], () => rewrite({ goal: 'Quick rewrite.' }), undefined, (argv: string[]) =>
    argv.includes('--resume')
      ? [{ type: 'result', subtype: 'error_during_execution', is_error: true, errors: ['No conversation found with session ID: sess-fails'] }]
      : [{ type: 'result', is_error: false, result: JSON.stringify({ goal: 'Fresh rewrite.', docs: [], skills: [], open: [], facts: [] }) }],
  )
  on('session.id', () => ({ value: 'sess-fails' }))
  const band = await $.ui.mount({ ...BAND, surface: 'terminal' })
  await band.press({ key: 'band-enhance' })
  expect(calls.runs.length).toBe(2)
  expect(calls.runs[0]).toContain('--resume')
  expect(calls.runs[1]).not.toContain('--resume')
  expect(calls.runs[1].slice(4, 6)).toEqual(['--permission-mode', 'auto'])
  expect(calls.runs[1][11]).not.toContain('The conversation above')
  expect(calls.length).toBe(0)
  expect(box.text).toBe('Fresh rewrite.')
  expect(await band.findAll({ type: 'Text', text: /chat not read/ })).not.toHaveLength(0)
  box.text = DRAFT
  await band.press({ key: 'enhance-undo' }).catch(() => {})
  box.text = DRAFT
  await band.press({ key: 'band-enhance' })
  expect(calls.runs.length).toBe(3)
  expect(calls.runs[2]).not.toContain('--resume')
  await band.unmount()
})

test('enhance stops forking for the session when an older claude rejects the fork option on stderr', async ($, on) => {
  const box = { text: DRAFT }
  const calls = stubEnhance(on, box, [], () => rewrite({}), undefined, (argv: string[]) =>
    argv.includes('--resume')
      ? [{ stderr: "error: unknown option '--fork-session'\n" }]
      : [{ type: 'result', is_error: false, result: JSON.stringify({ goal: 'Fresh rewrite.', docs: [], skills: [], open: [], facts: [] }) }],
  )
  on('session.id', () => ({ value: 'sess-old-cli' }))
  const band = await $.ui.mount({ ...BAND, surface: 'terminal' })
  await band.press({ key: 'band-enhance' })
  expect(calls.runs.length).toBe(2)
  expect(box.text).toBe('Fresh rewrite.')
  box.text = DRAFT
  await band.press({ key: 'enhance-undo' }).catch(() => {})
  box.text = DRAFT
  await band.press({ key: 'band-enhance' })
  expect(calls.runs.length).toBe(3)
  expect(calls.runs[2]).not.toContain('--resume')
  await band.unmount()
})

test('enhance runs without the session when the host gives no session id', async ($, on) => {
  const box = { text: DRAFT }
  const calls = stubEnhance(on, box, [], () => rewrite({}), undefined, () => [
    { type: 'result', is_error: false, result: JSON.stringify({ goal: 'Fresh rewrite.', docs: [], skills: [], open: [], facts: [] }) },
  ])
  on('session.id', () => ({ value: '' }))
  const band = await $.ui.mount({ ...BAND, surface: 'terminal' })
  await band.press({ key: 'band-enhance' })
  expect(calls.runs.length).toBe(1)
  expect(calls.runs[0]).not.toContain('--resume')
  expect(box.text).toBe('Fresh rewrite.')
  expect(await band.findAll({ type: 'Text', text: /chat not read/ })).toHaveLength(0)
  await band.unmount()
})

test('enhance refuses a prompt it already enhanced, and marks a quick-read result', async ($, on) => {
  const box = { text: DRAFT + '\n\nContext from tasks/mod/current.md:\n- a fact' }
  const toasts: string[] = []
  const calls = stubEnhance(on, box, toasts, () => rewrite({ goal: 'Quick rewrite.', docs: ['tasks/mod/current.md'] }))
  const band = await $.ui.mount({ ...BAND, surface: 'terminal' })
  await band.press({ key: 'band-enhance' })
  expect(calls.length).toBe(0)
  expect(toasts.some((t) => /already enhanced/.test(t))).toBe(true)
  box.text = DRAFT
  await band.press({ key: 'band-enhance' })
  expect(box.text).toBe('Quick rewrite.\n\nStart with /syafiqkit:read-summary on tasks/mod/current.md.')
  expect((await band.findAll({ type: 'Text', text: /quick read · mod/ })).length).toBe(1)
  await band.unmount()
})

test('enhance writes a plain Context header when the facts name no doc file', async ($, on) => {
  const box = { text: DRAFT }
  stubEnhance(on, box, [], () => rewrite({}), undefined, () => [
    { type: 'result', is_error: false, result: JSON.stringify({ goal: 'Fix it.', docs: ['/elsewhere/CLAUDE.md'], facts: ['a fact'] }) },
  ])
  const band = await $.ui.mount({ ...BAND, surface: 'terminal' })
  await band.press({ key: 'band-enhance' })
  expect(box.text).toBe('Fix it.\n\nContext:\n- a fact\n')
  await band.unmount()
})

test('a prompt sent by someone else keeps Undo; sending the enhanced prompt itself clears it', async ($, on) => {
  const box = { text: DRAFT }
  stubEnhance(on, box, [], () => rewrite({ goal: 'Rewritten.' }))
  const band = await $.ui.mount({ ...BAND, surface: 'terminal' })
  await band.press({ key: 'band-enhance' })
  expect(box.text).toBe('Rewritten.')
  await $.prompt.submit({ text: 'Use the done skill to wrap up this session.' })
  await band.rerender?.()
  expect(await band.find({ key: 'enhance-undo' })).toBeTruthy()
  await $.prompt.submit({ text: 'Rewritten.' })
  await band.rerender?.()
  expect(await band.find({ key: 'enhance-undo' })).toBeFalsy()
  await band.unmount()
})

const TYPESET_PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='

const TYPESET_DOC = '# T\n\nSome **bold** text.\n\n| a | b |\n|---|---|\n| 1 | 2 |'

const openTypesetDoc = async ($: any, on: any, runs: string[][], hasTypst: boolean, bodyColumns = 100, docText = TYPESET_DOC, writes: string[] = [], screen = 120) => {
  stubSession(on, [], [], [], ['fs.list', 'env.get'])
  on('env.get', () => ({ value: '/Users/test' }))
  stubTree(on, { '/work/tasks': [dirEntry('a')], '/work/tasks/a': [fileEntry('current.md', 60)] })
  on('fs.read', (_$: any, e: any) => ({ value: String(e.path).endsWith('.png') ? { base64: TYPESET_PNG } : docText }))
  on('fs.write', (_$: any, e: any) => {
    writes.push(JSON.stringify(e))
    return { value: undefined }
  })
  on('config.list', () => ({ value: [{ key: 'theme', label: 'Theme', value: 'dark' }] }))
  on('process.run', (_$: any, e: any) => {
    const argv = e.argv || e.command || e
    runs.push(argv)
    if (argv[1] === '--version') return { value: { exitCode: hasTypst && argv[0] === 'typst' ? 0 : 1, stdout: '', stderr: '' } }
    if (argv[1] === 'compile') return { value: { exitCode: 0, stdout: '', stderr: '' } }
    return { value: { exitCode: 1, stdout: '', stderr: '' } }
  })
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  await $.command.run({ command: 'task-docs', args: '' })
  const ui = await $.ui.mount({ ...PANE, viewport: { columns: screen, rows: 40 }, props: { ...PANE.props, bodyColumns }, surface: 'terminal' })
  await ui.press({ key: 'r0b' })
  for (let tries = 0; tries < 20 && !(await ui.findAll({ type: 'Image' })).length; tries += 1) {
    await new Promise((resolve) => setTimeout(resolve, 20))
    await ui.rerender?.()
  }
  return ui
}

test('with Typst installed, a doc renders as pictures from the bundled template, and Text view switches back', async ($, on) => {
  const runs: string[][] = []
  const ui = await openTypesetDoc($, on, runs, true)
  const compile = runs.find((run) => run[1] === 'compile')
  expect(compile).toBeDefined()
  expect(compile?.some((arg) => arg.endsWith('/hooks/render/md.typ'))).toBe(true)
  expect(compile).toContain('theme=dark')
  expect((await ui.findAll({ type: 'Image' })).length).toBeGreaterThan(0)
  await ui.press({ key: 'view' })
  expect((await ui.findAll({ type: 'Image' })).length).toBe(0)
  await ui.unmount()
})

test('a long rendered doc draws only the pages near the scroll position, and scrolling it adds no floating Top button', async ($, on) => {
  const runs: string[][] = []
  const longDoc = Array.from({ length: 30 }, (_, index) => '## Part ' + index + '\n\nSome text for part ' + index + '.').join('\n\n')
  const ui = await openTypesetDoc($, on, runs, true, 100, longDoc)
  const atTop = await ui.findAll({ type: 'Image' })
  expect(atTop.length).toBeGreaterThan(0)
  expect(atTop.length).toBeLessThan(10)
  expect(await ui.find({ key: 'm0p0' })).toBeDefined()
  await ui.unmount()
  const down = await $.ui.mount({ ...PANE, surface: 'terminal', props: { ...PANE.props, bodyColumns: 100, scroll: { offset: 1000, bodyRows: 30 } } })
  const deep = await down.findAll({ type: 'Image' })
  expect(deep.length).toBeGreaterThan(0)
  expect(deep.length).toBeLessThan(10)
  expect(await down.find({ key: 'm0p0' })).toBeUndefined()
  expect(await down.find({ key: 'pane-top' })).toBeUndefined()
  expect(await down.find({ key: 'top-end' })).toBeDefined()
  await down.unmount()
})

test('without Typst the doc stays text and says how to get the rendered view', async ($, on) => {
  const runs: string[][] = []
  const ui = await openTypesetDoc($, on, runs, false)
  await ui.rerender?.()
  expect(runs.some((run) => run[1] === 'compile')).toBe(false)
  expect((await ui.findAll({ type: 'Image' })).length).toBe(0)
  expect((await ui.findAll({ type: 'Text', text: /Rendered docs need Typst/ })).length).toBe(1)
  expect(await ui.find({ key: 'view' })).toBeUndefined()
  await ui.unmount()
})

const SKILL_DOC = [
  '---',
  'name: a',
  'description: >',
  '  Make a short designed video for any product or brand by having Claude write the film as code, render it frame by frame,',
  '  and ship MP4s in vertical, square and widescreen with an original music bed. Fires on "make a launch clip", "promo video",',
  '  "product video", "explainer video", "motion graphics", "reel for Instagram", "animate the new feature" and more.',
  'allowed-tools: Read, Bash',
  '---',
  '',
  '# Motion clip',
  '',
  'Body text.',
  '',
  '---',
  '',
  'After the rule.',
].join('\n')

test('frontmatter is never drawn as a heading: the reader shows its description, clipped, with a press for the rest, and a later rule stays in the doc', async ($, on) => {
  const runs: string[][] = []
  const writes: string[] = []
  const ui = await openTypesetDoc($, on, runs, true, 100, SKILL_DOC, writes)
  const sent = writes.filter((text) => text.includes('/typeset/') && text.includes('segments')).join('\n')
  expect(sent).toContain('# Motion clip')
  expect(sent).toContain('After the rule.')
  expect(sent).toContain('---')
  expect(sent).not.toContain('description:')
  expect(sent).not.toContain('allowed-tools')
  const described = await ui.findAll({ type: 'Text', text: /Make a short designed video/ })
  expect(described.length).toBe(1)
  expect((await ui.findAll({ type: 'Text', text: /bed\.$/ })).length).toBe(1)
  expect((await ui.findAll({ type: 'Text', text: /Fires on/ })).length).toBe(0)
  expect((await ui.findAll({ type: 'Text', text: /allowed-tools: Read, Bash/ })).length).toBe(0)
  expect((await ui.findAll({ type: 'Text', text: /^allowed-tools Read, Bash$/ })).length).toBe(1)
  await ui.press({ key: 'meta-toggle' })
  expect((await ui.findAll({ type: 'Text', text: /allowed-tools: Read, Bash/ })).length).toBe(0)
  expect((await ui.findAll({ type: 'Text', text: /^allowed-tools Read, Bash$/ })).length).toBe(1)
  expect((await ui.findAll({ type: 'Text', text: /^name: / })).length).toBe(0)
  await ui.unmount()
})

test('a skill header carries one dim line with its model and allowed tools', async ($, on) => {
  const runs: string[][] = []
  const full = await openTypesetDoc($, on, runs, true, 100, SKILL_DOC.replace('allowed-tools: Read, Bash', 'model: sonnet\nallowed-tools: Read, Bash'))
  const line = await full.findAll({ type: 'Text', text: /^model sonnet · allowed-tools Read, Bash$/ })
  expect(line.length).toBe(1)
  expect(line[0].props.dimColor).toBe(true)
  expect(line[0].props.wrap).toBe('truncate-end')
  await full.unmount()
})

test('a skill with neither model nor allowed tools draws no such line', async ($, on) => {
  const runs: string[][] = []
  const bare = await openTypesetDoc($, on, runs, true, 100, SKILL_DOC.replace('allowed-tools: Read, Bash\n', ''))
  expect((await bare.findAll({ type: 'Text', text: /allowed-tools|^model / })).length).toBe(0)
  await bare.unmount()
})

const AGENT_DOC = '﻿---\r\nname: reviewer\r\ndescription: "Reviews a change for \\"logic\\" errors before it ships.\\nUse it at wrap-up."\r\ntools:\r\n  - Read\r\n  - Grep\r\nmodel: sonnet\r\n---\r\n\r\n# Reviewer\r\n\r\nBody.'

test('an agent file with a byte-order mark, CRLF lines and a list value gets the same header, its list joined, in a narrow pane whose press never wraps', async ($, on) => {
  const runs: string[][] = []
  const writes: string[] = []
  const ui = await openTypesetDoc($, on, runs, true, 30, AGENT_DOC, writes)
  const sent = writes.filter((text) => text.includes('/typeset/') && text.includes('segments')).join('\n')
  expect(sent).toContain('# Reviewer')
  expect(sent).not.toContain('tools:')
  expect((await ui.findAll({ type: 'Text', text: /^Reviews a change/ })).length).toBe(1)
  expect((await ui.findAll({ type: 'Text', text: /"logic"/ })).length).toBe(1)
  expect((await ui.findAll({ type: 'Text', text: /\\n|\\"|wrap-up/ })).length).toBe(0)
  const toggle = await ui.find({ key: 'meta-toggle' })
  expect(toggle).toBeDefined()
  expect(String(toggle.props.label).length).toBeLessThanOrEqual(30 - 3)
  await ui.press({ key: 'meta-toggle' })
  expect((await ui.findAll({ type: 'Text', text: /tools: Read, Grep/ })).length).toBe(1)
  expect((await ui.findAll({ type: 'Text', text: /^model sonnet$/ })).length).toBe(1)
  await ui.unmount()
})

test('a doc that opens with a rule and has another rule later keeps every line between them', async ($, on) => {
  const runs: string[][] = []
  const writes: string[] = []
  const ui = await openTypesetDoc($, on, runs, true, 100, '---\n\nIntro paragraph.\n\n---\n\n# Heading\n\nBody.', writes)
  const sent = writes.filter((text) => text.includes('/typeset/') && text.includes('segments')).join('\n')
  expect(sent).toContain('Intro paragraph.')
  expect(sent).toContain('# Heading')
  await ui.unmount()
})

test('a skill toolbar keeps Back, Changes and Copy as buttons on one row at 88 columns, and Editor, Text view, Refresh and Shrink become a dim hint line of plain buttons that keep their hotkeys', async ($, on) => {
  const runs: string[][] = []
  const ui = await openTypesetDoc($, on, runs, true, 88, SKILL_DOC)
  const labels: string[] = []
  for (const key of ['back', 'changes', 'copy']) {
    const button = await ui.find({ key })
    expect(button.props.plain).toBeFalsy()
    labels.push(String(button.props.label))
  }
  const width = labels.reduce((sum, label) => sum + label.length + 4, 0) + 2 * (labels.length - 1)
  expect(width).toBeLessThanOrEqual(88)
  const hotkeys: Record<string, string> = { open: 'o', view: 't', refresh: 'r', shrink: 'k' }
  for (const key of Object.keys(hotkeys)) {
    const button = await ui.find({ key })
    expect(button.props.plain).toBe(true)
    expect(button.props.hotkey).toBe(hotkeys[key])
  }
  expect((await ui.findAll({ type: 'Text', text: /^(editor|text view|refresh|shrink)$/ })).map((node: any) => node.props.dimColor)).toEqual([true, true, true, true])
  expect(await ui.find({ key: 'open-end' })).toBeUndefined()
  await ui.unmount()
})

test('the hint line items still act: pressing Text view switches its own label to rendered view', async ($, on) => {
  const runs: string[][] = []
  const ui = await openTypesetDoc($, on, runs, true, 88, SKILL_DOC)
  await ui.press({ key: 'view' })
  expect((await ui.findAll({ type: 'Text', text: /^rendered view$/ })).length).toBe(1)
  expect((await ui.findAll({ type: 'Text', text: /^text view$/ })).length).toBe(0)
  await ui.unmount()
})

test('in a narrow pane a first sentence longer than three rows is cut there with an ellipsis', async ($, on) => {
  const runs: string[][] = []
  const ui = await openTypesetDoc($, on, runs, true, 30, SKILL_DOC)
  const rows = await ui.findAll({ type: 'Text', text: /^Make a short|…$/ })
  expect((await ui.findAll({ type: 'Text', text: / …$/ })).length).toBe(1)
  expect(rows.length).toBeGreaterThan(0)
  expect((await ui.findAll({ type: 'Text', text: /bed\.$/ })).length).toBe(0)
  await ui.unmount()
})

test('a rendered doc hands its tables to Typst whole, while the text view still turns them into bullets', async ($, on) => {
  const runs: string[][] = []
  const writes: string[] = []
  const ui = await openTypesetDoc($, on, runs, true, 100, TYPESET_DOC, writes)
  const job = writes.filter((text) => text.includes('/typeset/') && text.includes('segments')).join('\n')
  expect(job).toContain('| a | b |')
  expect(job).not.toContain('- **1**')
  await ui.press({ key: 'view' })
  const markdown = (await ui.findAll({ type: 'Markdown' })).map((node: any) => node.props.text).join('\n')
  expect(markdown).toContain('- **1**')
  expect(markdown).not.toContain('| a | b |')
  await ui.unmount()
})

const LONG_DOC = Array.from({ length: 60 }, (_, index) => '## Part ' + index + '\n\nSome text for part ' + index + ' that runs on for a while.').join('\n\n')

test('without Typst a long doc still draws only the text near the scroll position, and scrolling it adds no floating Top button', async ($, on) => {
  const runs: string[][] = []
  const ui = await openTypesetDoc($, on, runs, false, 100, LONG_DOC)
  const top = (await ui.findAll({ type: 'Markdown' })).map((node: any) => node.props.text).join('\n')
  expect(top).toContain('Part 0')
  expect(top).not.toContain('Part 59')
  await ui.unmount()
  const down = await $.ui.mount({ ...PANE, surface: 'terminal', props: { ...PANE.props, scroll: { offset: 300, bodyRows: 30 } } })
  const deep = (await down.findAll({ type: 'Markdown' })).map((node: any) => node.props.text).join('\n')
  expect(deep).not.toContain('Part 0\n')
  expect(deep.length).toBeLessThan(LONG_DOC.length / 3)
  expect(await down.find({ key: 'pane-top' })).toBeUndefined()
  expect(await down.find({ key: 'top-end' })).toBeDefined()
  await down.unmount()
})

test('the Text view of a long rendered doc is windowed too', async ($, on) => {
  const runs: string[][] = []
  const ui = await openTypesetDoc($, on, runs, true, 100, LONG_DOC)
  await ui.press({ key: 'view' })
  expect((await ui.findAll({ type: 'Image' })).length).toBe(0)
  await ui.unmount()
  const down = await $.ui.mount({ ...PANE, surface: 'terminal', props: { ...PANE.props, scroll: { offset: 300, bodyRows: 30 } } })
  const deep = (await down.findAll({ type: 'Markdown' })).map((node: any) => node.props.text).join('\n')
  expect(deep.length).toBeGreaterThan(0)
  expect(deep).not.toContain('Part 0\n')
  expect(deep.length).toBeLessThan(LONG_DOC.length / 3)
  expect(await down.find({ key: 'pane-top' })).toBeUndefined()
  await down.unmount()
})

test('a doc whose Typst render failed shows why once and still draws only the text near the scroll position', async ($, on) => {
  stubSession(on, [], [], [], ['fs.list', 'env.get'])
  on('env.get', () => ({ value: '/Users/test' }))
  stubTree(on, { '/work/tasks': [dirEntry('a')], '/work/tasks/a': [fileEntry('current.md', LONG_DOC.length)] })
  on('fs.read', () => ({ value: LONG_DOC }))
  on('fs.write', () => ({ value: undefined }))
  on('config.list', () => ({ value: [{ key: 'theme', label: 'Theme', value: 'dark' }] }))
  on('process.run', (_$: any, e: any) => {
    const argv = e.argv || e.command || e
    if (argv[1] === '--version') return { value: { exitCode: argv[0] === 'typst' ? 0 : 1, stdout: '', stderr: '' } }
    return { value: { exitCode: 1, stdout: '', stderr: 'error: bad markup' } }
  })
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  await $.command.run({ command: 'task-docs', args: '' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await ui.press({ key: 'r0b' })
  for (let tries = 0; tries < 20 && !(await ui.find({ key: 'me0' })); tries += 1) {
    await new Promise((resolve) => setTimeout(resolve, 20))
    await ui.rerender?.()
  }
  expect((await ui.findAll({ type: 'Text', text: /Rendered view failed: error: bad markup/ })).length).toBe(1)
  await ui.unmount()
  const down = await $.ui.mount({ ...PANE, surface: 'terminal', props: { ...PANE.props, scroll: { offset: 300, bodyRows: 30 } } })
  const deep = (await down.findAll({ type: 'Markdown' })).map((node: any) => node.props.text).join('\n')
  expect(deep.length).toBeGreaterThan(0)
  expect(deep).not.toContain('Part 0\n')
  expect(deep.length).toBeLessThan(LONG_DOC.length / 3)
  expect(await down.find({ key: 'me0' })).toBeUndefined()
  await down.unmount()
})

const FLAT_LONG_DOC = LONG_DOC.replace(/^## /gm, '# ')

test('a long decisions file is rendered and windowed like the doc, not drawn whole on every scroll', async ($, on) => {
  const runs: string[][] = []
  stubSession(on, [], [], [], ['fs.list', 'env.get'])
  on('env.get', () => ({ value: '/Users/test' }))
  stubTree(on, { '/work/tasks': [dirEntry('a')], '/work/tasks/a': [fileEntry('current.md', 60), dirEntry('decisions')], '/work/tasks/a/decisions': [fileEntry('big.md', FLAT_LONG_DOC.length)] })
  on('fs.read', (_$: any, e: any) => ({ value: String(e.path).endsWith('.png') ? { base64: TYPESET_PNG } : String(e.path).endsWith('big.md') ? FLAT_LONG_DOC : '# T\n- [ ] one' }))
  on('fs.write', () => ({ value: undefined }))
  on('config.list', () => ({ value: [{ key: 'theme', label: 'Theme', value: 'dark' }] }))
  on('process.run', (_$: any, e: any) => {
    const argv = e.argv || e.command || e
    runs.push(argv)
    if (argv[1] === '--version') return { value: { exitCode: argv[0] === 'typst' ? 0 : 1, stdout: '', stderr: '' } }
    return { value: { exitCode: argv[1] === 'compile' ? 0 : 1, stdout: '', stderr: '' } }
  })
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  await $.command.run({ command: 'task-docs', args: '' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await ui.press({ key: 'r0b' })
  await ui.press({ key: 'decisions-toggle' })
  await ui.press({ key: 'dec0' })
  for (let tries = 0; tries < 20 && !(await ui.findAll({ type: 'Image' })).length; tries += 1) {
    await new Promise((resolve) => setTimeout(resolve, 20))
    await ui.rerender?.()
  }
  expect(runs.some((run) => run[1] === 'compile')).toBe(true)
  expect((await ui.findAll({ type: 'Image' })).length).toBeGreaterThan(0)
  expect(await ui.find({ key: 'dm0p0' })).toBeDefined()
  expect(await ui.find({ key: 'dec-md' })).toBeUndefined()
  await ui.unmount()
  const down = await $.ui.mount({ ...PANE, surface: 'terminal', props: { ...PANE.props, scroll: { offset: 1000, bodyRows: 30 } } })
  expect(await down.find({ key: 'dm0p0' })).toBeUndefined()
  expect(await down.find({ key: 'top-end' })).toBeDefined()
  await down.unmount()
})

const SECTIONED = ['# Decisions', '', 'Intro line.', '', '## D30 First choice', '', 'First body.', '', '```', '## not a heading', '```', '', '## D31 Second choice {#d31}', '', 'Second body.', '', '## D31a Sub', '', 'Sub body.'].join('\n')

test('entriesOfText cuts a file at its second level headings when it has no third level, keeps fenced hash lines inside their section, and folds an intro into the first entry', () => {
  const entries = entriesOfText(SECTIONED)
  expect(entries.map((entry) => entry.title)).toEqual(['D30 First choice', 'D31 Second choice', 'D31a Sub'])
  expect(entries[0].from).toBe(0)
  expect(entries[0].to).toBe(entries[1].from)
  expect(entries[2].to).toBe(SECTIONED.length)
  expect(SECTIONED.slice(entries[0].from, entries[0].to)).toContain('## not a heading')
  expect(SECTIONED.slice(entries[1].from, entries[1].to)).not.toContain('Sub body.')
  expect(entriesOfText('# Only title\n\ntext')).toEqual([])
})

const openSectionedDecisions = async ($: any, on: any, text: string, extra = '', surface = 'terminal', pane: any = PANE) => {
  stubSession(on, [], [], [], ['fs.list', 'env.get'])
  on('env.get', () => ({ value: '/Users/test' }))
  stubTree(on, {
    '/work/tasks': [dirEntry('a')],
    '/work/tasks/a': [fileEntry('current.md', 60), dirEntry('decisions')],
    '/work/tasks/a/decisions': [fileEntry('big.md', text.length), ...(extra ? [fileEntry('big2.md', extra.length)] : [])],
  })
  on('fs.read', (_$: any, e: any) => ({ value: String(e.path).endsWith('big.md') ? text : String(e.path).endsWith('big2.md') ? extra : '# T\n- [ ] one' }))
  on('fs.write', () => ({ value: undefined }))
  on('process.run', () => ({ value: { exitCode: 1, stdout: '', stderr: '' } }))
  stubRender(on)
  await $.session.start({ surface, isInteractive: true, cwd: '/work' })
  await $.command.run({ command: 'task-docs', args: '' })
  const ui = await $.ui.mount({ ...pane, surface })
  await ui.press({ key: 'r0b' })
  await ui.press({ key: 'decisions-toggle' })
  await ui.press({ key: 'dec0' })
  return ui
}

const shownMarkdown = async (ui: any) => (await ui.findAll({ type: 'Markdown' })).map((node: any) => node.props.text).join('\n')

test('a decisions file opens as a list of its entries, a press shows only that section, and the h and l keys step between sections', async ($, on) => {
  const ui = await openSectionedDecisions($, on, SECTIONED)
  expect((await ui.findAll({ type: 'Text', text: /^D30 First choice$/ })).length).toBe(1)
  expect((await ui.findAll({ type: 'Text', text: /^D31 Second choice$/ })).length).toBe(1)
  expect(await ui.find({ key: 'sec2' })).toBeDefined()
  expect(await shownMarkdown(ui)).not.toContain('First body.')
  await ui.press({ key: 'sec1' })
  expect(await shownMarkdown(ui)).toContain('Second body.')
  expect(await shownMarkdown(ui)).not.toContain('First body.')
  expect((await ui.find({ key: 'sec-prev' })).props.hotkey).toBe('h')
  expect((await ui.find({ key: 'sec-next' })).props.hotkey).toBe('l')
  expect((await ui.find({ key: 'sec-list' })).props.hotkey).toBe('i')
  await ui.press({ key: 'sec-next' })
  expect(await shownMarkdown(ui)).toContain('Sub body.')
  expect(await ui.find({ key: 'sec-next' })).toBeUndefined()
  await ui.press({ key: 'sec-prev' })
  await ui.press({ key: 'sec-prev' })
  expect(await shownMarkdown(ui)).toContain('## not a heading')
  expect(await ui.find({ key: 'sec-prev' })).toBeUndefined()
  await ui.press({ key: 'sec-list' })
  expect(await ui.find({ key: 'sec2' })).toBeDefined()
  expect(await shownMarkdown(ui)).not.toContain('First body.')
  await ui.unmount()
})

test('a decisions file with one heading or none opens straight to its text', async ($, on) => {
  const ui = await openSectionedDecisions($, on, '# Decisions\n\n## D1 Only one\n\nOnly body.')
  expect(await ui.find({ key: 'sec0' })).toBeUndefined()
  expect(await shownMarkdown(ui)).toContain('Only body.')
  await ui.unmount()
})

const THEMED = [
  '<!--LLM-CONTEXT',
  'Status: Reference',
  '-->',
  '',
  '# Concurrency',
  '',
  '## Delegation & Cheap-Model Agents',
  '',
  'Theme intro.',
  '',
  '### D30 — Split Mechanical Retrieval — committed — 2026-07-15',
  '',
  'Body 30.',
  '',
  '### D31 — Explore Gains Agent — committed — 2026-07-15',
  '',
  'Body 31.',
  '',
  '## Parallelism & Async Dispatch',
  '',
  '### D32 — Parallelism_Is_Single — committed — v1.123.9',
  '',
  'Body 32.',
].join('\n')

test('with third level headings only they are entries: titles lose their status tail, keep underscores, and each theme heading becomes a group', () => {
  const entries = entriesOfText(THEMED)
  expect(entries.map((entry) => entry.title)).toEqual(['D30 — Split Mechanical Retrieval', 'D31 — Explore Gains Agent', 'D32 — Parallelism_Is_Single'])
  expect(entries.map((entry) => entry.tail)).toEqual(['committed — 2026-07-15', 'committed — 2026-07-15', 'committed — v1.123.9'])
  expect(entries.map((entry) => entry.group)).toEqual(['Delegation & Cheap-Model Agents', 'Delegation & Cheap-Model Agents', 'Parallelism & Async Dispatch'])
  const first = THEMED.slice(entries[0].from, entries[0].to)
  expect(first).toContain('LLM-CONTEXT')
  expect(first).toContain('Theme intro.')
  expect(THEMED.slice(entries[2].from, entries[2].to)).toContain('## Parallelism & Async Dispatch')
  expect(THEMED.slice(entries[1].from, entries[1].to)).not.toContain('Parallelism')
})

test('the list shows theme headings as dim rows nobody can press, counts entries only, and draws the status tail dim after the title', async ($, on) => {
  const ui = await openSectionedDecisions($, on, THEMED)
  const pressable = (await ui.findAll({ type: 'Button' })).filter((node: any) => /^sec\d+$/.test(String(node.props.key)))
  expect(pressable.length).toBe(3)
  const labels = await ui.findAll({ type: 'Text', text: /^(Delegation & Cheap-Model Agents|Parallelism & Async Dispatch)$/ })
  expect(labels.length).toBe(2)
  expect(labels.every((node: any) => node.props.dimColor === true)).toBe(true)
  expect(labels.every((node: any) => node.type === 'Text')).toBe(true)
  expect((await ui.findAll({ type: 'Button' })).filter((node: any) => String(node.props.key).startsWith('sec')).length).toBe(3)
  expect((await ui.findAll({ type: 'Button' })).filter((node: any) => /Delegation|Parallelism & Async/.test(JSON.stringify(node))).length).toBe(0)
  expect((await ui.findAll({ type: 'Text', text: /^3 sections$/ })).length).toBe(1)
  const tails = await ui.findAll({ type: 'Text', text: /^ {2}committed — / })
  expect(tails.length).toBe(3)
  expect(tails.every((node: any) => node.props.dimColor === true)).toBe(true)
  expect((await ui.findAll({ type: 'Text', text: /^D32 — Parallelism_Is_Single$/ })).length).toBe(1)
  await ui.press({ key: 'sec2' })
  expect((await ui.findAll({ type: 'Text', text: /^section 3 of 3 · D32 — Parallelism_Is_Single$/ })).length).toBe(1)
  expect(await shownMarkdown(ui)).toContain('Body 32.')
  expect(await shownMarkdown(ui)).not.toContain('Body 31.')
  await ui.unmount()
})

const PICTURES_SHAPE = ['# The Mod: Pictures', '', 'Intro.', '', '## What cc-intelligent-ui is {#study}', '', 'Study.', '', '## Key Technical Decisions {#decisions}', '', '### User calls {#calls}', '', 'Calls.', '', '## Measurements {#measured}', '', 'Numbers.', '', '## Licences {#licences}', '', 'MIT.'].join('\n')

const LIVE_SHAPE = ['# Live checks', '', '## Live checks by build {#checks}', '', 'Lead.', '', '### 1.398.2 shipped, unseen live. {#c1}', '', 'One.', '', '### 1.397.3 pushed {#c2}', '', 'Two.', '', '## Standing checks {#standing-checks}', '', 'Standing.', '', '## Investigations {#investigations}', '', '### Close frame {#close-frame}', '', 'Frame.'].join('\n')

test('a second level heading with no third level children is an entry beside the third level ones, and one with children is a group label', () => {
  const pictures = entriesOfText(PICTURES_SHAPE)
  expect(pictures.map((entry) => entry.title)).toEqual(['What cc-intelligent-ui is', 'User calls', 'Measurements', 'Licences'])
  expect(pictures.map((entry) => entry.group)).toEqual(['', 'Key Technical Decisions', '', ''])
  expect(PICTURES_SHAPE.slice(pictures[0].from, pictures[0].to)).toContain('# The Mod: Pictures')
  expect(PICTURES_SHAPE.slice(pictures[1].from, pictures[1].to)).toContain('## Key Technical Decisions')
  expect(PICTURES_SHAPE.slice(pictures[2].from, pictures[2].to)).not.toContain('Calls.')
  const live = entriesOfText(LIVE_SHAPE)
  expect(live.map((entry) => entry.title)).toEqual(['1.398.2 shipped, unseen live.', '1.397.3 pushed', 'Standing checks', 'Close frame'])
  expect(live.map((entry) => entry.group)).toEqual(['Live checks by build', 'Live checks by build', '', 'Investigations'])
  expect(LIVE_SHAPE.slice(live[1].from, live[1].to)).not.toContain('Standing.')
  expect(LIVE_SHAPE.slice(live[2].from, live[2].to)).toContain('Standing.')
  expect(live[live.length - 1].to).toBe(LIVE_SHAPE.length)
  expect(entriesOfText(PICTURES_SHAPE)).toBe(pictures)
})

test('a status tail is split off only after more than a bare id and only when it holds a date or a version', () => {
  const kept = entriesOfText('## T\n\n### D35 — Superseded by D36 (Transcript Scan "Mode B" Removed)\n\nA.\n\n### D30 — Split X — committed — 2026-07-15\n\nB.\n\n### D31 — Y — accepted — v1.123.9\n\nC.\n\n### D32 — Z — committed\n\nD.')
  expect(kept.map((entry) => entry.title)).toEqual(['D35 — Superseded by D36 (Transcript Scan "Mode B" Removed)', 'D30 — Split X', 'D31 — Y', 'D32 — Z — committed'])
  expect(kept.map((entry) => entry.tail)).toEqual(['', 'committed — 2026-07-15', 'accepted — v1.123.9', ''])
})

test('the bottom row of a picked entry steps to the previous and next entry, with no next on the last', async ($, on) => {
  const ui = await openSectionedDecisions($, on, SECTIONED)
  await ui.press({ key: 'sec1' })
  const prev = await ui.find({ key: 'sec-prev-end' })
  const next = await ui.find({ key: 'sec-next-end' })
  expect(prev.props.hotkey).toBeUndefined()
  expect(next.props.hotkey).toBeUndefined()
  expect(await ui.find({ key: 'sec-list-end' })).toBeDefined()
  await ui.press({ key: 'sec-next-end' })
  expect(await shownMarkdown(ui)).toContain('Sub body.')
  expect(await ui.find({ key: 'sec-next-end' })).toBeUndefined()
  expect(await ui.find({ key: 'sec-prev-end' })).toBeDefined()
  await ui.press({ key: 'sec-prev-end' })
  expect(await shownMarkdown(ui)).toContain('Second body.')
  await ui.press({ key: 'sec-prev-end' })
  expect(await ui.find({ key: 'sec-prev-end' })).toBeUndefined()
  await ui.unmount()
})

test('i returns to the list with the entry just left marked and bold', async ($, on) => {
  const ui = await openSectionedDecisions($, on, SECTIONED)
  await ui.press({ key: 'sec1' })
  await ui.press({ key: 'sec-list' })
  const marked =await ui.findAll({ type: 'Text', text: /^› D31 Second choice$/ })
  expect(marked.length).toBe(1)
  expect(marked[0].props.bold).toBe(true)
  expect((await ui.findAll({ type: 'Text', text: /^› / })).length).toBe(1)
  await ui.press({ key: 'sec0' })
  await ui.press({ key: 'sec-next' })
  await ui.press({ key: 'sec-next' })
  await ui.press({ key: 'sec-list' })
  expect((await ui.findAll({ type: 'Text', text: /^› D31a Sub$/ })).length).toBe(1)
  expect((await ui.findAll({ type: 'Text', text: /^› / })).length).toBe(1)
  await ui.unmount()
})

test('a long title is cut before its status tail, so the D number and the tail both stay', async ($, on) => {
  const long = '## Theme\n\n### D1 — ' + 'long title words '.repeat(12) + '— committed — 2026-07-15\n\nA.\n\n### D2 — Short — committed — 2026-07-16\n\nB.'
  const ui = await openSectionedDecisions($, on, long)
  expect((await ui.findAll({ type: 'Text', text: /^D1 — long title[^]{20,60}…$/ })).length).toBe(1)
  expect((await ui.findAll({ type: 'Text', text: /^ {2}committed — 2026-07-15$/ })).length).toBe(1)
  await ui.unmount()
})

test('a long decisions list draws only a window of its rows, with spacers for the rest', async ($, on) => {
  const many = Array.from({ length: 200 }, (_, index) => '## E' + index + '\n\nBody ' + index + '.').join('\n\n')
  const ui = await openSectionedDecisions($, on, many)
  const drawn = (await ui.findAll({ type: 'Button' })).filter((node: any) => /^sec\d+$/.test(String(node.props.key)))
  expect(drawn.length).toBeGreaterThan(0)
  expect(drawn.length).toBeLessThan(100)
  expect(await ui.find({ key: 'sec0' })).toBeDefined()
  expect(await ui.find({ key: 'sec199' })).toBeUndefined()
  expect((await ui.findAll({ type: 'Box' })).some((node: any) => node.props.key === 'w-below' && node.props.height > 100)).toBe(true)
  await ui.unmount()
})

test('picking a section and then opening another decisions file lands on that file\'s list', async ($, on) => {
  const ui = await openSectionedDecisions($, on, SECTIONED, '## X1 one\n\nOne body.\n\n## X2 two\n\nTwo body.')
  await ui.press({ key: 'sec1' })
  expect(await shownMarkdown(ui)).toContain('Second body.')
  await ui.press({ key: 'dec-next' })
  expect(await ui.find({ key: 'sec0' })).toBeDefined()
  expect(await ui.find({ key: 'sec-list' })).toBeUndefined()
  expect(await shownMarkdown(ui)).not.toContain('One body.')
  await ui.unmount()
})

test('Back from a section leaves the file, and opening it again starts at the list', async ($, on) => {
  const ui = await openSectionedDecisions($, on, SECTIONED)
  await ui.press({ key: 'sec0' })
  await ui.press({ key: 'dec-back' })
  expect(await ui.find({ key: 'decisions-toggle' })).toBeDefined()
  await ui.press({ key: 'dec0' })
  expect(await ui.find({ key: 'sec0' })).toBeDefined()
  expect(await ui.find({ key: 'sec-list' })).toBeUndefined()
  await ui.unmount()
})

test('Cancel on a push confirm opened from the band over a picked section returns to that section', async ($, on) => {
  const ui = await openSectionedDecisions($, on, SECTIONED)
  await ui.press({ key: 'sec1' })
  const band = await $.ui.mount({ ...BAND, surface: 'terminal' })
  await band.press({ key: 'band-push' })
  await ui.rerender?.()
  await ui.press({ key: 'confirm-cancel' })
  expect(await shownMarkdown(ui)).toContain('Second body.')
  expect(await ui.find({ key: 'sec-prev' })).toBeDefined()
  await band.unmount()
  await ui.unmount()
})

test('the decisions hint row is dim plain buttons with visible hotkeys, and a picked section adds list, previous and next to it', async ($, on) => {
  const ui = await openSectionedDecisions($, on, SECTIONED)
  expect(await ui.find({ key: 'sec-list' })).toBeUndefined()
  await ui.press({ key: 'sec1' })
  const hotkeys: Record<string, string> = { 'sec-list': 'i', 'sec-prev': 'h', 'sec-next': 'l', 'dec-open': 'o', 'dec-condense': 'k' }
  for (const key of Object.keys(hotkeys)) {
    const button = await ui.find({ key })
    expect(button.props.plain).toBe(true)
    expect(button.props.hotkey).toBe(hotkeys[key])
  }
  const texts = await ui.findAll({ type: 'Text', text: /^(list|prev section|next section|editor|condense|split)$/ })
  expect(texts.length).toBe(6)
  expect(texts.every((node: any) => node.props.dimColor === true)).toBe(true)
  for (const key of ['dec-back', 'dec-changes', 'dec-copy']) expect((await ui.find({ key })).props.plain).toBeFalsy()
  expect(await ui.find({ key: 'dec-prev' })).toBeUndefined()
  await ui.unmount()
})

test('the Desktop pinned copy of the decisions bar carries no hint keys', async ($, on) => {
  const ui = await openSectionedDecisions($, on, SECTIONED, '', 'desktop', DESKTOP_PANE)
  await ui.press({ key: 'sec1' })
  await ui.unmount()
  const down = await $.ui.mount({ ...DESKTOP_PANE, surface: 'desktop', props: { ...DESKTOP_PANE.props, scroll: { offset: 7, bodyRows: 3 } } })
  expect(await down.find({ key: 'stk-dec-back' })).toBeDefined()
  expect(await down.find({ key: 'stk-dec-changes' })).toBeDefined()
  for (const key of ['stk-dec-open', 'stk-dec-condense', 'stk-dec-split', 'stk-sec-list', 'stk-sec-prev', 'stk-sec-next', 'stk-open', 'stk-refresh']) {
    expect(await down.find({ key })).toBeUndefined()
  }
  await down.unmount()
})

test('a skill reference file with several second level headings opens straight to its text', async ($, on) => {
  stubSkills(on, [], tiktokenAnswer)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  await $.command.run({ command: 'task-docs', args: '' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await ui.input({ key: 'filter', text: 'b-ref' })
  await ui.press({ key: 'f1r0b' })
  expect(await ui.find({ key: 'sec0' })).toBeUndefined()
  expect(await shownMarkdown(ui)).toContain('More text.')
  await ui.unmount()
})

const ANSWER_TEXT = [
  'Here is the flow:',
  '',
  '```mermaid',
  'graph TD; A-->B',
  '```',
  '',
  '$$\\int_0^1 x^2\\,dx = \\frac{1}{3}$$',
  '',
  '![chart](/Users/test/out/chart.jpg)',
  '',
  'The recording is at `/Users/test/out/demo.mp4`.',
].join('\n')

const stubAnswerIo = (on: any, runs: string[][], decodes = false, counts?: { env: number; sleeps: number; gate: Promise<unknown> }) => {
  stubSession(on, [], [], [], ['env.get', 'fs.exists', ...(counts ? ['clock.sleep'] : [])])
  on('env.get', () => {
    if (counts) counts.env += 1
    return { value: '/Users/test' }
  })
  if (counts) {
    on('clock.sleep', async () => {
      counts.sleeps += 1
      await counts.gate
      return { value: undefined }
    })
  }
  on('fs.exists', (_$: any, e: any) => ({ value: String(e.path).startsWith('/Users/test/out/') }))
  on('fs.write', (_$: any, e: any) => {
    runs.push(['write', String(e.path)])
    return { value: undefined }
  })
  on('fs.read', (_$: any, e: any) => ({ value: String(e.path).endsWith('.png') ? { base64: TYPESET_PNG } : '{ "version": "0.0.0" }' }))
  on('config.list', () => ({ value: [] }))
  on('process.run', (_$: any, e: any) => {
    const argv = e.argv || e.command || e
    runs.push(argv)
    if (argv[0] === 'sips' && argv[1] === '-g') return { value: { exitCode: 0, stdout: 'pixelWidth: 800\n  pixelHeight: 400\n', stderr: '' } }
    if (argv[0] === 'sh') return { value: { exitCode: decodes && /^(base64 -d|test )/.test(String(argv[2])) ? 0 : 1, stdout: '', stderr: '' } }
    if (argv[0] === 'typst' || argv[0] === 'sips' || argv[0] === 'ffmpeg' || argv[0] === 'npx') return { value: { exitCode: 0, stdout: '', stderr: '' } }
    return { value: { exitCode: 1, stdout: '', stderr: '' } }
  })
}

const mountAnswer = async ($: any, text: string) => {
  const ui = await $.ui.mount({ plugin: 'syafiqkit', component: 'AssistantMessage', requestId: 'answer-1', surface: 'terminal', viewport: { columns: 100, rows: 40 }, props: { text } })
  for (let tries = 0; tries < 30 && (await ui.findAll({ type: 'Image' })).length < 4; tries += 1) {
    await new Promise((resolve) => setTimeout(resolve, 20))
    await ui.rerender?.()
  }
  return ui
}

test('an answer keeps its text and gains pictures for a diagram, display math, a local image and a video frame', async ($, on) => {
  const runs: string[][] = []
  stubAnswerIo(on, runs)
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  const ui = await mountAnswer($, ANSWER_TEXT)
  expect((await ui.findAll({ type: 'Text', text: /drawn by Claude Code/ })).length).toBe(1)
  expect((await ui.findAll({ type: 'Image' })).length).toBe(4)
  expect(runs.some((run) => run[0] === 'npx')).toBe(true)
  expect(runs.some((run) => run[0] === 'typst' && run[1] === 'compile')).toBe(true)
  expect(runs.some((run) => run[0] === 'sips' && run.includes('/Users/test/out/chart.jpg'))).toBe(true)
  expect(runs.some((run) => run[0] === 'ffmpeg' && run.includes('/Users/test/out/demo.mp4'))).toBe(true)
  const madeFolder = runs.findIndex((run) => run[0] === 'write' && run[1] === '/Users/test/.claude/doc-pane-cache/answers/.keep')
  expect(madeFolder).toBeGreaterThan(-1)
  expect(madeFolder).toBeLessThan(runs.findIndex((run) => run[0] === 'ffmpeg'))
  expect(await ui.find({ key: 'ap-3-open' })).toBeDefined()
  expect(await ui.find({ key: 'ap-2-open' })).toBeDefined()
  await ui.unmount()
})

test('four pictures finishing together wake the transcript once, not once each, and a finished answer scrolled back into view asks the host nothing', async ($, on) => {
  const runs: string[][] = []
  let release: (value?: unknown) => void = () => {}
  const counts = { env: 0, sleeps: 0, gate: new Promise((resolve) => (release = resolve)) }
  stubAnswerIo(on, runs, false, counts)
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  const first = await mountAnswer($, ANSWER_TEXT)
  try {
    expect(counts.sleeps).toBe(1)
  } finally {
    release()
  }
  await settleImages(first, 4)
  expect((await first.findAll({ type: 'Image' })).length).toBe(4)
  await first.unmount()
  const envBefore = counts.env
  const pictureWork = () => runs.filter((run) => run[0] !== 'git').length
  const runsBefore = pictureWork()
  for (let index = 0; index < 5; index += 1) {
    const again = await $.ui.mount({ plugin: 'syafiqkit', component: 'AssistantMessage', requestId: 'answer-again-' + index, surface: 'terminal', viewport: { columns: 100, rows: 40 }, props: { text: ANSWER_TEXT } })
    expect((await again.findAll({ type: 'Image' })).length).toBe(4)
    await again.unmount()
  }
  expect(counts.env).toBe(envBefore)
  expect(pictureWork()).toBe(runsBefore)
})

test('an answer another mod already drew as pictures is left alone', async ($, on) => {
  const runs: string[][] = []
  stubAnswerIo(on, runs)
  on('ui.render', () => ({ type: 'Image', props: { source: { png: TYPESET_PNG }, columns: 10, rows: 2, alt: 'drawn elsewhere' } }))
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  const ui = await $.ui.mount({ plugin: 'syafiqkit', component: 'AssistantMessage', requestId: 'answer-2', surface: 'terminal', viewport: { columns: 100, rows: 40 }, props: { text: ANSWER_TEXT } })
  expect((await ui.findAll({ type: 'Image' })).length).toBe(1)
  expect(runs.some((run) => run[0] === 'ffmpeg' || run[0] === 'npx')).toBe(false)
  await ui.unmount()
})

const readImageCall = (path: string) => ({ tool_use_id: 'r-' + path, tool: 'Read', input: { file_path: path }, isRunning: false, isErrored: false, isInterrupted: false, output: { type: 'image', file: { base64: TYPESET_PNG, type: 'image/png', originalSize: 10 } } })
const readTextCall = { tool_use_id: 'r-text', tool: 'Read', input: { file_path: '/Users/test/out/notes.md' }, isRunning: false, isErrored: false, isInterrupted: false, output: { type: 'text', file: { filePath: '/Users/test/out/notes.md', content: 'hi', numLines: 1, startLine: 1, totalLines: 1 } } }

const settleImages = async (ui: any, want: number) => {
  for (let tries = 0; tries < 30 && (await ui.findAll({ type: 'Image' })).length < want; tries += 1) {
    await new Promise((resolve) => setTimeout(resolve, 20))
    await ui.rerender?.()
  }
}

test('an image Claude reads is drawn under its Read row in the terminal, and not in Desktop', async ($, on) => {
  const runs: string[][] = []
  stubAnswerIo(on, runs, true)
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  const row = await $.ui.mount({ plugin: 'syafiqkit', component: 'ToolUse', requestId: 'read-1', surface: 'terminal', viewport: { columns: 100, rows: 40 }, props: readImageCall('/Users/test/out/shot.png') })
  await settleImages(row, 1)
  expect((await row.findAll({ type: 'Image' })).length).toBe(1)
  expect(await row.find({ key: 'read-img-open-0' })).toBeDefined()
  runs.length = 0
  await row.press({ key: 'read-img-open-0' })
  expect(runs.filter((run) => run[run.length - 1] === '/Users/test/out/shot.png')).toEqual([['cmd', '/c', 'start', '', '/Users/test/out/shot.png']])
  await row.unmount()
  const desktop = await $.ui.mount({ plugin: 'syafiqkit', component: 'ToolUse', requestId: 'read-2', surface: 'desktop', viewport: { columns: 100, rows: 40 }, props: readImageCall('/Users/test/out/shot.png') })
  expect((await desktop.findAll({ type: 'Image' })).length).toBe(0)
  await desktop.unmount()
})

test('a folded group of reads draws only its image reads, and an unfolded group leaves it to the rows', async ($, on) => {
  const runs: string[][] = []
  stubAnswerIo(on, runs, true)
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  const calls = [readImageCall('/Users/test/out/photo.jpg'), readTextCall]
  const folded = await $.ui.mount({ plugin: 'syafiqkit', component: 'ToolGroup', requestId: 'group-1', surface: 'terminal', viewport: { columns: 100, rows: 40 }, props: { calls, isActive: false, isExpanded: false } })
  await settleImages(folded, 1)
  expect((await folded.findAll({ type: 'Image' })).length).toBe(1)
  expect(runs.some((run) => run[0] === 'sh' && String(run[2]).startsWith('base64 -d'))).toBe(true)
  await folded.unmount()
  const open = await $.ui.mount({ plugin: 'syafiqkit', component: 'ToolGroup', requestId: 'group-2', surface: 'terminal', viewport: { columns: 100, rows: 40 }, props: { calls, isActive: false, isExpanded: true } })
  await new Promise((resolve) => setTimeout(resolve, 60))
  await open.rerender?.()
  expect((await open.findAll({ type: 'Image' })).length).toBe(0)
  await open.unmount()
})

test('a path read again after it changed gets a fresh picture', async ($, on) => {
  const runs: string[][] = []
  const stored: Record<string, unknown> = {}
  stubAnswerIo(on, runs, true)
  stubRender(on)
  on('store.get', (_$: any, e: any) => ({ value: stored[e.key] }))
  on('store.set', (_$: any, e: any) => {
    stored[e.key] = e.value
    return { value: undefined }
  })
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  const first = readImageCall('/Users/test/out/shot.png')
  const second = { ...first, tool_use_id: 'r-again', output: { type: 'image', file: { ...first.output.file, originalSize: 99 } } }
  const snapshots = () => runs.filter((run) => run[0] === 'sh' && String(run[2]).startsWith('base64 -d')).length
  const one = await $.ui.mount({ plugin: 'syafiqkit', component: 'ToolUse', requestId: 'read-a', surface: 'terminal', viewport: { columns: 100, rows: 40 }, props: first })
  await settleImages(one, 1)
  expect(snapshots()).toBe(1)
  const two = await $.ui.mount({ plugin: 'syafiqkit', component: 'ToolUse', requestId: 'read-b', surface: 'terminal', viewport: { columns: 100, rows: 40 }, props: second })
  await settleImages(two, 1)
  expect((await two.findAll({ type: 'Image' })).length).toBe(1)
  expect(snapshots()).toBe(2)
  await one.unmount()
  await two.unmount()
})

test('a read image is drawn from the bytes Claude read, so it still shows after the file is deleted', async ($, on) => {
  const runs: string[][] = []
  stubAnswerIo(on, runs, true)
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  const row = await $.ui.mount({ plugin: 'syafiqkit', component: 'ToolUse', requestId: 'read-gone', surface: 'terminal', viewport: { columns: 100, rows: 40 }, props: readImageCall('/Users/test/gone/shot.png') })
  await settleImages(row, 1)
  expect((await row.findAll({ type: 'Image' })).length).toBe(1)
  expect(runs.some((run) => run[0] === 'write' && run[1].endsWith('.b64'))).toBe(true)
  expect(runs.some((run) => run[0] === 'sips' && run[1] === '-s')).toBe(false)
  await row.unmount()
})

test('only finished image reads draw: PDF, page images, text, running, errored and interrupted reads draw nothing', async ($, on) => {
  const runs: string[][] = []
  stubAnswerIo(on, runs, true)
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  const base = readImageCall('/Users/test/out/shot.png')
  const cases = [
    { ...base, output: { type: 'pdf', file: { filePath: '/Users/test/out/a.pdf', base64: TYPESET_PNG, originalSize: 10 } } },
    { ...base, output: { type: 'parts', file: { filePath: '/Users/test/out/a.pdf', originalSize: 10, count: 2, outputDir: '/Users/test/out/pages' } } },
    readTextCall,
    { ...base, isRunning: true, output: undefined },
    { ...base, isErrored: true },
    { ...base, isInterrupted: true },
  ]
  for (const [index, props] of cases.entries()) {
    const row = await $.ui.mount({ plugin: 'syafiqkit', component: 'ToolUse', requestId: 'none-' + index, surface: 'terminal', viewport: { columns: 100, rows: 40 }, props })
    await new Promise((resolve) => setTimeout(resolve, 30))
    await row.rerender?.()
    expect((await row.findAll({ type: 'Image' })).length).toBe(0)
    await row.unmount()
  }
  expect(runs.some((run) => (run[0] === 'sh' && String(run[2]).startsWith('base64 -d')) || (run[0] === 'sips' && run[1] === '-s'))).toBe(false)
})

test('a JPEG Claude read is decoded from its bytes, converted to PNG and moved into place, with no temporary file trusted', async ($, on) => {
  const runs: string[][] = []
  stubAnswerIo(on, runs, true)
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  const call = readImageCall('/Users/test/out/photo.jpg')
  const props = { ...call, output: { type: 'image', file: { ...call.output.file, type: 'image/jpeg' } } }
  const row = await $.ui.mount({ plugin: 'syafiqkit', component: 'ToolUse', requestId: 'jpeg-bytes', surface: 'terminal', viewport: { columns: 100, rows: 40 }, props })
  await settleImages(row, 1)
  const image = (await row.findAll({ type: 'Image' }))[0]
  expect(image.props.source.file).toMatch(/\/answers\/[0-9a-f]+\.png$/)
  const sips = runs.find((run) => run[0] === 'sips' && run[1] === '-s')
  expect(sips?.[4]).toMatch(/\.src$/)
  expect(sips?.[6]).toMatch(/\.tmp\.png$/)
  expect(runs.some((run) => run[0] === 'sh' && String(run[2]).startsWith('test ') && run[7] === 'yes')).toBe(true)
  await row.unmount()
})

test('Cancel on a push confirm opened while reading a doc returns to that doc', async ($, on) => {
  const sent: string[] = []
  await stubTaskDoc($, on, sent, 'quote', 2000, [fileEntry('small.md', 9_000)], '# T\n- [ ] one')
  await $.command.run({ command: 'task-docs', args: '' })
  const pane = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await pane.press({ key: 'r0b' })
  expect(await pane.find({ key: 'refresh' })).toBeDefined()
  const band = await $.ui.mount({ ...BAND, surface: 'terminal' })
  await band.press({ key: 'band-push' })
  await pane.rerender?.()
  await pane.press({ key: 'confirm-cancel' })
  expect(await pane.find({ key: 'confirm-send' })).toBeUndefined()
  expect(await pane.find({ key: 'refresh' })).toBeDefined()
  expect(sent.length).toBe(0)
  await band.unmount()
  await pane.unmount()
})

test('Cancel on a push confirm opened from the band with the pane closed closes the pane again', async ($, on) => {
  const sent: string[] = []
  const closed: string[] = []
  stubSession(on, sent, [], [], ['ui.close'])
  on('ui.close', (_$: any, e: any) => {
    closed.push(e.id)
    return { value: undefined }
  })
  stubRender(on)
  const band = await $.ui.mount({ ...BAND, surface: 'terminal' })
  await band.press({ key: 'band-push' })
  const pane = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await pane.find({ key: 'confirm-cancel' })).toBeDefined()
  await pane.press({ key: 'confirm-cancel' })
  expect(closed).toEqual(['doc-pane'])
  expect(sent.length).toBe(0)
  await pane.unmount()
  await band.unmount()
})

test('Cancel on a push confirm opened from the band over the changes view returns to that changes view', async ($, on) => {
  const runs: string[][] = []
  const ui = await openChangesPane($, on, runs, PANE)
  expect(await ui.find({ key: 'staged-toggle' })).toBeDefined()
  const band = await $.ui.mount({ ...BAND, surface: 'terminal' })
  await band.press({ key: 'band-push' })
  await ui.rerender?.()
  expect(await ui.find({ key: 'confirm-cancel' })).toBeDefined()
  await ui.press({ key: 'confirm-cancel' })
  expect(await ui.find({ key: 'confirm-send' })).toBeUndefined()
  expect(await ui.find({ key: 'staged-toggle' })).toBeDefined()
  await band.unmount()
  await ui.unmount()
})

test('a read image whose bytes fail to decode draws nothing and never falls back to the file on disk', async ($, on) => {
  const runs: string[][] = []
  stubAnswerIo(on, runs)
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  const row = await $.ui.mount({ plugin: 'syafiqkit', component: 'ToolUse', requestId: 'bad-bytes', surface: 'terminal', viewport: { columns: 100, rows: 40 }, props: readImageCall('/Users/test/out/shot.png') })
  await new Promise((resolve) => setTimeout(resolve, 60))
  await row.rerender?.()
  expect((await row.findAll({ type: 'Image' })).length).toBe(0)
  expect(runs.some((run) => run[0] === 'sh' && String(run[2]).startsWith('base64 -d'))).toBe(true)
  expect(runs.some((run) => run[0] === 'sips' && run[1] === '-s')).toBe(false)
  await row.unmount()
})

test('format names in prose and paths to missing files get no picture and no Open button', async ($, on) => {
  const runs: string[][] = []
  stubAnswerIo(on, runs)
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  const text = 'Video paths: `.mp4`, `.mov`, `.webm` and similar get a preview. Also see /Users/test/gone/clip.mp4 and ![x](.png).'
  const ui = await $.ui.mount({ plugin: 'syafiqkit', component: 'AssistantMessage', requestId: 'answer-3', surface: 'terminal', viewport: { columns: 100, rows: 40 }, props: { text } })
  await new Promise((resolve) => setTimeout(resolve, 60))
  await ui.rerender?.()
  expect(runs.some((run) => run[0] === 'ffmpeg')).toBe(false)
  expect((await ui.findAll({ type: 'Button' })).length).toBe(0)
  expect((await ui.findAll({ type: 'Image' })).length).toBe(0)
  await ui.unmount()
})

const composeBase = { sections: [{ id: 'intro', text: 'You are Claude.', scope: 'shared' }] }

test('Claude is told about answer pictures in terminal sessions only, and an off switch saved by an older version no longer hides them', async ($, on) => {
  const runs: string[][] = []
  const stored: Record<string, unknown> = { answerPicturesOff: true }
  stubAnswerIo(on, runs)
  stubRender(on)
  on('store.get', (_$: any, e: any) => ({ value: stored[e.key] }))
  on('store.set', (_$: any, e: any) => {
    stored[e.key] = e.value
    return { value: undefined }
  })
  on('prompt.compose', () => composeBase)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  const ids = async (surfaces: string[]) => ((await $.prompt.compose({ surfaces, model: 'claude-test', promptModel: 'claude-test', tools: [], outputStyle: null, traits: [] })).sections as any[]).map((section) => section.id)
  expect(await ids(['terminal'])).toContain('syafiqkit:answer-pictures')
  expect(await ids(['desktop'])).not.toContain('syafiqkit:answer-pictures')
  const answer = await mountAnswer($, ANSWER_TEXT)
  expect((await answer.findAll({ type: 'Image' })).length).toBe(4)
  await answer.unmount()
})

test('rendered doc pages are sized to a narrow pane, not a default width', async ($, on) => {
  const runs: string[][] = []
  const ui = await openTypesetDoc($, on, runs, true, 40)
  const compile = runs.find((run) => run[1] === 'compile')
  expect(compile).toContain('width=' + 36 * 7)
  const images = await ui.findAll({ type: 'Image' })
  expect(images.length).toBeGreaterThan(0)
  expect(images.every((image: any) => image.props.columns <= 38)).toBe(true)
  await ui.unmount()
})

test('$$ written inside inline code is not drawn as math, while a video path in backticks still is', async ($, on) => {
  const runs: string[][] = []
  stubAnswerIo(on, runs)
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  const text = 'The `$$` blocks need Typst, so a `$$` equation without it stays text. The clip is at `/Users/test/out/demo.mp4`.'
  const ui = await $.ui.mount({ plugin: 'syafiqkit', component: 'AssistantMessage', requestId: 'answer-5', surface: 'terminal', viewport: { columns: 100, rows: 40 }, props: { text } })
  await new Promise((resolve) => setTimeout(resolve, 60))
  await ui.rerender?.()
  expect(runs.some((run) => run[0] === 'typst' && run[1] === 'compile')).toBe(false)
  expect(runs.some((run) => run[0] === 'ffmpeg' && run.includes('/Users/test/out/demo.mp4'))).toBe(true)
  await ui.unmount()
})

test('terminal docs list rows keep their figure, bar and age columns whole, drop the status emoji, and always offer Top as u (a button that came and went with the scroll made the pane snap back to the top) instead of a float', async ($, on) => {
  stubSession(on, [], [], [], ['fs.list'])
  stubTree(on, {
    '/work/tasks': [{ name: 'delivery', kind: 'directory', size: 0, mtimeMs: 999_000, isLink: false }],
    '/work/tasks/delivery': [{ name: 'current.md', kind: 'file', size: 9_000, mtimeMs: 999_000, isLink: false }],
  })
  on('fs.read', () => ({ value: '<!--\nStatus: 🔨 Building the client storefront and the back office\n-->\n# T\n' + '\n'.repeat(290) }))
  stubRender(on)
  await $.command.run({ command: 'task-docs', args: '' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  const figure = await ui.findAll({ type: 'Text', text: /\d+\/300/ })
  expect(figure.length).toBeGreaterThan(0)
  const cells = (await ui.findAll({ type: 'Box' })).filter((node: any) => /^d\d+[abgw]c$/.test(String(node.props.key ?? node.key ?? '')))
  expect(cells.length).toBe(4)
  cells.forEach((node: any) => {
    expect(node.props.flexShrink).toBe(0)
    expect(node.props.width).toBeGreaterThan(0)
  })
  expect((await ui.findAll({ type: 'Text', text: /🔨/ })).length).toBe(0)
  expect((await ui.findAll({ type: 'Text', text: /Building/ })).length).toBeGreaterThan(0)
  expect(await ui.find({ key: 'list-top-u' })).toBeDefined()
  await ui.unmount()
  const down = await $.ui.mount({ ...PANE, surface: 'terminal', props: { ...PANE.props, scroll: { offset: 10, bodyRows: 3 } } })
  expect(await down.find({ key: 'list-top-u' })).toBeDefined()
  expect(await down.find({ key: 'pane-top' })).toBeUndefined()
  await down.unmount()
})

test('terminal docs list marks every task doc by its status, puts blocked docs first in a folder, folds the folder into recent names, and gives project docs a plain line count with no bar', async ($, on) => {
  stubSession(on, [], [], [], ['fs.list'])
  const doc = (name: string, mtimeMs: number) => ({ name, entry: { name: 'current.md', kind: 'file', size: 60, mtimeMs, isLink: false } })
  const list = [doc('alpha', 1_000), doc('beta', 2_000), doc('gamma', 3_000), doc('delta', 4_000), doc('eps', 5_000), doc('zeta', 6_000), doc('omega', 7_000)]
  const tree: Record<string, any[]> = {
    '/work/tasks': [dirEntry('crp45')],
    '/work/tasks/crp45': list.map((item) => dirEntry(item.name)),
    '/work/docs': [fileEntry('ARCHITECTURE.md', 9_000)],
  }
  list.forEach((item) => (tree['/work/tasks/crp45/' + item.name] = [item.entry]))
  stubTree(on, tree)
  on('fs.read', (_$: any, e: any) => {
    if (String(e.path).endsWith('ARCHITECTURE.md')) return { value: '# A\n' + 'x\n'.repeat(419) }
    const status = e.path.includes('/alpha/') ? '❌ Blocked on the client' : e.path.includes('/beta/') ? '✅ Done' : '🔨 Building'
    return { value: '<!--\nStatus: ' + status + '\n-->\n# T\n' }
  })
  stubRender(on)
  await $.command.run({ command: 'task-docs', args: '' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect((await ui.findAll({ type: 'Text', text: /^✗$/ })).length).toBeGreaterThan(0)
  expect((await ui.findAll({ type: 'Text', text: /^✓$/ })).length).toBeGreaterThan(0)
  const folderNames = (await ui.findAll({ type: 'Button', text: /^  (alpha|beta|gamma)/ })).map((node: any) => String(node.props.label).trim())
  expect(folderNames[0]).toBe('alpha')
  expect(folderNames[folderNames.length - 1]).toBe('beta')
  expect((await ui.findAll({ type: 'Button', text: /^crp45\/omega/ })).length).toBe(1)
  expect((await ui.findAll({ type: 'Text', text: /^ *420 ln$/ })).length).toBe(1)
  expect((await ui.findAll({ type: 'Text', text: /420\/300/ })).length).toBe(0)
  await ui.unmount()
})

const taskTree = (folders: { name: string; size: number; mtimeMs: number }[]) => {
  const tree: Record<string, any[]> = { '/work/tasks': folders.map((folder) => dirEntry(folder.name)) }
  folders.forEach((folder) => (tree['/work/tasks/' + folder.name] = [{ name: 'current.md', kind: 'file', size: folder.size, mtimeMs: folder.mtimeMs, isLink: false }]))
  return tree
}

test('the docs pane opens before any doc is read, reads each task doc once, and a reopen of unchanged docs reads none', async ($, on) => {
  const opened: string[] = []
  const reads: { path: string; openedBefore: number }[] = []
  stubSession(on, [], opened, [], ['fs.list'])
  stubTree(on, taskTree([{ name: 'speed-big', size: 9_000, mtimeMs: 1_000 }, { name: 'speed-small', size: 60, mtimeMs: 1_000 }]))
  on('fs.read', (_$: any, e: any) => {
    if (String(e.path).startsWith('/work/tasks/')) reads.push({ path: e.path, openedBefore: opened.length })
    return { value: '<!--\nStatus: 🔨 Building\n-->\n# T\n' + 'x\n'.repeat(400) }
  })
  stubRender(on)
  await $.command.run({ command: 'task-docs', args: '' })
  expect(reads.length).toBe(2)
  expect(reads.every((read) => read.openedBefore === 1)).toBe(true)
  expect(new Set(reads.map((read) => read.path)).size).toBe(2)
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect((await ui.findAll({ type: 'Text', text: /Reading \d+ of \d+/ })).length).toBe(0)
  expect((await ui.findAll({ type: 'Text', text: /40\d\/300/ })).length).toBeGreaterThan(0)
  await ui.unmount()
  await $.command.run({ command: 'task-docs', args: '' })
  expect(reads.length).toBe(2)
  const again = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect((await again.findAll({ type: 'Text', text: /40\d\/300/ })).length).toBeGreaterThan(0)
  await again.unmount()
})

test('a task doc changed within two seconds of being cached is read again on reopen, even at the same size', async ($, on) => {
  const reads: string[] = []
  stubSession(on, [], [], [], ['fs.list'])
  stubTree(on, taskTree([{ name: 'racy-doc', size: 60, mtimeMs: 999_500 }]))
  on('fs.read', (_$: any, e: any) => {
    if (String(e.path).startsWith('/work/tasks/')) reads.push(e.path)
    return { value: '<!--\nStatus: ✅ Done\n-->\n# T\n' }
  })
  stubRender(on)
  await $.command.run({ command: 'task-docs', args: '' })
  await $.command.run({ command: 'task-docs', args: '' })
  expect(reads.length).toBe(2)
})

test('the docs list says it is listing, not empty, while the first open is still reading', async ($, on) => {
  stubSession(on, [], [], [], ['fs.list'])
  stubTree(on, taskTree([{ name: 'slow-doc', size: 60, mtimeMs: 1_000 }]))
  let release: () => void = () => {}
  const gate = new Promise<void>((resolve) => (release = resolve))
  on('fs.read', async (_$: any, e: any) => {
    if (String(e.path).startsWith('/work/tasks/')) await gate
    return { value: '<!--\nStatus: ✅ Done\n-->\n# T\n' }
  })
  stubRender(on)
  const running = $.command.run({ command: 'task-docs', args: '' })
  let found = 0
  for (let tries = 0; tries < 20 && !found; tries += 1) {
    await new Promise((resolve) => setTimeout(resolve, 25))
    const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
    found = (await ui.findAll({ type: 'Text', text: /Reading 0 of 1/ })).length
    await ui.unmount()
  }
  release()
  await running
  expect(found).toBeGreaterThan(0)
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect((await ui.findAll({ type: 'Text', text: /Reading \d+ of \d+|Listing docs/ })).length).toBe(0)
  await ui.unmount()
})

test('a second open while the first is still reading takes over, and neither leaves the loading line behind', async ($, on) => {
  const reads: string[] = []
  stubSession(on, [], [], [], ['fs.list'])
  stubTree(on, taskTree(['a', 'b', 'c', 'd', 'e', 'f'].map((letter) => ({ name: 'overlap-' + letter, size: 60, mtimeMs: 999_900 }))))
  let releaseFirst: () => void = () => {}
  let releaseSecond: () => void = () => {}
  const firstGate = new Promise<void>((resolve) => (releaseFirst = resolve))
  const secondGate = new Promise<void>((resolve) => (releaseSecond = resolve))
  on('fs.read', async (_$: any, e: any) => {
    if (String(e.path).startsWith('/work/tasks/')) {
      reads.push(e.path)
      await (reads.length <= 4 ? firstGate : secondGate)
    }
    return { value: '<!--\nStatus: ✅ Done\n-->\n# T\n' }
  })
  stubRender(on)
  const settle = () => new Promise((resolve) => setTimeout(resolve, 50))
  const readsReach = async (count: number) => {
    for (let tries = 0; tries < 60 && reads.length < count; tries += 1) await settle()
  }
  const first = $.command.run({ command: 'task-docs', args: '' })
  await readsReach(4)
  await settle()
  expect(reads.length).toBe(4)
  const second = $.command.run({ command: 'task-docs', args: '' })
  await readsReach(8)
  await settle()
  expect(reads.length).toBe(8)
  releaseFirst()
  await first
  await settle()
  expect(reads.length).toBe(8)
  const mid = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect((await mid.findAll({ type: 'Text', text: /Reading 0 of 6/ })).length).toBeGreaterThan(0)
  await mid.unmount()
  releaseSecond()
  await second
  expect(reads.length).toBe(10)
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect((await ui.findAll({ type: 'Text', text: /Reading \d+ of \d+|Listing docs|Refreshing/ })).length).toBe(0)
  expect((await ui.findAll({ type: 'Text', text: /^✓$/ })).length).toBeGreaterThan(0)
  await ui.unmount()
})

const listFrom = async ($: any, on: any, cwd: string, tree: Record<string, any[]>, surface = 'terminal') => {
  stubSession(on, [], [], [], ['fs.list', 'session.cwd', 'env.get'])
  on('session.cwd', () => ({ value: cwd }))
  on('env.get', (_$: any, e: any) => ({ value: e.name === 'HOME' ? '/Users/test' : '' }))
  stubTree(on, tree)
  on('fs.read', () => ({ value: '# T\n' }))
  stubRender(on)
  await $.command.run({ command: 'task-docs', args: '' })
  return $.ui.mount({ ...PANE, surface })
}
const texts = async (ui: any, re: RegExp) => (await ui.findAll({ type: 'Text', text: re })).length

test('a session in a subfolder lists the task docs of the nearest parent that has tasks/, labelled as the parent', async ($, on) => {
  const ui = await listFrom($, on, '/Users/test/ws/tasks/well/v2', {
    '/Users/test/ws/tasks': [dirEntry('well')],
    '/Users/test/ws/tasks/well': [dirEntry('v2')],
    '/Users/test/ws/tasks/well/v2': [fileEntry('current.md', 60)],
  })
  expect(await texts(ui, /^TASK DOCS · parent: ws \(1\)$/)).toBe(1)
  expect(await texts(ui, /^Session folder: ws\/tasks\/well\/v2$/)).toBe(1)
  expect(await ui.find({ key: 'fold-well' })).toBeDefined()
  expect(await texts(ui, /^parent: ws\b/)).toBeGreaterThan(0)
  await ui.unmount()
})

test('when the session folder and a parent both have tasks/, the nearest comes first and the parent is folded until opened', async ($, on) => {
  const tree = {
    '/Users/test/ws/tasks': [dirEntry('auth')],
    '/Users/test/ws/tasks/auth': [dirEntry('login')],
    '/Users/test/ws/tasks/auth/login': [fileEntry('current.md', 60)],
    '/Users/test/ws/fe/tasks': [dirEntry('auth')],
    '/Users/test/ws/fe/tasks/auth': [dirEntry('login')],
    '/Users/test/ws/fe/tasks/auth/login': [fileEntry('current.md', 60)],
  }
  const ui = await listFrom($, on, '/Users/test/ws/fe', tree)
  expect(await texts(ui, /^TASK DOCS \(1\)$/)).toBe(1)
  expect((await ui.find({ key: 'h-Task docs-1' }))?.props.label).toBe('▸ TASK DOCS · parent: ws (1)')
  expect(await ui.find({ key: 'fold-auth' })).toBeDefined()
  expect(await ui.find({ key: 'fold-r1-auth' })).toBeUndefined()
  await ui.unmount()

  await $.command.run({ command: 'task-docs', args: '' })
  const desktop = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await desktop.find({ key: 'fold-auth' })).toBeDefined()
  expect(await desktop.find({ key: 'fold-r1-auth' })).toBeUndefined()
  await desktop.press({ key: 'h-Task docs-1-t' })
  expect(await desktop.find({ key: 'fold-r1-auth' })).toBeDefined()
  await desktop.unmount()

  await $.command.run({ command: 'task-docs', args: '' })
  const again = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect((await again.find({ key: 'h-Task docs-1' }))?.props.label).toBe('▾ TASK DOCS · parent: ws (1)')
  expect(await again.find({ key: 'fold-r1-auth' })).toBeDefined()
  await again.unmount()
})

test('with no tasks/ in the session folder or above, the list says so instead of dropping the section', async ($, on) => {
  const ui = await listFrom($, on, '/Users/test/ws/fe', { '/Users/test/ws/fe/docs': [fileEntry('PRD.md', 60)] })
  expect(await texts(ui, /^No tasks\/ folder in fe, above it, or up to 4 folders below it\.$/)).toBe(1)
  await ui.unmount()
})

test('the walk stops below home, and Rules and Project docs come from the nearest parent with a label', async ($, on) => {
  const ui = await listFrom($, on, '/Users/test/ws/fe', {
    '/Users/test/tasks': [dirEntry('home')],
    '/Users/test/tasks/home': [fileEntry('current.md', 60)],
    '/Users/test/ws/docs': [fileEntry('PRD.md', 60)],
    '/Users/test/ws/.claude/rules': [fileEntry('style.md', 60)],
  })
  expect(await texts(ui, /^No tasks\/ folder in fe, above it, or up to 4 folders below it\.$/)).toBe(1)
  expect(await texts(ui, /^PROJECT DOCS · parent: ws$/)).toBe(1)
  expect(await texts(ui, /^RULES · parent: ws$/)).toBe(1)
  await ui.unmount()
})

test('two parents with the same folder name stay separate sections, an image-only docs/ falls through to the parent, and Desktop marks parent rows', async ($, on) => {
  const ui = await listFrom($, on, '/Users/test/api/v1/api/src', {
    '/Users/test/api/v1/api/tasks': [dirEntry('near')],
    '/Users/test/api/v1/api/tasks/near': [fileEntry('current.md', 60)],
    '/Users/test/api/tasks': [dirEntry('far')],
    '/Users/test/api/tasks/far': [fileEntry('current.md', 60)],
    '/Users/test/api/v1/api/src/docs': [fileEntry('logo.png', 60)],
    '/Users/test/api/docs': [fileEntry('PRD.md', 60)],
  })
  expect(await texts(ui, /^TASK DOCS · parent: api \(1\)$/)).toBe(1)
  expect((await ui.find({ key: 'h-Task docs-1' }))?.props.label).toBe('▸ TASK DOCS · parent: api (1)')
  expect(await texts(ui, /^PROJECT DOCS · parent: api$/)).toBe(1)
  await ui.unmount()

  await $.command.run({ command: 'task-docs', args: '' })
  const desktop = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect((await desktop.findAll({ type: 'Text', text: /^parent: api$/ })).length).toBeGreaterThan(0)
  await desktop.unmount()
})

test('a workspace with tasks/ only inside its child repos lists each one, the first open and the rest folded, with no session folder line', async ($, on) => {
  const ui = await listFrom($, on, '/Users/test/ws', {
    '/Users/test/ws': [dirEntry('be'), { ...dirEntry('fe'), kind: 'symlink', isLink: true }, dirEntry('node_modules')],
    '/Users/test/ws/be/tasks': [dirEntry('api')],
    '/Users/test/ws/be/tasks/api': [fileEntry('current.md', 60)],
    '/Users/test/ws/fe/tasks': [dirEntry('ui')],
    '/Users/test/ws/fe/tasks/ui': [fileEntry('current.md', 60)],
    '/Users/test/ws/node_modules/tasks': [dirEntry('junk')],
    '/Users/test/ws/node_modules/tasks/junk': [fileEntry('current.md', 60)],
  })
  expect(await texts(ui, /^TASK DOCS · nested: be \(1\)$/)).toBe(1)
  expect((await ui.find({ key: 'h-Task docs-1' }))?.props.label).toBe('▸ TASK DOCS · nested: fe (1)')
  expect(await ui.find({ key: 'h-Task docs-2' })).toBeUndefined()
  expect(await texts(ui, /^Session folder:/)).toBe(0)
  await ui.unmount()
})

test('repos two and three folders down list their own tasks/ as folded groups, and their task docs stay out of Other docs', async ($, on) => {
  const ui = await listFrom($, on, '/Users/test/ws', {
    '/Users/test/ws': [dirEntry('Source Code'), dirEntry('Modernization')],
    '/Users/test/ws/Source Code': [dirEntry('billing-api')],
    '/Users/test/ws/Source Code/billing-api': [dirEntry('tasks'), dirEntry('src')],
    '/Users/test/ws/Source Code/billing-api/tasks': [dirEntry('invoices')],
    '/Users/test/ws/Source Code/billing-api/tasks/invoices': [fileEntry('current.md', 60)],
    '/Users/test/ws/Modernization': [dirEntry('portal')],
    '/Users/test/ws/Modernization/portal': [dirEntry('web')],
    '/Users/test/ws/Modernization/portal/web': [dirEntry('tasks')],
    '/Users/test/ws/Modernization/portal/web/tasks': [dirEntry('auth')],
    '/Users/test/ws/Modernization/portal/web/tasks/auth': [dirEntry('login')],
    '/Users/test/ws/Modernization/portal/web/tasks/auth/login': [fileEntry('current.md', 60)],
  })
  expect(await texts(ui, /^TASK DOCS · nested: Modernization\/portal\/web \(1\)$/)).toBe(1)
  expect((await ui.find({ key: 'h-Task docs-1' }))?.props.label).toBe('▸ TASK DOCS · nested: Source Code/billing-api (1)')
  expect(await ui.find({ key: 'h-Other docs' })).toBeUndefined()
  await ui.unmount()

  await $.command.run({ command: 'task-docs', args: '' })
  const narrow = await $.ui.mount({ ...PANE, surface: 'terminal', props: { ...PANE.props, bodyColumns: 40 } })
  const header = (await narrow.find({ key: 'h-Task docs-1' }))?.props.label
  expect(header.length).toBeLessThanOrEqual(39)
  expect(header).toContain('billing-api')
  expect(await texts(narrow, /^(?=.{1,39}$)TASK DOCS · nested: .*web \(1\)$/)).toBe(1)
  await narrow.unmount()
})

test('the upward walk checks the session folder and 11 above it, no more', async ($, on) => {
  const ui = await listFrom($, on, '/Users/test/a/b/c/d/e/f/g/h/i/j/k/l/m', {
    '/Users/test/a/tasks': [dirEntry('far')],
    '/Users/test/a/tasks/far': [fileEntry('current.md', 60)],
    '/Users/test/a/b/c/d/e/f/g/h/i/j/k/l/m/docs': [fileEntry('PRD.md', 60)],
  })
  expect(await texts(ui, /^No tasks\/ folder in m, above it, or up to 4 folders below it\.$/)).toBe(1)
  await ui.unmount()
})

test('the upward walk still reaches the 11th folder above the session folder', async ($, on) => {
  const ui = await listFrom($, on, '/Users/test/a/b/c/d/e/f/g/h/i/j/k/l/m', {
    '/Users/test/a/b/tasks': [dirEntry('near')],
    '/Users/test/a/b/tasks/near': [fileEntry('current.md', 60)],
  })
  expect(await texts(ui, /^TASK DOCS · parent: b \(1\)$/)).toBe(1)
  expect(await texts(ui, /^Session folder: b\/c\/d\/e\/f\/g\/h\/i\/j\/k\/l\/m$/)).toBe(1)
  await ui.unmount()
})

test('a session in the home folder never looks above it', async ($, on) => {
  const ui = await listFrom($, on, '/Users/test', {
    '/Users/tasks': [dirEntry('x')],
    '/Users/tasks/x': [fileEntry('current.md', 60)],
    '/Users/test': [dirEntry('repo')],
    '/Users/test/repo/tasks': [dirEntry('y')],
    '/Users/test/repo/tasks/y': [fileEntry('current.md', 60)],
    '/Users/test/docs': [fileEntry('PRD.md', 60)],
  })
  expect(await texts(ui, /^No tasks\/ folder in test\.$/)).toBe(1)
  await ui.unmount()
})

test('task doc patterns: * stays in one folder, ** crosses folders, a leading ./ is dropped', () => {
  expect(globToRegExp('Knowledge/projects/*.md').test('Knowledge/projects/s3.md')).toBe(true)
  expect(globToRegExp('Knowledge/projects/*.md').test('Knowledge/projects/s3/shots.md')).toBe(false)
  expect(globToRegExp('**/notes/*.md').test('a/b/notes/x.md')).toBe(true)
  expect(globToRegExp('**/notes/*.md').test('notes/x.md')).toBe(true)
  expect(taskDocPatternsOf('{ "taskDocs": ["./Knowledge/projects/*.md", 3, ""] }')).toEqual(['Knowledge/projects/*.md'])
  expect(taskDocPatternsOf('{ "taskDocs": "plans/*.md" }')).toEqual(['plans/*.md'])
  expect(taskDocPatternsOf('{}')).toEqual([])
})

const settingsTree = (settings: string | null) => {
  const ws = '/Users/test/ws'
  const tree: Record<string, any[]> = {
    [ws]: [dirEntry('.claude'), dirEntry('Knowledge'), dirEntry('Source Code')],
    [ws + '/.claude']: settings === null ? [] : [fileEntry('syafiqkit.json', 60)],
    [ws + '/Knowledge']: [fileEntry('README.md', 900), dirEntry('projects')],
    [ws + '/Knowledge/projects']: [fileEntry('s3-storage.md', 9000), fileEntry('waf.md', 9000), fileEntry('portal.md', 900)],
    [ws + '/Source Code']: [dirEntry('billing-api')],
    [ws + '/Source Code/billing-api']: [dirEntry('tasks')],
    [ws + '/Source Code/billing-api/tasks']: [dirEntry('invoices')],
    [ws + '/Source Code/billing-api/tasks/invoices']: [fileEntry('current.md', 60)],
  }
  return tree
}

const openWithSettings = async ($: any, on: any, settings: string | null, reads: string[] = [], columns = 100) => {
  stubSession(on, [], [], [], ['fs.list', 'session.cwd', 'env.get', 'fs.read'])
  on('session.cwd', () => ({ value: '/Users/test/ws' }))
  on('env.get', (_$: any, e: any) => ({ value: e.name === 'HOME' ? '/Users/test' : '' }))
  stubTree(on, settingsTree(settings))
  on('fs.read', (_$: any, e: any) => {
    reads.push(e.path)
    if (String(e.path).endsWith('/.claude/syafiqkit.json')) return { value: settings ?? '' }
    return { value: '<!--LLM-CONTEXT\nStatus: 🔨 Drafting the deck\n-->\n# T\n' }
  })
  stubRender(on)
  await $.command.run({ command: 'task-docs', args: '' })
  return $.ui.mount({ ...PANE, surface: 'terminal', props: { ...PANE.props, bodyColumns: columns } })
}

test('docs a project setting names are task docs: their own group first, flat stem rows with status, in Changed lately, gone from Other docs (issue #40)', async ($, on) => {
  const reads: string[] = []
  const ui = await openWithSettings($, on, '{ "taskDocs": ["Knowledge/projects/*.md"] }', reads)
  expect((await ui.find({ key: 'h-Task docs' }))?.props.label).toBe('▾ TASK DOCS · Knowledge/projects (3)')
  expect((await ui.find({ key: 'h-Task docs-1' }))?.props.label).toBe('▸ TASK DOCS · nested: Source Code/billing-api (1)')
  expect(await ui.find({ key: 'fold-projects' })).toBeUndefined()
  expect(await texts(ui, /^CHANGED LATELY$/)).toBe(1)
  expect(await texts(ui, /Knowledge\/projects/)).toBeGreaterThan(0)
  expect(await texts(ui, /Drafting the deck/)).toBeGreaterThan(0)
  const labels = (await ui.findAll({ type: 'Button' })).map((node: any) => String(node.props.label || '').trim())
  expect(labels).toContain('s3-storage')
  expect(labels).toContain('portal')
  expect(reads.some((path) => path.endsWith('/Knowledge/projects/waf.md'))).toBe(true)
  expect(reads.some((path) => path.endsWith('/Knowledge/README.md'))).toBe(false)
  expect((await ui.find({ key: 'h-Other docs' }))?.props.label).toBe('▸ OTHER DOCS (1)')
  await ui.press({ key: 'h-Task docs' })
  expect(labels.length).toBeGreaterThan((await ui.findAll({ type: 'Button' })).length)
  await ui.unmount()
})

test('a task doc setting that is not JSON says so, and one that matches nothing says so under TASK DOCS', async ($, on) => {
  const bad = await openWithSettings($, on, '{ taskDocs: ', [], 60)
  expect(await texts(bad, /is not valid JSON/)).toBeGreaterThan(0)
  expect((await bad.find({ key: 'h-Other docs' }))?.props.label).toBe('▸ OTHER DOCS (4)')
  await bad.unmount()
})

const openWithTree = async ($: any, on: any, settings: string, tree: Record<string, any[]>, read: (path: string) => string = () => '# T\n') => {
  stubSession(on, [], [], [], ['fs.list', 'session.cwd', 'env.get', 'fs.read'])
  on('session.cwd', () => ({ value: '/Users/test/ws' }))
  on('env.get', (_$: any, e: any) => ({ value: e.name === 'HOME' ? '/Users/test' : '' }))
  stubTree(on, tree)
  on('fs.read', (_$: any, e: any) => ({ value: String(e.path).endsWith('syafiqkit.json') ? settings : read(String(e.path)) }))
  stubRender(on)
  await $.command.run({ command: 'task-docs', args: '' })
  return $.ui.mount({ ...PANE, surface: 'terminal' })
}
const allText = async (ui: any) => (await ui.findAll({ type: 'Text' })).map((node: any) => [].concat(node.children || []).join('')).join(' ')

test('a task doc pattern that matches nothing says so even when other task docs are listed', async ($, on) => {
  const ui = await openWithTree($, on, '{ "taskDocs": ["plans/*.md"] }', settingsTree('{}'))
  expect(await texts(ui, /^TASK DOCS · nested: Source Code\/billing-api \(1\)$/)).toBe(1)
  expect(await allText(ui)).toContain('No file matches taskDocs in .claude/syafiqkit.json: "plans/*.md"')
  await ui.unmount()
})

test('one mistyped pattern beside a working one is named, and a pattern matching only docs already listed is not', async ($, on) => {
  const ui = await openWithTree($, on, '{ "taskDocs": ["Knowledge/projects/*.md", "plans/*.md", "Source Code/**/current.md"] }', settingsTree('{}'))
  expect(await allText(ui)).toContain('No file matches taskDocs in .claude/syafiqkit.json: "plans/*.md"')
  await ui.unmount()
})

test('a setting with no taskDocs list says what it should hold', async ($, on) => {
  const ui = await openWithTree($, on, '{ "taskDocs": 5 }', settingsTree('{}'))
  expect(await allText(ui)).toContain('has no taskDocs list')
  await ui.unmount()
})

test('a pattern reaching into tasks/ never lists a decisions file or a current.md a second time', async ($, on) => {
  const tree = settingsTree('{}')
  tree['/Users/test/ws'] = [...tree['/Users/test/ws'], dirEntry('tasks')]
  tree['/Users/test/ws/tasks'] = [dirEntry('own')]
  tree['/Users/test/ws/tasks/own'] = [fileEntry('current.md', 60), dirEntry('decisions')]
  tree['/Users/test/ws/tasks/own/decisions'] = [fileEntry('calls.md', 60)]
  const ui = await openWithTree($, on, '{ "taskDocs": ["**/*.md"] }', tree)
  const labels = (await ui.findAll({ type: 'Button' })).map((node: any) => String(node.props.label || '').trim())
  expect(labels.filter((label) => label === 'calls' || label === 'current').length).toBe(0)
  expect(labels.some((label) => /TASK DOCS · tasks/.test(label))).toBe(false)
  await ui.unmount()
})

test('named docs at the session folder root get their own group, never the tasks/ fold, and over-limit docs are counted in its header', async ($, on) => {
  const tree = settingsTree('{}')
  tree['/Users/test/ws'] = [...tree['/Users/test/ws'], dirEntry('tasks'), fileEntry('plan.md', 9000)]
  tree['/Users/test/ws/tasks'] = [dirEntry('own')]
  tree['/Users/test/ws/tasks/own'] = [fileEntry('current.md', 60)]
  const ui = await openWithTree($, on, '{ "taskDocs": ["*.md", "Knowledge/projects/*.md"] }', tree, (path) => (path.endsWith('/s3-storage.md') ? '# T\n' + 'x\n'.repeat(400) : '# T\n'))
  const labels = (await ui.findAll({ type: 'Button' })).map((node: any) => String(node.props.label || ''))
  expect(labels).toContain('▾ TASK DOCS · ws (1)')
  expect(labels).toContain('▾ TASK DOCS · Knowledge/projects (3)  ⚠ 1 over limit')
  expect(await ui.find({ key: 'fold-tasks' })).toBeDefined()
  expect((await ui.findAll({ type: 'Button', text: /^\s*plan\s*$/ })).length + labels.filter((label) => label.trim() === 'plan').length).toBeGreaterThan(0)
  await ui.unmount()
})

test('the Shrink request for a flat named doc condenses it in place and never asks for a current.md split', () => {
  const text = taskDocShrinkRequest({ group: 'Task docs', configured: true, path: '/w/Knowledge/projects/s3.md', lines: 420, decisions: [] })
  expect(text).toContain('condense it in place')
  expect(text).toContain('do not split it into current.md')
  expect(text).not.toContain('router')
  const small = taskDocShrinkRequest({ group: 'Task docs', configured: true, path: '/w/Knowledge/projects/s3.md', decisions: [] })
  expect(small).not.toContain('undefined')
  expect(small).toContain('change nothing and say so')
  expect(refreshRequest({ configured: true, path: '/w/Knowledge/projects/s3.md' })).toContain('never split it into current.md')
  expect(refreshRequest({ path: '/w/tasks/a/current.md' })).toBe('Use the refresh-instructions skill on /w/tasks/a/current.md.')
  expect(taskDocPatternsOf('{ "taskDocs": ["Knowledge\\\\projects\\\\*.md"] }')).toEqual(['Knowledge/projects/*.md'])
})

test('a folder with no task docs and no setting says how to name flat task docs', async ($, on) => {
  const ui = await listFrom($, on, '/Users/test/ws', { '/Users/test/ws': [fileEntry('notes.md', 60)] })
  expect(await allText(ui)).toContain('name them in .claude/syafiqkit.json')
  await ui.unmount()
})

test('at 40 columns the named group header keeps the folder and drops the words over limit', async ($, on) => {
  const tree = settingsTree('{}')
  const ui0 = await openWithTree($, on, '{ "taskDocs": ["Knowledge/projects/*.md"] }', tree, (path) => (path.endsWith('/s3-storage.md') ? '# T\n' + 'x\n'.repeat(400) : '# T\n'))
  await ui0.unmount()
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal', props: { ...PANE.props, bodyColumns: 40 } })
  const label = String((await ui.find({ key: 'h-Task docs' }))?.props.label)
  expect(label).toContain('projects')
  expect(label).toMatch(/⚠ 1$/)
  expect(label.length).toBeLessThanOrEqual(39)
  await ui.unmount()
})

const parentSettingsTree = () => {
  const tree = settingsTree('{}')
  tree['/Users/test/ws/Source Code/billing-api'] = [dirEntry('tasks'), dirEntry('src')]
  return tree
}

const openFromFolder = async ($: any, on: any, cwd: string, tree: Record<string, any[]>, settings: Record<string, string>, reads: string[] = []) => {
  stubSession(on, [], [], [], ['fs.list', 'session.cwd', 'env.get', 'fs.read'])
  on('session.cwd', () => ({ value: cwd }))
  on('env.get', (_$: any, e: any) => ({ value: e.name === 'HOME' ? '/Users/test' : '' }))
  stubTree(on, tree)
  on('fs.read', (_$: any, e: any) => {
    reads.push(String(e.path))
    const path = String(e.path)
    if (path.endsWith('/.claude/syafiqkit.json')) return { value: settings[path] ?? '' }
    return { value: '<!--LLM-CONTEXT\nStatus: 🔨 Drafting the deck\n-->\n# T\n' }
  })
  stubRender(on)
  await $.command.run({ command: 'task-docs', args: '' })
  return $.ui.mount({ ...PANE, surface: 'terminal' })
}

test('task doc pattern prefixes: literal folders are walked straight to, ** searches below them', () => {
  expect(literalPrefixOf('Knowledge/projects/*.md')).toEqual({ prefix: 'Knowledge/projects', depth: 0 })
  expect(literalPrefixOf('*.md')).toEqual({ prefix: '', depth: 0 })
  expect(literalPrefixOf('Knowledge/*/notes/*.md')).toEqual({ prefix: 'Knowledge', depth: 2 })
  expect(literalPrefixOf('Knowledge/**/*.md').prefix).toBe('Knowledge')
  expect(literalPrefixOf('Knowledge/**/*.md').depth).toBeGreaterThan(1)
})

test('a setting in a parent folder lists its task docs from a sub-folder session, after the session own tasks/', async ($, on) => {
  const ws = '/Users/test/ws'
  const reads: string[] = []
  const ui = await openFromFolder($, on, ws + '/Source Code/billing-api', parentSettingsTree(), { [ws + '/.claude/syafiqkit.json']: '{ "taskDocs": ["Knowledge/projects/*.md"] }' }, reads)
  const labels = (await ui.findAll({ type: 'Button' })).map((node: any) => String(node.props.label || ''))
  expect(labels.some((label) => /TASK DOCS · ws\/Knowledge\/projects \(3\)/.test(label))).toBe(true)
  expect(labels.map((label) => label.trim())).toContain('s3-storage')
  expect(labels.map((label) => label.trim())).toContain('invoices')
  const own = labels.findIndex((label) => label.trim() === 'invoices')
  const parent = labels.findIndex((label) => /TASK DOCS · ws\/Knowledge/.test(label))
  expect(own).toBeLessThan(parent)
  expect(reads.some((path) => path.endsWith('/Knowledge/README.md'))).toBe(false)
  expect(await allText(ui)).not.toContain('No file matches')
  await ui.unmount()
})

test('the nearest task doc setting wins, and a note names which file it means', async ($, on) => {
  const ws = '/Users/test/ws'
  const tree = parentSettingsTree()
  tree[ws + '/Source Code/billing-api/.claude'] = [fileEntry('syafiqkit.json', 40)]
  tree[ws + '/Source Code/billing-api'] = [dirEntry('.claude'), dirEntry('tasks')]
  const near = await openFromFolder($, on, ws + '/Source Code/billing-api', tree, {
    [ws + '/.claude/syafiqkit.json']: '{ "taskDocs": ["Knowledge/projects/*.md"] }',
    [ws + '/Source Code/billing-api/.claude/syafiqkit.json']: '{ "taskDocs": ["notes/*.md"] }',
  })
  expect(await allText(near)).toContain('No file matches taskDocs in .claude/syafiqkit.json: "notes/*.md"')
  const labels = (await near.findAll({ type: 'Button' })).map((node: any) => String(node.props.label || ''))
  expect(labels.some((label) => /Knowledge\/projects/.test(label))).toBe(false)
  await near.unmount()
})

test('a parent setting whose pattern matches nothing names the parent file', async ($, on) => {
  const ws = '/Users/test/ws'
  const ui = await openFromFolder($, on, ws + '/Source Code/billing-api', parentSettingsTree(), { [ws + '/.claude/syafiqkit.json']: '{ "taskDocs": ["Knowledge/plans/*.md", "Knowledge/**/*.md"] }' })
  expect(await allText(ui)).toContain('No file matches taskDocs in ws/.claude/syafiqkit.json: "Knowledge/plans/*.md"')
  const labels = (await ui.findAll({ type: 'Button' })).map((node: any) => String(node.props.label || '').trim())
  expect(labels).toContain('README')
  expect(labels).toContain('waf')
  await ui.unmount()
})

test('a parent setting cut at the folder budget says so, and never calls a pattern it did not finish unmatched', async ($, on) => {
  const ws = '/Users/test/ws'
  const tree = parentSettingsTree()
  tree[ws] = [...tree[ws], dirEntry('big')]
  tree[ws + '/big'] = Array.from({ length: 450 }, (_, index) => dirEntry('f' + String(index).padStart(3, '0')))
  const ui = await openFromFolder($, on, ws + '/Source Code/billing-api', tree, { [ws + '/.claude/syafiqkit.json']: '{ "taskDocs": ["big/**/*.md", "Knowledge/projects/*.md"] }' })
  const text = await allText(ui)
  expect(text).toContain('Stopped searching taskDocs in ws/.claude/syafiqkit.json after 400 folders')
  expect(text).not.toContain('Knowledge/projects/*.md"')
  const labels = (await ui.findAll({ type: 'Button' })).map((node: any) => String(node.props.label || '').trim())
  expect(labels).toContain('s3-storage')
  await ui.unmount()
})

test('a pattern stepping out with .. lists nothing outside the workspace and is named', async ($, on) => {
  const ws = '/Users/test/ws'
  const tree = parentSettingsTree()
  tree['/Users/test'] = [fileEntry('secret.md', 40), dirEntry('ws')]
  const ui = await openFromFolder($, on, ws + '/Source Code/billing-api', tree, { [ws + '/.claude/syafiqkit.json']: '{ "taskDocs": ["../*.md"] }' })
  const labels = (await ui.findAll({ type: 'Button' })).map((node: any) => String(node.props.label || '').trim())
  expect(labels).not.toContain('secret')
  expect(await allText(ui)).toContain('No file matches taskDocs in ws/.claude/syafiqkit.json: "../*.md"')
  await ui.unmount()
})

test('invalid JSON in a parent setting names the parent file', async ($, on) => {
  const ws = '/Users/test/ws'
  const ui = await openFromFolder($, on, ws + '/Source Code/billing-api', parentSettingsTree(), { [ws + '/.claude/syafiqkit.json']: '{ taskDocs: ' })
  expect(await allText(ui)).toContain('ws/.claude/syafiqkit.json is not valid JSON')
  await ui.unmount()
})

test('a session inside a folder a parent setting names lists each doc once, as a task doc, not under Other docs', async ($, on) => {
  const ws = '/Users/test/ws'
  const ui = await openFromFolder($, on, ws + '/Knowledge/projects', parentSettingsTree(), { [ws + '/.claude/syafiqkit.json']: '{ "taskDocs": ["Knowledge/projects/*.md"] }' })
  const labels = (await ui.findAll({ type: 'Button' })).map((node: any) => String(node.props.label || '').trim())
  expect(labels.some((label) => /TASK DOCS · ws\/Knowledge\/projects \(3\)/.test(label))).toBe(true)
  expect(labels.filter((label) => label === 's3-storage').length).toBe(1 + (await texts(ui, /^CHANGED LATELY$/)))
  expect(await ui.find({ key: 'h-Other docs' })).toBeUndefined()
  await ui.unmount()
})

test('a task doc setting in the home folder is never read', async ($, on) => {
  const tree = parentSettingsTree()
  tree['/Users/test'] = [dirEntry('.claude'), dirEntry('ws')]
  tree['/Users/test/.claude'] = [fileEntry('syafiqkit.json', 40)]
  tree['/Users/test/ws'] = tree['/Users/test/ws'].filter((entry: any) => entry.name !== '.claude')
  const reads: string[] = []
  const ui = await openFromFolder($, on, '/Users/test/ws/Source Code/billing-api', tree, { '/Users/test/.claude/syafiqkit.json': '{ "taskDocs": ["ws/Knowledge/projects/*.md"] }' }, reads)
  expect(reads.some((path) => path === '/Users/test/.claude/syafiqkit.json')).toBe(false)
  await ui.unmount()
})

const phoneKeys = async (ui: any) => {
  const found: string[] = []
  for (const key of ['back', 'send', 'more', 'changes', 'copy', 'open', 'refresh', 'shrink']) if (await ui.find({ key })) found.push(key)
  return found
}

test('a doc on a 46-column pane shows Back, Read-summary and More, and More reveals the other actions with their hotkeys', async ($, on) => {
  const ui = await openTypesetDoc($, on, [], false, 46, undefined, [], 48)
  expect(await phoneKeys(ui)).toEqual(['back', 'send', 'more'])
  expect(String((await ui.find({ key: 'send' })).props.label)).toBe('Read-summary')
  await ui.press({ key: 'more' })
  expect(await phoneKeys(ui)).toEqual(['back', 'send', 'more', 'changes', 'copy', 'open', 'refresh', 'shrink'])
  expect((await ui.find({ key: 'refresh' })).props.hotkey).toBe('r')
  expect(String((await ui.find({ key: 'more' })).props.label)).toBe('Less')
  await ui.press({ key: 'more' })
  expect(await phoneKeys(ui)).toEqual(['back', 'send', 'more'])
  await ui.unmount()
})

test('a doc on a 100-column pane keeps every action out and has no More', async ($, on) => {
  const ui = await openTypesetDoc($, on, [], false, 100)
  expect(await phoneKeys(ui)).toEqual(['back', 'send', 'changes', 'copy', 'open', 'refresh', 'shrink'])
  await ui.unmount()
})

for (const [columns, placement, separators] of [[46, 'full', 0], [120, undefined, 3]] as const) {
  test('on a ' + columns + '-column terminal the pane asks for placement ' + placement + ' and the band draws ' + separators + ' separators', async ($, on) => {
    const asked: any[] = []
    stubSession(on, [], [], [], ['fs.list', 'ui.open'])
    on('ui.open', (_$: any, e: any) => {
      asked.push(e)
      return { value: { isPlaced: true } }
    })
    stubTree(on, {})
    stubRender(on)
    await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
    const band = await $.ui.mount({ ...BAND, viewport: { columns, rows: 40 }, surface: 'terminal' })
    expect((await band.findAll({ type: 'Text', text: /^ › $/ })).length).toBe(separators)
    await $.command.run({ command: 'task-docs', args: '' })
    expect(asked.map((e) => e.placement)).toEqual([placement])
    await band.unmount()
  })
}

const openPhoneDecision = async ($: any, on: any, bodyColumns: number) => {
  stubSession(on, [], [], [], ['fs.list'])
  const dir = { size: 0, mtimeMs: 999_000, isLink: false }
  stubTree(on, {
    '/work/tasks': [dirEntry('a')],
    '/work/tasks/a': [
      { name: 'current.md', kind: 'file', size: 60, mtimeMs: 999_000, isLink: false },
      { name: 'decisions', kind: 'directory', ...dir },
    ],
    '/work/tasks/a/decisions': [{ name: 'x.md', kind: 'file', size: 46_000, mtimeMs: 999_000, isLink: false }],
  })
  on('fs.read', (_$: any, e: any) => ({ value: String(e.path).endsWith('x.md') ? '# X\nBecause.' : '# T\n- [ ] one' }))
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  await $.command.run({ command: 'task-docs', args: '' })
  const ui = await $.ui.mount({ ...PANE, viewport: { columns: bodyColumns + 2, rows: 40 }, props: { ...PANE.props, bodyColumns }, surface: 'terminal' })
  await ui.press({ key: 'r0b' })
  await ui.press({ key: 'decisions-toggle' })
  await ui.press({ key: 'dec0' })
  return ui
}

test('a decisions file on a 46-column pane keeps its name on the title line, its size warning on its own line, and More closes on Back', async ($, on) => {
  const ui = await openPhoneDecision($, on, 46)
  expect((await ui.findAll({ type: 'Text', text: /^x$/ })).length).toBe(1)
  expect((await ui.findAll({ type: 'Text', text: /· 44\.9 KB · 1 of 1$/ })).length).toBe(1)
  expect((await ui.find({ type: 'Text', text: /^⚠ over 40 KB$/ })).props.wrap).toBe('truncate-end')
  expect(await ui.find({ key: 'dec-changes' })).toBeUndefined()
  await ui.press({ key: 'more' })
  expect(await ui.find({ key: 'dec-changes' })).toBeDefined()
  await ui.press({ key: 'dec-back' })
  expect(await ui.find({ key: 'changes' })).toBeUndefined()
  await ui.unmount()
})

test('a selected item on a 46-column pane leaves the top row short enough for one line', async ($, on) => {
  const ui = await openTypesetDoc($, on, [], false, 46, '# T\n\n- [ ] one\n', [], 48)
  await ui.press({ key: 'o0' })
  const labels: string[] = []
  for (const key of ['back', 'send', 'clear', 'more']) labels.push(String((await ui.find({ key })).props.label))
  expect(labels[1]).toBe('Send 1')
  expect(labels.reduce((sum, label) => sum + label.length + 4, 0) + labels.length - 1).toBeLessThanOrEqual(46)
  await ui.unmount()
})

test('on a phone the doc body is drawn as text with no pictures, and a docked pane on a wide terminal keeps the full row', async ($, on) => {
  const runs: string[][] = []
  const ui = await openTypesetDoc($, on, runs, true, 46, TYPESET_DOC, [], 48)
  expect((await ui.findAll({ type: 'Image' })).length).toBe(0)
  expect((await ui.findAll({ type: 'Markdown' })).length).toBeGreaterThan(0)
  expect(runs.some((argv) => argv[1] === 'compile')).toBe(false)
  await ui.unmount()
  const docked = await $.ui.mount({ ...PANE, viewport: { columns: 120, rows: 40 }, props: { ...PANE.props, bodyColumns: 54 }, surface: 'terminal' })
  expect(await docked.find({ key: 'more' })).toBeUndefined()
  expect(await docked.find({ key: 'changes' })).toBeDefined()
  await docked.unmount()
})

test('answer and Read pictures stay at most 24 rows and 100 columns whatever the screen height, while the doc reader keeps its own size', async () => {
  const bounds = answerPictureBounds({ columns: 190, rows: 50 })
  expect(bounds).toEqual({ columns: 100, rows: 24 })
  for (const rows of [10, 31, 77, undefined]) expect(answerPictureBounds({ columns: 190, rows })).toEqual(bounds)
  expect(answerPictureBounds({ columns: 46, rows: 30 })).toEqual({ columns: 42, rows: 24 })
  expect(answerPictureBounds({ columns: 190, rows: 50 }, true)).toEqual({ columns: 100, rows: 24 })
  const slide = fitImage({ width: 1600, height: 900 }, bounds.columns, bounds.rows)
  expect(slide.columns).toBeLessThanOrEqual(100)
  expect(slide.rows).toBeLessThanOrEqual(24)
  const tall = fitImage({ width: 800, height: 3000 }, bounds.columns, bounds.rows)
  expect(tall.rows).toBe(24)
  expect(fitImage({ width: 1600, height: 900 }, 186).rows).toBeGreaterThan(25)
})

test('a very wide picture is drawn as stacked pieces on a phone and whole on a Mac', () => {
  expect(widePieceCount({ width: 1900, height: 411 })).toBe(3)
  expect(widePieceCount({ width: 1600, height: 900 })).toBe(1)
  const Image = (props: any) => props
  const pieces = [0, 1, 2].map((index) => ({ file: 'piece-' + index, size: { width: Math.min(634, 1900 - index * 634), height: 411 } }))
  const strip = { file: 'whole', size: { width: 1900, height: 411 }, pieces }
  const phone = pictureImages(Image, strip, { key: 'k', ...answerPictureBounds({ columns: 46 }), alt: 'sheet' })
  expect(phone.map((image: any) => image.source.file)).toEqual(['piece-0', 'piece-1', 'piece-2'])
  for (const image of phone) expect(image.rows).toBeGreaterThan(10)
  const mac = pictureImages(Image, strip, { key: 'k', ...answerPictureBounds({ columns: 190 }), alt: 'sheet' })
  expect(mac.map((image: any) => image.source.file)).toEqual(['whole'])
  const slide = pictureImages(Image, { file: 'slide', size: { width: 1600, height: 900 } }, { key: 'k', ...answerPictureBounds({ columns: 46 }), alt: 'slide' })
  expect(slide.map((image: any) => image.source.file)).toEqual(['slide'])
})

const stubMoshi = (on: any, writes: Record<string, string>, runs: string[][]) => {
  stubSession(on, [], [], [], ['env.get', 'fs.exists'])
  on('env.get', () => ({ value: '/Users/test' }))
  on('fs.exists', (_$: any, e: any) => ({ value: ['/Users/test/.local/bin/moshi-hook', '/Users/test/.claude/skills/moshi-visuals/SKILL.md', '/Users/test/.config/syafiqkit/whatsapp/auth/creds.json'].includes(String(e.path)) }))
  on('fs.stat', () => ({ value: { size: 100, mtimeMs: 0, isLink: false, kind: 'file' } }))
  on('fs.read', (_$: any, e: any) => ({ value: { base64: String(e.path).endsWith('.jpg') ? '/9j/AAAA' : 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==' } }))
  on('fs.write', (_$: any, e: any) => {
    writes[String(e.path)] = String(e.content ?? e.text ?? e.data ?? '')
    return { value: undefined }
  })
  on('process.run', (_$: any, e: any) => {
    runs.push(e.argv || e.command || e)
    return { value: { exitCode: 0, stdout: '', stderr: '' } }
  })
}

test('with Moshi installed, show_image writes a phone page under ~/.moshi/visuals and returns its ::moshi-visual line', async ($, on) => {
  const writes: Record<string, string> = {}
  const runs: string[][] = []
  stubMoshi(on, writes, runs)
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  const answer: any = await $.tool.call({ tool: 'mcp__syafiqkit__show_image', paths: ['/tmp/deck "one".png'], caption: 'Passwords <today>' })
  const text = JSON.stringify(answer)
  expect(text).toContain('::moshi-visual{file=\\"/Users/test/.moshi/visuals/deck-one-')
  const page = Object.keys(writes).find((path) => path.startsWith('/Users/test/.moshi/visuals/') && path.endsWith('.html'))
  expect(page).toBeDefined()
  expect(writes[page as string]).toContain('data:image/jpeg;base64,/9j/AAAA')
  expect(writes[page as string]).toContain('Passwords &lt;today&gt;')
  expect(runs.some((run) => run[0] === 'sips' && run.includes('/tmp/deck "one".png'))).toBe(true)
  expect(runs.some((run) => run[0] === 'rm')).toBe(false)
})

test('without Moshi, show_image returns no ::moshi-visual line and the prompt does not mention Moshi', async ($, on) => {
  stubSession(on, [], [])
  on('fs.stat', () => ({ value: { size: 100, mtimeMs: 0, isLink: false, kind: 'file' } }))
  on('fs.read', () => ({ value: { base64: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==' } }))
  on('prompt.compose', () => composeBase)
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  const answer: any = await $.tool.call({ tool: 'mcp__syafiqkit__show_image', paths: ['/tmp/a.png'] })
  expect(JSON.stringify(answer)).not.toContain('moshi-visual')
  const sections = (await $.prompt.compose({ surfaces: ['terminal'], model: 'claude-test', promptModel: 'claude-test', tools: [], outputStyle: null, traits: [] })).sections as any[]
  const pictures = sections.find((section) => section.id === 'syafiqkit:answer-pictures')
  expect(pictures.text).not.toContain('Moshi')
  expect(pictures.text).not.toContain('send_to_self')
})

test('with Moshi installed, the pictures prompt tells Claude to send a ::moshi-visual line for the phone', async ($, on) => {
  stubMoshi(on, {}, [])
  on('prompt.compose', () => composeBase)
  stubRender(on)
  await $.session.start({ surface: 'terminal', isInteractive: true, cwd: '/work' })
  const sections = (await $.prompt.compose({ surfaces: ['terminal'], model: 'claude-test', promptModel: 'claude-test', tools: [], outputStyle: null, traits: [] })).sections as any[]
  const pictures = sections.find((section) => section.id === 'syafiqkit:answer-pictures')
  expect(pictures.text).toContain('::moshi-visual')
  expect(pictures.text).toContain('send_to_self')
  expect(pictures.text).toContain('mermaid-cli')
})
