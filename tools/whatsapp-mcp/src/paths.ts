import { chmodSync, mkdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

export function configDir(): string {
  return process.env.WHATSAPP_CONFIG_DIR || join(homedir(), '.config', 'syafiqkit', 'whatsapp')
}

export function ensureConfigDir(): string {
  const dir = configDir()
  mkdirSync(dir, { recursive: true, mode: 0o700 })
  chmodSync(dir, 0o700)
  return dir
}

const DEFAULT_RETENTION_DAYS = 30

export function retentionDays(): number {
  const set = Number(process.env.WHATSAPP_RETENTION_DAYS)
  return Number.isFinite(set) && set >= 1 ? set : DEFAULT_RETENTION_DAYS
}

export const authDir = (): string => join(configDir(), 'auth')
export const dbPath = (): string => join(configDir(), 'messages.db')
export const statusPath = (): string => join(configDir(), 'status.json')
export const lockPath = (): string => join(configDir(), 'listener.pid')
