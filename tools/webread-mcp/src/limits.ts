export const BUCKET_CAPACITY = 8
export const REFILL_MS = 7_500
export const MAX_WAIT_MS = 8_000
export const COOLDOWN_MS = 10 * 60_000

export type Admission = { ok: true } | { ok: false; reason: 'tokens' | 'cooldown'; retryInMs: number }

interface Bucket {
  tokens: number
  at: number
}

export function hostKey(hostname: string): string {
  const host = hostname.toLowerCase().replace(/\.+$/, '')
  if (host === 'reddit.com' || host.endsWith('.reddit.com')) return 'reddit.com'
  return host.replace(/^www\./, '')
}

export class HostLimiter {
  private buckets = new Map<string, Bucket>()
  private cooldowns = new Map<string, number>()

  constructor(
    private now: () => number = Date.now,
    private capacity = BUCKET_CAPACITY,
    private refillMs = REFILL_MS,
    private cooldownMs = COOLDOWN_MS,
  ) {}

  private refilled(hostname: string): Bucket {
    const host = hostKey(hostname)
    const t = this.now()
    const bucket = this.buckets.get(host) ?? { tokens: this.capacity, at: t }
    bucket.tokens = Math.min(this.capacity, bucket.tokens + (t - bucket.at) / this.refillMs)
    bucket.at = t
    this.buckets.set(host, bucket)
    return bucket
  }

  admit(hostname: string): Admission {
    const host = hostKey(hostname)
    const t = this.now()
    const until = this.cooldowns.get(host)
    if (until !== undefined) {
      if (until > t) return { ok: false, reason: 'cooldown', retryInMs: until - t }
      this.cooldowns.delete(host)
    }
    const bucket = this.refilled(host)
    if (bucket.tokens >= 1) {
      bucket.tokens -= 1
      return { ok: true }
    }
    return { ok: false, reason: 'tokens', retryInMs: Math.ceil((1 - bucket.tokens) * this.refillMs) }
  }

  tooManyRequests(hostname: string): void {
    this.cooldowns.set(hostKey(hostname), this.now() + this.cooldownMs)
  }

  available(host: string): number {
    return Math.floor(this.refilled(host).tokens)
  }

  coolingDown(hostname: string): boolean {
    const until = this.cooldowns.get(hostKey(hostname))
    return until !== undefined && until > this.now()
  }
}
