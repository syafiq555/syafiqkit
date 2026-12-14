import { describe, expect, test } from 'bun:test'
import { uploadErrorOf } from '../src/listener.ts'
import { failedSend } from '../src/sync.ts'

describe('upload failures', () => {
  test('keeps the server and its reason, without the upload auth', () => {
    const line = JSON.stringify({ msg: 'Error in uploading to mmg.whatsapp.net , retrying...', trace: 'Error: RateLimitingError at ?auth=secret123&token=abc\n    at upload' })
    expect(uploadErrorOf(line)).toBe('mmg.whatsapp.net: Error: RateLimitingError at ?auth=…&token=…')
  })

  test('ignores other warnings', () => {
    expect(uploadErrorOf(JSON.stringify({ msg: 'connection errored' }))).toBeUndefined()
  })

  test('a refused upload is not sent, anything else stays unsure', () => {
    expect(failedSend('Media upload failed on all hosts', 'mmg.whatsapp.net: busy').state).toBe('not-sent')
    expect(failedSend('Timed Out', '').state).toBe('unsure')
  })

  test('an upload error from a recovered attempt is not blamed for a later failure', () => {
    expect(failedSend('Timed Out', 'mmg.whatsapp.net: busy').detail).toBe('send failed: Timed Out')
  })

  test('a failure with no stack still gives a cause', () => {
    for (const trace of [undefined, '']) {
      expect(uploadErrorOf(JSON.stringify({ msg: 'Error in uploading to mmg.whatsapp.net ', trace }))).toBe('mmg.whatsapp.net: no answer (the connection failed or timed out)')
    }
  })
})
