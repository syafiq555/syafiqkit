import { hostFsExists, hostFsList, hostFsRead, hostFsStat, hostPluginRoot, hostProcessRun, hostSessionCwd } from '../core/api.js'
import {
  MAX_ENTRIES,
  MEASURE_FROM_BYTES,
  META_RACY_SLACK_MS,
  META_READ_LIMIT,
  NESTED_SCAN_DEPTH,
  NESTED_SCAN_FOLDERS,
  NESTED_SCAN_SKIP,
  PYTHON_CANDIDATES,
  RECENT_COUNT,
  TOKEN_COUNT_PY,
  TOKEN_COUNT_RETRY_MS,
  TOKEN_COUNT_TIMEOUT_MS,
} from '../core/constants.js'
import { heaviness, homeOf, isDirectory, isHeavy, isHubText, isInstructionFile, isSkill, outlineOfText, parentOf, statusLineOf, summaryOf } from '../core/format.js'
import { invalidatePane, state } from '../core/state.js'
import { splitFrontmatter } from './markdown.js'

export async function safeList($, dir) {
  try {
    return await hostFsList($, dir)
  } catch {
    return []
  }
}

export async function safeExists($, path) {
  try {
    return await hostFsExists($, path)
  } catch {
    return false
  }
}

export async function findTaskDocs($, root, source = '') {
  const found = []
  const walk = async (dir, depth) => {
    if (depth > 3 || found.length >= MAX_ENTRIES * 3) return
    const entries = await safeList($, dir)
    const doc = entries.find((entry) => entry.name === 'current.md' && entry.kind === 'file')
    if (doc) {
      const folder = entries.find((entry) => entry.name === 'decisions' && isDirectory(entry))
      const files = folder
        ? (await safeList($, dir + '/decisions')).filter((entry) => entry.kind === 'file' && entry.name.endsWith('.md'))
        : []
      const rel = dir.slice(root.length + 1).replace(/^tasks\/?/, '')
      const parts = rel.split('/').filter(Boolean)
      found.push({
        group: 'Task docs',
        ...(source ? { source, root } : {}),
        label: rel || 'tasks',
        name: parts[parts.length - 1] || 'tasks',
        scope: parts.slice(0, -1).join('/'),
        path: dir + '/current.md',
        size: doc.size,
        mtime: doc.mtimeMs,
        decisions: files.map((entry) => ({ name: entry.name, path: dir + '/decisions/' + entry.name, size: entry.size, mtime: entry.mtimeMs })),
      })
    }
    for (const entry of entries) {
      if (isDirectory(entry) && entry.name !== 'decisions') await walk(dir + '/' + entry.name, depth + 1)
    }
  }
  await walk(root + '/tasks', 0)
  return found
}

export function sourceOf(folder, cwd) {
  return folder === cwd ? '' : 'parent: ' + (folder.split('/').pop() || '/')
}

export async function foldersWith($, cwd, home, sub) {
  const found = []
  let dir = cwd
  for (let level = 0; dir && level < 12; level += 1) {
    if (level > 0 && dir === home) break
    if ((await safeList($, dir + '/' + sub)).length) found.push(dir)
    if (!home || dir === home) break
    dir = parentOf(dir)
  }
  return found
}

export async function findAllTaskDocs($, cwd, home) {
  const roots = await foldersWith($, cwd, home, 'tasks')
  const children = cwd === home ? [] : await childrenWith($, cwd, 'tasks')
  const lists = await Promise.all([
    ...roots.map((root) => findTaskDocs($, root, sourceOf(root, cwd))),
    ...children.map((child) => findTaskDocs($, child, 'nested: ' + child.slice(cwd.length + 1))),
  ])
  return lists.flat()
}

export async function findDeepTaskDocs($, cwd, roots) {
  const lists = await Promise.all(roots.map((root) => findTaskDocs($, root, 'nested: ' + root.slice(cwd.length + 1))))
  return lists.flat()
}

