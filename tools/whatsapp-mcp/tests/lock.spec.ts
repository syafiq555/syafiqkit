import { afterEach, describe, expect, test } from 'bun:test'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { Database } from 'bun:sqlite'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { ensureConfigDir, lockPath } from '../src/paths.ts'
import { listenerPid, releaseLock, takeLock } from '../src/lock.ts'
import { ingestMessages } from '../src/ingest.ts'
import { Store } from '../src/store.ts'

afterEach(() => releaseLock())

describe('lock', () => {
  test('a lock left by a dead process is taken over and released', () => {
    ensureConfigDir()
    writeFileSync(lockPath(), '999999')
    expect(listenerPid()).toBeNull()
    takeLock()
    expect(readFileSync(lockPath(), 'utf8')).toBe(String(process.pid))
    releaseLock()
    expect(existsSync(lockPath())).toBe(false)
  })
  test('an empty lock file is treated as stale, never as a holder', () => {
    ensureConfigDir()
    writeFileSync(lockPath(), '')
    takeLock()
    expect(readFileSync(lockPath(), 'utf8')).toBe(String(process.pid))
  })
  test('releasing a lock that is already gone does not throw', () => {
    releaseLock()
    releaseLock()
  })
})

describe('reads leave no statement open', () => {
  test('a limited read does not block a schema change afterwards', () => {
    const path = join(mkdtempSync(join(tmpdir(), 'wa-iter-')), 'm.db')
    const writer = new Store(path)
    const rows = Array.from({ length: 20 }, (_, i) => ({ key: { id: `m${i}`, remoteJid: '60123@s.whatsapp.net' }, messageTimestamp: 100 + i, message: { conversation: `hello ${i}` } }))
    ingestMessages(writer, rows)
    expect(writer.messages({ limit: 3 })).toHaveLength(3)
    expect(() => writer.db.run('CREATE TABLE probe (x)')).not.toThrow()
    expect(() => writer.db.run('DROP TABLE probe')).not.toThrow()
    new Database(path).close()
  })
})
