import { describe, expect, test } from 'bun:test'
import { asciiLower, extractHtml, nestingDepth, stripBlocks, tidy } from '../src/extract.ts'
import type { Route } from '../src/fetcher.ts'
import { ExtractionTimeout, WorkerExtractor } from '../src/extractor.ts'
import { HostLimiter } from '../src/limits.ts'
import { PageReader, type ReaderDeps } from '../src/read.ts'
import { clip } from '../src/render.ts'

const FIXTURE = new URL('./fixtures/maybe-hang-worker.ts', import.meta.url).href

function timed<T>(work: () => T): { value: T; ms: number } {
  const started = performance.now()
  const value = work()
  return { value, ms: performance.now() - started }
}

describe('depth scan', () => {
  test('a long unterminated tag name is linear', () => {
    const { ms } = timed(() => nestingDepth(`<${'a'.repeat(160_000)}`))
    expect(ms).toBeLessThan(500)
  })

  test('a "<" inside an attribute value, or a self-closed div, does not hide depth', () => {
    for (const unit of ['<div title="<">', "<div a='<'>", '<div/>']) {
      expect(nestingDepth(unit.repeat(2000))).toBeGreaterThan(500)
    }
  })

  test('self-closing is honoured inside svg and math, so 5,000 empty children stay shallow', () => {
    expect(nestingDepth(`<math>${'<mi/>'.repeat(5000)}</math>`)).toBeLessThanOrEqual(2)
    expect(nestingDepth(`<svg>${'<path/>'.repeat(5000)}</svg>`)).toBeLessThanOrEqual(2)
  })

  test('implied ends keep unclosed table cells, rows, list items and paragraphs shallow', () => {
    expect(nestingDepth(`<table>${'<tr><td>a<td>b'.repeat(400)}</table>`)).toBeLessThanOrEqual(5)
    expect(nestingDepth(`<ul>${'<li>x'.repeat(2000)}</ul>`)).toBeLessThanOrEqual(3)
    expect(nestingDepth(`<dl>${'<dt>a<dd>b'.repeat(500)}</dl>`)).toBeLessThanOrEqual(3)
    expect(nestingDepth(`<select>${'<option>a'.repeat(500)}</select>`)).toBeLessThanOrEqual(3)
    expect(nestingDepth(`<div>${'<p>a'.repeat(1000)}</div>`)).toBeLessThanOrEqual(3)
  })

  test('about a million characters of hostile markup stays fast', () => {
    for (const hostile of [`<${'a'.repeat(1_000_000)}`, '<a '.repeat(330_000), '<'.repeat(1_000_000), '</x>'.repeat(250_000)]) {
      expect(timed(() => nestingDepth(hostile)).ms).toBeLessThan(2000)
    }
  })
})

describe('block stripping', () => {
  test('ASCII-only lowercase keeps offsets when the text holds a character whose lowercase is longer', () => {
    expect(asciiLower('İ<TITLE>').length).toBe('İ<TITLE>'.length)
    const html = `${'İ'.repeat(50)}<html><head><title>Real title</title></head><body><script>SECRET</script>${'<div>'.repeat(600)}visible${'</div>'.repeat(600)}</body></html>`
    const out = extractHtml(html, 'https://a.test/')
    expect(out.title).toBe('Real title')
    expect(out.text).toContain('visible')
    expect(out.text).not.toContain('SECRET')
  })

  test('names that only start like a block are kept', () => {
    for (const lookalike of ['<svg-icon/>', '<style-guide>', '<template-card>', '<scripts>']) {
      expect(stripBlocks(`${lookalike}KEEP`)).toContain('KEEP')
    }
  })

  test('a closer needs the same boundary: </scriptx> does not close a script', () => {
    const out = stripBlocks('<script>a</scriptx>HIDDEN</script>KEEP')
    expect(out).toContain('KEEP')
    expect(out).not.toContain('HIDDEN')
  })

  test('real blocks and a self-closed svg are removed without eating the page', () => {
    expect(stripBlocks('A<style>b{}</style>B<svg/>C<svg><path/></svg>D')).not.toMatch(/b\{\}|path/)
    expect(stripBlocks('A<style>b{}</style>B<svg/>C<svg><path/></svg>D')).toMatch(/A.*B.*C.*D/)
  })

  test('<!--> and <!---> are complete empty comments', () => {
    expect(stripBlocks('<!-->KEEP')).toContain('KEEP')
    expect(stripBlocks('<!--->KEEP')).toContain('KEEP')
    expect(stripBlocks('<!-- gone -->KEEP')).not.toContain('gone')
  })

  test('a comment opener inside a script does not start a comment', () => {
    expect(stripBlocks('<script>var s="<!--";</script>KEEP')).toContain('KEEP')
  })

  test('a million characters of tag-like text strips in well under 2 s', () => {
    for (const hostile of ['<a '.repeat(330_000), '<script '.repeat(125_000), '<!--'.repeat(250_000)]) {
      expect(timed(() => stripBlocks(hostile)).ms).toBeLessThan(2000)
    }
  })
})

