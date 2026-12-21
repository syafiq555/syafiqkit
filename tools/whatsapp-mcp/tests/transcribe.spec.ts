import { describe, expect, test } from 'bun:test'
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { transcribe } from '../src/media.ts'

function fixture(script: string): { audio: string; script: string } {
  const dir = mkdtempSync(join(tmpdir(), 'wa-transcribe-'))
  const audio = join(dir, 'note.ogg')
  const path = join(dir, 'fake.sh')
  writeFileSync(audio, 'x')
  writeFileSync(path, script)
  return { audio, script: path }
}

describe('voice note transcription', () => {
  test('returns the spoken lines only and deletes the audio', async () => {
    const { audio, script } = fixture('echo "=== note.ogg (3s)"; echo "esok test"; echo "transcribed 1 of 1"')
    expect(await transcribe(audio, script)).toBe('esok test')
    expect(existsSync(audio)).toBe(false)
  })

  test('keeps the audio when there is no transcriber', async () => {
    const { audio, script } = fixture('echo "no mlx_whisper found" >&2; exit 2')
    expect(await transcribe(audio, script)).toBeNull()
    expect(existsSync(audio)).toBe(true)
  })
})
