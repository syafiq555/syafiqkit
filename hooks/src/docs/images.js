import { ANSWER_MAX_COLUMNS, ANSWER_MAX_ROWS, ANSWER_MULTIPLEXER_ROWS, B64, DESKTOP_DRAW_CHARS, DESKTOP_PICTURE_WIDTH, MAX_IMAGE_ROWS, MAX_IMAGE_SIDE, MAX_TREE_IMAGE_SOURCE, WIDE_PICTURE_MAX_PIECES, WIDE_PICTURE_PIECE_RATIO, WIDE_PICTURE_RATIO } from '../core/constants.js'

export function hashOf(text) {
  let hash = 5381
  for (let index = 0; index < text.length; index += 1) {
    hash = ((hash * 33) ^ text.charCodeAt(index)) >>> 0
  }
  return hash.toString(16)
}

export function pngSize(base64) {
  const bytes = []
  let bits = 0
  let value = 0
  for (const char of base64.slice(0, 32)) {
    const index = B64.indexOf(char)
    if (index < 0) continue
    value = ((value << 6) | index) & 0xffff
    bits += 6
    if (bits >= 8) {
      bits -= 8
      bytes.push((value >> bits) & 255)
    }
  }
  if (bytes.length < 24) return null
  const read = (offset) =>
    ((bytes[offset] << 24) | (bytes[offset + 1] << 16) | (bytes[offset + 2] << 8) | bytes[offset + 3]) >>> 0
  return { width: read(16), height: read(20) }
}

function isOversized(size) {
  return Boolean(size) && (size.width > MAX_IMAGE_SIDE || size.height > MAX_IMAGE_SIDE)
}

export function terminalFault(image) {
  if (!image.png) return 'large'
  return isOversized(image.size) ? 'tall' : null
}

export function overBudgetPaths(newestFirst) {
  const over = new Set()
  let left = MAX_TREE_IMAGE_SOURCE
  for (const image of newestFirst) {
    if (terminalFault(image)) continue
    if (image.png.length > left) over.add(image.path)
    else left -= image.png.length
  }
  return over
}

export function answerPictureBounds(viewport, inMultiplexer = false) {
  const screenColumns = (viewport && viewport.columns) || 100
  return { columns: Math.min(ANSWER_MAX_COLUMNS, Math.max(20, screenColumns - 4)), rows: inMultiplexer ? ANSWER_MULTIPLEXER_ROWS : ANSWER_MAX_ROWS }
}

export function widePieceCount(size) {
  if (!size || !size.width || !size.height) return 1
  const ratio = size.width / size.height
  if (ratio < WIDE_PICTURE_RATIO) return 1
  return Math.min(WIDE_PICTURE_MAX_PIECES, Math.ceil(ratio / WIDE_PICTURE_PIECE_RATIO))
}

export function pictureImages(Image, picture, { key, columns, rows, alt }) {
  const whole = fitImage(picture.size, columns, rows)
  const pieces = picture.pieces || []
  if (pieces.length < 2 || whole.rows >= Math.ceil(rows / 3)) return [Image({ key, source: { file: picture.file, format: 'png' }, ...whole, alt })]
  return pieces.map((piece, index) => Image({ key: key + '-piece-' + index, source: { file: piece.file, format: 'png' }, ...fitImage(piece.size, columns, rows), alt: alt + ' (part ' + (index + 1) + ' of ' + pieces.length + ')' }))
}

export function fitImage(size, maxColumns, maxRows = MAX_IMAGE_ROWS) {
  if (!size || !size.width || !size.height) return { columns: Math.min(maxColumns, 60), rows: Math.min(15, maxRows) }
  const ratio = size.height / size.width
  let columns = Math.min(maxColumns, 255, Math.max(20, Math.ceil(size.width / 12)))
  let rows = Math.ceil((columns * ratio) / 2)
  if (rows > maxRows) {
    rows = maxRows
    columns = Math.max(10, Math.floor((rows * 2) / ratio))
  }
  return { columns, rows: Math.max(1, Math.min(rows, 255)) }
}

export function svgOf(data, mime, size, limit = DESKTOP_DRAW_CHARS, widest = DESKTOP_PICTURE_WIDTH) {
  const { width, height } = size || {}
  if (!data || !width || !height) return null
  const wide = Math.min(width, widest)
  const high = Math.round((wide * height) / width)
  const source =
    '<svg xmlns="http://www.w3.org/2000/svg" width="' + wide + '" height="' + high + '" viewBox="0 0 ' + wide + ' ' + high + '">' +
    '<image href="data:image/' + mime + ';base64,' + data + '" width="' + wide + '" height="' + high + '"/></svg>'
  if (source.length > limit) return null
  return { source, width: wide, height: high }
}

export function svgPicture(image) {
  return svgOf(image.png, 'png', image.size) || (image.preview ? svgOf(image.preview, 'jpeg', image.size) : null)
}
