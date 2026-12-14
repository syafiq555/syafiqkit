import { DESKTOP_STRIP_ROWS, GROUPS, LIST_FOLD_FROM, LIST_TOP_ROWS, NAME_WIDTH, NARROW_COLUMNS, NESTED_SCAN_DEPTH, NESTED_SCAN_FOLDERS, SKILL_DESC_MAX_CHARS, SKILL_MAX_TOKENS, TIKTOKEN_INSTALL, TREE_OPEN_UP_TO } from '../core/constants.js'
import { clip, clipMiddle, clipPath, descriptionNote, docAgeOf, docLabel, heavyNote, isDescriptionNear, isHeavy, isReference, isSkill, isSkillOverDescription, isSkillOverTokens, isTokenCountExact, limitShare, shortDescriptionNote, shortName, treePlace, wrapWords } from '../core/format.js'
import { scrollPaneToTop, state } from '../core/state.js'
import { heavyDocs, nestedListName, recentDocs } from '../docs/discovery.js'
import { paneColumns } from './changes.js'
import { desktopDocRow, docGauge, openRow, referenceRows, windowedRows } from './desktop.js'
import { chip, isDesktop, isPhone, liveOnly, strip, textMeter } from './ui.js'

const AGE_WIDTH = 4
const FIGURE_WIDTH = 8
const MARK_WIDTH = 1
const GAUGE_WIDTH = 6
const COLUMN_GAP = 2
const MIN_TAIL_WIDTH = 8
const MIN_MEASURED_TAIL_WIDTH = 5
const DESKTOP_LEGEND_COLUMNS = 40
const MIN_NAME_WIDTH = 8

function lastPart(doc) {
  return (doc.listName || shortName(doc)).split('/').filter(Boolean).pop() || ''
}

function ownName(doc, full, width) {
  if (full.length <= width) return ''
  const last = lastPart(doc)
  return state.docs.some((other) => other.path !== doc.path &&other.group === doc.group && lastPart(other) === last) ? '' : last
}

