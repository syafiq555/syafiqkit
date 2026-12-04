import { describe, expect, test } from 'bun:test'
import { isPrivateAddress, makeGuard } from '../src/guard.ts'

const publicResolver = async () => ['93.184.216.34']

describe('isPrivateAddress', () => {
  const refused = [
    '127.0.0.1',
    '127.255.0.9',
    '10.0.0.1',
    '172.16.5.5',
    '172.31.255.255',
    '192.168.1.1',
    '169.254.169.254',
    '100.64.0.1',
    '100.127.255.255',
    '0.0.0.0',
    '224.0.0.1',
    '255.255.255.255',
    '::1',
    '::',
    'fe80::1',
    'fc00::1',
    'fd12:3456::1',
    'ff02::1',
    '::ffff:10.0.0.1',
    '::ffff:7f00:1',
    '::ffff:169.254.169.254',
    '64:ff9b::10.0.0.1',
    '64:ff9b::a00:1',
    '64:ff9b:1::1',
    '2002:7f00:1::1',
    '::10.0.0.1',
  ]
  for (const address of refused) test(`refuses ${address}`, () => expect(isPrivateAddress(address)).toBe(true))

  const allowed = ['93.184.216.34', '8.8.8.8', '172.32.0.1', '100.63.255.255', '2606:4700:4700::1111', '::ffff:8.8.8.8', '64:ff9b::808:808']
  for (const address of allowed) test(`allows ${address}`, () => expect(isPrivateAddress(address)).toBe(false))

  test('refuses what it cannot parse', () => expect(isPrivateAddress('not-an-ip')).toBe(true))
})

describe('guard', () => {
  const guard = makeGuard({ resolver: publicResolver })

  test('passes a public host', async () => {
    await guard(new URL('https://example.com/'))
  })

  for (const url of ['http://127.0.0.1/', 'http://10.1.2.3/x', 'http://169.254.169.254/latest', 'http://[::1]/', 'http://[::ffff:10.0.0.1]/', 'http://2130706433/', 'http://0x7f.1/']) {
    test(`refuses ${url}`, async () => {
      await expect(guard(new URL(url))).rejects.toThrow(/private or reserved/)
    })
  }

  test('refuses a name that resolves privately', async () => {
    const rebinding = makeGuard({ resolver: async () => ['93.184.216.34', '10.0.0.5'] })
    await expect(rebinding(new URL('https://evil.example/'))).rejects.toThrow(/10\.0\.0\.5/)
  })

  test('refuses other schemes and embedded credentials', async () => {
    await expect(guard(new URL('file:///etc/passwd'))).rejects.toThrow(/http and https/)
    await expect(guard(new URL('ftp://example.com/'))).rejects.toThrow(/http and https/)
    await expect(guard(new URL('https://user:pw@example.com/'))).rejects.toThrow(/credentials/)
  })

  test('refuses a name that does not resolve', async () => {
    const none = makeGuard({ resolver: async () => { throw new Error('ENOTFOUND') } })
    await expect(none(new URL('https://nope.invalid/'))).rejects.toThrow(/Could not resolve/)
  })

  test('an explicit allow list lets a test reach loopback and nothing else', async () => {
    const local = makeGuard({ allowAddresses: ['127.0.0.1'] })
    await local(new URL('http://127.0.0.1:9/'))
    await expect(local(new URL('http://10.0.0.1/'))).rejects.toThrow(/private/)
  })
})
