import { existsSync, mkdirSync, readdirSync, rmSync, statSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'
import { Impit } from 'impit'
import type { Browser, Page, Route as PwRoute } from 'playwright-core'
import { sharedExtractor } from './extractor.ts'
import { readCapped } from './fetcher.ts'
import { type Guard, RefusedUrl } from './guard.ts'
import { type HostLimiter, MAX_WAIT_MS } from './limits.ts'
import { type Verdict, judge } from './verdict.ts'

export const SHOT_BUDGET_MS = 20_000
export const SHOT_MAX_BYTES = 1024 * 1024
const SHOT_WIDTH = 1280
const SHOT_VIEWPORT_HEIGHT = 800
const SHOT_MAX_HEIGHT = 1600
const SETTLE_MS = 3_000
const CAPTURE_RESERVE_MS = 3_000
const HOP_TIMEOUT_MS = 8_000
const MAX_HOPS = 5
const INSTALL_HINT = 'run: bunx playwright install chromium-headless-shell'

interface Taken {
  ok: true
  jpeg: Uint8Array
  width: number
  height: number
  pageHeight: number
  file?: string
  finalUrl: string
  refused: number
  verdict: Verdict
  verdictReason: string
}

export type Shot = Taken | { ok: false; reason: string }

export interface ShotDeps {
  guard: Guard
  limiter: HostLimiter
  budgetMs: number
  executable: () => string | null
}

function playwrightRoots(): string[] {
  const roots = [process.env.PLAYWRIGHT_BROWSERS_PATH, join(homedir(), 'Library/Caches/ms-playwright'), join(homedir(), '.cache/ms-playwright')]
  return roots.filter((root): root is string => Boolean(root && root !== '0' && existsSync(root)))
}

const BUILDS: { prefix: string; binaries: string[] }[] = [
  {
    prefix: 'chromium_headless_shell-',
    binaries: [
      'chrome-headless-shell-mac-arm64/chrome-headless-shell',
      'chrome-headless-shell-mac-x64/chrome-headless-shell',
      'chrome-headless-shell-linux64/chrome-headless-shell',
      'chrome-linux/headless_shell',
    ],
  },
  {
    prefix: 'chromium-',
    binaries: [
      'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing',
      'chrome-mac-x64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing',
      'chrome-linux64/chrome',
      'chrome-linux/chrome',
    ],
  },
]

const SYSTEM_CHROMES = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
]

export function findChromium(): string | null {
  for (const { prefix, binaries } of BUILDS) {
    for (const root of playwrightRoots()) {
      const revisions = readdirSync(root)
        .filter((name) => name.startsWith(prefix) && /^\d+$/.test(name.slice(prefix.length)))
        .sort((a, b) => Number(b.slice(prefix.length)) - Number(a.slice(prefix.length)))
      for (const revision of revisions) {
        for (const binary of binaries) {
          const path = join(root, revision, binary)
          if (existsSync(path)) return path
        }
      }
    }
  }
  return SYSTEM_CHROMES.find((path) => existsSync(path)) ?? null
}

class ShotFailed extends Error {}
class BudgetSpent extends ShotFailed {}

function within<T>(work: Promise<T>, ms: number, what: string): Promise<T> {
  if (ms <= 1) {
    work.catch(() => {})
    return Promise.reject(new BudgetSpent(`the screenshot's time budget ran out before: ${what.toLowerCase()}`))
  }
  let timer: ReturnType<typeof setTimeout> | undefined
  const late = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new ShotFailed(`${what} took over ${Math.round(ms / 1000)} s`)), ms)
  })
  return Promise.race([work, late]).finally(() => clearTimeout(timer))
}

const KEEP_FILES_MS = 24 * 60 * 60_000

export async function saveShot(jpeg: Uint8Array, url: string, dir = join(tmpdir(), 'webread')): Promise<string | undefined> {
  try {
    mkdirSync(dir, { recursive: true })
    const cutoff = Date.now() - KEEP_FILES_MS
    for (const name of readdirSync(dir)) {
      const path = join(dir, name)
      try {
        if (name.endsWith('.jpg') && statSync(path).mtimeMs < cutoff) rmSync(path, { force: true })
      } catch {}
    }
    const host = new URL(url).hostname.replace(/[^a-z0-9.-]/gi, '_').slice(0, 60)
    const path = join(dir, `${host}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`)
    await Bun.write(path, jpeg)
    return path
  } catch {
    return undefined
  }
}

const LAUNCH_ARGS = [
  '--force-webrtc-ip-handling-policy=disable_non_proxied_udp',
  '--proxy-server=http://127.0.0.1:9',
  '--proxy-bypass-list=<-loopback>',
]

