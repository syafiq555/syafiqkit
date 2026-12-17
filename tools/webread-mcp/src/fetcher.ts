import { Impit } from 'impit'
import { type Guard, RefusedUrl } from './guard.ts'
import { type Admission, BUCKET_CAPACITY, type HostLimiter, MAX_WAIT_MS, REFILL_MS } from './limits.ts'

export const IMPIT_ROUTE = 'impit-chrome'
export const MAX_BODY = 5 * 1024 * 1024
export const MAX_REDIRECTS = 5
export const FACEBOOK_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_11_1) AppleWebKit/601.2.4 (KHTML, like Gecko) Version/9.0.1 Safari/601.2.4 facebookexternalhit/1.1 Facebot Twitterbot/1.0'
export const SLACK_UA = 'Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)'
const ACCEPT = 'text/html,application/xhtml+xml,application/xml;q=0.9,application/json;q=0.8,*/*;q=0.7'

export interface RawResponse {
  status: number
  headers: Headers
  body: Uint8Array
  truncated: boolean
}

export interface Route {
  name: string
  send(url: string, signal: AbortSignal): Promise<RawResponse>
}

export type Attempt =
  | { kind: 'response'; route: string; status: number; finalUrl: string; headers: Headers; body: Uint8Array; truncated: boolean }
  | { kind: 'refused'; route: string; message: string }
  | { kind: 'rate_limited'; route: string; message: string }
  | { kind: 'failed'; route: string; message: string }

export async function readCapped(stream: ReadableStream<Uint8Array> | null, cap = MAX_BODY): Promise<{ body: Uint8Array; truncated: boolean }> {
  if (!stream) return { body: new Uint8Array(0), truncated: false }
  const reader = stream.getReader()
  const chunks: Uint8Array[] = []
  let total = 0
  let truncated = false
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    const chunk = value instanceof Uint8Array ? value : new Uint8Array(value as ArrayBuffer)
    if (total + chunk.length > cap) {
      chunks.push(chunk.subarray(0, cap - total))
      total = cap
      truncated = true
      await reader.cancel().catch(() => {})
      break
    }
    chunks.push(chunk)
    total += chunk.length
  }
  const body = new Uint8Array(total)
  let at = 0
  for (const chunk of chunks) {
    body.set(chunk, at)
    at += chunk.length
  }
  return { body, truncated }
}

function raceAbort<T>(work: Promise<T>, signal: AbortSignal): Promise<T> {
  if (signal.aborted) return Promise.reject(new Error('Deadline reached'))
  return new Promise<T>((resolve, reject) => {
    const onAbort = () => reject(new Error('Deadline reached'))
    signal.addEventListener('abort', onAbort, { once: true })
    work.finally(() => signal.removeEventListener('abort', onAbort)).then(resolve, reject)
  })
}

async function collect(response: Response, signal: AbortSignal): Promise<RawResponse> {
  const { body, truncated } = await raceAbort(readCapped(response.body), signal)
  return { status: response.status, headers: response.headers, body, truncated }
}

export function impitRoute(): Route {
  let client: Impit | undefined
  return {
    name: IMPIT_ROUTE,
    async send(url, signal) {
      client ??= new Impit({ browser: 'chrome', followRedirects: false })
      const response = await raceAbort(client.fetch(url, { redirect: 'manual', signal }), signal)
      return collect(response as unknown as Response, signal)
    },
  }
}

export function botRoute(name: string, userAgent: string): Route {
  return {
    name,
    async send(url, signal) {
      const response = await raceAbort(
        fetch(url, { redirect: 'manual', signal, headers: { 'user-agent': userAgent, accept: ACCEPT, 'accept-language': 'en-US,en;q=0.8' } }),
        signal,
      )
      return collect(response, signal)
    },
  }
}

export function defaultRoutes(linkPreview: boolean): Route[] {
  if (!linkPreview) return [impitRoute()]
  return [impitRoute(), botRoute('facebook-link-preview', FACEBOOK_UA), botRoute('slackbot-link-expanding', SLACK_UA)]
}

export interface HopDeps {
  guard: Guard
  limiter: HostLimiter
  sleep?: (ms: number) => Promise<unknown>
  remainingMs?: () => number
}

async function admit(host: string, deps: HopDeps): Promise<Admission> {
  const first = deps.limiter.admit(host)
  if (first.ok || first.reason !== 'tokens' || first.retryInMs > MAX_WAIT_MS || first.retryInMs >= (deps.remainingMs?.() ?? Infinity)) return first
  await (deps.sleep ?? Bun.sleep)(first.retryInMs)
  return deps.limiter.admit(host)
}

export async function fetchFollowing(route: Route, startUrl: string, deps: HopDeps, signal: AbortSignal): Promise<Attempt> {
  let current = startUrl
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    let url: URL
    try {
      url = new URL(current)
      await deps.guard(url)
    } catch (err) {
      return { kind: 'refused', route: route.name, message: err instanceof RefusedUrl ? err.message : `Invalid URL: ${(err as Error).message}` }
    }
    const admission = await admit(url.hostname, deps)
    if (!admission.ok) {
      const why =
        admission.reason === 'cooldown'
          ? 'the host answered 429 recently and is cooling down'
          : `the host is at its rate limit (${BUCKET_CAPACITY} requests burst, one more every ${REFILL_MS / 1000} s)`
      return { kind: 'rate_limited', route: route.name, message: `Not fetched: ${why}; next token in ${Math.ceil(admission.retryInMs / 1000)} s` }
    }
    let raw: RawResponse
    try {
      raw = await route.send(current, signal)
    } catch (err) {
      return { kind: 'failed', route: route.name, message: (err as Error).message }
    }
    if (raw.status === 429) deps.limiter.tooManyRequests(url.hostname)
    const location = raw.headers.get('location')
    if (raw.status >= 300 && raw.status < 400 && location && raw.status !== 304) {
      if (hop === MAX_REDIRECTS) return { kind: 'failed', route: route.name, message: `More than ${MAX_REDIRECTS} redirects` }
      try {
        current = new URL(location, url).href
      } catch {
        return { kind: 'failed', route: route.name, message: `Bad redirect target ${location}` }
      }
      continue
    }
    return { kind: 'response', route: route.name, status: raw.status, finalUrl: url.href, headers: raw.headers, body: raw.body, truncated: raw.truncated }
  }
  return { kind: 'failed', route: route.name, message: 'Redirect loop' }
}
