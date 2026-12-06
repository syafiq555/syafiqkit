import { hostEnvGet, hostProcessRun } from './api.js'
import {
  CLAUDE_MD_MAX_BYTES,
  CLAUDE_MD_MAX_LINES,
  DECISION_MAX_BYTES,
  MAX_CHARS,
  NEAR_LIMIT_SHARE,
  OUTLINE_STALE_SLACK_MS,
  RECENT_AGE_DAYS,
  SKILL_BYTES_PER_TOKEN,
  SKILL_DESC_MAX_CHARS,
  SKILL_MAX_TOKENS,
  TASK_DOC_MAX_LINES,
} from './constants.js'

export function parentOf(path) {
  const cut = path.lastIndexOf('/')
  return cut > 0 ? path.slice(0, cut) : ''
}

export function isDirectory(entry) {
  return entry.kind !== 'file' && !entry.isLink && !entry.name.startsWith('.')
}

export function kb(bytes) {
  return (typeof bytes === 'number' ? (bytes / 1024).toFixed(1) + ' KB' : '')
}

export function clip(text, width) {
  return (text.length > width ? text.slice(0, width - 1) + '…' : text)
}

export function clipStart(text, width) {
  return (text.length > width ? '…' + text.slice(text.length - width + 1) : text)
}

export function cellWidth(char) {
  return (/\p{Extended_Pictographic}/u.test(char) ? 2 : 1)
}

export function cellsOf(chars) {
  return chars.reduce((sum, char) => sum + cellWidth(char), 0)
}

export function wrapWords(text, width) {
  const lines = []
  let line = ''
  let used = 0
  const flush = () => {
    if (used) lines.push(line)
    line = ''
    used = 0
  }
  for (const word of text.split(/\s+/).filter(Boolean)) {
    let rest = [...word]
    while (cellsOf(rest) > width) {
      flush()
      let take = 0
      while (cellsOf(rest.slice(0, take + 1)) <= width) take += 1
      lines.push(rest.slice(0, take).join(''))
      rest = rest.slice(take)
    }
    const need = cellsOf(rest)
    if (used && used + 1 + need > width) flush()
    line += (used ? ' ' : '') + rest.join('')
    used += (used ? 1 : 0) + need
  }
  flush()
  return lines.length ? lines : ['']
}

export function clipMiddle(text, width) {
  if (text.length <= width) return text
  const tail = Math.ceil((width - 1) / 2)
  return text.slice(0, width - 1 - tail) + '…' + text.slice(text.length - tail)
}

export function shortName(doc) {
  const name = doc.name || doc.label
  return doc.companion ? name.replace(/^CLAUDE-/, '').replace(/\.md$/, '') : name
}

export function clipPath(text, width) {
  if (text.length <= width) return text
  const suffix = (text.match(/\/( [^/]+)$/) || ['', ''])[1]
  if (suffix && width < suffix.length + 2) return clipMiddle(text, width)
  if (suffix) return clipPath(text.slice(0, -suffix.length), width - suffix.length) + suffix
  const parts = text.split('/')
  const isFile = Boolean(parts[parts.length - 1])
  const lastNamed = isFile ? parts.length - 1 : parts.length - 2
  const keepParent = isFile && lastNamed > 0
  for (let start = 1; start <= lastNamed - (keepParent ? 1 : 0); start += 1) {
    const tail = '…/' + parts.slice(start).join('/')
    if (tail.length <= width) return tail
  }
  const last = parts.slice(lastNamed).join('/')
  const parentRoom = width - 3 - last.length
  if (keepParent && parentRoom >= 5) return (lastNamed > 1 ? '…/' : '') + clipMiddle(parts[lastNamed - 1], parentRoom - (lastNamed > 1 ? 0 : -2)) + '/' + last
  if (keepParent && width - 2 >= last.length) return '…/' + last
  return lastNamed > 0 && width >= 8 ? '…/' + clipMiddle(last, width - 2) : clipMiddle(text, width)
}

export function treePlace(indent) {
  if (indent && typeof indent === 'object') return { depth: indent.depth, name: indent.name }
  return { depth: indent ? 1 : 0, name: '' }
}

export function docLabel(doc, width) {
  return (doc.listName ? clipPath(doc.listName, width) : clipMiddle(shortName(doc), width))
}