describe('tidy and clip', () => {
  test('a very long space run with no newline is linear', () => {
    const { value, ms } = timed(() => tidy(`${' '.repeat(200_000)}x${' '.repeat(200_000)}`))
    expect(ms).toBeLessThan(500)
    expect(value).toBe('x')
  })

  test('trailing spaces go, blank runs collapse', () => {
    expect(tidy('a  \n\n\n\nb \t\nc')).toBe('a\n\nb\nc')
  })

  test('a clip never leaves half a surrogate pair', () => {
    const text = `${'a'.repeat(299)}\u{1F600}`
    expect(clip(text, 300)).toBe('a'.repeat(299))
    expect(clip('short', 300)).toBe('short')
    expect(clip('a'.repeat(400), 300)).toHaveLength(300)
  })
})

describe('the extraction worker', () => {
  const html = (body: string) => `<html><head><title>T</title></head><body>${body}</body></html>`

  test('extracts normal pages', async () => {
    const extractor = new WorkerExtractor(FIXTURE, 3000)
    const out = await extractor.run(html(`<p>${'words '.repeat(100)}</p>`), 'https://a.test/', () => 10_000)
    expect(out.title).toBe('T')
    extractor.close()
  })

  test('a stuck extraction is terminated at the budget and the worker is recreated for the next page', async () => {
    const extractor = new WorkerExtractor(FIXTURE, 400)
    const started = Date.now()
    await expect(extractor.run(html('HANG'), 'https://a.test/', () => 10_000)).rejects.toBeInstanceOf(ExtractionTimeout)
    expect(Date.now() - started).toBeLessThan(2000)
    const next = await extractor.run(html('<p>fine</p>'), 'https://a.test/', () => 10_000)
    expect(next.title).toBe('T')
    extractor.close()
  })

  test('the budget is capped by the time the ladder has left', async () => {
    const extractor = new WorkerExtractor(FIXTURE, 5000)
    const started = Date.now()
    await expect(extractor.run(html('HANG'), 'https://a.test/', () => 300)).rejects.toBeInstanceOf(ExtractionTimeout)
    expect(Date.now() - started).toBeLessThan(1500)
    const noTime = extractor.run(html('x'), 'https://a.test/', () => 0)
    await expect(noTime).rejects.toThrow('The ladder deadline passed before extraction started')
    await expect(noTime).rejects.not.toBeInstanceOf(ExtractionTimeout)
    extractor.close()
  })

  function reader(extractor: WorkerExtractor, calls: string[]): PageReader {
    const route = (name: string): Route => ({
      name,
      async send(url) {
        calls.push(`${name} ${new URL(url).pathname}`)
        if (url.endsWith('/hang')) return { status: 200, headers: new Headers({ 'content-type': 'text/html' }), body: new TextEncoder().encode(html('HANG')), truncated: false }
        return { status: 200, headers: new Headers({ 'content-type': 'text/plain' }), body: new TextEncoder().encode('plain words'), truncated: false }
      },
    })
    const deps: ReaderDeps = {
      guard: async () => {},
      limiter: new HostLimiter(),
      routes: [route('impit-chrome'), route('facebook-link-preview'), route('slackbot-link-expanding')],
      readPdf: async () => ({ ok: true, text: '' }),
      deadlineMs: 25_000,
      now: Date.now,
      extract: extractor.run,
    }
    return new PageReader(deps)
  }

  test('pathological HTML becomes verdict error in about 5 s, stops the ladder, and the loop stays free meanwhile', async () => {
    const extractor = new WorkerExtractor(FIXTURE, 5000)
    const calls: string[] = []
    const pages = reader(extractor, calls)
    const started = Date.now()
    const slow = pages.read('https://a.test/hang', 0)
    const ticks: number[] = []
    const timer = setInterval(() => ticks.push(Date.now() - started), 100)
    await Bun.sleep(300)
    const quickStarted = Date.now()
    const quick = await pages.read('https://b.test/ok', 0)
    expect(Date.now() - quickStarted).toBeLessThan(1000)
    expect(quick.verdict).toBe('real')
    const result = await slow
    clearInterval(timer)
    const elapsed = Date.now() - started
    expect(result.verdict).toBe('error')
    expect(result.reason).toBe('Extraction took over 5 s (pathological HTML); not read')
    expect(elapsed).toBeGreaterThan(4500)
    expect(elapsed).toBeLessThan(6500)
    expect(ticks.length).toBeGreaterThan(30)
    expect(calls.filter((c) => c.endsWith('/hang'))).toHaveLength(1)
    extractor.close()
  }, 15_000)

  test('2,000 x <div title="<"> goes through the full reader as a quick verdict', async () => {
    const page = html('<div title="<">'.repeat(2000) + 'the words');
    const route: Route = {
      name: 'impit-chrome',
      async send() {
        return { status: 200, headers: new Headers({ 'content-type': 'text/html' }), body: new TextEncoder().encode(page), truncated: false }
      },
    }
    const deps: ReaderDeps = { guard: async () => {}, limiter: new HostLimiter(), routes: [route], readPdf: async () => ({ ok: true, text: '' }), deadlineMs: 25_000, now: Date.now }
    const started = Date.now()
    const result = await new PageReader(deps).read('https://a.test/', 0)
    expect(Date.now() - started).toBeLessThan(2000)
    expect(result.text).toContain('the words')
  })
})
