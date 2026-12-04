import { extractHtml } from './extract.ts'

declare const self: Worker

interface Job {
  id: number
  html: string
  url: string
}

self.onmessage = (event: MessageEvent<Job>) => {
  const { id, html, url } = event.data
  try {
    self.postMessage({ id, ok: true, value: extractHtml(html, url) })
  } catch (err) {
    self.postMessage({ id, ok: false, message: (err as Error).message })
  }
}
