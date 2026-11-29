import { DOC_PARSE_CACHE, FENCE, HEADING, ITEM, MAX_CHARS, SECTION_BARE_ID, SECTION_TAIL, SECTION_TAIL_MARK } from '../core/constants.js'
import { fenceStep, wrapWords } from '../core/format.js'

export function splitCells(line) {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split(/(?<!\\)\|/)
    .map((cell) => cell.trim().replace(/\\\|/g, '|'))
}

export function isSeparator(line) {
  return /^\s*\|?[\s:|-]*-[\s:|-]*\|?\s*$/.test(line) && line.includes('|')
}

export function tableToBullets(header, rows) {
  return rows.map((cells) => {
    const lead = cells[0] || ' '
    const rest = cells
      .slice(1)
      .map((value, index) => {
        const label = header[index + 1]
        if (!value) return ''
        return cells.length > 2 && label ? label + ': ' + value : value
      })
      .filter(Boolean)
    return '- **' + lead + '**' + (rest.length ? ' — ' + rest.join(' · ') : '')
  })
}

export function reshapeTables(text) {
  const lines = text.split('\n')
  const out = []
  let inFence = false
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]
    if (/^\s*```/.test(line)) inFence = !inFence
    const startsTable =
      !inFence && line.trim().startsWith('|') && index + 1 < lines.length && isSeparator(lines[index + 1])
    if (!startsTable) {
      out.push(line)
      continue
    }
    const header = splitCells(line)
    const rows = []
    index += 2
    while (index < lines.length && lines[index].trim().startsWith('|')) {
      rows.push(splitCells(lines[index]))
      index += 1
    }
    index -= 1
    out.push(...tableToBullets(header, rows))
  }
  return out.join('\n')
}

function capped(text) {
  return text.length > MAX_CHARS ? text.slice(0, MAX_CHARS) + '\n\n_Truncated at ' + MAX_CHARS + ' characters._' : text
}

function withoutComments(text) {
  return text.replace(/<!--[\s\S]*?-->\n?/g, '')
}

export function shape(raw) {
  return capped(reshapeTables(withoutComments(raw)))
}

const FRONTMATTER = /^﻿?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/

function unquote(value) {
  const double = value.match(/^"((?:[^"\\]|\\.)*)"$/)
  if (double) return double[1].replace(/\\(.)/g, (_, char) => (char === 'n' || char === 't' ? ' ' : char)).replace(/\s{2,}/g, ' ').trim()
  const single = value.match(/^'((?:[^']|'')*)'$/)
  return single ? single[1].replace(/''/g, "'") : value
}

const FIELD = /^([A-Za-z_][\w-]*):(?:\s+(.*))?$/

export function splitFrontmatter(raw) {
  const text = String(raw || '')
  const match = text.match(FRONTMATTER)
  const lines = match ? match[1].split(/\r?\n/) : []
  const first = lines.find((line) => line.trim())
  if (!match || !first || !FIELD.test(first)) return { meta: [], body: text }
  const meta = []
  let entry = null
  for (const line of lines) {
    const field = line.match(FIELD)
    if (field) {
      const value = (field[2] || '').trim()
      entry = { key: field[1], value: /^[>|][+-]?$/.test(value) ? '' : unquote(value) }
      meta.push(entry)
    } else if (entry && line.trim()) {
      const item = line.trim().replace(/^-\s+/, '')
      entry.value = entry.value ? entry.value + (/^\s*-\s/.test(line) ? ', ' : ' ') + item : item
    }
  }
  return { meta: meta.filter((item) => item.value), body: text.slice(match[0].length) }
}

export function docText(raw) {
  return capped(withoutComments(splitFrontmatter(raw).body))
}

function scanEntries(source) {
  const headings = []
  let offset = 0
  let fence = ''
  for (const line of source.split('\n')) {
    const step = fenceStep(line, fence)
    fence = step.fence
    if (!step.isMarker && !fence) {
      const heading = line.match(/^(#{2,3})[ \t]+(.+?)\s*(?:\{#[^}]*\})?\s*$/)
      if (heading) headings.push({ level: heading[1].length, raw: heading[2], from: offset })
    }
    offset += line.length + 1
  }
  const starts = []
  let group = null
  headings.forEach((heading, at) => {
    const parent = heading.level === 2 && at + 1 < headings.length && headings[at + 1].level === 3
    if (parent) {
      group = { title: heading.raw.replace(/[*`]/g, ''), from: heading.from, used: false }
      return
    }
    if (heading.level === 2) group = null
    const tail = splitTail(heading.raw)
    const own = group && !group.used
    if (group) group.used = true
    starts.push({
      title: tail.title.replace(/[*`]/g, ''),
      tail: tail.tail,
      group: group ? group.title : '',
      from: own ? group.from : heading.from,
    })
  })
  if (starts.length && source.slice(0, starts[0].from).trim()) starts[0].from = 0
  return starts.map((start, at) => ({ ...start, to: at + 1 < starts.length ? starts[at + 1].from : source.length }))
}

function splitTail(raw) {
  const match = raw.match(SECTION_TAIL)
  if (!match) return { title: raw, tail: '' }
  const head = raw.slice(0, match.index).trim()
  if (SECTION_BARE_ID.test(head) || !SECTION_TAIL_MARK.test(match[1])) return { title: raw, tail: '' }
  return { title: head, tail: match[1] }
}

const entryCache = new Map()

export function entriesOfText(text) {
  const key = String(text || '')
  const cached = entryCache.get(key)
  if (cached) return cached
  const entries = scanEntries(key)
  entryCache.set(key, entries)
  if (entryCache.size > DOC_PARSE_CACHE) entryCache.delete(entryCache.keys().next().value)
  return entries
}

function hasContent(rows) {
  return rows.some((row) => row.trim() !== '' && !/^\s*([-*_]\s*){3,}$/.test(row))
}

export function blockChunks(text, maxLines) {
  const chunks = []
  let current = []
  let fenced = false
  for (const line of text.split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced
    const atBreak = !fenced && line.trim() === '' && current.length >= maxLines
    const atHeading = !fenced && /^#{1,3} /.test(line) && hasContent(current)
    if (atBreak || atHeading) {
      if (hasContent(current)) chunks.push(current.join('\n'))
      current = atBreak ? [] : [line]
      continue
    }
    current.push(line)
  }
  if (hasContent(current)) chunks.push(current.join('\n'))
  return chunks
}

export function markdownRows(text, columns) {
  let rows = 0
  let fenced = false
  let blank = true
  for (const line of text.replace(/\s+$/, '').split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) {
      fenced = !fenced
      rows += 1
      blank = false
      continue
    }
    if (!fenced && line.trim() === '') {
      if (!blank) rows += 1
      blank = true
      continue
    }
    const shown = fenced ? line : line.replace(/^#{1,6}\s+/, '').replace(/\*\*|__|`/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    const marked = !fenced && /^\s*([-*+>]|\d+[.)])\s/.test(line)
    rows += Math.max(1, wrapWords(shown, marked ? columns - 2 : columns).length)
    blank = false
  }
  return Math.max(1, rows)
}

export function segments(text) {
  const out = []
  let chunk = []
  let fence = null
  let diagram = []
  let section = ''
  const flush = () => {
    if (chunk.length) out.push({ kind: 'md', text: chunk.join('\n') })
    chunk = []
  }
  for (const line of text.split('\n')) {
    const marker = line.match(FENCE)
    if (fence === null) {
      if (marker) {
        if (marker[1] === 'mermaid') {
          flush()
          fence = 'mermaid'
          diagram = []
        } else {
          fence = 'other'
          chunk.push(line)
        }
        continue
      }
      const heading = line.match(HEADING)
      if (heading) section = heading[1].replace(/[*_`]/g, '').trim()
      const bold = line.match(/^\s*\*\*([^*]+)\*\*:?\s*$/)
      if (bold) section = bold[1].trim()
      const hit = line.match(ITEM)
      if (hit) {
        flush()
        out.push({ kind: 'item', done: hit[1] !== ' ', text: hit[2].trim(), section })
      } else {
        chunk.push(line)
      }
      continue
    }
    if (marker && marker[1] === '') {
      if (fence === 'mermaid') out.push({ kind: 'mermaid', source: diagram.join('\n') })
      else chunk.push(line)
      fence = null
      continue
    }
    if (fence === 'mermaid') diagram.push(line)
    else chunk.push(line)
  }
  if (fence === 'mermaid') chunk.push('```mermaid', ...diagram)
  flush()
  return out
}
