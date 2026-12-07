import { spawnSync } from 'node:child_process'
import { linkSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs'
import { ensureConfigDir, lockPath, statusPath } from './paths.ts'

export class LockHeldError extends Error {}

export interface Status {
  pid: number
  connection: 'connecting' | 'open' | 'closed'
  since: number
  detail?: string
}

export function readStatus(): Status | null {
  try {
    return JSON.parse(readFileSync(statusPath(), 'utf8')) as Status
  } catch {
    return null
  }
}

export function writeStatus(connection: Status['connection'], detail?: string, since = Math.floor(Date.now() / 1000)): void {
  try {
    ensureConfigDir()
    const body: Status = { pid: process.pid, connection, since, detail }
    writeFileSync(statusPath(), JSON.stringify(body), { mode: 0o600 })
  } catch {
    return
  }
}

function isListener(pid: number): boolean {
  try {
    process.kill(pid, 0)
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code !== 'EPERM') return false
  }
  const command = spawnSync('ps', ['-p', String(pid), '-o', 'command='], { encoding: 'utf8' }).stdout
  return command.includes('whatsapp-mcp')
}

function lockHolder(): { pid: number; text: string } | null {
  try {
    const text = readFileSync(lockPath(), 'utf8')
    const pid = Number(text.trim())
    return { pid: pid > 0 ? pid : 0, text }
  } catch {
    return null
  }
}

export function listenerPid(): number | null {
  const holder = lockHolder()
  return holder && holder.pid > 0 && isListener(holder.pid) ? holder.pid : null
}

function createLock(): boolean {
  const staging = `${lockPath()}.${process.pid}`
  writeFileSync(staging, String(process.pid), { mode: 0o600 })
  try {
    linkSync(staging, lockPath())
    return true
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'EEXIST') return false
    throw err
  } finally {
    unlinkSync(staging)
  }
}

export function takeLock(): void {
  ensureConfigDir()
  if (!createLock()) {
    const holder = lockHolder()
    if (holder && holder.pid > 0 && holder.pid !== process.pid && isListener(holder.pid)) {
      throw new LockHeldError(`another process already holds the WhatsApp connection (pid ${holder.pid}); only one may use a linked device`)
    }
    if (holder && lockHolder()?.text === holder.text) {
      try {
        unlinkSync(lockPath())
      } catch {
        throw new LockHeldError('another process is taking the WhatsApp connection right now')
      }
    }
    if (!createLock()) throw new LockHeldError('another process is taking the WhatsApp connection right now')
  }
  if (!handlersSet) {
    handlersSet = true
    process.on('exit', releaseLock)
    for (const sig of ['SIGINT', 'SIGTERM'] as const) process.on(sig, () => process.exit(0))
  }
}

let handlersSet = false

export function releaseLock(): void {
  try {
    if (readFileSync(lockPath(), 'utf8').trim() === String(process.pid)) unlinkSync(lockPath())
  } catch {
    return
  }
}