export function docAgeOf(now, ms, fullAge) {
  return (fullAge || (typeof ms === 'number' && now - ms < RECENT_AGE_DAYS * 86400000) ? agoOf(now, ms) : '')
}

export function messageOf(error) {
  return String(error && error.message ? error.message : error)
}

export async function homeOf($) {
  let home = ''
  try {
    home = (await hostEnvGet($, 'HOME')) || ''
  } catch {
    home = ''
  }
  if (home) return home
  try {
    return (await hostEnvGet($, 'USERPROFILE')) || ''
  } catch {
    return ''
  }
}

export async function lockDown($, path, mode) {
  try {
    await hostProcessRun($, ['chmod', mode, path])
  } catch {
    return
  }
}

export function agoOf(now, ms) {
  if (typeof ms !== 'number' || !now) return ''
  const minutes = Math.max(0, Math.round((now - ms) / 60000))
  if (minutes < 1) return 'just now'
  if (minutes < 60) return minutes + ' min ago'
  const hours = Math.round(minutes / 60)
  if (hours < 24) return hours + ' h ago'
  const days = Math.round(hours / 24)
  return days === 1 ? 'yesterday' : days + ' d ago'
}

export function statusLineOf(text) {
  const hit = text.match(/^\W*Status\b.*$/im)
  return hit ? hit[0].trim() : ''
}

export function isHubText(text) {
  const hit = text.match(/^\W*Domain\s*:.*$/im)
  return Boolean(hit && /\(\s*hub\s*[:;,)]/i.test(hit[0]))
}

