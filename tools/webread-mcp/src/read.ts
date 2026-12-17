import { ExtractionTimeout, type Extractor, sharedExtractor } from './extractor.ts'
import { type Attempt, type HopDeps, IMPIT_ROUTE, type Route, defaultRoutes, fetchFollowing } from './fetcher.ts'
import { type Guard, makeGuard } from './guard.ts'
import { HostLimiter } from './limits.ts'
import type { Options } from './options.ts'
import { type PdfReader, readPdf } from './pdf.ts'
import { REDDIT_ROUTE, redditJsonUrl, renderRedditJson } from './reddit.ts'
import { SHOT_BUDGET_MS, type Shot, findChromium, takeScreenshot } from './screenshot.ts'
import { type Facts, type Verdict, judge } from './verdict.ts'

export const DEADLINE_MS = 25_000
const CACHE_MS = 5 * 60_000
const CACHE_ENTRIES = 20

export interface Candidate {
  route: string
  status: number
  finalUrl: string
  verdict: Verdict
  reason: string
  title: string
  ogTitle: string
  ogDescription: string
  text: string
  bodyTruncated: boolean
  fetched: boolean
  terminal?: boolean
}

export interface ReaderDeps {
  guard: Guard
  limiter: HostLimiter
  routes: Route[]
  readPdf: PdfReader
  deadlineMs: number
  now: () => number
  sleep?: (ms: number) => Promise<unknown>
  extract?: Extractor
  recipe?: (url: string) => string | null
  browser?: () => string | null
  shotBudgetMs?: number
  screenshots?: boolean
}

export function defaultDeps(options: Options): ReaderDeps {
  return { guard: makeGuard(), limiter: new HostLimiter(), routes: defaultRoutes(options.linkPreview), readPdf, deadlineMs: DEADLINE_MS, now: Date.now, screenshots: options.screenshots }
}

type Kind = Facts['kind']

function kindOf(contentType: string, body: Uint8Array): Kind {
  const type = contentType.toLowerCase()
  const head = new TextDecoder('utf-8').decode(body.subarray(0, 1024)).trimStart()
  if (head.startsWith('%PDF') || type.includes('application/pdf')) return 'pdf'
  if (type.includes('html') || type.includes('xhtml')) return 'html'
  if (type.startsWith('text/') || type.includes('json') || type.includes('xml') || type.includes('javascript') || type.includes('csv')) return 'text'
  if ((type === '' || type.includes('octet-stream')) && /^(<!doctype html|<html|<head|<body)/i.test(head)) return 'html'
  if ((type === '' || type.includes('octet-stream')) && !body.subarray(0, 512).includes(0)) return 'text'
  return 'binary'
}