export async function childrenWith($, cwd, sub) {
  const folders = (await safeList($, cwd)).filter((entry) => entry.kind !== 'file' && !entry.name.startsWith('.') && !NESTED_SCAN_SKIP.includes(entry.name)).slice(0, NESTED_SCAN_FOLDERS)
  const found = await Promise.all(folders.map(async (entry) => ((await safeList($, cwd + '/' + entry.name + '/' + sub)).length ? cwd + '/' + entry.name : '')))
  return found.filter(Boolean).sort()
}

export async function findNearestMarkdown($, group, cwd, home, sub) {
  for (const folder of await foldersWith($, cwd, home, sub)) {
    const docs = await findMarkdownIn($, group, folder + '/' + sub)
    if (!docs.length) continue
    const source = sourceOf(folder, cwd)
    return docs.map((doc) => (source ? { ...doc, source } : doc))
  }
  return []
}

export function scopeOfInstruction(path, cwd, home) {
  const folder = parentOf(path)
  const base = folder.endsWith('/.claude') ? parentOf(folder) : folder
  if (folder === home + '/.claude') return 'your global'
  if (base === cwd) return folder === base ? 'this project' : 'this project (.claude/)'
  if (base.startsWith(cwd + '/')) return 'nested: ' + base.slice(cwd.length + 1)
  return sourceOf(base, cwd)
}

export function instructionDoc(path, cwd, home) {
  const name = path.split('/').pop()
  const scope = scopeOfInstruction(path, cwd, home)
  return { group: 'CLAUDE.md chain', label: name + ' · ' + scope, name, scope, path }
}

export async function findInstructionFiles($, cwd, home) {
  const found = []
  const names = ['CLAUDE.md', 'CLAUDE.local.md', '.claude/CLAUDE.md']
  let dir = cwd
  for (let level = 0; dir && level < 12; level += 1) {
    for (const name of names) {
      const path = dir + '/' + name
      if (!found.some((doc) => doc.path === path) && (await safeExists($, path))) {
        found.push(instructionDoc(path, cwd, home))
      }
    }
    dir = parentOf(dir)
  }
  const user = home + '/.claude/CLAUDE.md'
  if (!found.some((doc) => doc.path === user) && (await safeExists($, user))) {
    found.push(instructionDoc(user, cwd, home))
  }
  return Promise.all(
    found.map(async (doc) => {
      try {
        const stat = await hostFsStat($, doc.path)
        return { ...doc, size: stat.size, mtime: stat.mtimeMs }
      } catch {
        return doc
      }
    }),
  )
}

export function nestedListName(folder, name) {
  return folder + '/' + (name === 'CLAUDE.local.md' ? ' local' : '')
}

export function isInstructionName(name) {
  return name === 'CLAUDE.md' || name === 'CLAUDE.local.md'
}

export async function scanFolders($, cwd, home) {
  const nested = []
  const others = []
  const taskRoots = []
  const pluginRoot = hostPluginRoot($)
  const listedSkills = pluginRoot ? pluginRoot + '/skills/' : ''
  let visited = 0
  let level = [cwd]
  let cutAtDepth = 0
  for (let depth = 0; depth <= NESTED_SCAN_DEPTH && level.length && !cutAtDepth; depth += 1) {
    const batch = level.slice(0, Math.max(0, NESTED_SCAN_FOLDERS - visited))
    if (batch.length < level.length) cutAtDepth = depth
    visited += batch.length
    const listed = await Promise.all(batch.map(async (dir) => ({ dir, entries: await safeList($, dir) })))
    const next = []
    for (const { dir, entries } of listed) {
      if (entries.some((entry) => entry.kind === 'file' && entry.name === 'pyvenv.cfg')) continue
      if (listedSkills && dir.startsWith(listedSkills) && entries.some((entry) => entry.kind === 'file' && entry.name === 'SKILL.md')) continue
      const relDir = dir === cwd ? '' : dir.slice(cwd.length + 1)
      if (depth >= 2 && entries.some((entry) => entry.name === 'tasks' && isDirectory(entry))) taskRoots.push(dir)
      for (const entry of entries) {
        if (entry.kind !== 'file' || !entry.name.endsWith('.md')) continue
        const path = dir + '/' + entry.name
        const placed = { relDir, size: entry.size, mtime: entry.mtimeMs }
        const shown = relDir ? relDir + '/' + entry.name : entry.name
        if (!isInstructionName(entry.name)) others.push({ group: 'Other docs', label: shown, name: entry.name, scope: 'other', path, listName: shown, ...placed })
        else if (relDir) nested.push({ ...instructionDoc(path, cwd, home), listName: nestedListName(relDir, entry.name), ...placed })
      }
      entries
        .filter((entry) => isDirectory(entry) && !entry.name.startsWith('.') && !NESTED_SCAN_SKIP.includes(entry.name))
        .sort((a, b) => a.name.localeCompare(b.name))
        .forEach((entry) => next.push(dir + '/' + entry.name))
    }
    level = next
  }
  const byPath = (a, b) => a.path.localeCompare(b.path)
  return { nested: nested.sort(byPath), others: others.sort(byPath), taskRoots: taskRoots.sort(), cutAtDepth }
}

