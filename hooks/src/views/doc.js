import { DOC_PARSE_CACHE, DOC_TEXT_CHUNK_LINES, ITEM_CAP_ROWS, META_DESCRIPTION_ROWS, META_SPEC_FIELDS, META_SPEC_KEY, META_SPEC_SEPARATOR, SECTION_TITLE_MIN, SECTION_TITLE_ROOM_PAD, SKILL_MAX_TOKENS, TIKTOKEN_INSTALL, TYPESET_WIDTH_STEP } from '../core/constants.js'
import { childFilesOf, condenseFileRequest, cutHeadingOf, decisionNeedsAction, decisionSizeNote, descriptionNote, fileTokens, hasOutline, isInstructionFile, isSkill, isSkillOverDescription, isSkillOverTokens, isTokenCountExact, kb, outlineOfText, tokenCount, withCutLine, refreshRequest, shrinkRequest, splitRequest, wrapWords } from '../core/format.js'
import { resetPaneScroll, scrollPaneToTop, state } from '../core/state.js'
import { copyDocFile, openInEditor } from '../docs/export.js'
import { fitImage, hashOf, svgPicture } from '../docs/images.js'
import { blockChunks, entriesOfText, markdownRows, reshapeTables, segments } from '../docs/markdown.js'
import { typesetKeyOf, typesetSize, wantTypeset } from '../docs/typeset.js'
import { send, stopWatch } from '../docs/reader.js'
import { openDocDiff, returnFromDoc } from '../git/controller.js'
import { paneColumns } from './changes.js'
import { windowedRows } from './desktop.js'
import { hoverScope, isDesktop, isPhone, liveOnly, stickyTop, toolStrip } from './ui.js'

const DOC_TOP_ROWS = 5
const NARROW_TOP_ROWS = 3
const MORE_ROWS = 3

function topRowsOf(narrow) {
  return narrow ? NARROW_TOP_ROWS + (state.showMore ? MORE_ROWS : 0) : DOC_TOP_ROWS
}