export function docRow(c, doc, key, withScope, indent, fullAge) {
  if (isDesktop(c.e)) return desktopDocRow(c, doc, key, withScope, indent, fullAge)
  const { Box, Text, Button } = c
  const heavy = isHeavy(doc)
  const place = treePlace(indent)
  const pad = '  '.repeat(place.depth)
  const columns = paneColumns(c.e)
  const narrow = columns < NARROW_COLUMNS
  const fitted = Math.min(NAME_WIDTH, state.listNameWidth || NAME_WIDTH)
  const nameWidth = Math.max(MIN_NAME_WIDTH, (narrow ? Math.min(fitted, Math.floor(columns * 0.45)) : fitted) - pad.length)
  const gauge = docGauge(doc)
  const tint = heavy ? 'yellow' : undefined
  const over = gauge.over ? 'yellow' : undefined
  const folded = Boolean(withScope && doc.group === 'Task docs' && doc.scope)
  const leaf = isPhone(c.e) && !place.name && doc.group === 'Task docs' ? ownName(doc, folded ? doc.scope + '/' + shortName(doc) : doc.listName || shortName(doc), nameWidth) : ''
  const label = leaf ? clipMiddle(leaf, nameWidth) : place.name ? clipPath(place.name, nameWidth) : folded ? clipMiddle(doc.scope + '/' + shortName(doc), nameWidth) : docLabel(doc, nameWidth)
  const figure = clip(gauge.label, FIGURE_WIDTH).padStart(FIGURE_WIDTH)
  const bar = !gauge.near ? ' '.repeat(GAUGE_WIDTH) : gauge.over ? textMeter(1, 1, GAUGE_WIDTH - 1) + '▲' : textMeter(gauge.value, gauge.max, GAUGE_WIDTH)
  const age = shortAge(docAgeOf(state.now, doc.mtime, fullAge))
  const mark = statusMark(doc.status)
  const measured = isSkill(doc) || isReference(doc)
  const showFigure = !narrow || measured
  const showMark = !measured
  const showAge = !narrow && !measured
  const cellCount = 2 + (showFigure ? 1 : 0) + (narrow ? 0 : 1) + (showAge ? 1 : 0) + (showMark ? 1 : 0)
  const fixedWidth = pad.length + nameWidth + (showMark ? MARK_WIDTH : 0) + (showFigure ? FIGURE_WIDTH : 0) + (narrow ? 0 : GAUGE_WIDTH) + (showAge ? AGE_WIDTH : 0)
  const tailRoom = columns - fixedWidth - (cellCount - 1) * COLUMN_GAP
  const tail = measured
    ? tailRoom < MIN_MEASURED_TAIL_WIDTH
      ? ''
      : measuredTail(doc, tailRoom, withScope, age)
    : tailRoom < MIN_TAIL_WIDTH
      ? ''
      : [withScope && doc.source ? sourceLabel(doc.source, Math.max(MIN_TAIL_WIDTH, tailRoom)) : '', withScope && !folded ? doc.scope : '', doc.hub && !indent ? 'main doc' : '', heavy ? heavyNote(doc) : '', plainStatus(doc.status)].filter(Boolean).join('  ')
  const cell = (suffix, width, child) => Box({ key: key + suffix + 'c', width, flexShrink: 0, children: [child] })
  return Box({
    key,
    flexDirection: 'row',
    columnGap: COLUMN_GAP,
    children: [
      cell('b', pad.length + nameWidth, Button({ key: key + 'b', label: pad + label.padEnd(nameWidth), plain: true, onPress: () => openRow(c, doc) })),
      ...(showFigure ? [cell('a', FIGURE_WIDTH, Text({ key: key + 'a', dimColor: !gauge.near, color: over, wrap: 'truncate-end', children: figure }))] : []),
      ...(narrow ? [] : [cell('g', GAUGE_WIDTH, Text({ key: key + 'g', color: over, wrap: 'truncate-end', children: bar }))]),
      ...(showAge ? [cell('w', AGE_WIDTH, Text({ key: key + 'w', dimColor: true, wrap: 'truncate-end', children: age.padStart(AGE_WIDTH) }))] : []),
      ...(showMark ? [cell('s', MARK_WIDTH, Text({ key: key + 's', color: mark.color, dimColor: !mark.color, children: mark.glyph }))] : []),
      Box({
        key: key + 'mc',
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
        children: [Text({ key: key + 'm', dimColor: !heavy, color: tint, wrap: 'truncate-end', children: tail })],
      }),
    ],
  })
}

export function referencesShown() {
  return state.collapsed['refs:Skills'] === false
}

function nearDescriptionNote(doc) {
  return isDescriptionNear(doc) && !isSkillOverDescription(doc) ? descriptionNote(doc) : ''
}

export function skillNote(doc) {
  if (!isSkill(doc)) return ''
  const parts = [nearDescriptionNote(doc)]
  const references = (doc.references || []).length
  if (references && !referencesShown()) parts.push(references + (references === 1 ? ' reference' : ' references'))
  return parts.filter(Boolean).join('  ')
}

export function measuredTail(doc, room, withScope, age) {
  const heavy = isHeavy(doc) ? heavyNote(doc) : ''
  const near = nearDescriptionNote(doc)
  const cut = isSkillOverTokens(doc)
  const description = isDescriptionNear(doc) ? (isSkillOverDescription(doc) ? '⚠ ' : '') + (cut ? 'd ' + doc.descChars : shortDescriptionNote(doc)) : ''
  const short = [cut ? '⚠ cut' : '', description].filter(Boolean).join('  ')
  const scope = withScope ? (isReference(doc) ? doc.parent.label : doc.scope) : ''
  const choices = [
    [scope, heavy, skillNote(doc), age],
    [scope, heavy, skillNote(doc)],
    [heavy, near],
    [short, age],
    [short],
  ].map((parts) => parts.filter(Boolean).join('  '))
  return choices.find((text) => text && text.length <= room) || (heavy || near ? short : age)
}