export const TASK_DOC_SETTINGS = '.claude/syafiqkit.json'

export function globToRegExp(pattern) {
  let out = ''
  for (let index = 0; index < pattern.length; index += 1) {
    const char = pattern[index]
    if (char === '*' && pattern[index + 1] === '*') {
      index += 1
      if (pattern[index + 1] === '/') {
        index += 1
        out += '(?:.*/)?'
      } else out += '.*'
    } else if (char === '*') out += '[^/]*'
    else if (char === '?') out += '[^/]'
    else out += char.replace(/[.+^${}()|[\]\\]/g, '\\$&')
  }
  return new RegExp('^' + out + '$')
}

export function taskDocPatternsOf(text) {
  const raw = JSON.parse(text)?.taskDocs
  const list = Array.isArray(raw) ? raw : typeof raw === 'string' ? [raw] : []
  return list
    .filter((pattern) => typeof pattern === 'string' && pattern.trim())
    .map((pattern) => pattern.trim().replace(/\\/g, '/').replace(/^\.?\/+/, ''))
}

export async function readTaskDocSettings($, folder, shown = TASK_DOC_SETTINGS) {
  const name = TASK_DOC_SETTINGS.split('/').pop()
  const present = (await safeList($, folder + '/.claude')).some((entry) => entry.kind === 'file' && entry.name === name)
  if (!present) return { patterns: [], note: '', present: false }
  try {
    const patterns = taskDocPatternsOf(String((await hostFsRead($, folder + '/' + TASK_DOC_SETTINGS)) || '').replace(/^\uFEFF/, ''))
    return { patterns, note: patterns.length ? '' : shown + ' has no taskDocs list, e.g. { "taskDocs": ["Knowledge/projects/*.md"] }', present: true }
  } catch {
    return { patterns: [], note: shown + ' is not valid JSON, so its taskDocs are not listed.', present: true }
  }
}

function folderName(folder) {
  return folder.split('/').filter(Boolean).pop() || '/'
}

export function settingsShownFrom(folder, cwd) {
  return folder === cwd ? TASK_DOC_SETTINGS : folderName(folder) + '/' + TASK_DOC_SETTINGS
}

export async function findTaskDocSettings($, cwd, home) {
  let dir = cwd
  for (let level = 0; dir && level < 12; level += 1) {
    if (home && dir === home) break
    const shown = settingsShownFrom(dir, cwd)
    const settings = await readTaskDocSettings($, dir, shown)
    if (settings.present) return { ...settings, folder: dir, shown }
    const up = parentOf(dir)
    if (!up || up === dir) break
    dir = up
  }
  return { patterns: [], note: '', present: false, folder: '', shown: TASK_DOC_SETTINGS }
}

