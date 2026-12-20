import { chmodSync, createWriteStream, mkdirSync, readdirSync, rmSync, statSync, unlinkSync } from 'node:fs'
import { once } from 'node:events'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { Readable } from 'node:stream'
import { extensionFor, unpackRaw } from './format.ts'

const MAX_BYTES = 200 * 1024 * 1024
const KEEP_MS = 24 * 3600 * 1000

interface MediaOutcome {
  ok: boolean
  detail: string
}

function mediaDir(): string {
  const dir = join(tmpdir(), 'syafiqkit-whatsapp')
  mkdirSync(dir, { recursive: true, mode: 0o700 })
  chmodSync(dir, 0o700)
  for (const name of readdirSync(dir)) {
    const file = join(dir, name)
    try {
      if (Date.now() - statSync(file).mtimeMs > KEEP_MS) unlinkSync(file)
    } catch {
      continue
    }
  }
  return dir
}

function lengthOf(value: unknown): number {
  if (typeof value === 'number') return value
  if (typeof value === 'string') return Number(value) || 0
  const long = value as { low?: number; high?: number } | undefined
  return long?.low === undefined ? 0 : long.low + (long.high ?? 0) * 2 ** 32
}

async function saveCapped(stream: Readable, path: string): Promise<number | null> {
  const out = createWriteStream(path, { mode: 0o600 })
  let size = 0
  try {
    for await (const chunk of stream) {
      size += (chunk as Buffer).length
      if (size > MAX_BYTES) {
        stream.destroy()
        out.destroy()
        rmSync(path, { force: true })
        return null
      }
      if (!out.write(chunk)) await once(out, 'drain')
    }
    out.end()
    await once(out, 'finish')
    return size
  } catch (err) {
    stream.destroy()
    out.destroy()
    rmSync(path, { force: true })
    throw err
  }
}

export async function downloadMedia(chat: string, id: string, raw: string, fromMe: boolean): Promise<MediaOutcome> {
  try {
    const message = unpackRaw(raw)
    const part = Object.values(message)[0] as { mimetype?: string; fileName?: string; fileLength?: unknown } | undefined
    const declared = lengthOf(part?.fileLength)
    if (declared > MAX_BYTES) return { ok: false, detail: `file is ${Math.round(declared / 1048576)} MB, over the ${MAX_BYTES / 1048576} MB limit; not downloaded` }
    const { downloadMediaMessage } = await import('@whiskeysockets/baileys')
    const stream = (await downloadMediaMessage({ key: { remoteJid: chat, id, fromMe }, message } as never, 'stream', {})) as Readable
    const path = join(mediaDir(), `${id.replace(/[^A-Za-z0-9]/g, '')}.${extensionFor(part?.mimetype, part?.fileName)}`)
    const size = await saveCapped(stream, path)
    if (size === null) return { ok: false, detail: `file is over the ${MAX_BYTES / 1048576} MB limit; not saved` }
    return { ok: true, detail: `${path} (${size} bytes, ${part?.mimetype ?? 'unknown type'})` }
  } catch (err) {
    return { ok: false, detail: `could not download: ${(err as Error).message}. WhatsApp drops old media from its servers after a while; ask the sender to resend if it is old.` }
  }
}