export async function takeScreenshot(url: string, deps: ShotDeps): Promise<Shot> {
  let executable: string | null
  try {
    executable = deps.executable()
  } catch (err) {
    return { ok: false, reason: `could not look for Chromium: ${(err as Error).message.split('\n')[0]}` }
  }
  if (!executable) return { ok: false, reason: `no Chromium found; ${INSTALL_HINT}` }
  const endsAt = Date.now() + deps.budgetMs
  const left = () => Math.max(1, endsAt - Date.now())
  const session: Session = { refused: 0, mainStop: '', redirectTo: '', truncated: false, left }
  let chromium: typeof import('playwright-core').chromium
  try {
    chromium = (await import('playwright-core')).chromium
  } catch {
    return { ok: false, reason: 'the playwright-core package is missing; run: bun install in the webread-mcp folder' }
  }
  const launching = chromium.launch({ executablePath: executable, headless: true, args: LAUNCH_ARGS })
  let browser: Browser | undefined
  try {
    browser = await within(launching, left(), 'Starting the browser')
    const context = await within(
      browser.newContext({ viewport: { width: SHOT_WIDTH, height: SHOT_VIEWPORT_HEIGHT }, deviceScaleFactor: 1, serviceWorkers: 'block', acceptDownloads: false }),
      left(),
      'Opening a browser context',
    )
    const page = await within(context.newPage(), left(), 'Opening a tab')
    page.on('dialog', (dialog) => dialog.dismiss().catch(() => {}))
    await within(context.routeWebSocket(() => true, (ws) => ws.close()), left(), 'Blocking WebSockets')
    const client = new Impit({ browser: 'chrome', followRedirects: false })
    await within(context.route('**/*', (route) => guardedRoute(route, page.mainFrame(), client, deps, session)), left(), 'Routing requests')

    let target = url
    let response = null
    for (let hop = 0; ; hop++) {
      session.redirectTo = ''
      const answer = await within(page.goto(target, { waitUntil: 'domcontentloaded', timeout: left() }), left(), 'Loading the page').catch((err) => {
        if (session.mainStop || session.redirectTo) return null
        throw err
      })
      if (!session.redirectTo && !session.mainStop) {
        response = answer ?? response
        if (response && response.status() === 429) return { ok: false, reason: 'the host answered 429; it is cooling down for 10 minutes' }
        const settle = Math.min(SETTLE_MS, left() - CAPTURE_RESERVE_MS)
        if (settle > 1) await within(page.waitForLoadState('networkidle', { timeout: settle }), settle, 'Settling').catch(() => {})
      }
      if (session.mainStop) return { ok: false, reason: session.mainStop }
      if (!session.redirectTo) break
      if (hop >= MAX_HOPS) return { ok: false, reason: `more than ${MAX_HOPS} redirects` }
      target = session.redirectTo
    }

    const pageHeight = await within(
      page.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body?.scrollHeight ?? 0)),
      Math.min(3_000, left()),
      'Measuring the page',
    ).catch((err) => {
      if (err instanceof BudgetSpent) throw err
      if (err instanceof ShotFailed) throw new ShotFailed(`the page stopped responding (${err.message})`)
      return SHOT_VIEWPORT_HEIGHT
    })
    const height = Math.max(1, Math.min(SHOT_MAX_HEIGHT, pageHeight))
    let jpeg: Uint8Array = new Uint8Array(0)
    for (const quality of [70, 50, 35]) {
      jpeg = await within(
        page.screenshot({ type: 'jpeg', quality, fullPage: true, clip: { x: 0, y: 0, width: SHOT_WIDTH, height }, timeout: left() }),
        left(),
        'Taking the screenshot',
      )
      if (jpeg.length <= SHOT_MAX_BYTES) break
    }
    if (jpeg.length > SHOT_MAX_BYTES) return { ok: false, reason: `the screenshot stayed over ${SHOT_MAX_BYTES / 1024} KB` }
    const rendered = await judgeRendered(page, url, response?.status() ?? 200, left)
    const verdictReason = session.truncated ? `${rendered.verdictReason}; a response over 5 MB was cut` : rendered.verdictReason
    return { ok: true, jpeg, width: SHOT_WIDTH, height, pageHeight: Math.max(height, pageHeight), finalUrl: page.url(), refused: session.refused, verdict: rendered.verdict, verdictReason }
  } catch (err) {
    const message = (err as Error).message.split('\n')[0] ?? 'unknown error'
    if (message.includes('Download is starting')) return { ok: false, reason: 'the URL is a download, not a page; nothing to render' }
    return { ok: false, reason: err instanceof ShotFailed ? message : `the browser failed: ${message}` }
  } finally {
    if (browser) await within(browser.close(), 5_000, 'Closing the browser').catch(() => {})
    else launching.then((late) => late.close()).catch(() => {})
  }
}