export function literalPrefixOf(pattern) {
  const parts = pattern.split('/').filter(Boolean)
  const literal = []
  for (const part of parts.slice(0, -1)) {
    if (/[*?]/.test(part)) break
    literal.push(part)
  }
  return { prefix: literal.join('/'), depth: parts.some((part) => part.includes('**')) ? NESTED_SCAN_DEPTH : parts.length - literal.length - 1 }
}

export async function globTaskDocFiles($, root, patterns) {
  const found = new Map()
  const budget = { left: NESTED_SCAN_FOLDERS, cut: false }
  const unmatched = []
  const narrowFirst = [...patterns].sort((a, b) => Number(a.includes('**')) - Number(b.includes('**')))
  for (const pattern of narrowFirst) {
    if (pattern.split('/').some((part) => part === '..' || part === '.')) {
      unmatched.push(pattern)
      continue
    }
    const test = globToRegExp(pattern)
    const { prefix, depth } = literalPrefixOf(pattern)
    let level = [prefix]
    let matched = false
    let cutHere = false
    for (let step = 0; step <= depth && level.length; step += 1) {
      if (budget.left < level.length) {
        budget.cut = true
        cutHere = true
        level = level.slice(0, Math.max(0, budget.left))
      }
      budget.left -= level.length
      const listed = await Promise.all(level.map(async (rel) => ({ rel, entries: await safeList($, rel ? root + '/' + rel : root) })))
      const next = []
      for (const { rel, entries } of listed) {
        for (const entry of entries) {
          const label = rel ? rel + '/' + entry.name : entry.name
          if (entry.kind === 'file' && entry.name.endsWith('.md') && !isInstructionName(entry.name) && test.test(label)) {
            matched = true
            if (!found.has(label)) found.set(label, { group: 'Other docs', label, name: entry.name, scope: 'other', path: root + '/' + label, listName: label, relDir: rel, size: entry.size, mtime: entry.mtimeMs })
          } else if (isDirectory(entry) && !entry.name.startsWith('.') && !NESTED_SCAN_SKIP.includes(entry.name)) next.push(label)
        }
      }
      level = next.sort()
    }
    if (!matched && !cutHere) unmatched.push(pattern)
  }
  return { docs: [...found.values()].sort((a, b) => a.path.localeCompare(b.path)), unmatched, cut: budget.cut }
}

export function configuredTaskDocs(others, patterns, cwd, sourcePrefix = '') {
  const tests = patterns.map(globToRegExp)
  return others
    .filter((doc) => tests.some((test) => test.test(doc.label)))
    .map((doc) => {
      const folder = doc.relDir || ''
      const name = doc.name.replace(/\.md$/i, '')
      return {
        group: 'Task docs',
        source: sourcePrefix ? sourcePrefix + (folder ? '/' + folder : '') : folder || folderName(cwd),
        root: (folder ? cwd + '/' + folder : cwd) + '#taskDocs',
        label: name,
        name,
        scope: '',
        path: doc.path,
        size: doc.size,
        mtime: doc.mtime,
        decisions: [],
        configured: true,
      }
    })
}

export function placeTaskDocs(found, configured) {
  const own = found.filter((doc) => !doc.source)
  return [...own, ...configured, ...found.filter((doc) => doc.source)]
}

export function unmatchedPatterns(others, patterns) {
  return patterns.filter((pattern) => {
    const test = globToRegExp(pattern)
    return !others.some((doc) => test.test(doc.label))
  })
}

export function taskDocPaths(docs) {
  return new Set(docs.flatMap((doc) => [doc.path, ...(doc.decisions || []).map((file) => file.path)]))
}

export async function findCompanionFiles($, cwd, home) {
  const folders = [
    { dir: home + '/.claude/.claude-companions/shared', scope: 'companion' },
    { dir: cwd + '/.claude-companions/shared', scope: 'project companion' },
    { dir: home + '/.claude/.claude-companions/local', scope: 'local companion' },
    { dir: cwd + '/.claude-companions/local', scope: 'local project companion' },
  ]
  const lists = await Promise.all(
    folders.map(async ({ dir, scope }) =>
      (await safeList($, dir))
        .filter((entry) => entry.kind === 'file' && entry.name.endsWith('.md'))
        .map((entry) => ({
          group: 'CLAUDE.md chain',
          label: entry.name + ' · ' + scope,
          name: entry.name,
          scope,
          companion: true,
          path: dir + '/' + entry.name,
          size: entry.size,
          mtime: entry.mtimeMs,
        })),
    ),
  )
  return lists.flat()
}