function docRowsFor(c, docs, prefix) {
  return docs.map((doc, index) => {
    const at = state.docs.indexOf(doc.parent || doc)
    return docRow(c, doc, prefix + at + (doc.parent ? 'r' + index : ''), true, false, true)
  })
}

const STATUS_MARKS = [
  { glyph: '✗', color: 'red', rank: 1, icons: '❌🚫⛔🛑🔴🐛' },
  { glyph: '○', color: 'yellow', rank: 2, icons: '⏳⌛⏸🕐💤🟡⏰🅿' },
  { glyph: '●', color: 'cyan', rank: 4, icons: '🔨🚧🏗🔄⚙🛠👷🧪📝' },
  { glyph: '✓', color: 'green', rank: 6, icons: '✅✔☑🟢🎉🚀' },
]

export function statusMark(status) {
  const icon = ((status || '').match(/^\p{Extended_Pictographic}/u) || [])[0]
  const found = icon && STATUS_MARKS.find((entry) => entry.icons.includes(icon))
  return found || { glyph: status ? '·' : ' ', color: undefined, rank: 5 }
}

export function shortAge(age) {
  if (age === 'just now') return 'now'
  if (age === 'yesterday') return '1d'
  return age.replace(/^(\d+) (min|h|d) ago$/, (_, count, unit) => count + (unit === 'min' ? 'm' : unit))
}

export function nameWidthOf(docs, folded) {
  const widths = docs.map((doc) => (doc.listName || shortName(doc)).length + 2)
  const foldedWidths = folded.map((doc) => (doc.scope || '').length + 1 + shortName(doc).length)
  return Math.max(MIN_NAME_WIDTH, ...widths, ...foldedWidths)
}

export function plainStatus(status) {
  return (status || '').replace(/^(\p{Extended_Pictographic}️?|·)\s*/u, '')
}

export function folderOf(doc) {
  return doc.scope || 'tasks'
}

export function taskSections(docs) {
  const sections = []
  docs.forEach((doc) => {
    const root = doc.root || ''
    let section = sections.find((entry) => entry.root === root)
    if (!section) {
      section = { source: doc.source || '', root, docs: [] }
      sections.push(section)
    }
    section.docs.push(doc)
  })
  return sections
}

export function sessionFolderNote(docs, cwd) {
  const nearest = docs.find((doc) => doc.group === 'Task docs' && !doc.configured)
  if (!nearest || !cwd || !(nearest.source || '').startsWith('parent:')) return ''
  return 'Session folder: ' + shortFolder(nearest.root) + '/' + cwd.slice(nearest.root.length + 1)
}

export function shortFolder(path) {
  return (path || '').split('/').filter(Boolean).pop() || ''
}

export function taskFolders(docs) {
  const folders = []
  docs.forEach((doc) => {
    const name = folderOf(doc)
    const folder = folders.find((entry) => entry.name === name) || folders[folders.push({ name, docs: [] }) - 1]
    folder.docs.push(doc)
  })
  folders.forEach((folder) => {
    folder.docs.sort((a, b) => (b.hub ? 1 : 0) - (a.hub ? 1 : 0) || attentionRank(a) - attentionRank(b))
    folder.main = folder.docs[0].hub ? folder.docs[0].name : ''
  })
  return folders
}

export function sourceLabel(source, width) {
  const [kind, path] = source.includes(': ') ? source.split(/: (.*)/s) : ['', source]
  const roomWithKind = width - (kind ? kind.length + 2 : 0)
  if (kind && roomWithKind < 10 && path.length > roomWithKind) return clipPath(path, Math.max(4, width))
  return (kind ? kind + ': ' : '') + clipPath(path, Math.max(4, roomWithKind))
}

export function foldLabel(open, name, tail, width) {
  const arrow = open ? '▾ ' : '▸ '
  return arrow + clipPath(name, Math.max(4, width - arrow.length - tail.length)) + tail
}

