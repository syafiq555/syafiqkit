import { lookup } from 'node:dns/promises'
import { isIP } from 'node:net'

export type Resolver = (host: string) => Promise<string[]>
export type Guard = (url: URL) => Promise<void>

export class RefusedUrl extends Error {}

export const systemResolver: Resolver = async (host) => {
  const found = await lookup(host, { all: true, verbatim: true })
  return found.map((entry) => entry.address)
}

function v4Octets(address: string): number[] | null {
  const parts = address.split('.')
  if (parts.length !== 4) return null
  const octets = parts.map((part) => (/^\d{1,3}$/.test(part) ? Number(part) : NaN))
  return octets.every((n) => n >= 0 && n <= 255) ? octets : null
}

function privateV4(octets: number[]): boolean {
  const [a, b, c] = octets as [number, number, number, number]
  if (a === 0 || a === 10 || a === 127) return true
  if (a === 100 && b >= 64 && b <= 127) return true
  if (a === 169 && b === 254) return true
  if (a === 172 && b >= 16 && b <= 31) return true
  if (a === 192 && b === 0 && (c === 0 || c === 2)) return true
  if (a === 192 && b === 168) return true
  if (a === 198 && (b === 18 || b === 19)) return true
  if (a === 198 && b === 51 && c === 100) return true
  if (a === 203 && b === 0 && c === 113) return true
  if (a >= 224) return true
  return false
}

function v6Groups(address: string): number[] | null {
  let text = address.split('%')[0] as string
  const tail = text.match(/(\d+\.\d+\.\d+\.\d+)$/)
  if (tail) {
    const octets = v4Octets(tail[1] as string)
    if (!octets) return null
    const hi = ((octets[0] as number) << 8) | (octets[1] as number)
    const lo = ((octets[2] as number) << 8) | (octets[3] as number)
    text = text.slice(0, text.length - (tail[1] as string).length) + hi.toString(16) + ':' + lo.toString(16)
  }
  const halves = text.split('::')
  if (halves.length > 2) return null
  const head = halves[0] ? (halves[0] as string).split(':') : []
  const rest = halves.length === 2 && halves[1] ? (halves[1] as string).split(':') : []
  const fill = halves.length === 2 ? 8 - head.length - rest.length : 0
  if (fill < 0 || (halves.length === 1 && head.length !== 8)) return null
  const groups = [...head, ...Array(fill).fill('0'), ...rest].map((g) => parseInt(g, 16))
  return groups.length === 8 && groups.every((g) => Number.isInteger(g) && g >= 0 && g <= 0xffff) ? groups : null
}

function embeddedV4(hi: number, lo: number): number[] {
  return [hi >> 8, hi & 255, lo >> 8, lo & 255]
}

function privateV6(groups: number[]): boolean {
  const [g0, g1, g2, g3, g4, g5, g6, g7] = groups as [number, number, number, number, number, number, number, number]
  const upperZero = g0 === 0 && g1 === 0 && g2 === 0 && g3 === 0
  if (upperZero && g4 === 0 && g5 === 0 && g6 === 0 && (g7 === 0 || g7 === 1)) return true
  if (upperZero && g4 === 0 && (g5 === 0xffff || g5 === 0)) return privateV4(embeddedV4(g6, g7))
  if (g0 === 0x64 && g1 === 0xff9b && g2 === 1) return true
  if (g0 === 0x64 && g1 === 0xff9b && g2 === 0 && g3 === 0 && g4 === 0 && g5 === 0) return privateV4(embeddedV4(g6, g7))
  if (g0 === 0x2002) return privateV4(embeddedV4(g1, g2))
  if (g0 === 0x2001 && (g1 === 0 || g1 === 0xdb8)) return true
  if ((g0 & 0xfe00) === 0xfc00) return true
  if ((g0 & 0xffc0) === 0xfe80) return true
  if ((g0 & 0xff00) === 0xff00) return true
  return false
}

export function isPrivateAddress(address: string): boolean {
  const kind = isIP(address)
  if (kind === 4) {
    const octets = v4Octets(address)
    return octets ? privateV4(octets) : true
  }
  if (kind === 6) {
    const groups = v6Groups(address)
    return groups ? privateV6(groups) : true
  }
  return true
}

export interface GuardOptions {
  resolver?: Resolver
  allowAddresses?: string[]
}

export function makeGuard(options: GuardOptions = {}): Guard {
  const resolver = options.resolver ?? systemResolver
  const allowed = new Set(options.allowAddresses ?? [])
  return async (url) => {
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      throw new RefusedUrl(`Only http and https URLs are read (got ${url.protocol})`)
    }
    if (url.username || url.password) throw new RefusedUrl('URLs with embedded credentials are refused')
    const host = url.hostname.replace(/^\[|\]$/g, '')
    if (!host) throw new RefusedUrl('URL has no host')
    let addresses: string[]
    if (isIP(host)) {
      addresses = [host]
    } else {
      try {
        addresses = await resolver(host)
      } catch (err) {
        throw new RefusedUrl(`Could not resolve ${host}: ${(err as Error).message}`)
      }
    }
    if (addresses.length === 0) throw new RefusedUrl(`${host} resolved to no address`)
    for (const address of addresses) {
      if (allowed.has(address)) continue
      if (isPrivateAddress(address)) {
        throw new RefusedUrl(`Refused: ${host} resolves to a private or reserved address (${address})`)
      }
    }
  }
}