export function uniqueByPath(docs) {
  return docs.filter((doc, index) => docs.findIndex((other) => other.path === doc.path) === index)
}

export async function findMarkdownIn($, group, dir) {
  const entries = await safeList($, dir)
  return entries
    .filter((entry) => entry.kind === 'file' && entry.name.endsWith('.md'))
    .map((entry) => ({
      group,
      label: (group === 'Rules' ? '.claude/rules/' : 'docs/') + entry.name,
      name: entry.name,
      scope: group === 'Rules' ? 'rules' : 'docs',
      path: dir + '/' + entry.name,
      size: entry.size,
      mtime: entry.mtimeMs,
    }))
}

export async function findReferences($, dir) {
  const [plural, singular] = await Promise.all([safeList($, dir + '/references'), safeList($, dir + '/reference')])
  const filesIn = (folder, entries) =>
    entries
      .filter((entry) => entry.kind === 'file' && entry.name.endsWith('.md'))
      .map((entry) => ({ name: entry.name, path: dir + '/' + folder + '/' + entry.name, size: entry.size, mtime: entry.mtimeMs }))
  return [...filesIn('references', plural), ...filesIn('reference', singular)].sort((a, b) => a.name.localeCompare(b.name))
}

export async function findSkills($) {
  const root = hostPluginRoot($)
  if (!root) return []
  const folders = (await safeList($, root + '/skills')).filter((entry) => isDirectory(entry) && !entry.name.startsWith('_'))
  const found = await Promise.all(
    folders.map(async (folder) => {
      const dir = root + '/skills/' + folder.name
      const path = dir + '/SKILL.md'
      try {
        const [stat, references] = await Promise.all([hostFsStat($, path), findReferences($, dir)])
        return { group: 'Skills', label: folder.name, name: folder.name, scope: 'skill', path, size: stat.size, mtime: stat.mtimeMs, references }
      } catch {
        return null
      }
    }),
  )
  return found.filter(Boolean).sort((a, b) => a.name.localeCompare(b.name))
}

export async function discover($) {
  const cwd = await hostSessionCwd($)
  state.cwd = cwd
  const home = (await homeOf($)).replace(/(.)\/+$/, '$1')
  const scan = scanFolders($, cwd, home)
  const settings = cwd === home ? Promise.resolve({ patterns: [], note: '', folder: '', shown: TASK_DOC_SETTINGS }) : findTaskDocSettings($, cwd, home)
  const groups = await Promise.all([
    Promise.all([findAllTaskDocs($, cwd, home), scan.then((found) => findDeepTaskDocs($, cwd, cwd === home ? [] : found.taskRoots))]).then((parts) => parts.flat()),
    Promise.all([findInstructionFiles($, cwd, home), scan.then((found) => found.nested), findCompanionFiles($, cwd, home)]).then(
      (parts) => uniqueByPath(parts.flat()),
    ),
    findNearestMarkdown($, 'Rules', cwd, home, '.claude/rules'),
    findNearestMarkdown($, 'Project docs', cwd, home, 'docs'),
    findSkills($),
  ])
  const found = await scan
  const { patterns, note, folder, shown } = await settings
  const listed = taskDocPaths(groups[0])
  const fromParent = Boolean(folder) && folder !== cwd && patterns.length
  const globbed = fromParent ? await globTaskDocFiles($, folder, patterns) : { docs: found.others, unmatched: unmatchedPatterns(found.others, patterns), cut: false }
  const configured = configuredTaskDocs(globbed.docs.filter((doc) => !listed.has(doc.path)), patterns, fromParent ? folder : cwd, fromParent ? folderName(folder) : '')
  groups[0] = placeTaskDocs(groups[0], configured)
  const unmatched = globbed.unmatched
  const settingsNote = [
    note || (unmatched.length ? 'No file matches taskDocs in ' + shown + ': ' + patterns.filter((pattern) => unmatched.includes(pattern)).map((pattern) => '"' + pattern + '"').join(', ') : ''),
    globbed.cut ? 'Stopped searching taskDocs in ' + shown + ' after ' + NESTED_SCAN_FOLDERS + ' folders, so some docs may be missing. Narrow a "**" pattern.' : '',
  ]
    .filter(Boolean)
    .join('. ')
  const covered = new Set(groups.flat().flatMap((doc) => [doc.path, ...[...(doc.references || []), ...(doc.decisions || [])].map((file) => file.path)]))
  const others = cwd === home ? [] : found.others.filter((doc) => !covered.has(doc.path))
  const docs = [...groups.flat(), ...others]
  docs.from = { cwd, isHome: cwd === home, scanCutAtDepth: found.cutAtDepth, settingsNote }
  return docs
}