export function summaryOf(line) {
  if (!line) return ''
  const body = line.replace(/^\W*Status\b[:\s*]*/i, '').trim()
  const icon = (body.match(/^(\p{Extended_Pictographic}️?)/u) || [])[1] || '·'
  const rest = body.replace(/^\p{Extended_Pictographic}️?\s*/u, '')
  const head = rest.split(/\s[—–-]\s|\(|,/)[0].trim()
  if (head.length <= 40) return icon + ' ' + head
  const cut = head.slice(0, 40)
  return icon + ' ' + (cut.includes(' ') ? cut.slice(0, cut.lastIndexOf(' ')) : cut) + '…'
}

export function isInstructionFile(doc) {
  return doc.group === 'CLAUDE.md chain'
}

export function isSkill(doc) {
  return Boolean(doc) && doc.group === 'Skills' && doc.scope === 'skill'
}

export function isReference(doc) {
  return Boolean(doc) && doc.scope === 'reference' && Boolean(doc.parent)
}

export function childFilesOf(doc) {
  return (doc && (doc.references || doc.decisions)) || []
}

export function tokenCount(file) {
  return typeof file.tokens === 'number' ? file.tokens : Math.round((file.size || 0) / SKILL_BYTES_PER_TOKEN)
}

export function isTokenCountExact(file) {
  return typeof file.tokens === 'number'
}

export function shortTokens(count) {
  if (count < 1000) return String(count)
  return (count < 10000 ? (count / 1000).toFixed(1) : String(Math.round(count / 1000))) + 'k'
}

export function fileTokens(file) {
  return (isTokenCountExact(file) ? '' : '~') + shortTokens(tokenCount(file)) + ' tokens'
}

export function isSkillOverTokens(doc) {
  return isSkill(doc) && isTokenCountExact(doc) && tokenCount(doc) > SKILL_MAX_TOKENS
}

export function isTokensNear(doc) {
  return isSkill(doc) && tokenCount(doc) >= SKILL_MAX_TOKENS * NEAR_LIMIT_SHARE
}

export function limitShare(doc) {
  return Math.max(tokenCount(doc) / SKILL_MAX_TOKENS, (doc.descChars || 0) / SKILL_DESC_MAX_CHARS)
}

export function isSkillOverDescription(doc) {
  return isSkill(doc) && (doc.descChars || 0) > SKILL_DESC_MAX_CHARS
}

export function isDescriptionNear(doc) {
  return isSkill(doc) && (doc.descChars || 0) >= SKILL_DESC_MAX_CHARS * NEAR_LIMIT_SHARE
}

export function outlineOfText(text) {
  const source = String(text || '')
  const front = source.match(/^\uFEFF?---[ \t]*\r?\n[\s\S]*?\r?\n---[ \t]*(?:\r?\n|$)/)
  const headings = []
  let offset = front ? front[0].length : 0
  let fence = ''
  for (const line of source.slice(offset).split('\n')) {
    const step = fenceStep(line, fence)
    fence = step.fence
    if (!step.isMarker && !fence) {
      const heading = line.match(/^#{1,6}[ \t]+(.+?)\s*(?:\{#[^}]*\})?\s*$/)
      if (heading) headings.push([offset, heading[1]])
    }
    offset += line.length + 1
  }
  return { length: source.length, headings }
}

export function fenceStep(line, fence) {
  const marker = line.match(/^\s{0,3}(`{3,}|~{3,})(.*)$/)
  if (!marker) return { fence, isMarker: false }
  if (!fence) return { fence: marker[1], isMarker: true }
  const closes = marker[1][0] === fence[0] && marker[1].length >= fence.length && !marker[2].trim()
  return { fence: closes ? '' : fence, isMarker: closes }
}

function cutOffsetOf(length, tokens, cutAt) {
  return typeof cutAt === 'number' ? cutAt : Math.floor((length * SKILL_MAX_TOKENS) / tokens)
}

export function cutHeadingOf(outline, tokens, cutAt) {
  if (!outline || !tokens) return ''
  const at = cutOffsetOf(outline.length, tokens, cutAt)
  const before = outline.headings.filter(([offset]) => offset < at)
  return before.length ? before[before.length - 1][1] : ''
}

export function shownOffset(source, rawAt) {
  const front = source.match(/^\uFEFF?---[ \t]*\r?\n[\s\S]*?\r?\n---[ \t]*(?:\r?\n|$)/)
  const firstLine = front ? (front[0].split(/\r?\n/).slice(1).find((line) => line.trim()) || '') : ''
  const start = front && /^[A-Za-z_][\w-]*:/.test(firstLine) ? front[0].length : 0
  let removed = start
  for (const comment of source.slice(start).matchAll(/<!--[\s\S]*?-->\n?/g)) {
    const begins = start + comment.index
    if (begins >= rawAt) break
    if (begins + comment[0].length > rawAt) return begins - removed
    removed += comment[0].length
  }
  return rawAt - removed
}

export function cutLineAt(text, raw, tokens, cutAt) {
  const source = String(raw || '')
  const at = shownOffset(source, cutOffsetOf(source.length, tokens, cutAt))
  if (at > Math.min(text.length, MAX_CHARS)) return -1
  let offset = 0
  let fence = ''
  let lastBreak = -1
  for (const line of text.split('\n')) {
    if (offset > at) break
    const step = fenceStep(line, fence)
    fence = step.fence
    if (!step.isMarker && !fence && !line.trim()) lastBreak = offset
    offset += line.length + 1
  }
  return lastBreak
}

export function withCutLine(text, raw, doc) {
  if (!isSkillOverTokens(doc) || !text.trim()) return text
  const tokens = tokenCount(doc)
  const at = cutLineAt(text, raw, tokens, doc.cutAt)
  if (at < 0) return text
  const note =
    '\n> **Cut line, about here:** after a long chat is compacted, Claude keeps only the first ' +
    SKILL_MAX_TOKENS.toLocaleString('en-US') +
    ' tokens of a skill. This one is ' +
    (tokens - SKILL_MAX_TOKENS).toLocaleString('en-US') +
    ' over, so text from about here to the end can be lost. Move rare branches or long detail into `references/` until it fits.\n'
  return text.slice(0, at) + note + text.slice(at)
}

export function cutNote(doc) {
  const heading = cutHeadingOf(doc.outline, tokenCount(doc), doc.cutAt)
  return heading ? 'cut near "' + heading + '"' : 'cut after compaction'
}

export function shortDescriptionNote(doc) {
  return 'd ' + (doc.descChars || 0) + '/' + SKILL_DESC_MAX_CHARS
}

export function descriptionNote(doc) {
  return 'description ' + (doc.descChars || 0).toLocaleString('en-US') + '/' + SKILL_DESC_MAX_CHARS.toLocaleString('en-US')
}

export function isOversizedDecision(file) {
  return (file.size || 0) > DECISION_MAX_BYTES && !/-outline\.md$/.test(file.name || '')
}

export function oversizedDecisions(doc) {
  return (doc.decisions || []).filter(isOversizedDecision)
}

export function decisionNeedsAction(doc, file) {
  return isOversizedDecision(file) && (!hasOutline(doc, file) || isOutlineStale(doc, file))
}

export function flaggedDecisions(doc) {
  return (doc.decisions || []).filter((file) => decisionNeedsAction(doc, file))
}

export function decisionSizeNote(doc, file) {
  if (!isOversizedDecision(file)) return ''
  if (!hasOutline(doc, file)) return 'over 40 KB'
  return isOutlineStale(doc, file) ? 'over 40 KB, outline stale: Shrink regenerates it' : 'kept whole, outline current'
}

export function isHeavy(doc) {
  if (isSkill(doc)) return isSkillOverTokens(doc) || isSkillOverDescription(doc)
  if (doc.group === 'Task docs' && flaggedDecisions(doc).length) return true
  if (typeof doc.lines !== 'number') return false
  if (isInstructionFile(doc)) return doc.lines > CLAUDE_MD_MAX_LINES || (doc.size || 0) > CLAUDE_MD_MAX_BYTES
  return doc.group === 'Task docs' && doc.lines > TASK_DOC_MAX_LINES
}

export function outlineName(file) {
  return file.name.replace(/\.md$/, '') + '-outline.md'
}
function outlineOf(doc, file) {
  return (doc.decisions || []).find((other) => other.name === outlineName(file))
}
export function hasOutline(doc, file) {
  return Boolean(outlineOf(doc, file))
}
export function isOutlineStale(doc, file) {
  const outline = outlineOf(doc, file)
  if (!outline || typeof outline.mtime !== 'number' || typeof file.mtime !== 'number') return false
  return file.mtime - outline.mtime > OUTLINE_STALE_SLACK_MS
}
export function heavyNote(doc) {
  const big = flaggedDecisions(doc).sort((a, b) => (b.size || 0) - (a.size || 0))
  const staleOutlines = big.filter((file) => hasOutline(doc, file)).length
  const parts = []
  if (isSkillOverTokens(doc)) parts.push(cutNote(doc))
  if (isSkillOverDescription(doc)) parts.push(descriptionNote(doc) + ', cut in list')
  if (big.length) parts.push(big.length > 1 ? big.length + ' decisions, max ' + kb(big[0].size) : 'decisions ' + kb(big[0].size))
  if (staleOutlines) parts.push(big.length > 1 ? staleOutlines + ' outline stale' : 'outline stale')
  if (typeof doc.lines === 'number' && doc.group === 'Task docs' && doc.lines > TASK_DOC_MAX_LINES) parts.push(doc.lines + ' lines')
  if (!parts.length) parts.push(isInstructionFile(doc) && doc.lines <= CLAUDE_MD_MAX_LINES ? kb(doc.size) : doc.lines + ' lines')
  return '⚠ ' + parts.join(' · ')
}

export function heaviness(doc) {
  if (isSkill(doc)) return tokenCount(doc) * SKILL_BYTES_PER_TOKEN
  return isInstructionFile(doc)
    ? doc.size || 0
    : flaggedDecisions(doc).reduce((sum, file) => sum + (file.size || 0), 0) + (doc.lines || 0)
}

export function refreshRequest(doc) {
  return 'Use the refresh-instructions skill on ' + doc.path + '.' + (doc.configured ? ' This project keeps one file per task doc (named in .claude/syafiqkit.json taskDocs), so keep it one file: never split it into current.md and decisions/.' : '')
}

export function haikuRequest(skill, path, ask) {
  return 'Use the haiku skill to run the ' +
  skill +
  ' skill on ' +
  path +
  ask +
  ' Then verify the result, and restore any fact, figure or quote the agent dropped or changed the meaning of, rather than reverting its work.'
}

export function decisionLabel(file) {
  return 'decisions/' + file.name + ' (' + kb(file.size) + ')'
}

export function decisionFileRequest(doc, file, verb, ask) {
  return haikuRequest(
    'condense-task-doc',
    file.path,
    ' to ' +
      verb +
      ' ' +
      decisionLabel(file) +
      ask +
      ' Only this file is in scope: leave its index ' +
      doc.path +
      ' and the other decisions files alone, except routing rows and links that must change.',
  )
}

export function splitRequest(doc, file) {
  return decisionFileRequest(
    doc,
    file,
    'split',
    ' by topic into smaller decisions files. First grep the repo for the file name in scripts, builds and CI, and read the index for "one file" or "one commit per version": if anything reads it at that path, do not split it, and generate a section outline beside it instead: with the generator the index names if it names one, otherwise condense-task-doc\'s scripts/doc_outline.py (its source-capture rule). Otherwise move the text word for word and count its headings and table rows before and after, make current.md the router that says which file holds what, and repoint every link to the old file.',
  )
}

export function condenseFileRequest(doc, file) {
  return decisionFileRequest(
    doc,
    file,
    'condense',
    ' in place. Remove superseded and repeated text, and keep every decision, figure, name and quoted line. If the file is the only copy of an outside source (a spec, a transcript, client notes), do not cut it: only remove repeats, and split it if it is over 40 KB, unless a script or version diff reads it as one file (grep the repo for the file name in scripts, builds and CI first; if anything reads it, keep it whole with a generated outline, condense-task-doc\'s scripts/doc_outline.py). If it is still over 40 KB afterwards, say so.',
  )
}

export function flatTaskDocShrinkRequest(doc) {
  return (
    'Use the condense-task-doc skill on ' +
    doc.path +
    '. ' +
    (typeof doc.lines === 'number' && doc.lines > TASK_DOC_MAX_LINES
      ? 'It is ' + doc.lines + ' lines (limit ' + TASK_DOC_MAX_LINES + '). '
      : 'Count its lines first (limit ' + TASK_DOC_MAX_LINES + '); if it is within the limit, change nothing and say so. ') +
    'This project keeps one file per task doc (named in .claude/syafiqkit.json taskDocs), so condense it in place and do not split it into current.md and decisions/. Keep every decision, figure, name and quote. If it is still over the limit afterwards, say so. Verify the result before reporting.'
  )
}

export function taskDocShrinkRequest(doc) {
  if (doc.configured) return flatTaskDocShrinkRequest(doc)
  const sizes = []
  if (typeof doc.lines === 'number' && doc.lines > TASK_DOC_MAX_LINES) sizes.push('current.md is ' + doc.lines + ' lines (index limit 300)')
  const big = oversizedDecisions(doc)
  const open = big.filter((file) => !hasOutline(doc, file))
  const kept = big.filter((file) => hasOutline(doc, file))
  const stale = kept.filter((file) => isOutlineStale(doc, file))
  if (open.length) sizes.push(open.map(decisionLabel).join(', ') + (open.length === 1 ? ' is' : ' are') + ' over the 40 KB limit for one decisions file')
  const keptNote = kept.length
    ? kept.map(decisionLabel).join(', ') +
      (kept.length === 1 ? ' is a copy' : ' are copies') +
      ' kept whole with a generated outline beside it: do not split or condense ' +
      (kept.length === 1 ? 'it' : 'them') +
      '. ' +
      (stale.length
        ? 'The outline of ' +
          stale.map(decisionLabel).join(', ') +
          ' looks older than the file: regenerate it with the generator the index names, otherwise condense-task-doc\'s scripts/doc_outline.py, and run its --check. '
        : '')
    : ''
  return (
    'Use the task-summary skill on ' +
    doc.path +
    '. ' +
    (sizes.length ? 'Over the limit: ' + sizes.join('; ') + '. ' : '') +
    keptNote +
    (sizes.length
      ? 'For each oversized file, judge what fits: condense it, split it by topic with current.md as the router, condense then split, or a better structure. Before splitting, grep the repo for each file name in scripts, builds and CI: a file that a script or version diff reads at its path stays whole with a generated outline beside it (condense-task-doc\'s scripts/doc_outline.py). If you see a better way than these, propose it before changing anything. Keep every decision, figure, name and quote, and move text between files word for word. '
      : stale.length
        ? ''
        : 'Nothing else is over the limit, so change nothing and say so. ') +
    'Verify the result before reporting.'
  )
}

export function shrinkRequest(doc) {
  return isInstructionFile(doc) ? haikuRequest('condense-claude-md', doc.path, '.') : taskDocShrinkRequest(doc)
}
