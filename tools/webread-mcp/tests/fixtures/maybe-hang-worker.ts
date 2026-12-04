import { extractHtml } from '../../src/extract.ts'

declare const self: Worker

self.onmessage = (event: MessageEvent<{ id: number; html: string; url: string }>) => {
  const { id, html, url } = event.data
  if (html.includes('HANG')) {
    const end = Date.now() + 120_000
    while (Date.now() < end) {}
  }
  self.postMessage({ id, ok: true, value: extractHtml(html, url) })
}
