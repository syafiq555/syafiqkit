import { createHash } from 'node:crypto'
import { readFileSync, realpathSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, isAbsolute, relative, sep } from 'node:path'
import { configDir } from './paths.ts'

const MB = 1024 * 1024
export const ATTACH_MAX_BYTES = 25 * MB

const MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  mp4: 'video/mp4',
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  csv: 'text/csv',
  txt: 'text/plain',
  md: 'text/markdown',
  zip: 'application/zip',
  ogg: 'audio/ogg',
  mp3: 'audio/mpeg',
  gif: 'image/gif',
  heic: 'image/heic',
  svg: 'image/svg+xml',
}

const SECRET_NAME = /(^|[._-])(env|pem|key|p12|pfx|keystore)([._-]|$)|^\.env|^\.(npmrc|netrc|pgpass|htpasswd|git-credentials)$|id_(rsa|dsa|ecdsa|ed25519)|credential|secret|password|token|api-?key|keychain|kubeconfig|authorized_keys|service-?account/i

const PRIVATE_HOME_FOLDERS = ['Library']

export interface AttachedFile {
  path: string
  name: string
  size: number
  mime: string
  kind: 'image' | 'video' | 'document'
  sha: string
  bytes: Buffer
}

function realOrNull(path: string): string | null {
  try {
    return realpathSync(path)
  } catch {
    return null
  }
}

function insideHome(real: string): string[] | null {
  const fromHome = relative(homedir(), real)
  return fromHome.startsWith('..') || isAbsolute(fromHome) ? null : fromHome.split(sep)
}

function inside(parent: string, child: string): boolean {
  const from = relative(parent, child)
  return !from.startsWith('..') && !isAbsolute(from)
}

function kindOf(mime: string): AttachedFile['kind'] {
  if (mime.startsWith('image/')) return 'image'
  if (mime === 'video/mp4') return 'video'
  return 'document'
}

export function inspectFile(path: string): { error: string } | AttachedFile {
  if (!isAbsolute(path)) return { error: 'the file must be given as a full path.' }
  const real = realOrNull(path)
  if (!real) return { error: `no file at ${path}.` }
  const info = statSync(real)
  if (!info.isFile()) return { error: `${path} is not a regular file.` }
  const name = basename(real)
  const config = realOrNull(configDir()) ?? configDir()
  const parts = insideHome(real)
  const privateFolder = parts?.some((part, index) => part.startsWith('.') || (index === 0 && PRIVATE_HOME_FOLDERS.includes(part)))
  if (inside(config, real) || privateFolder || SECRET_NAME.test(name)) return { error: `${name} looks like a credential, a key or an app's private folder; it is never sent through this tool. If the user is sure it is harmless, they can copy it to an ordinary folder and ask again.` }
  if (info.size === 0) return { error: `${name} is empty.` }
  if (info.size > ATTACH_MAX_BYTES) return { error: `${name} is ${Math.round(info.size / MB)} MB, over the ${ATTACH_MAX_BYTES / MB} MB limit.` }
  const bytes = readFileSync(real)
  if (bytes.length > ATTACH_MAX_BYTES) return { error: `${name} grew past the ${ATTACH_MAX_BYTES / MB} MB limit while it was read.` }
  const extension = /\.([a-z0-9]{1,5})$/i.exec(name)?.[1]?.toLowerCase() ?? ''
  const mime = MIME[extension] ?? 'application/octet-stream'
  const sha = createHash('sha256').update(bytes).digest('hex').slice(0, 16)
  return { path: real, name, size: bytes.length, mime, kind: kindOf(mime), sha, bytes }
}

export function describeFile(file: AttachedFile): string {
  const size = file.size >= MB ? `${(file.size / MB).toFixed(1)} MB` : `${Math.max(1, Math.round(file.size / 1024))} KB`
  return `${file.name} (${file.kind}, ${size}, ${file.mime}, sha ${file.sha})`
}

export function contentOf(file: AttachedFile, caption: string): Record<string, unknown> {
  const media = { mimetype: file.mime, ...(caption ? { caption } : {}) }
  if (file.kind === 'image') return { image: file.bytes, ...media }
  if (file.kind === 'video') return { video: file.bytes, ...media }
  return { document: file.bytes, fileName: file.name, ...media }
}
