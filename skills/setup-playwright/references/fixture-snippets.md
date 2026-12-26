# Fixture snippets: failures that name their cause, shared reports, downloaded exports

Not here: why partition rather than lock, and the measured incidents behind each hardening rule → `hardening-incidents.md`.

Each snippet was proven by making it fail on purpose in a suite (iceu-warranty, 17/12/2026). Adapt names to the project and keep the behaviours, since those are what was proven.

## A fixture that fails on server errors {#server-errors}

What it does: fails a test naming each same-origin request that answered 500 or above, dropped, never answered, or printed a server error inside a 200. It attaches them as `server-errors.json`, and closes the page with a reason on a 5xx main-frame navigation, so the pending wait fails at once instead of timing out as "element not found".

Two details decide whether it works:

- **A test that already failed still needs the throw.** Skipping it hides the cause: the crash page leaves an assertion reading `Received: undefined` and the reason sits in an attachment nobody opens. Playwright lists every error a test raises, so the extra one costs nothing.
- **Contexts the runner did not make are not covered.** An `auto` fixture hooks the runner's own `context`; a context a helper builds with `browser.newContext()` (a guest login, a second party) needs the helper to register it. Make the register function default to `test.info()` so helpers need no extra argument.

```ts
import { test as base, type BrowserContext, type Request, type Response, type TestInfo } from '@playwright/test'

type ServerError = { method: string; url: string; problem: string }
type Check = { request: Request; problem: Promise<string | null> }
const trackers = new WeakMap<TestInfo, Check[]>()
const PRINTED_ERROR = /(?:Fatal error|Parse error)(?:<\/b>)?:\s.{0,200}|(?:Warning|Notice|Deprecated)(?:<\/b>)?:\s[^\n]{0,600}? in (?:<b>)?[^\n<]+?\.php(?:<\/b>)? on line (?:<[bi]>)?\d+|SQLSTATE\[?\w*/
const WAIT_MS = 10_000

async function problemWith(request: Request): Promise<string | null> {
    const response = await request.response()
    if (/abort|cancel/i.test(request.failure()?.errorText ?? '')) return null
    if (!response) return request.failure()?.errorText ?? null
    const status = response.status()
    if (status >= 500) {
        if (request.isNavigationRequest()) await closeWithReason(request, response, status)
        return `answered ${status}`
    }
    const type = response.headers()['content-type'] ?? ''
    if (status >= 300 || !/html|json|text\/plain/.test(type)) return null
    const printed = (await response.text().catch(() => '')).match(PRINTED_ERROR)
    return printed ? `printed: ${printed[0]}` : null
}

async function closeWithReason(request: Request, response: Response, status: number) {
    try {
        const page = request.frame().page()
        if (request.frame() !== page.mainFrame()) return
        const title = (await response.text().catch(() => '')).match(/<title>([^<]*)<\/title>/i)?.[1]?.trim()
        await page.close({ reason: `Server error ${status} on ${request.method()} ${request.url()}${title ? ` (${title})` : ''}` })
    } catch {}
}

export function trackServerErrors(context: BrowserContext, testInfo: TestInfo = base.info()) {
    const checks = trackers.get(testInfo) ?? []
    trackers.set(testInfo, checks)
    const origin = new URL(testInfo.project.use.baseURL!).origin
    context.on('request', (request) => {
        if (new URL(request.url()).origin === origin) checks.push({ request, problem: problemWith(request).catch(() => null) })
    })
}

async function settle({ request, problem }: Check): Promise<ServerError | null> {
    let timer: NodeJS.Timeout | undefined
    const late = new Promise<string>((resolve) => { timer = setTimeout(() => resolve('never answered'), WAIT_MS) })
    const found = await Promise.race([problem, late]).finally(() => clearTimeout(timer))
    return found ? { method: request.method(), url: request.url(), problem: found } : null
}

export const guestTest = base.extend<{ serverErrors: void }>({
    serverErrors: [async ({ context }, use, testInfo) => {
        trackServerErrors(context, testInfo)
        await use()
        const errors = (await Promise.all((trackers.get(testInfo) ?? []).map(settle))).filter((e): e is ServerError => e !== null)
        if (errors.length === 0) return
        await testInfo.attach('server-errors.json', { body: JSON.stringify(errors, null, 2), contentType: 'application/json' })
        throw new Error(`Server errors: ${errors.map((e) => `${e.method} ${e.url} ${e.problem}`).join('; ')}`)
    }, { auto: true }],
})
// export const test = guestTest.extend({ storageState: ... })  // the signed-in variant
```

A spec that starts signed out cannot use the fixture that sets `storageState`, so export the same auto fixture without it as the guest variant.