interface Session {
  refused: number
  mainStop: string
  redirectTo: string
  truncated: boolean
  left: () => number
}

async function judgeRendered(page: Page, requestedUrl: string, status: number, left: () => number): Promise<Pick<Taken, 'verdict' | 'verdictReason'>> {
  try {
    const html = await within(page.content(), Math.min(5_000, left()), 'Reading the rendered page')
    const extracted = await sharedExtractor.run(html, page.url(), left)
    const judged = judge({ status, kind: 'html', requestedUrl, finalUrl: page.url(), html, extracted, textChars: extracted.text.length })
    return { verdict: judged.verdict, verdictReason: judged.reason }
  } catch (err) {
    return { verdict: 'error', verdictReason: `could not judge the rendered page: ${(err as Error).message.split('\n')[0]}` }
  }
}

const FORWARDED = new Set(['accept', 'accept-language', 'content-type', 'origin', 'range', 'referer'])
const NOT_FULFILLED = new Set(['content-encoding', 'content-length', 'transfer-encoding', 'connection', 'set-cookie'])

function forwardedHeaders(headers: Record<string, string>): Record<string, string> {
  return Object.fromEntries(Object.entries(headers).filter(([name]) => FORWARDED.has(name.toLowerCase())))
}

function fulfilledHeaders(headers: Headers): Record<string, string> {
  const kept: Record<string, string> = {}
  headers.forEach((value, name) => {
    if (!NOT_FULFILLED.has(name.toLowerCase())) kept[name] = value
  })
  return kept
}

async function admitWaiting(host: string, deps: ShotDeps, session: Session): Promise<string> {
  let admission = deps.limiter.admit(host)
  if (!admission.ok && admission.reason === 'tokens' && admission.retryInMs <= MAX_WAIT_MS && admission.retryInMs < session.left()) {
    await Bun.sleep(admission.retryInMs)
    admission = deps.limiter.admit(host)
  }
  if (admission.ok) return ''
  return admission.reason === 'cooldown'
    ? 'the host answered 429 recently and is cooling down'
    : `the host is at its rate limit; next token in ${Math.ceil(admission.retryInMs / 1000)} s`
}

async function guardedRoute(route: PwRoute, mainFrame: unknown, client: Impit, deps: ShotDeps, session: Session): Promise<void> {
  const request = route.request()
  let isMain = false
  try {
    isMain = request.isNavigationRequest() && request.frame() === mainFrame
  } catch {}
  let current = request.url()
  let method = request.method()
  let body = request.postDataBuffer() ?? undefined
  try {
    for (let hop = 0; hop <= MAX_HOPS; hop++) {
      const url = new URL(current)
      if (hop === 0 && (url.protocol === 'data:' || url.protocol === 'blob:')) return await route.continue()
      try {
        await deps.guard(url)
      } catch (err) {
        session.refused += 1
        const why = err instanceof RefusedUrl ? err.message : `invalid URL ${current}`
        if (isMain) session.mainStop = `the page or its redirect was refused: ${why}`
        return await route.abort('blockedbyclient')
      }
      if (isMain) {
        const stop = await admitWaiting(url.hostname, deps, session)
        if (stop) {
          session.mainStop = stop
          return await route.abort('blockedbyclient')
        }
      }
      const response = await client.fetch(current, {
        method: method as 'GET',
        headers: forwardedHeaders(request.headers()),
        body,
        signal: AbortSignal.timeout(Math.min(HOP_TIMEOUT_MS, session.left())),
      })
      if (response.status === 429) deps.limiter.tooManyRequests(url.hostname)
      const location = response.headers.get('location')
      if (response.status >= 300 && response.status < 400 && response.status !== 304 && location) {
        const next = new URL(location, current).href
        if (isMain) {
          const scheme = new URL(next).protocol
          if (scheme !== 'http:' && scheme !== 'https:') {
            session.refused += 1
            session.mainStop = `the page redirected to a ${scheme} URL, which is refused`
          } else {
            session.redirectTo = next
          }
          return await route.abort('aborted')
        }
        if (response.status !== 307 && response.status !== 308) {
          method = 'GET'
          body = undefined
        }
        current = next
        continue
      }
      const read = await readCapped(response.body as ReadableStream<Uint8Array> | null)
      if (read.truncated) session.truncated = true
      return await route.fulfill({ status: response.status, headers: fulfilledHeaders(response.headers as unknown as Headers), body: Buffer.from(read.body) })
    }
    await route.abort('failed')
  } catch (err) {
    if (isMain) session.mainStop ||= `fetching the page failed: ${(err as Error).message.split('\n')[0]}`
    await route.abort('failed').catch(() => {})
  }
}