export function scanCutNote() {
  return 'Folder search stopped after ' + NESTED_SCAN_FOLDERS + ' folders, so some task docs and CLAUDE.md files further down may be missing. Start Claude in a smaller folder to see them.'
}

export function folderTree(docs) {
  const root = { name: '', path: '', docs: [], children: [] }
  docs.forEach((doc) => {
    let node = root
    ;(doc.relDir || '').split('/').filter(Boolean).forEach((part) => {
      const path = node.path ? node.path + '/' + part : part
      node = node.children.find((child) => child.name === part) || node.children[node.children.push({ name: part, path, docs: [], children: [] }) - 1]
    })
    node.docs.push(doc)
  })
  return root
}

export function treeCount(node) {
  return node.docs.length + node.children.reduce((sum, child) => sum + treeCount(child), 0)
}

export function treeRows(node, options, depth = 0) {
  const { isOpen, ownFileNamesFolder } = options
  const rows = []
  ;[...node.children]
    .sort((a, b) => a.name.localeCompare(b.name))
    .forEach((start) => {
      let child = start
      let name = child.name
      while (!child.docs.length && child.children.length === 1) {
        child = child.children[0]
        name += '/' + child.name
      }
      if (ownFileNamesFolder && !child.children.length && child.docs.length === 1) {
        const doc = child.docs[0]
        rows.push({ kind: 'doc', doc, name: nestedListName(name, doc.name), depth })
        return
      }
      const open = isOpen(child.path)
      rows.push({ kind: 'fold', path: child.path, name: name + '/', count: treeCount(child), open, depth })
      if (open) rows.push(...treeRows(child, options, depth + 1))
    })
  ;[...node.docs].sort((a, b) => a.name.localeCompare(b.name)).forEach((doc) => rows.push({ kind: 'doc', doc, name: doc.name, depth }))
  return rows
}

export const CHAIN_SECTIONS = [
  { name: 'Loaded every session', showScope: true, has: (doc) => !doc.scope.startsWith('nested:') && !doc.companion },
  { name: 'Nested · load when touched', tree: true, has: (doc) => doc.scope.startsWith('nested:') },
  { name: 'Global companions · on demand', ranked: true, has: (doc) => doc.scope === 'companion' },
  { name: 'Project companions · on demand', ranked: true, has: (doc) => doc.scope === 'project companion' },
  { name: 'Global local companions · this machine only', ranked: true, has: (doc) => doc.scope === 'local companion' },
  { name: 'Project local companions · this machine only', ranked: true, has: (doc) => doc.scope === 'local project companion' },
]

export function attentionRank(doc) {
  if (isHeavy(doc)) return 0
  const rank = statusMark(doc.status).rank
  return rank > 3 && docGauge(doc).near ? 3 : rank
}

export function chainSections(docs) {
  return CHAIN_SECTIONS.map((section) => {
    const own = docs.filter((doc) => section.has(doc))
    return { ...section, docs: section.ranked ? own.sort((a, b) => attentionRank(a) - attentionRank(b)) : own }
  }).filter((section) => section.docs.length)
}

export function loadingNote() {
  const loading = state.docsLoading
  if (!loading) return ''
  if (loading.listing) return state.docs.length ? 'Refreshing…' : ''
  return loading.total && loading.done < loading.total ? 'Reading ' + loading.done + ' of ' + loading.total : ''
}