function capitalised(text) {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

function moreButton(c, prefix) {
  return c.Button({
    key: prefix + 'more',
    label: state.showMore ? 'Less' : '⋯ More',
    ...liveOnly(prefix, { hotkey: 'a' }),
    onPress: () => {
      state.showMore = !state.showMore
      c.redraw()
    },
  })
}

function featureName(doc) {
  if (doc.group !== 'Task docs') return doc.label
  const last = doc.label.split('/').pop()
  return last.endsWith('.md') ? doc.path.split('/').slice(-2)[0] : last
}

function decisionTitle(c, file, index, total, narrow) {
  const { Text } = c
  const skill = isSkill(state.current)
  const name = file.name.replace(/\.md$/, '')
  const facts = (skill ? fileTokens(file) : kb(file.size)) + ' · ' + (index + 1) + ' of ' + total
  const note = skill ? '' : decisionSizeNote(state.current, file)
  const warns = !skill && decisionNeedsAction(state.current, file)
  const noteText = note
    ? [Text({ key: 'dec-over', ...(warns ? { color: 'yellow' } : { dimColor: true }), ...(narrow ? { wrap: 'truncate-end' } : {}), children: (warns ? '⚠ ' : '') + note })]
    : []
  if (!narrow) return [titleRow(c, state.current.label + ' › ' + name, [Text({ dimColor: true, children: facts }), ...noteText])]
  return [
    Text({ key: 'dec-feature', dimColor: true, wrap: 'truncate-end', children: featureName(state.current) + ' · ' + facts }),
    Text({ key: 'dec-name', bold: true, wrap: 'truncate-end', children: name }),
    ...noteText,
  ]
}

function titleRow(c, title, facts, narrow) {
  const { Box, Text } = c
  const name = Text({ bold: true, wrap: 'truncate-start', children: title })
  if (!narrow) return Box({ flexDirection: 'row', columnGap: 2, children: [name, ...facts] })
  return Box({
    flexDirection: 'row',
    columnGap: 2,
    children: [
      Box({ key: 'title-name', flexShrink: 1, minWidth: 0, children: [name] }),
      ...facts.map((fact, at) => Box({ key: 'title-fact' + at, flexShrink: 0, children: [fact] })),
    ],
  })
}

const parses = new Map()

function parsedDoc(text) {
  const parsed = parses.get(text) || { parts: segments(text), keys: {}, chunks: {} }
  parses.delete(text)
  parses.set(text, parsed)
  if (parses.size > DOC_PARSE_CACHE) parses.delete(parses.keys().next().value)
  return parsed
}

function typesetKeyAt(parsed, index, columns, look) {
  const id = index + ':' + columns + ':' + look.mode + ':' + look.cell.width + 'x' + look.cell.height
  if (!(id in parsed.keys)) parsed.keys[id] = typesetKeyOf(parsed.parts[index].text, columns, look)
  return parsed.keys[id]
}

function textChunksAt(parsed, index, columns) {
  const id = index + ':' + columns
  if (!(id in parsed.chunks)) {
    parsed.chunks[id] = blockChunks(reshapeTables(parsed.parts[index].text), DOC_TEXT_CHUNK_LINES).map((text) => ({ text, rows: markdownRows(text, columns) }))
  }
  return parsed.chunks[id]
}

function wrappedRows(text, columns) {
  return text.split('\n').reduce((sum, line) => sum + wrapWords(line, columns).length, 0)
}

function entry(height, node) {
  return { height, node }
}

function topButton($, c) {
  return c.Button({ key: 'top-end', label: '↑ Top (u)', hotkey: 'u', onPress: () => scrollPaneToTop($) })
}

function metaEntries(c, meta, names, columns) {
  const { Text, Button } = c
  const fields = (meta || []).filter((item) => !(item.key === 'name' && names.includes(item.value)))
  if (!fields.length) return []
  const description = fields.find((item) => item.key === 'description')
  const spec = META_SPEC_FIELDS.map((key) => fields.find((item) => item.key === key)).filter(Boolean)
  const others = fields.filter((item) => item !== description && !spec.includes(item))
  const width = Math.max(20, columns - 2)
  const labelMax = width - 3
  const rows = description ? wrapWords(description.value, width) : []
  const lead = description ? description.value.match(/^.+?[.!?](?=\s+[A-Z"'(]|$)/) : null
  const whole = lead && lead[0] !== description.value && !/\b(e\.g|i\.e|vs|etc|cf|Dr|Mr|Ms|No)\.$/i.test(lead[0])
  const leadRows = whole ? wrapWords(lead[0], width) : null
  const byLead = !state.showMeta && Boolean(leadRows) && leadRows.length <= META_DESCRIPTION_ROWS
  const cut = !state.showMeta && !byLead && rows.length > META_DESCRIPTION_ROWS
  const clipped = byLead || cut
  const shown = byLead ? leadRows : cut ? rows.slice(0, META_DESCRIPTION_ROWS) : rows
  const out = shown.map((row, at) =>
    entry(1, Text({ key: 'meta-d' + at, dimColor: true, children: cut && at === META_DESCRIPTION_ROWS - 1 ? row.replace(/\s*\S*$/, '') + ' …' : row })),
  )
  if (spec.length) {
    out.push(entry(1, Text({ key: META_SPEC_KEY, dimColor: true, wrap: 'truncate-end', children: spec.map((item) => item.key + ' ' + item.value).join(META_SPEC_SEPARATOR) })))
  }
  if (state.showMeta) {
    others.forEach((item, at) => {
      wrapWords(item.key + ': ' + item.value, width).forEach((row, line) => {
        out.push(entry(1, Text({ key: 'meta-f' + at + '.' + line, dimColor: true, children: row })))
      })
    })
  }
  const hidden = [...(clipped ? ['full description'] : []), ...(others.length ? [others.map((item) => item.key).join(', ')] : [])]
  const foldable = rows.length > META_DESCRIPTION_ROWS || Boolean(leadRows) || others.length > 0
  if (foldable && (state.showMeta || hidden.length)) {
    const text = state.showMeta ? '▾ Show less' : '▸ Show ' + hidden.join(' and ')
    const room = labelMax - 4
    const label = (text.length > room ? text.slice(0, room - 1) + '…' : text) + ' (m)'
    out.push(
      entry(
        1,
        Button({
          key: 'meta-toggle',
          plain: true,
          hotkey: 'm',
          label,
          onPress: () => {
            state.showMeta = !state.showMeta
            c.redraw()
          },
        }),
      ),
    )
  }
  out.push(entry(1, Text({ key: 'meta-gap', children: ' ' })))
  return out
}

function docBody($, c, parsed, docPath, prefix) {
  const { e, Box, Text, Markdown, Image } = c
  const parts = parsed.parts
  const columns = paneColumns(e)
  const desktop = isDesktop(e)
  const phone = isPhone(e)
  const sourceOf = (source, key) => Markdown({ key, text: '```mermaid\n' + source + '\n```' })
  const pictureColumns = Math.max(20, Math.floor((columns - 2) / TYPESET_WIDTH_STEP) * TYPESET_WIDTH_STEP)
  const canTypeset = !desktop && !phone && Boolean(Image) && state.typst !== ''
  const typesetting = canTypeset && !state.textView
  const keyAt = (index) => typesetKeyAt(parsed, index, pictureColumns, state.look)
  if (typesetting && (!state.look || parts.some((part, index) => part.kind === 'md' && !state.typeset[keyAt(index)]))) {
    wantTypeset($, parts.filter((part) => part.kind === 'md').map((part) => part.text), pictureColumns, docPath).catch(() => {})
  }
  const renderedAt = (index) => (typesetting && state.look ? state.typeset[keyAt(index)] : undefined)
  const allPictures = typesetting && parts.every((part, index) => part.kind !== 'md' || (renderedAt(index) || {}).status === 'ready')

  const asText = (part, index) => {
    if (desktop) return [entry(wrappedRows(part.text, columns), Markdown({ key: prefix + 'm' + index, text: reshapeTables(part.text) }))]
    return textChunksAt(parsed, index, columns).flatMap((chunk, at) => [
      ...(at ? [entry(1, Text({ key: prefix + 'm' + index + 'g' + at, children: ' ' }))] : []),
      entry(chunk.rows, Markdown({ key: prefix + 'm' + index + 'c' + at, text: chunk.text })),
    ])
  }

  const mdPart = (part, index) => {
    const rendered = renderedAt(index)
    if (!rendered || rendered.status === 'rendering') return asText(part, index)
    if (rendered.status === 'error') {
      return [entry(1, Text({ key: prefix + 'me' + index, dimColor: true, wrap: 'truncate-end', children: 'Rendered view failed: ' + rendered.message })), ...asText(part, index)]
    }
    return rendered.pages.map((page, at) => {
      const size = typesetSize(page, pictureColumns, state.look.cell)
      return entry(
        size.rows,
        Image({
          key: prefix + 'm' + index + 'p' + at,
          source: { file: page.file, format: 'png' },
          ...size,
          alt: 'Rendered page not drawn here: ' + (prefix ? 'press o for the editor' : 'press t for Text view'),
        }),
      )
    })
  }

  const diagramPart = (part, index) => {
    const diagram = state.diagrams[hashOf(part.source)]
    const svgDiagram = desktop && Boolean(c.Svg)
    const sourceRows = wrappedRows(part.source, columns) + 2
    const withSource = (key, note) =>
      entry(1 + sourceRows, Box({ key, flexDirection: 'column', children: [note, sourceOf(part.source, prefix + 's' + index)] }))
    if (phone || (!Image && !svgDiagram)) return entry(sourceRows, sourceOf(part.source, prefix + 's' + index))
    if (!diagram || diagram.status === 'rendering') {
      return entry(1, Text({ key: prefix + 'w' + index, dimColor: true, children: '… rendering diagram (the first run can take a minute)' }))
    }
    if (diagram.status === 'error') {
      return withSource(prefix + 'e' + index, Text({ color: 'red', wrap: 'truncate-end', children: 'Diagram failed: ' + diagram.message }))
    }
    if (svgDiagram) {
      const drawn = svgPicture(diagram)
      if (!drawn) {
        return withSource(prefix + 'e' + index, Text({ dimColor: true, children: 'Diagram too large for Desktop to draw; source below.' }))
      }
      return entry(1, Box({ key: prefix + 'g' + index, children: [c.Svg({ source: drawn.source, alt: 'Mermaid diagram', width: drawn.width, height: drawn.height })] }))
    }
    const size = fitImage(diagram.size, Math.max(20, (e.bodyColumns || 100) - 2))
    return entry(
      size.rows,
      Image({
        key: prefix + 'g' + index,
        source: { png: diagram.png },
        columns: size.columns,
        rows: size.rows,
        alt: 'Diagram not drawn here: start Claude Code with CLAUDE_CODE_FORCE_TERMINAL_IMAGES=1',
      }),
    )
  }

  const entries = parts.flatMap((part, index) => {
    if (part.kind === 'md') return mdPart(part, index)
    if (part.kind !== 'item') return [diagramPart(part, index)]
    const text = '   ' + (part.done ? '[x] ' : '[ ] ') + part.text
    return [entry(wrappedRows(text, columns), Text({ key: prefix + 't' + index, dimColor: true, children: text }))]
  })
  return { entries, allPictures, canTypeset }
}

function bodyOf(c, content, topRows) {
  if (isDesktop(c.e)) return content.map(({ node }) => node)
  state.noTopFloat = true
  return windowedRows(c, content.map(({ height, node }) => ({ height, make: () => node })), topRows)
}

export function docView($, c) {
  const { e, Box, Text, Button, goto, redraw, sendNow, openDecision } = c
  const parsed = parsedDoc(withCutLine(state.text, state.raw, state.current))
  const parts = parsed.parts
  const openItems = parts.filter((part) => part.kind === 'item' && !part.done)
  const doneItems = parts.filter((part) => part.kind === 'item' && part.done)

  const columns = paneColumns(e)
  const itemWidth = Math.max(20, columns - 10)
  const cappedCount = isDesktop(e) || state.current.group !== 'Task docs' ? 0 : openItems.filter((part) => wrapWords(part.text, itemWidth).length > ITEM_CAP_ROWS).length

  const pickable = (part, key) => {
    const rank = state.selected.indexOf(part.text) + 1
    const picked = rank > 0
    const lead = (picked ? '▶' + rank + ' ' : '   ') + '[ ] '
    const toggle = () => {
      state.selected = picked
        ? state.selected.filter((item) => item !== part.text)
        : [...state.selected, part.text]
      redraw()
    }
    const dim = !picked && state.selected.length > 0
    if (isDesktop(e)) return Button({ key, plain: true, onPress: toggle, children: [Text({ dimColor: dim, children: lead + part.text })] })
    const all = wrapWords(part.text, itemWidth)
    const capped = !state.expandItems && all.length > ITEM_CAP_ROWS
    const shown = capped ? all.slice(0, ITEM_CAP_ROWS) : all
    const lit = { hover: { scope: hoverScope('item:' + part.text), inverse: true } }
    const first = Button({ key, plain: true, onPress: toggle, ...(all.length > 1 ? lit : {}), children: [Text({ dimColor: dim, children: lead + shown[0] })] })
    if (all.length === 1) return first
    const tail = shown.slice(1)
    if (capped) {
      const hidden = all.length - shown.length
      tail.push('… ' + hidden + (hidden === 1 ? ' more line' : ' more lines') + (picked ? ' (included)' : ''))
    }
    const bodyWidth = columns - 8
    const expandAll = () => {
      state.expandItems = true
      redraw()
    }
    return Box({
      key: key + '-rows',
      flexDirection: 'column',
      children: [
        first,
        ...tail.map((row, at) => {
          const isMore = capped && at === tail.length - 1
          return Button({
            key: key + '.' + (at + 1),
            plain: true,
            onPress: isMore ? expandAll : toggle,
            ...lit,
            children: [
              Text({ children: '    ' }),
              Text({ color: picked ? 'cyan' : undefined, children: picked ? (at === tail.length - 1 ? '╹' : '┃') : ' ' }),
              Text({ dimColor: dim || isMore, children: '  ' + row.padEnd(bodyWidth) }),
            ],
          })
        }),
        Text({ key: key + '-gap', children: ' ' }),
      ],
    })
  }

  const pickableRows = (part) => {
    const all = wrapWords(part.text, itemWidth)
    if (all.length === 1) return 1
    const capped = !state.expandItems && all.length > ITEM_CAP_ROWS
    return (capped ? ITEM_CAP_ROWS + 1 : all.length) + 1
  }

  const openBlock = []
  let lastSection = null
  const pickableItems = state.current.group === 'Task docs' ? openItems : []
  pickableItems.forEach((part, index) => {
    if (part.section !== lastSection) {
      if (part.section) openBlock.push(entry(1, Text({ key: 's' + index, bold: true, dimColor: true, children: part.section })))
      lastSection = part.section
    }
    openBlock.push(entry(pickableRows(part), pickable(part, 'o' + index)))
  })

  const doneBlock = doneItems.length
    ? [
        entry(
          1,
          Button({
            key: 'done-toggle',
            label: (state.showDone ? '▾' : '▸') + ' DONE (' + doneItems.length + ')',
            plain: true,
            onPress: () => {
              state.showDone = !state.showDone
              redraw()
            },
          }),
        ),
        ...(state.showDone
          ? doneItems.map((part, index) => {
              const text = '   [x] ' + part.text
              return entry(wrappedRows(text, columns), Text({ key: 'x' + index, dimColor: true, children: text }))
            })
          : []),
      ]
    : []

  const skill = isSkill(state.current)
  const decisionFiles = childFilesOf(state.current)
  const decisionBytes = decisionFiles.reduce((sum, file) => sum + (file.size || 0), 0)
  const childTotal = skill
    ? fileTokens({ size: decisionBytes, tokens: decisionFiles.every(isTokenCountExact) ? decisionFiles.reduce((sum, file) => sum + file.tokens, 0) : undefined })
    : kb(decisionBytes)
  const decisionsBlock = decisionFiles.length
    ? [
        entry(
          1,
          Button({
            key: 'decisions-toggle',
            label:
              (state.showDecisions ? '▾' : '▸') +
              (skill ? ' REFERENCES (' : ' DECISIONS (') +
              decisionFiles.length +
              (decisionFiles.length === 1 ? ' file, ' : ' files, ') +
              childTotal +
              ')',
            plain: true,
            onPress: () => {
              state.showDecisions = !state.showDecisions
              redraw()
            },
          }),
        ),
        ...(state.showDecisions
          ? decisionFiles.map((file, index) =>
              entry(
                1,
                Button({
                  key: 'dec' + index,
                  label: skill
                    ? '     ' + file.name.replace(/\.md$/, '') + '  ' + fileTokens(file) + '  ›'
                    : (decisionNeedsAction(state.current, file) ? '   ⚠ ' : '     ') +
                      file.name.replace(/\.md$/, '') +
                      '  ' +
                      kb(file.size) +
                      (decisionSizeNote(state.current, file) ? ' (' + decisionSizeNote(state.current, file) + ')' : '') +
                      '  ›',
                  plain: true,
                  onPress: () => openDecision(index),
                }),
              ),
            )
          : []),
      ]
    : []

  const { entries: body, canTypeset } = docBody($, c, parsed, state.current.path, '')

  const narrow = isPhone(e)
  const actions = (isTop, prefix = '') => {
    const action = (id, label, topProps, onPress) =>
      Button({ key: prefix + (isTop ? id : id + '-end'), label, ...(isTop ? liveOnly(prefix, topProps) : {}), onPress })
    const hints = [
      { key: 'open', label: 'editor', hotkey: 'o', onPress: () => openInEditor($, state.current.path) },
      ...(canTypeset
        ? [
            {
              key: 'view',
              label: state.textView ? 'rendered view' : 'text view',
              hotkey: 't',
              onPress: () => {
                state.textView = !state.textView
                redraw()
              },
            },
          ]
        : []),
      { key: 'refresh', label: 'refresh', hotkey: 'r', onPress: () => sendNow('Refresh ' + state.current.label, refreshRequest(state.current)) },
      ...(state.current.group === 'Task docs' || isInstructionFile(state.current)
        ? [{ key: 'shrink', label: 'shrink', hotkey: 'k', onPress: () => sendNow('Shrink ' + state.current.label, shrinkRequest(state.current)) }]
        : []),
    ]
    const back = action('back', state.docBack && !narrow ? '< Back to changes' : '< Back', { hotkey: 'b', autoFocus: true }, () => {
      if (state.docBack) return returnFromDoc($)
      stopWatch()
      state.selected = []
      goto('list')
    })
    const picked = state.selected.length
    const sendLabel = narrow ? (picked ? 'Send ' + picked : 'Read-summary') : picked ? 'Read-summary, then do ' + picked + ' selected' : 'Read-summary this doc'
    const sending = state.current.group === 'Task docs' ? [action('send', sendLabel, { hotkey: 'g' }, () => send($))] : []
    const tools = [
      action('changes', state.docBack ? 'Doc diff' : 'Changes', { hotkey: 'd' }, () => openDocDiff($, state.current.path, 'doc')),
      action('copy', 'Copy', { hotkey: 'y' }, (press) => copyDocFile($, state.current.path, 'the doc', press && press.surface)),
      ...(cappedCount
        ? [
            action('expand', state.expandItems ? 'Collapse long' : 'Expand ' + cappedCount + ' long', { hotkey: 'e' }, () => {
              state.expandItems = !state.expandItems
              redraw()
            }),
          ]
        : []),
    ]
    const clear = picked
      ? [
          action('clear', 'Clear', { hotkey: 'c' }, () => {
            state.selected = []
            redraw()
          }),
        ]
      : []
    const toTop = !isTop && !isDesktop(e) ? [topButton($, c)] : []
    const row = (key, children) => Box({ key, flexDirection: 'row', flexWrap: 'wrap', columnGap: narrow ? 1 : 2, children })
    if (narrow) {
      if (!isTop) return row(prefix + 'doc-end', [back, ...sending, ...clear, ...toTop])
      const top = row(prefix + 'doc-bar', [back, ...sending, ...clear, moreButton(c, prefix)])
      if (!state.showMore) return top
      const more = hints.map((hint) => action(hint.key, capitalised(hint.label), { hotkey: hint.hotkey }, hint.onPress))
      return Box({ key: prefix + 'doc-top', flexDirection: 'column', children: [top, row(prefix + 'doc-more', [...tools, ...more])] })
    }
    const buttons = row(undefined, [back, ...sending, ...tools, ...clear, ...toTop])
    if (!isTop || prefix) return buttons
    return Box({ key: 'doc-top', flexDirection: 'column', children: [buttons, toolStrip(c, hints, 'doc-hints')] })
  }

  const above = [
    ...(state.current.group === 'Task docs'
      ? [entry(1, Text({ bold: true, children: openItems.length ? 'OPEN (' + openItems.length + ')  press items to select' : 'No open items in this doc' }))]
      : []),
    ...openBlock,
    ...doneBlock,
    ...decisionsBlock,
  ]
  const content = [
    ...metaEntries(c, state.meta, [state.current.name, state.current.label], columns),
    ...above,
    ...(above.length ? [entry(1, Text({ key: 'doc-rule', dimColor: true, children: '─── The doc ───' }))] : []),
    ...(!isDesktop(e) && !narrow && c.Image && state.typst === ''
      ? [entry(1, Text({ key: 'typst-hint', dimColor: true, children: 'Rendered docs need Typst: brew install typst' }))]
      : []),
    ...body,
  ]

  return Box({
    flexDirection: 'column',
    children: [
      stickyTop((prefix) => actions(true, prefix)),
      titleRow(
        c,
        narrow ? featureName(state.current) : state.current.label,
        [
          ...(skill ? [] : [Text({ dimColor: true, children: kb(state.current.size) })]),
          Text({ dimColor: true, children: state.changedAt ? 'changed ' + state.changedAt : 'live' }),
        ],
        narrow,
      ),
      skill
        ? Box({ key: 'skill-limits', flexDirection: 'column', children: skillLimits(c, state.current, state.raw) })
        : state.status
          ? Text({ dimColor: true, wrap: 'truncate-end', children: state.status })
          : Text({ children: ' ' }),
      state.error
        ? Text({ color: 'red', children: state.error })
        : Box({ flexDirection: 'column', children: bodyOf(c, content, topRowsOf(narrow) + (skill && typeof state.current.descChars === 'number' ? 1 : 0)) }),
      Text({ children: ' ' }),
      actions(false),
    ],
  })
}

export function tokenLimitText(doc, raw) {
  const tokens = tokenCount(doc)
  const figure = tokens.toLocaleString('en-US') + ' / ' + SKILL_MAX_TOKENS.toLocaleString('en-US') + ' tokens'
  if (!isTokenCountExact(doc)) return 'about ' + figure + (state.tokenCounter ? ', recounted when the pane is reopened' : ', estimated: ' + TIKTOKEN_INSTALL + ' for exact')
  if (!isSkillOverTokens(doc)) return figure
  const heading = cutHeadingOf(outlineOfText(raw), tokens, doc.cutAt)
  return figure + ': the last ' + (tokens - SKILL_MAX_TOKENS).toLocaleString('en-US') + ' are cut after compaction' + (heading ? ', from about "' + heading + '"' : '')
}

export function skillLimits(c, doc, raw) {
  const { Text } = c
  const overTokens = isSkillOverTokens(doc)
  const overDescription = isSkillOverDescription(doc)
  return [
    Text({ key: 'skill-tokens', color: overTokens ? 'yellow' : undefined, dimColor: !overTokens, wrap: 'truncate-end', children: tokenLimitText(doc, raw) }),
    ...(typeof doc.descChars === 'number'
      ? [
          Text({
            key: 'skill-desc',
            color: overDescription ? 'yellow' : undefined,
            dimColor: !overDescription,
            wrap: 'truncate-end',
            children: descriptionNote(doc) + ' chars' + (overDescription ? ', cut in the skill list' : ''),
          }),
        ]
      : []),
  ]
}

export function decisionView($, c) {
  const { e, Box, Text, Button, goto, openDecision, sendNow } = c
  const files = childFilesOf(state.current)
  const skill = isSkill(state.current)
  const index = files.findIndex((file) => file.path === state.decisionOpen)
  if (index < 0) return docView($, c)
  const file = files[index]
  const text = state.decisionTexts[file.path]
  const sections = skill || text === undefined ? [] : entriesOfText(text)
  const listing = sections.length >= 2
  const picked = listing && state.decisionSection >= 0 && state.decisionSection < sections.length ? state.decisionSection : -1
  const shown = picked >= 0 ? text.slice(sections[picked].from, sections[picked].to) : text
  const pick = (at) => {
    state.decisionListAt = at < 0 ? picked : -1
    state.decisionSection = at
    resetPaneScroll($)
    c.redraw()
  }
  const narrow = isPhone(e)
  const toDoc = (key, hotkey) =>
    Button({
      key,
      label: narrow ? '< Back' : '< Back to doc',
      ...(hotkey ? { hotkey, autoFocus: true } : {}),
      onPress: () => goto('doc'),
    })
  const hints = [
    ...(picked >= 0
      ? [
          { key: 'sec-list', label: 'list', hotkey: 'i', onPress: () => pick(-1) },
          ...(picked > 0 ? [{ key: 'sec-prev', label: 'prev section', hotkey: 'h', onPress: () => pick(picked - 1) }] : []),
          ...(picked < sections.length - 1 ? [{ key: 'sec-next', label: 'next section', hotkey: 'l', onPress: () => pick(picked + 1) }] : []),
        ]
      : []),
    { key: 'dec-open', label: 'editor', hotkey: 'o', onPress: () => openInEditor($, file.path) },
    ...(skill ? [] : [{ key: 'dec-condense', label: 'condense', hotkey: 'k', onPress: () => sendNow('Condense ' + file.name, condenseFileRequest(state.current, file), state.current) }]),
    ...(skill || hasOutline(state.current, file)
      ? []
      : [{ key: 'dec-split', label: 'split', hotkey: 't', onPress: () => sendNow('Split ' + file.name, splitRequest(state.current, file), state.current) }]),
  ]
  const topRow = (prefix) => {
    const row = (key, children) => Box({ key, flexDirection: 'row', flexWrap: 'wrap', columnGap: narrow ? 1 : 2, children })
    const stepping = [
      toDoc(prefix + 'dec-back', prefix ? '' : 'b'),
      ...(index > 0 ? [Button({ key: prefix + 'dec-prev', label: '‹ Prev', ...liveOnly(prefix, { hotkey: 'p' }), onPress: () => openDecision(index - 1) })] : []),
      ...(index < files.length - 1
        ? [Button({ key: prefix + 'dec-next', label: 'Next ›', ...liveOnly(prefix, { hotkey: 'n' }), onPress: () => openDecision(index + 1) })]
        : []),
    ]
    const tools = [
      Button({
        key: prefix + 'dec-changes',
        label: 'Changes',
        ...liveOnly(prefix, { hotkey: 'd' }),
        onPress: () => openDocDiff($, file.path, 'decision'),
      }),
      Button({
        key: prefix + 'dec-copy',
        label: 'Copy',
        ...liveOnly(prefix, { hotkey: 'y' }),
        onPress: (press) => copyDocFile($, file.path, file.name, press && press.surface),
      }),
    ]
    if (narrow) {
      const top = row(prefix + 'dec-buttons', [...stepping, moreButton(c, prefix)])
      const sectionHints = hints.filter((hint) => hint.key.startsWith('sec-'))
      const more = hints
        .filter((hint) => !hint.key.startsWith('sec-'))
        .map((hint) => Button({ key: prefix + hint.key, label: capitalised(hint.label), ...liveOnly(prefix, { hotkey: hint.hotkey }), onPress: hint.onPress }))
      return Box({
        key: prefix + 'dec-top',
        flexDirection: 'column',
        children: [
          top,
          ...(state.showMore ? [row(prefix + 'dec-more', [...tools, ...more])] : []),
          ...(prefix || !sectionHints.length ? [] : [toolStrip(c, sectionHints, 'dec-hints')]),
        ],
      })
    }
    const buttons = row(prefix + 'dec-buttons', [...stepping, ...tools])
    if (prefix) return buttons
    return Box({ key: 'dec-top', flexDirection: 'column', children: [buttons, toolStrip(c, hints, 'dec-hints')] })
  }
  const content =
    text === undefined
      ? [entry(1, isDesktop(e) ? c.Markdown({ key: 'dec-md', text: '_Loading…_' }) : Text({ key: 'dec-loading', dimColor: true, children: 'Loading…' }))]
      : listing && picked < 0
        ? sections.flatMap((section, at) => {
            const room = Math.max(SECTION_TITLE_MIN, paneColumns(e) - SECTION_TITLE_ROOM_PAD)
            const tail = section.tail && section.tail.length + 2 + SECTION_TITLE_MIN <= room ? '  ' + section.tail : ''
            const titleRoom = room - tail.length
            const mark = at === state.decisionListAt ? '› ' : ''
            const title = mark + (section.title.length > titleRoom - mark.length ? section.title.slice(0, titleRoom - mark.length - 1) + '…' : section.title)
            const label = isDesktop(e) ? { label: title + tail } : { children: [Text({ key: 'sec' + at + 't', bold: Boolean(mark), children: title }), ...(tail ? [Text({ key: 'sec' + at + 'x', dimColor: true, children: tail })] : [])] }
            const labelRow = section.group && (at === 0 || sections[at - 1].group !== section.group)
            return [
              ...(labelRow ? [entry(1, Text({ key: 'secg' + at, dimColor: true, bold: true, wrap: 'truncate-end', children: section.group }))] : []),
              entry(1, Button({ key: 'sec' + at, plain: true, ...label, onPress: () => pick(at) })),
            ]
          })
        : isDesktop(e)
          ? [entry(1, c.Markdown({ key: 'dec-md', text: reshapeTables(shown) }))]
          : [
              ...(c.Image && !narrow && state.typst === '' ?[entry(1, Text({ key: 'dec-typst-hint', dimColor: true, children: 'Rendered docs need Typst: brew install typst' }))] : []),
              ...docBody($, c, parsedDoc(shown), file.path, 'd').entries,
            ]
  return Box({
    flexDirection: 'column',
    children: [
      stickyTop(topRow),
      ...decisionTitle(c, file, index, files.length, narrow),
      listing
        ? Text({ key: 'dec-count', dimColor: true, wrap: 'truncate-end', children: picked >= 0 ? 'section ' + (picked + 1) + ' of ' + sections.length + ' · ' + sections[picked].title : sections.length + ' sections' })
        : narrow
          ? null
          : Text({ children: ' ' }),
      Box({ key: 'dec-body', flexDirection: 'column', children: bodyOf(c, content, topRowsOf(narrow)) }),
      Text({ children: ' ' }),
      Box({
        flexDirection: 'row',
        flexWrap: 'wrap',
        columnGap: 2,
        children: [
          toDoc('dec-back-end'),
          ...(picked >= 0
            ? [
                Button({ key: 'sec-list-end', label: 'List', onPress: () => pick(-1) }),
                ...(picked > 0 ? [Button({ key: 'sec-prev-end', label: '‹ Section', onPress: () => pick(picked - 1) })] : []),
                ...(picked < sections.length - 1 ? [Button({ key: 'sec-next-end', label: 'Section ›', onPress: () => pick(picked + 1) })] : []),
              ]
            : []),
          ...(isDesktop(e) ? [] : [topButton($, c)]),
        ],
      }),
    ],
  })
}