export const metaCache = new Map()

export function isTaskDoc(doc) {
  return doc.group === 'Task docs'
}

export function wantsLines(doc) {
  return !isSkill(doc) && ((doc.size || 0) >= MEASURE_FROM_BYTES || isInstructionFile(doc))
}

export function wantsMeta(doc) {
  return doc.group !== 'Other docs' && (isTaskDoc(doc) || isSkill(doc) || wantsLines(doc))
}

export function descriptionChars(text) {
  return splitFrontmatter(text)
    .meta.filter((item) => item.key === 'description' || item.key === 'when_to_use')
    .reduce((sum, item) => sum + item.value.length, 0)
}

export function countLines(text) {
  if (!text) return 0
  return text.split('\n').length - (text.endsWith('\n') ? 1 : 0)
}

export function metaOfText(doc, text) {
  return {
    lines: wantsLines(doc) ? countLines(text) : undefined,
    hub: isTaskDoc(doc) ? isHubText(text) : undefined,
    status: isTaskDoc(doc) ? summaryOf(statusLineOf(text)) : undefined,
    descChars: isSkill(doc) ? descriptionChars(text) : undefined,
    outline: isSkill(doc) ? outlineOfText(text) : undefined,
  }
}

export function applyMeta(doc, meta) {
  if (isSkill(doc)) {
    doc.descChars = meta.descChars
    doc.outline = meta.outline
  }
  if (wantsLines(doc)) doc.lines = meta.lines
  if (isTaskDoc(doc)) {
    doc.hub = meta.hub
    doc.status = meta.status
  }
}

export function cachedMetaOf(doc) {
  const hit = metaCache.get(doc.path)
  if (!hit || typeof doc.mtime !== 'number') return null
  if (hit.mtime !== doc.mtime || hit.size !== doc.size) return null
  return hit.cachedAt - hit.mtime > META_RACY_SLACK_MS ? hit : null
}

export function applyCachedMeta(docs) {
  for (const doc of docs) {
    const hit = cachedMetaOf(doc)
    if (hit) applyMeta(doc, hit)
  }
  for (const file of tokenTargets(docs)) applyTokens(file, cachedTokensOf(file))
}

export async function readMetaOf($, doc, now) {
  try {
    const meta = metaOfText(doc, String((await hostFsRead($, doc.path)) || ''))
    applyMeta(doc, meta)
    if (typeof doc.mtime === 'number') metaCache.set(doc.path, { ...meta, mtime: doc.mtime, size: doc.size, cachedAt: now })
  } catch {
    if (wantsLines(doc)) doc.lines = undefined
    if (isTaskDoc(doc)) doc.status = ''
  }
}