export function listView($, c) {
  const { Box, Text, Button, Input, redraw, bindField } = c
  const gap = (key) => Text({ key: 'gap-' + key, children: ' ' })
  const desktop = isDesktop(c.e)
  if (!desktop) {
    state.noTopFloat = true
    state.redrawEveryScroll = true
  }
  state.listNameWidth = nameWidthOf(state.docs, recentDocs())
  const header = (key, title) =>
    desktop
      ? Box({ key: 'sec-' + key, flexDirection: 'column', marginTop: 1, children: [strip(c, { key, title })] })
      : Box({ key: 'sec-' + key, flexDirection: 'column', children: [gap(key), Text({ key, bold: true, wrap: 'truncate-end', children: title })] })
  const needle = state.filter.trim().toLowerCase()
  const note = loadingNote()
  const sessionNote = sessionFolderNote(state.docs, state.docsFrom.cwd)
  const topRow = (prefix) =>
    Box({
      key: prefix + 'list-top',
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: 2,
      children: [
        Text({ dimColor: true, children: 'Pick a doc to read' }),
        ...(note ? [Text({ key: prefix + 'list-loading', dimColor: true, children: note })] : []),
        ...(state.version ? [Text({ key: prefix + 'list-version', dimColor: true, children: 'mod v' + state.version })] : []),
        ...(!desktop && !prefix
          ? [Button({ key: 'list-top-u', label: '↑ Top', plain: true, hotkey: 'u', onPress: () => scrollPaneToTop($) })]
          : []),
      ],
    })
  const filterField = (prefix) =>
    Input({
      key: prefix + 'filter',
      label: 'Filter',
      placeholder: 'type to filter docs',
      value: state.filter,
      ...liveOnly(prefix, { autoFocus: true }),
      onInput: bindField('filter'),
      onSubmit: bindField('filter'),
    })
  const sessionRow = (prefix) => (sessionNote ? [Text({ key: prefix + 'list-session', dimColor: true, wrap: 'truncate-end', children: sessionNote })] : [])
  state.stickyTop = (prefix) => Box({ key: prefix + 'list-pin', flexDirection: 'column', children: [topRow(prefix), ...sessionRow(prefix), filterField(prefix)] })
  const cutAt = state.docsFrom.scanCutAtDepth
  const knownColumns = (c.e.props && c.e.props.bodyColumns) || c.e.bodyColumns
  const lineWidth = Math.max(MIN_NAME_WIDTH, knownColumns ? knownColumns - 1 : desktop ? DESKTOP_LEGEND_COLUMNS : paneColumns(c.e) - 1)
  const noteLines = (key, text) => wrapWords(text, lineWidth).map((line, index) => Text({ key: key + index, dimColor: true, wrap: 'truncate-end', children: line }))
  const cutRow = [...(cutAt ? noteLines('list-cut', scanCutNote()) : []), ...(state.docsFrom.settingsNote ? noteLines('list-settings', state.docsFrom.settingsNote) : [])]
  const rows = [topRow(''), ...sessionRow(''), filterField(''), ...cutRow]
  if (needle) {
    const found = [...state.docs, ...state.docs.filter(isSkill).flatMap(referenceRows)].filter((doc) =>
      (doc.group === 'Other docs' ? doc.label : doc.label + ' ' + doc.group + ' ' + (doc.scope || '') + ' ' + (doc.source || '') + ' ' + (doc.parent ? doc.parent.label : '')).toLowerCase().includes(needle),
    )
    const matches = found.slice(0, 40)
    rows.push(header('h-match', 'MATCHES (' + (found.length > matches.length ? matches.length + ' of ' + found.length + ', type more to narrow' : matches.length) + ')'))
    rows.push(...docRowsFor(c, matches, 'f'))
    if (!matches.length) rows.push(Text({ dimColor: true, children: 'No doc matches that.' }))
    return Box({ flexDirection: 'column', children: rows })
  }
  const heavy = heavyDocs()
  const counting = Boolean(state.docsLoading) || state.tokensCounting
  const heavyCount = heavy.length + (counting ? '…' : '')
  if (state.heavyOnly) {
    rows.push(header('h-heavy', 'DOCS OVER THE SIZE LIMIT (' + heavyCount + ')'))
    rows.push(...docRowsFor(c, heavy, 'y'))
    if (!heavy.length) rows.push(Text({ dimColor: true, children: counting ? 'Still reading docs…' : 'Nothing is over the limit.' }))
    rows.push(
      Button({
        key: 'show-all',
        label: 'Show all docs',
        plain: true,
        onPress: () => {
          state.heavyOnly = false
          redraw()
        },
      }),
    )
    return Box({ flexDirection: 'column', children: rows })
  }
  const items = []
  const push = (element, height = 1) => items.push({ height, make: () => element })
  const pushHeader = (element) => items.push({ height: headerRows, make: () => element, sticky: null })
  const headerRows = desktop ? DESKTOP_STRIP_ROWS + 1 : 2
  const foldsByDefault = (docs) => desktop && docs.length > LIST_FOLD_FROM
  const isOpen = (key, closedByDefault) => (key in state.collapsed ? !state.collapsed[key] : !closedByDefault)
  const recent = recentDocs()
  if (recent.length) {
    pushHeader(header('h-recent', 'CHANGED LATELY'))
    docRowsFor(c, recent, 'r').forEach((row) => push(row))
  }
  if (heavy.length) {
    push(gap('heavy'))
    push(
      Button({
        key: 'show-heavy',
        label: '⚠ ' + heavyCount + ' over the size limit · show',
        plain: true,
        onPress: () => {
          state.heavyOnly = true
          redraw()
        },
      }),
    )
  }
  const foldHeader = (key, title, open, fold) =>
    desktop
      ? Box({ key: 'sec-' + key, flexDirection: 'column', marginTop: 1, children: [strip(c, { key, title: (open ? '▾ ' : '▸ ') + title, onPress: fold })] })
      : Box({ key: 'sec-' + key, flexDirection: 'column', children: [gap(key), Button({ key, label: (open ? '▾ ' : '▸ ') + title, plain: true, onPress: fold })] })
  const pushTree = (docs, keyPart, baseDepth, ownFileNamesFolder) => {
    const closedByDefault = docs.length > TREE_OPEN_UP_TO
    const foldKeyOf = (path) => 'tree:' + keyPart + path
    const rows = treeRows(folderTree(docs), { isOpen: (path) => isOpen(foldKeyOf(path), closedByDefault), ownFileNamesFolder })
    rows.forEach((row) => {
      const depth = baseDepth + row.depth
      if (row.kind === 'doc') {
        push(docRow(c, row.doc, 'd' + state.docs.indexOf(row.doc), false, { depth, name: row.name }))
        return
      }
      const fold = () => {
        state.collapsed[foldKeyOf(row.path)] = row.open
        redraw()
      }
      const label = foldLabel(row.open, row.name, ' (' + row.count + ')', lineWidth - 2 * depth - (desktop ? 1 : 0))
      const key = 'tree-' + keyPart + row.path
      push(
        desktop
          ? Box({ key: key + 'r', flexDirection: 'row', paddingLeft: 1 + 2 * depth, overflow: 'hidden', children: [Button({ key, label, plain: true, onPress: fold })] })
          : Button({ key, label: '  '.repeat(depth) + label, plain: true, onPress: fold }),
      )
    })
  }
  const pushFolderDocs = (folder, keyPart) => {
    if (folder.tree) {
      pushTree(folder.docs, keyPart + folder.name + ':', 1, true)
      return
    }
    folder.docs.forEach((doc) => push(docRow(c, doc, 'd' + state.docs.indexOf(doc), Boolean(folder.showScope), true)))
  }
  const drawFolders = (group, docs, keyPart, foldPart) => {
    const folders = group === 'Task docs' ? taskFolders(docs) : chainSections(docs)
    if (folders.length === 1 && docs.every((doc) => doc.configured)) {
      folders[0].docs.forEach((doc) => push(docRow(c, doc, 'd' + state.docs.indexOf(doc), false, false)))
      return
    }
    folders.forEach((folder) => {
      const foldKey = 'dir:' + foldPart + folder.name
      const open = isOpen(foldKey, group === 'Task docs' && foldsByDefault(docs))
      const flagged = folder.docs.filter(isHeavy).length
      const fold = () => {
        state.collapsed[foldKey] = open
        redraw()
      }
      if (desktop) {
        const folderHead = (prefix) =>
          Box({
            key: prefix + 'fold-' + keyPart + folder.name,
            flexDirection: 'row',
            alignItems: 'center',
            columnGap: 1,
            paddingX: 1,
            children: [
              Button({ key: prefix + 'fold-' + keyPart + folder.name + 'b', plain: true, label: (open ? '▾ ' : '▸ ') + folder.name, onPress: fold }),
              Text({
                key: prefix + 'fold-' + keyPart + folder.name + 'c',
                dimColor: true,
                children: String(folder.docs.length) + (folder.main ? ' · main: ' + folder.main : ''),
              }),
              ...(flagged ? [chip(c, prefix + 'fold-' + keyPart + folder.name + 'w', '⚠ ' + flagged, 'warn')] : []),
            ],
          })
        items.push({ height: 1, make: () => folderHead(''), sticky: open ? folderHead : null })
        if (open) pushFolderDocs(folder, keyPart)
        return
      }
      push(
        Button({
          key: 'fold-' + keyPart + folder.name,
          label: foldLabel(open, folder.name, ' (' + folder.docs.length + (folder.main ? ' · main: ' + folder.main : '') + ')' + (flagged ? '  ⚠ ' + flagged + ' over limit' : ''), lineWidth),
          plain: true,
          onPress: fold,
        }),
      )
      if (open) pushFolderDocs(folder, keyPart)
    })
  }
  GROUPS.forEach((group) => {
    const inGroup = state.docs.filter((doc) => doc.group === group)
    if (!inGroup.length) {
      if (group === 'Task docs' && state.docs.length) {
        pushHeader(header('h-' + group, 'TASK DOCS'))
        noteLines('no-tasks', 'No tasks/ folder in ' + (shortFolder(state.docsFrom.cwd) || 'this folder') + (state.docsFrom.isHome ? '.' : state.docsFrom.scanCutAtDepth ? ' or above it (the search below stopped early).' : ', above it, or up to ' + NESTED_SCAN_DEPTH + ' folders below it.')).forEach((line) => push(line))
        if (!state.docsFrom.isHome && !state.docsFrom.settingsNote) noteLines('no-tasks-hint', 'Task docs kept as one file each elsewhere can be listed here: name them in .claude/syafiqkit.json, e.g. { "taskDocs": ["Knowledge/projects/*.md"] }.').forEach((line) => push(line))
      }
      return
    }
    if (group === 'Task docs') {
      taskSections(inGroup).forEach((section, index) => {
        const configured = section.docs.every((doc) => doc.configured)
        const flagged = configured ? section.docs.filter(isHeavy).length : 0
        const roomy = lineWidth - '▸ TASK DOCS · '.length - (section.source || '').length - String(section.docs.length).length - 3 >= ('  ⚠ ' + flagged + ' over limit').length
        const count = ' (' + section.docs.length + ')' + (flagged ? '  ⚠ ' + flagged + (roomy ? ' over limit' : '') : '')
        const title = 'TASK DOCS' + (section.source ? ' · ' + sourceLabel(section.source, lineWidth - '▸ TASK DOCS · '.length - count.length) : '') + count
        const key = 'h-' + group + (index ? '-' + index : '')
        if (!index && !configured) {
          pushHeader(header(key, title))
          drawFolders(group, section.docs, '', section.source ? section.root + ':' : '')
          return
        }
        const sectionKey = 'grp:' + section.root
        const open = isOpen(sectionKey, configured ? foldsByDefault(section.docs) : true)
        pushHeader(
          foldHeader(key, title, open, () => {
            state.collapsed[sectionKey] = open
            redraw()
          }),
        )
        if (open) drawFolders(group, section.docs, 'r' + index + '-', section.root + ':')
      })
      return
    }
    const rest = inGroup.filter((doc) => !recent.includes(doc))
    if (!rest.length) return
    const title = group === 'Skills' ? 'SYAFIQKIT SKILLS (' + inGroup.length + ')' : group.toUpperCase().replace('CLAUDE.MD', 'CLAUDE.md') + (rest[0].source ? ' · ' + rest[0].source : '')
    const pushSkills = () => {
      const total = rest.reduce((sum, doc) => sum + (doc.references || []).length, 0)
      const shown = referencesShown()
      const estimated = rest.some((doc) => !isTokenCountExact(doc))
      const estimateNote = !estimated
        ? ''
        : state.docsLoading || state.tokensCounting || state.tokenCounter === null
          ? ' · counting…'
          : state.tokenCounter === ''
            ? ' · ~ estimated, ' + TIKTOKEN_INSTALL + ' for exact'
            : ' · ~ estimated'
      const tokenLimit = SKILL_MAX_TOKENS / 1000 + 'k'
      const legend = 'N/' + tokenLimit + ': tokens of the ' + tokenLimit + ' kept after compaction · d: description chars of ' + SKILL_DESC_MAX_CHARS.toLocaleString('en-US') + ' · references have no limit' + estimateNote
      wrapWords(legend, Math.max(MIN_NAME_WIDTH, desktop ? DESKTOP_LEGEND_COLUMNS : paneColumns(c.e) - 1)).forEach((line, index) =>
        push(Text({ key: 'skills-legend' + index, dimColor: true, wrap: 'truncate-end', children: line })),
      )
      const byHeadroom = state.skillOrder === 'headroom'
      push(
        Button({
          key: 'skills-sort',
          label: '⇅ Order: ' + (byHeadroom ? 'closest to a limit first' : 'A to Z'),
          plain: true,
          onPress: () => {
            state.skillOrder = byHeadroom ? 'name' : 'headroom'
            redraw()
          },
        }),
      )
      const ordered = byHeadroom ? [...rest].sort((a, b) => limitShare(b) - limitShare(a)) : rest
      if (total) {
        push(
          Button({
            key: 'refs-toggle',
            label: (shown ? '▾ ' : '▸ ') + 'Reference files (' + total + ')',
            plain: true,
            onPress: () => {
              state.collapsed['refs:Skills'] = shown
              redraw()
            },
          }),
        )
      }
      ordered.forEach((doc) => {
        const at = state.docs.indexOf(doc)
        push(docRow(c, doc, 'd' + at, false))
        if (shown) referenceRows(doc).forEach((reference, index) => push(docRow(c, reference, 'd' + at + 'r' + index, false, true)))
      })
    }
    if (group === 'Other docs') {
      const open = isOpen('grp:Other docs', true)
      pushHeader(
        foldHeader('h-' + group, 'OTHER DOCS (' + rest.length + ')', open, () => {
          state.collapsed['grp:Other docs'] = open
          redraw()
        }),
      )
      if (open) pushTree(rest, 'o:', 0, false)
      return
    }
    if (desktop && group === 'Skills') {
      const open = isOpen('grp:Skills', true)
      const fold = () => {
        state.collapsed['grp:Skills'] = open
        redraw()
      }
      pushHeader(foldHeader('h-' + group, title, open, fold))
      if (open) pushSkills()
      return
    }
    pushHeader(header('h-' + group, title))
    if (group === 'Skills') {
      pushSkills()
      return
    }
    if (group !== 'CLAUDE.md chain') {
      rest.forEach((doc) => push(docRow(c, doc, 'd' + state.docs.indexOf(doc), false)))
      return
    }
    drawFolders(group, rest, '', '')
  })
  if (!state.docs.length) push(Text({ dimColor: true, children: state.error || (state.docsLoading ? 'Listing docs…' : state.docsFrom.isHome ? 'This is the home folder: start Claude inside a project to see its docs.' : 'No docs found from here.') }))
  return Box({ flexDirection: 'column', children: [...rows, ...windowedRows(c, items, LIST_TOP_ROWS + sessionRow('').length + cutRow.length)] })
}