`PRINTED_ERROR` is PHP's (printed into a 200 when `display_errors` is on); swap it for what the stack prints. An event stream is left alone by the content-type check, but a long poll still open at the end reports "never answered", so give it an opt-out. A body is lost when the page moves on before the fixture reads it, so a printed error on a screen the spec leaves at once can pass: assert something on a screen before navigating away.

A fixture that has never failed may be catching nothing, and a fault-injecting spec left behind joins the suite. So prove it before trusting it, on throwaway specs using `context.route`, and delete them afterwards: a 500 document fails in well under a second naming the URL; a 500 XHR, a 500 in a popup and a printed error in a 200 each fail; a clean page passes. A spec that legitimately expects a 5xx needs an opt-out; 4xx (a 403 guard test, a 419) is below the threshold on purpose.

## Testing a report that totals the whole table {#aggregate-report}

Partitioning by rows fails for an export or dashboard figure that sums every row: four workers creating records at once move each other's totals, and a fixed expected number never holds on a database that also carries real data.

Partition by a key the report can filter on instead: seed one per worker (a car model, a branch, a tag) and point that worker's fixture record at it. Then read the report filtered to that key before and after the action and assert the difference (`{ cases: 1, FWS: 1, R1: 0, Total: 1 }`), not an absolute total. Deltas also survive reruns without reseeding.

The spec is worth trusting once it has failed on the bug it guards, so put the old query back by hand, confirm the delta assertion goes red with the old wrong numbers, then restore the new query, or the known-wrong one ships.

A trap seen on the way: a date range whose bounds the app parses with the current time of day excludes a record created seconds earlier on the same day, so use a range starting the day before.

## Reading a downloaded .xlsx without a dependency {#xlsx-reader}

An `.xlsx` is a zip; the central directory at its end gives reliable sizes even when local headers use data descriptors. Enough for Laravel Excel / PhpSpreadsheet output (shared strings, inline strings, numbers):

```ts
import { inflateRawSync } from 'node:zlib'

function zipEntries(zip: Buffer): Map<string, Buffer> {
    const end = zip.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]))
    if (end < 0) throw new Error('Not a zip file: no end-of-central-directory record')
    const count = zip.readUInt16LE(end + 10)
    let offset = zip.readUInt32LE(end + 16)
    const entries = new Map<string, Buffer>()
    for (let i = 0; i < count; i++) {
        const method = zip.readUInt16LE(offset + 10)
        const size = zip.readUInt32LE(offset + 20)
        const nameLength = zip.readUInt16LE(offset + 28)
        const extraLength = zip.readUInt16LE(offset + 30)
        const commentLength = zip.readUInt16LE(offset + 32)
        const local = zip.readUInt32LE(offset + 42)
        const name = zip.toString('utf8', offset + 46, offset + 46 + nameLength)
        const start = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28)
        const data = zip.subarray(start, start + size)
        entries.set(name, method === 0 ? data : inflateRawSync(data))
        offset += 46 + nameLength + extraLength + commentLength
    }
    return entries
}

const decode = (s: string) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&')
const columnIndex = (ref: string) => [...ref.match(/^[A-Z]+/)![0]].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1

export function readFirstSheet(file: Buffer): string[][] {
    const entries = zipEntries(file)
    const shared = [...(entries.get('xl/sharedStrings.xml')?.toString('utf8') ?? '').matchAll(/<si>([\s\S]*?)<\/si>/g)]
        .map((m) => decode([...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((t) => t[1]).join('')))
    const sheet = entries.get('xl/worksheets/sheet1.xml')?.toString('utf8')
    if (!sheet) throw new Error(`No first worksheet; entries: ${[...entries.keys()].join(', ')}`)
    return [...sheet.matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)].map((row) => {
        const cells: string[] = []
        for (const [, ref, attrs, inner = ''] of row[1].matchAll(/<c r="([A-Z]+\d+)"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
            const value = inner.match(/<v>([\s\S]*?)<\/v>/)?.[1] ?? inner.match(/<t[^>]*>([\s\S]*?)<\/t>/)?.[1] ?? ''
            cells[columnIndex(ref)] = /t="s"/.test(attrs) ? shared[Number(value)] : decode(value)
        }
        return Array.from(cells, (c) => c ?? '')
    })
}
```

An export with no data rows can hold only its header row (the zero totals row written as blank cells), so treat a header-only sheet as all zeros rather than reading the headings as numbers.

Get the file through the UI the way a user does (`page.waitForEvent('download')` before clicking Export, then `readFile(await download.path())`), and, so that a reader bug does not pass for an app bug, check the reader once against an export generated outside the browser before trusting a spec built on it.
