# Fixture snippets: failures that name their cause, shared reports, downloaded exports

Not here: why partition rather than lock, and the measured incidents behind each hardening rule → `hardening-incidents.md`.

Each snippet comes from a suite where it was proven by making it fail on purpose (iceu-warranty, 17/12/2026). Adapt names to the project; keep the behaviours.

## A fixture that fails on server errors {#server-errors}

What it does: records every same-origin response with status 500 or above, attaches them as `server-errors.json`, fails the test naming each request, and closes the page with a reason the moment a main-frame navigation returns 5xx, so the pending wait fails at once with that message instead of timing out as "element not found".

Three details decide whether it works:

- **Throw even when the test already failed.** Skipping the throw on a failed test feels tidy, but the failed test is exactly where the cause matters: the crash page leaves an assertion reading `Received: undefined` and the cause sits only in an attachment nobody opens. Playwright lists every error a test raises, so the extra one costs nothing.
- **Contexts the runner did not make are not covered.** An `auto` fixture hooks the runner's own `context`; a context a helper builds with `browser.newContext()` (a guest login, a second party) needs the helper to register it. Make the register function default to `test.info()` so helpers need no extra argument.
- **A guest variant.** Specs that must start signed out cannot use the fixture that sets `storageState`; export the same auto fixture without it.

```ts
import { test as base, type BrowserContext, type TestInfo } from '@playwright/test'

type ServerError = { status: number; method: string; url: string; type: string }
const trackers = new WeakMap<TestInfo, ServerError[]>()

export function trackServerErrors(context: BrowserContext, testInfo: TestInfo = base.info()) {
    const errors = trackers.get(testInfo) ?? []
    trackers.set(testInfo, errors)
    const origin = new URL(testInfo.project.use.baseURL!).origin
    context.on('response', (response) => {
        if (response.status() < 500 || new URL(response.url()).origin !== origin) return
        const request = response.request()
        errors.push({ status: response.status(), method: request.method(), url: response.url(), type: request.resourceType() })
        const page = request.frame()?.page()
        if (request.isNavigationRequest() && page && request.frame() === page.mainFrame()) {
            void response.text().catch(() => '')
                .then((body) => {
                    const title = body.match(/<title>([^<]*)<\/title>/i)?.[1]?.trim() ?? ''
                    return page.close({ reason: `Server error ${response.status()} on ${request.method()} ${response.url()}${title ? ` (${title})` : ''}` })
                })
                .catch(() => {})
        }
    })
}

export const guestTest = base.extend<{ serverErrors: void }>({
    serverErrors: [async ({ context }, use, testInfo) => {
        trackServerErrors(context, testInfo)
        await use()
        const errors = trackers.get(testInfo) ?? []
        if (errors.length === 0) return
        await testInfo.attach('server-errors.json', { body: JSON.stringify(errors, null, 2), contentType: 'application/json' })
        throw new Error(`Server returned ${errors.length} error response(s): ${errors.map((e) => `${e.status} ${e.method} ${e.url}`).join('; ')}`)
    }, { auto: true }],
})
// export const test = guestTest.extend({ storageState: ... })  // the signed-in variant
```

Prove it before trusting it: a throwaway spec that stubs a document with `page.route(..., { status: 500 })` must fail in well under a second naming the URL, and one that fires a stubbed 500 XHR on an otherwise passing page must fail too. Delete the probes afterwards. A spec that legitimately expects a 5xx needs an opt-out; 4xx (a 403 guard test, a 419) is below the threshold on purpose.

## Testing a report that totals the whole table {#aggregate-report}

Partitioning by rows fails for an export or dashboard figure that sums every row: four workers creating records at once move each other's totals, and a fixed expected number never holds on a database that also carries real data.

Partition by a key the report can filter on instead: seed one per worker (a car model, a branch, a tag) and point that worker's fixture record at it. Then read the report filtered to that key before and after the action and assert the difference (`{ cases: 1, FWS: 1, R1: 0, Total: 1 }`), not an absolute total. Deltas also survive reruns without reseeding.

Make the spec able to fail on the bug it guards: put the old query back by hand and confirm the delta assertion goes red with the old wrong numbers, then restore it.

Two traps seen on the way: a date range whose bounds the app parses with the current time of day excludes a record created seconds earlier on the same day, so use a range starting the day before; and an export with no data rows can hold only its header row (the zero totals row written as blank cells), so treat a header-only sheet as all zeros rather than reading the headings as numbers.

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

Get the file through the UI the way a user does (`page.waitForEvent('download')` before clicking Export, then `readFile(await download.path())`), and check the reader once against an export generated outside the browser before trusting a spec built on it.
