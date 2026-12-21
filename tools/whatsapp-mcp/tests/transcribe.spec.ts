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
    expect(await transcribe(audio, script)).toEqual({ text: 'esok test' })
    expect(existsSync(audio)).toBe(false)
  })

  test.each([
    ['there is no transcriber', 'exit 2', 'no speech-to-text tool'],
    ['the tool fails', 'echo "FAILED: no transcript"; exit 1', 'failed on this file'],
    ['nothing is said', 'echo "=== note.ogg (3s)"; echo "transcribed 1 of 1"', 'no speech was recognised'],
  ])('keeps the audio and says why when %s', async (_, body, why) => {
    const { audio, script } = fixture(body)
    expect(await transcribe(audio, script)).toEqual({ problem: expect.stringContaining(why) })
    expect(existsSync(audio)).toBe(true)
  })

  test('keeps a character whole when it arrives in two chunks', async () => {
    const { audio, script } = fixture("printf 'esok \\342\\200'; sleep 0.3; printf '\\231\\n'")
    expect(await transcribe(audio, script)).toEqual({ text: 'esok ’' })
  })

  test('stops the whole process group on timeout', async () => {
    const { audio, script } = fixture('(sleep 1; touch "$1.late") & wait')
    expect(await transcribe(audio, script, 200)).toEqual({ problem: expect.stringContaining('was stopped') })
    await new Promise((done) => setTimeout(done, 1500))
    expect(existsSync(`${audio}.late`)).toBe(false)
    expect(existsSync(audio)).toBe(true)
  })
})
