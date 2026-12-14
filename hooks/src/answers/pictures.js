import { atom, read } from 'claude-code'
import { hostFsRead, hostFsStat, hostFsWrite, hostProcessRun, hostSessionCwd, hostUiResolve } from '../core/api.js'
import { ANSWER_FILE_CAP, ANSWER_IMAGE_EXT, ANSWER_PICTURES_MOSHI, ANSWER_PICTURES_PHONE, ANSWER_SCAN_CACHE, ANSWER_MISSING_RETRY_MS, ANSWER_MATH_COLUMNS, ANSWER_PICTURES_PROMPT, ANSWER_VIDEO_EXT, PICTURE_TIMEOUT_MS } from '../core/constants.js'
import { lockDown, messageOf } from '../core/format.js'
import { modLog } from '../core/log.js'
import { bumpPictures, cachedHome, cachedMultiplexer, state } from '../core/state.js'
import { hasMoshi, hasWhatsApp } from './moshi.js'
import { wantDiagrams } from '../docs/diagrams.js'
import { safeExists } from '../docs/discovery.js'
import { openInViewer } from '../docs/gallery.js'
import { answerPictureBounds, fitImage, hashOf, pictureImages, pngSize, widePieceCount } from '../docs/images.js'
import { segments } from '../docs/markdown.js'
import { enqueue, newQueue, typesetKeyOf, typesetSize, wantTypeset } from '../docs/typeset.js'

const picturesTick = atom({ plugin: 'syafiqkit', key: 'picturesTick' }, 0)

const fileQueue = newQueue()

function hasImage(node, depth = 0) {
  if (!node || typeof node !== 'object' || depth > 40) return false
  if (Array.isArray(node)) return node.some((child) => hasImage(child, depth + 1))
  if (node.type === 'Image' || node.type === 'Raster' || node.type === 'Svg') return true
  return hasImage(node.children, depth + 1) || hasImage(node.props && node.props.children, depth + 1)
}

function isFilePath(path) {
  return !/^[a-z]+:\/\//i.test(path) && path.includes('/') && /(^|\/)[^/.][^/]*\.[a-z0-9]+$/i.test(path)
}

