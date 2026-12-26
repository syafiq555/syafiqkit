import { closeSync, fstatSync, openSync, readSync } from 'node:fs'
import { basename } from 'node:path'

export type FileRisk = 'blocked' | 'warn' | null

const PROGRAMS = new Set('exe apk apks xapk msi bat cmd com scr pif cpl js jse vbs vbe wsf hta ps1 sh jar dmg pkg app ipa deb lnk reg iso img mobileconfig ade adp appx appxbundle cab chm diagcab diagcfg diagpkg dll ex ex_ ins isp jnlp lib mde mjs msc msix msixbundle msp mst nsh sct shb sys vb vhd vxd wsc wsh xll url scf settingcontent-ms library-ms rdp command py pyw application appref-ms ws msh'.split(' '))

const ARCHIVES = new Set('zip rar 7z gz tgz tar bz2 xz zst'.split(' '))

const ACTIVE = new Set('html htm xhtml mht mhtml svg docm dotm xlsm xltm xlsb xlam pptm ppam'.split(' '))

const DIRECTORY_ENTRY = 0x02014b50
const LOCAL_ENTRY = 0x04034b50
const SEALED = new Set(['rar', '7z'])
const END_BYTES = Buffer.from('PK\x05\x06', 'latin1')
const UNICODE_PATH = 0x7075
const LARGEST_END_RECORD = 22 + 65535
const LARGEST_DIRECTORY = 8 * 1024 * 1024
const MOST_ENTRIES = 10000

export const BLOCKED_FILE =
  'This file is a program, may hold one, or cannot be checked (RAR, 7z, a password or a broken zip), so it was not kept. Do not open it on the phone either. Tell the user, and offer a reply asking the sender for photos or a PDF.'

export const WARNING =
  'Not virus-checked: it can hide something harmful. List what is inside before opening it, run nothing from it, and tell the user.'

function extensionOf(name: string): string {
  return /\.([^./\\]+)$/.exec(name.replace(/[. \t]+$/, ''))?.[1]?.toLowerCase() ?? ''
}

export function nameRisk(name: string): FileRisk {
  const extension = extensionOf(name)
  if (PROGRAMS.has(extension) || SEALED.has(extension)) return 'blocked'
  return ARCHIVES.has(extension) || ACTIVE.has(extension) ? 'warn' : null
}

function bytesAt(file: number, position: number, length: number): Buffer {
  const buffer = Buffer.alloc(Math.max(0, length))
  return buffer.subarray(0, readSync(file, buffer, 0, buffer.length, position))
}

interface Entry {
  names: string[]
  locked: boolean
}

function unicodeName(extra: Buffer): string | null {
  for (let at = 0; at + 4 <= extra.length; at += 4 + extra.readUInt16LE(at + 2)) {
    if (extra.readUInt16LE(at) === UNICODE_PATH) return extra.toString('utf8', at + 9, at + 4 + extra.readUInt16LE(at + 2))
  }
  return null
}

function namesAt(file: number, offset: number): (string | null)[] | null {
  const header = bytesAt(file, offset, 30)
  if (header.length < 30 || header.readUInt32LE(0) !== LOCAL_ENTRY) return null
  const nameLength = header.readUInt16LE(26)
  const name = bytesAt(file, offset + 30, nameLength).toString('utf8')
  return [name, unicodeName(bytesAt(file, offset + 30 + nameLength, header.readUInt16LE(28)))]
}

function entriesOf(file: number, directory: Buffer, count: number): Entry[] | null {
  const entries: Entry[] = []
  let at = 0
  while (at + 46 <= directory.length && directory.readUInt32LE(at) === DIRECTORY_ENTRY) {
    const nameEnd = at + 46 + directory.readUInt16LE(at + 28)
    const extraEnd = nameEnd + directory.readUInt16LE(at + 30)
    const local = namesAt(file, directory.readUInt32LE(at + 42))
    if (!local) return null
    const names = [directory.toString('utf8', at + 46, nameEnd), unicodeName(directory.subarray(nameEnd, extraEnd)), ...local]
    entries.push({ names: names.filter((name) => name !== null), locked: (directory.readUInt16LE(at + 8) & 1) === 1 })
    at = extraEnd + directory.readUInt16LE(at + 32)
  }
  return entries.length === count ? entries : null
}

function zipRisk(file: number, byName: FileRisk): { risk: FileRisk } | null {
  const size = fstatSync(file).size
  const tailStart = Math.max(0, size - LARGEST_END_RECORD)
  const tail = bytesAt(file, tailStart, size - tailStart)
  const end = tail.lastIndexOf(END_BYTES)
  if (end < 0 || end + 22 > tail.length || end + 22 + tail.readUInt16LE(end + 20) !== tail.length) return null
  const count = tail.readUInt16LE(end + 10)
  const length = tail.readUInt32LE(end + 12)
  const offset = tail.readUInt32LE(end + 16)
  if (count > MOST_ENTRIES || length > LARGEST_DIRECTORY || offset !== tailStart + end - length) return { risk: 'blocked' }
  const entries = entriesOf(file, bytesAt(file, offset, length), count)
  if (!entries) return { risk: 'blocked' }
  const files = entries.flatMap(({ names, locked }) => names.filter((name) => !name.endsWith('/')).map((name) => ({ name, locked })))
  const harmful = files.some(
    ({ name, locked }) => locked || name.includes('\0') || basename(name) === 'AndroidManifest.xml' || PROGRAMS.has(extensionOf(name)) || ARCHIVES.has(extensionOf(name)),
  )
  if (harmful) return { risk: 'blocked' }
  const office = files.some(({ name }) => name === '[Content_Types].xml')
  const macros = files.some(({ name }) => basename(name) === 'vbaProject.bin')
  return { risk: office && !macros ? byName : 'warn' }
}

export function fileRisk(path: string, fileName: string): FileRisk {
  const byName = nameRisk(fileName)
  if (byName === 'blocked') return 'blocked'
  const file = openSync(path, 'r')
  try {
    const start = bytesAt(file, 0, 6).toString('latin1')
    if (start.startsWith('MZ') || start.startsWith('Rar!') || start.startsWith('7z\xbc\xaf')) return 'blocked'
    const zip = zipRisk(file, byName)
    if (zip) return zip.risk
    if (/^PK(\x03\x04|\x05\x06|\x07\x08)/.test(start) || extensionOf(fileName) === 'zip') return 'blocked'
    return start.startsWith('\x1f\x8b') ? 'warn' : byName
  } finally {
    closeSync(file)
  }
}