function decode(body: Uint8Array, contentType: string): string {
  const header = contentType.match(/charset=["']?([\w-]+)/i)?.[1]
  const sniff = new TextDecoder('utf-8').decode(body.subarray(0, 2048)).match(/<meta[^>]+charset=["']?([\w-]+)/i)?.[1]
  for (const label of [header, sniff, 'utf-8']) {
    if (!label) continue
    try {
      return new TextDecoder(label as 'utf-8').decode(body)
    } catch {}
  }
  return ''
}

function empty(route: string, finalUrl: string, verdict: Verdict, reason: string, fetched: boolean): Candidate {
  return { route, status: 0, finalUrl, verdict, reason, title: '', ogTitle: '', ogDescription: '', text: '', bodyTruncated: false, fetched }
}

async function toCandidate(attempt: Attempt, requestedUrl: string, deps: ReaderDeps, remainingMs: () => number): Promise<Candidate> {
  if (attempt.kind === 'refused') return empty(attempt.route, requestedUrl, 'error', attempt.message, false)
  if (attempt.kind === 'rate_limited') return empty(attempt.route, requestedUrl, 'rate_limited', attempt.message, false)
  if (attempt.kind === 'failed') return empty(attempt.route, requestedUrl, 'error', attempt.message, true)

  const contentType = attempt.headers.get('content-type') ?? ''
  const kind = kindOf(contentType, attempt.body)
  let text = ''
  let html = ''
  let extracted: Facts['extracted'] = null

  if (kind === 'html') {
    html = decode(attempt.body, contentType)
    try {
      extracted = await (deps.extract ?? sharedExtractor.run)(html, attempt.finalUrl, remainingMs)
    } catch (err) {
      const timedOut = err instanceof ExtractionTimeout
      const reason = timedOut ? err.message : `Could not extract text from the page: ${(err as Error).message}`
      return { ...empty(attempt.route, attempt.finalUrl, 'error', reason, true), status: attempt.status, terminal: timedOut }
    }
    text = extracted.text
  } else if (kind === 'text') {
    text = decode(attempt.body, contentType).trim()
  } else if (kind === 'pdf' && attempt.status < 400) {
    const result = await deps.readPdf(attempt.body, remainingMs())
    if (!result.ok) return { ...empty(attempt.route, attempt.finalUrl, 'error', result.message, true), status: attempt.status, terminal: true }
    text = result.text
  }

  const verdict = judge({ status: attempt.status, kind, requestedUrl, finalUrl: attempt.finalUrl, html, extracted, textChars: text.length })
  return {
    route: attempt.route,
    status: attempt.status,
    finalUrl: attempt.finalUrl,
    verdict: verdict.verdict,
    reason: verdict.reason,
    title: extracted?.title ?? '',
    ogTitle: extracted?.ogTitle ?? '',
    ogDescription: extracted?.ogDescription ?? '',
    text,
    bodyTruncated: (attempt.body.length > 0 && attempt.truncated) || Boolean(extracted?.cut),
    fetched: true,
  }
}

function richer(best: Candidate | null, next: Candidate): Candidate {
  if (!best) return next
  if (next.fetched && !best.fetched) return next
  if (!next.fetched && best.fetched) return best
  const hasOg = (c: Candidate) => Boolean(c.ogTitle || c.ogDescription)
  if (hasOg(next) !== hasOg(best)) return hasOg(next) ? next : best
  return next.text.length > best.text.length ? next : best
}

function onReddit(finalUrl: string): boolean {
  try {
    const host = new URL(finalUrl).hostname.toLowerCase()
    return host === 'reddit.com' || host.endsWith('.reddit.com')
  } catch {
    return false
  }
}

async function redditRecipe(url: string, deps: ReaderDeps, hop: HopDeps, signal: AbortSignal, remainingMs: () => number): Promise<Candidate | null> {
  const jsonUrl = (deps.recipe ?? redditJsonUrl)(url)
  if (!jsonUrl) return null
  for (const route of deps.routes.filter((r) => r.name !== IMPIT_ROUTE)) {
    if (signal.aborted) return null
    const attempt = await fetchFollowing(route, jsonUrl, hop, signal)
    if (attempt.kind === 'refused') return null
    if (attempt.kind === 'rate_limited' || (attempt.kind === 'response' && attempt.status === 429)) return toCandidate(attempt, url, deps, remainingMs)
    if (attempt.kind !== 'response') continue
    if (attempt.status !== 200 || !onReddit(attempt.finalUrl)) continue
    const page = renderRedditJson(new TextDecoder('utf-8').decode(attempt.body), url)
    if (!page) continue
    return {
      ...empty(REDDIT_ROUTE, attempt.finalUrl, 'real', `Rendered from ${attempt.finalUrl} fetched as ${attempt.route}`, true),
      status: attempt.status,
      title: page.title,
      text: page.text,
      bodyTruncated: attempt.truncated,
    }
  }
  return null
}

export async function ladder(url: string, deps: ReaderDeps): Promise<Candidate> {
  const signal = AbortSignal.timeout(deps.deadlineMs)
  const endsAt = deps.now() + deps.deadlineMs
  const remainingMs = () => endsAt - deps.now()
  const hop: HopDeps = { guard: deps.guard, limiter: deps.limiter, sleep: deps.sleep, remainingMs }
  const recipe = await redditRecipe(url, deps, hop, signal, remainingMs)
  if (recipe) return recipe
  let best: Candidate | null = null
  for (const route of deps.routes) {
    if (signal.aborted) break
    const attempt = await fetchFollowing(route, url, hop, signal)
    const candidate = await toCandidate(attempt, url, deps, remainingMs)
    if (candidate.verdict === 'real' || candidate.verdict === 'not_found' || candidate.terminal || attempt.kind === 'refused') return candidate
    if (candidate.verdict === 'rate_limited' && (candidate.fetched || !best)) return candidate
    best = richer(best, candidate)
    if (attempt.kind === 'rate_limited') {
      return { ...best, reason: `${best.reason}; later routes not tried (${attempt.message})` }
    }
  }
  if (!best) return empty('none', url, 'error', 'The 25 s deadline passed before any route answered', false)
  if (signal.aborted && best.verdict !== 'real') return { ...best, reason: `${best.reason}; the 25 s deadline stopped the remaining routes` }
  return best
}

export class PageReader {
  private cache = new Map<string, { at: number; candidate: Candidate }>()

  constructor(private deps: ReaderDeps) {}

  async read(url: string, offset: number): Promise<Candidate> {
    if (offset > 0) {
      const hit = this.cache.get(url)
      if (hit && this.deps.now() - hit.at < CACHE_MS) return hit.candidate
    }
    const candidate = await ladder(url, this.deps)
    if (candidate.verdict === 'real') {
      this.cache.set(url, { at: this.deps.now(), candidate })
      while (this.cache.size > CACHE_ENTRIES) this.cache.delete(this.cache.keys().next().value as string)
    }
    return candidate
  }

  async screenshot(requestedUrl: string, candidate: Candidate, offset: number): Promise<Shot> {
    if (!this.deps.screenshots) return { ok: false, reason: 'screenshots are switched off' }
    if (offset > 0) return { ok: false, reason: 'only taken on the first page (offset 0)' }
    if (!candidate.fetched) return { ok: false, reason: 'the page was not fetched' }
    if (candidate.verdict === 'not_found' || candidate.verdict === 'rate_limited') {
      return { ok: false, reason: `skipped because the verdict is ${candidate.verdict}` }
    }
    return takeScreenshot(candidate.route === REDDIT_ROUTE ? requestedUrl : candidate.finalUrl, {
      guard: this.deps.guard,
      limiter: this.deps.limiter,
      budgetMs: this.deps.shotBudgetMs ?? SHOT_BUDGET_MS,
      executable: this.deps.browser ?? findChromium,
    })
  }
}