function withoutFences(text) {
  return text.replace(/^\s*(```|~~~)[^\n]*\n[\s\S]*?^\s*\1[^\n]*$/gm, '')
}

function findPictures(text) {
  const found = []
  for (const part of segments(text)) {
    if (part.kind === 'mermaid') {
      found.push({ kind: 'mermaid', source: part.source })
      continue
    }
    if (part.kind !== 'md') continue
    const prose = withoutFences(part.text)
    for (const match of prose.replace(/`[^`\n]*`/g, '').matchAll(/\$\$([\s\S]+?)\$\$/g)) found.push({ kind: 'math', source: '$$' + match[1] + '$$' })
    for (const match of prose.matchAll(/!\[[^\]]*\]\(<?([^)\s>]+)>?\)/g)) {
      if (isFilePath(match[1]) && ANSWER_IMAGE_EXT.test(match[1])) found.push({ kind: 'image', path: match[1] })
    }
    for (const match of prose.matchAll(/(?:^|[\s`(\[])((?:~|\.{1,2})?\/?[^\s`()\[\]"']+)(?=$|[\s`)\].,;:])/gm)) {
      if (isFilePath(match[1]) && ANSWER_VIDEO_EXT.test(match[1])) found.push({ kind: 'video', path: match[1] })
    }
  }
  const seen = new Set()
  return found.filter((item) => {
    const id = item.kind + ':' + (item.source || item.path)
    if (seen.has(id)) return false
    seen.add(id)
    return true
  })
}

function resolvePath(path, cwd, home) {
  if (path.startsWith('~/')) return home + path.slice(1)
  if (path.startsWith('/')) return path
  return cwd.replace(/\/$/, '') + '/' + path.replace(/^\.\//, '')
}

async function sizeOf($, file) {
  try {
    const { base64 } = await hostFsRead($, file, { as: 'bytes' })
    const size = base64 ? pngSize(base64) : null
    if (size && size.width && size.height) return size
  } catch {}
  const ran = await hostProcessRun($, ['sips', '-g', 'pixelWidth', '-g', 'pixelHeight', file], { timeoutMs: PICTURE_TIMEOUT_MS })
  const stdout = String(ran.stdout)
  const width = Number((stdout.match(/pixelWidth:\s*(\d+)/) || [])[1])
  const height = Number((stdout.match(/pixelHeight:\s*(\d+)/) || [])[1])
  if (ran.exitCode !== 0 || !width || !height) throw new Error('could not read the picture size')
  return { width, height }
}

async function cutWidePicture($, file, size, out, dir) {
  const count = widePieceCount(size)
  if (count < 2) return []
  await hostFsWrite($, dir + '/.keep', '')
  const base = out.replace(/\.png$/i, '')
  const step = Math.ceil(size.width / count)
  const pieces = []
  for (let index = 0; index < count; index += 1) {
    const left = index * step
    const width = Math.min(step, size.width - left)
    const piece = base + '-cut-' + (index + 1) + 'of' + count + '.png'
    if (!(await safeExists($, piece))) {
      const staged = piece + '.tmp.png'
      const offset = String(Math.max(1, left))
      const ran = await hostProcessRun($, ['sips', '-c', String(size.height), String(width), '--cropOffset', '0', offset, file, '--out', staged], { cwd: dir, timeoutMs: PICTURE_TIMEOUT_MS })
      const moved = ran.exitCode === 0 ? await hostProcessRun($, ['sh', '-c', 'mv "$1" "$2"', 'sh', staged, piece], { cwd: dir, timeoutMs: PICTURE_TIMEOUT_MS }) : ran
      if (moved.exitCode !== 0) {
        await hostProcessRun($, ['sh', '-c', 'rm -f "$1"', 'sh', staged], { cwd: dir, timeoutMs: PICTURE_TIMEOUT_MS }).catch(() => null)
        throw new Error(String(moved.stderr || 'sips crop failed').trim().slice(0, 200))
      }
    }
    pieces.push({ file: piece, size: { width, height: size.height } })
  }
  await lockDown($, dir, '700')
  return pieces
}

async function readyEntry($, file, out, dir) {
  const size = await sizeOf($, file)
  const pieces = await cutWidePicture($, file, size, out, dir).catch((error) => {
    modLog($, 'wide picture not cut for ' + file + ': ' + messageOf(error).slice(0, 200))
    return []
  })
  return { status: 'ready', file, size, pieces }
}

async function convertToPng($, source, out, cwd, isImage) {
  let ran = { exitCode: 1, stderr: '' }
  if (isImage) ran = await hostProcessRun($, ['sips', '-s', 'format', 'png', source, '--out', out], { cwd, timeoutMs: PICTURE_TIMEOUT_MS }).catch(() => ran)
  if (ran.exitCode !== 0) ran = await hostProcessRun($, ['ffmpeg', '-y', '-loglevel', 'error', '-i', source, '-frames:v', '1', ...(isImage ? [] : ['-vf', 'scale=960:-2']), out], { cwd, timeoutMs: PICTURE_TIMEOUT_MS }).catch((error) => ({ exitCode: 1, stderr: messageOf(error) }))
  if (ran.exitCode !== 0) throw new Error(String(ran.stderr || ran.stdout || 'conversion failed').trim().slice(0, 200))
}

async function prepareReadBytes($, job) {
  const home = await cachedHome($)
  if (!home) throw new Error('no home folder for the picture cache')
  const dir = home + '/.claude/doc-pane-cache/answers'
  const out = dir + '/' + job.key + '.png'
  if (!(await safeExists($, out))) {
    const isPng = job.media === 'image/png'
    const encoded = dir + '/' + job.key + '.b64'
    const decoded = dir + '/' + job.key + '.src'
    const staged = dir + '/' + job.key + '.tmp.png'
    await hostFsWrite($, encoded, job.base64)
    const script = isPng ? 'base64 -d < "$1" > "$2" && mv "$2" "$3"; status=$?; rm -f "$1" "$2"; exit $status' : 'base64 -d < "$1" > "$2"; status=$?; rm -f "$1"; exit $status'
    const ran = await hostProcessRun($, ['sh', '-c', script, 'sh', encoded, decoded, out], { cwd: home, timeoutMs: PICTURE_TIMEOUT_MS })
    if (ran.exitCode !== 0) throw new Error(String(ran.stderr || 'base64 decode failed').trim().slice(0, 200))
    if (!isPng) {
      const converted = await convertToPng($, decoded, staged, home, true).then(() => true, () => false)
      const moved = await hostProcessRun($, ['sh', '-c', 'test "$4" = yes && mv "$1" "$2"; status=$?; rm -f "$1" "$3"; exit $status', 'sh', staged, out, decoded, converted ? 'yes' : 'no'], { cwd: home, timeoutMs: PICTURE_TIMEOUT_MS })
      if (!converted || moved.exitCode !== 0) throw new Error('could not convert the picture Claude read to PNG')
    }
    await lockDown($, dir, '700')
  }
  state.answerPics[job.key] = await readyEntry($, out, out, dir)
}

async function preparePicture($, job) {
  try {
    if (job.base64) {
      await prepareReadBytes($, job)
      return
    }
    if (!(await safeExists($, job.path))) {
      state.answerPics[job.key] = { status: 'missing', at: Date.now() }
      return
    }
    const home = await cachedHome($)
    if (!home) throw new Error('no home folder for the picture cache')
    const dir = home + '/.claude/doc-pane-cache/answers'
    const stat = await hostFsStat($, job.path).catch(() => null)
    const out = dir + '/' + job.key + '-' + Math.round((stat && stat.mtimeMs) || 0) + '.png'
    const isPngFile = job.kind === 'image' && /\.png$/i.test(job.path)
    if (isPngFile && !job.snapshot) {
      state.answerPics[job.key] = await readyEntry($, job.path, out, dir)
      return
    }
    if (!(await safeExists($, out))) {
      await hostFsWrite($, dir + '/.keep', '')
      try {
        await convertToPng($, job.path, out, home, job.kind === 'image')
      } catch (error) {
        if (!isPngFile) throw error
        state.answerPics[job.key] = await readyEntry($, job.path, out, dir)
        return
      }
      await lockDown($, dir, '700')
    }
    state.answerPics[job.key] = await readyEntry($, out, out, dir)
  } catch (error) {
    state.answerPics[job.key] = { status: 'error', message: messageOf(error).slice(0, 200) }
    modLog($, 'answer ' + job.kind + ' preview failed for ' + job.path + ': ' + messageOf(error).slice(0, 200))
  }
}

async function pumpPictures($) {
  if (fileQueue.busy) return
  fileQueue.busy = true
  try {
    while (fileQueue.jobs.length) {
      await preparePicture($, fileQueue.jobs.shift())
      bumpPictures($)
    }
  } finally {
    fileQueue.busy = false
  }
}

export async function answerPicturesPrompt($, e, next) {
  const result = await next(e)
  const surfaces = e.surfaces || []
  if (state.disabled || surfaces[0] !== 'terminal' || (e.traits || []).includes('print')) return result
  const phone = (await hasWhatsApp($)) ? ' ' + ANSWER_PICTURES_PHONE : ''
  const text = ANSWER_PICTURES_PROMPT + phone + ((await hasMoshi($)) ? ' ' + ANSWER_PICTURES_MOSHI : '')
  return { ...result, sections: [...result.sections, { id: 'syafiqkit:answer-pictures', text, scope: 'session' }] }
}

export function isWaiting(entry) {
  return !entry || entry.status === 'rendering'
}

export function needsFetch(entry) {
  return isWaiting(entry) || entry.status === 'missing'
}

const foundByText = new Map()

function picturesIn(text) {
  if (foundByText.has(text)) return foundByText.get(text)
  const found = findPictures(text)
  foundByText.set(text, found)
  if (foundByText.size > ANSWER_SCAN_CACHE) foundByText.delete(foundByText.keys().next().value)
  return found
}

let sessionCwd = ''

async function cwdOf($) {
  if (state.cwd) return state.cwd
  if (!sessionCwd) sessionCwd = (await hostSessionCwd($).catch(() => '')) || ''
  return sessionCwd
}

export function wantFilePictures($, items) {
  for (const item of items) {
    const known = state.answerPics[item.key]
    if (known && known.status === 'missing' && Date.now() - known.at > ANSWER_MISSING_RETRY_MS) delete state.answerPics[item.key]
    enqueue(fileQueue, state.answerPics, item.key, item)
  }
  pumpPictures($)
}

export async function answerPicturesView($, e, next) {
  const drawn = await next(e)
  if (e.surface !== 'terminal' || state.disabled) return drawn
  try {
    return await withPictures($, e, drawn)
  } catch (error) {
    modLog($, 'answer pictures failed: ' + messageOf(error).slice(0, 200))
    return drawn
  }
}

async function withPictures($, e, drawn) {
  const props = e.props || {}
  if (props.isSummary || typeof props.text !== 'string' || !props.text.trim()) return drawn
  if (!drawn || hasImage(drawn)) return drawn
  const found = picturesIn(props.text)
  if (!found.length) return drawn
  const { Box, Text, Button, Image } = hostUiResolve($, e)
  if (!Image) return drawn

  const cwd = await cwdOf($)
  const home = await cachedHome($)
  const { columns, rows } = answerPictureBounds(e.viewport, await cachedMultiplexer($))
  const mathColumns = Math.min(columns, ANSWER_MATH_COLUMNS)
  const math = found.filter((item) => item.kind === 'math').map((item) => item.source)
  const files = found
    .filter((item) => item.kind === 'image' || item.kind === 'video')
    .slice(0, ANSWER_FILE_CAP)
    .map((item) => {
      const path = resolvePath(item.path, cwd, home)
      return { kind: item.kind, path, key: hashOf(item.kind + ':' + path) }
    })
  const mathKeyOf = (source) => (state.look ? typesetKeyOf(source, mathColumns, state.look) : '')
  const diagramWaiting = found.some((item) => item.kind === 'mermaid' && isWaiting(state.diagrams[hashOf(item.source)]))
  const mathWaiting = state.typst !== '' && math.some((source) => !state.look || isWaiting(state.typeset[mathKeyOf(source)]))
  if (diagramWaiting) wantDiagrams($, props.text)
  if (mathWaiting) wantTypeset($, math, mathColumns, cwd + '/answer').catch(() => {})
  if (files.some((target) => needsFetch(state.answerPics[target.key]))) wantFilePictures($, files)
  const fileWaiting = files.some((target) => isWaiting(state.answerPics[target.key]))
  if (diagramWaiting || mathWaiting || fileWaiting) await read($, picturesTick)

  const items = []
  let fileAt = 0
  found.forEach((item, index) => {
    const key = 'ap-' + index
    if (item.kind === 'mermaid') {
      const diagram = state.diagrams[hashOf(item.source)]
      if (diagram && diagram.status === 'ready') {
        items.push(Image({ key, source: { png: diagram.png }, ...fitImage(diagram.size, columns, rows), alt: 'Mermaid diagram' }))
      } else if (diagram && diagram.status === 'error') {
        items.push(Text({ key, dimColor: true, wrap: 'truncate-end', children: 'Diagram not drawn: ' + diagram.message }))
      } else {
        items.push(Text({ key, dimColor: true, children: '… drawing the diagram (the first one downloads a browser and can take a few minutes)' }))
      }
      return
    }
    if (item.kind === 'math') {
      const entry = state.look ? state.typeset[typesetKeyOf(item.source, mathColumns, state.look)] : null
      if (entry && entry.status === 'ready' && entry.pages[0]) {
        items.push(Image({ key, source: { file: entry.pages[0].file, format: 'png' }, ...typesetSize(entry.pages[0], mathColumns, state.look.cell), alt: item.source.slice(0, 200) }))
      }
      return
    }
    const target = files[fileAt]
    fileAt += 1
    if (!target) return
    const picture = state.answerPics[target.key]
    const name = target.path.split('/').pop()
    const open = Button({ key: key + '-open', label: item.kind === 'video' ? 'Open video ' + name : 'Open ' + name, onPress: () => openInViewer($, target.path) })
    const pathLine = Text({ key: key + '-path', dimColor: true, wrap: 'truncate-start', children: target.path })
    if (picture && picture.status === 'ready') {
      items.push(Box({ key, flexDirection: 'column', children: [...pictureImages(Image, picture, { key: key + '-img', columns, rows, alt: name }), open, ...(item.kind === 'video' ? [pathLine] : [])] }))
    } else if (picture && picture.status === 'error') {
      const why = item.kind === 'video' ? 'No preview for ' + name + ' (needs ffmpeg)' : 'No preview for ' + name
      items.push(Box({ key, flexDirection: 'column', children: [Text({ key: key + '-why', dimColor: true, children: why }), open, ...(item.kind === 'video' ? [pathLine] : [])] }))
    }
  })
  if (!items.length) return drawn
  return Box({ flexDirection: 'column', children: [drawn, ...items] })
}