export async function fillDocMeta($, docs, now, isStale, onProgress) {
  const wanted = docs.filter(wantsMeta)
  const toRead = []
  for (const doc of wanted) {
    const hit = cachedMetaOf(doc)
    if (hit) applyMeta(doc, hit)
    else toRead.push(doc)
  }
  const cached = wanted.length - toRead.length
  let done = cached
  onProgress(done, wanted.length)
  let next = 0
  const worker = async () => {
    while (next < toRead.length && !isStale()) {
      const doc = toRead[next]
      next += 1
      await readMetaOf($, doc, now)
      done += 1
      onProgress(done, wanted.length)
    }
  }
  await Promise.all(Array.from({ length: Math.min(META_READ_LIMIT, toRead.length) }, worker))
  return { read: toRead.length, cached }
}

export const tokenCache = new Map()

export function tokenTargets(docs) {
  return docs.filter(isSkill).flatMap((doc) => [doc, ...(doc.references || [])])
}

function cachedTokensOf(file) {
  const hit = tokenCache.get(file.path)
  return hit && hit.mtime === file.mtime && hit.size === file.size ? hit.count : undefined
}

function applyTokens(file, count) {
  if (!count) return
  file.tokens = count.tokens
  file.cutAt = count.cutAt
}

export function parseTokenCounts(stdout) {
  const counts = new Map()
  for (const line of String(stdout || '').split('\n')) {
    const parts = line.split('\t')
    const withCut = parts.length >= 3 && Number.isInteger(Number(parts[parts.length - 2]))
    const [tokens, cutAt] = parts.splice(withCut ? -2 : -1).map(Number)
    const path = parts.join('\t')
    if (path && Number.isInteger(tokens)) counts.set(path, { tokens, cutAt: Number.isInteger(cutAt) && cutAt >= 0 ? cutAt : undefined })
  }
  return counts
}

async function runTokenCounter($, candidate, paths) {
  try {
    const ran = await hostProcessRun($, [candidate, '-c', TOKEN_COUNT_PY], { stdin: paths.join('\n') + '\n', timeoutMs: TOKEN_COUNT_TIMEOUT_MS })
    return ran.exitCode === 0 ? parseTokenCounts(ran.stdout) : null
  } catch {
    return null
  }
}

export function tokenCounterResting(now) {
  return state.tokenCounter === '' && now - state.tokenCounterFailedAt < TOKEN_COUNT_RETRY_MS
}

export async function countTokens($, docs, now, isStale) {
  const files = tokenTargets(docs)
  const missing = []
  for (const file of files) {
    const hit = cachedTokensOf(file)
    if (hit === undefined) missing.push(file)
    else applyTokens(file, hit)
  }
  const cached = files.length - missing.length
  const skipped = { tried: false, counted: 0, cached }
  if (!missing.length || tokenCounterResting(now) || isStale()) return skipped
  const paths = missing.map((file) => file.path)
  const candidates = state.tokenCounter ? [state.tokenCounter] : PYTHON_CANDIDATES
  let counts = null
  const run = { at: now }
  state.tokensCounting = run
  invalidatePane($)
  try {
    for (const candidate of candidates) {
      if (isStale()) return skipped
      counts = await runTokenCounter($, candidate, paths)
      if (counts) {
        state.tokenCounter = candidate
        break
      }
    }
  } finally {
    if (state.tokensCounting === run) state.tokensCounting = null
  }
  if (!counts) {
    state.tokenCounter = ''
    state.tokenCounterFailedAt = now
    return { tried: true, counted: 0, cached }
  }
  for (const file of missing) {
    const count = counts.get(file.path) || null
    applyTokens(file, count)
    tokenCache.set(file.path, { mtime: file.mtime, size: file.size, count })
  }
  return { tried: true, counted: counts.size, cached }
}

export function heavyDocs() {
  return state.docs.filter(isHeavy).sort((a, b) => heaviness(b) - heaviness(a))
}

export function recentDocs() {
  return state.docs
    .filter((doc) => doc.group === 'Task docs' && typeof doc.mtime === 'number')
    .sort((a, b) => b.mtime - a.mtime)
    .slice(0, RECENT_COUNT)
}
