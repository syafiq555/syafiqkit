import type { Extracted } from './extract.ts'

export const EXTRACTION_MS = 5_000
export const EXTRACTION_TIMEOUT_REASON = 'Extraction took over 5 s (pathological HTML); not read'

export class ExtractionTimeout extends Error {
  constructor() {
    super(EXTRACTION_TIMEOUT_REASON)
  }
}

export type Extractor = (html: string, url: string, remainingMs: () => number) => Promise<Extracted>

interface Reply {
  id: number
  ok: boolean
  value?: Extracted
  message?: string
}

export class WorkerExtractor {
  private worker: Worker | undefined
  private seq = 0
  private queue: Promise<unknown> = Promise.resolve()

  constructor(
    private entry: string = new URL('./extract-worker.ts', import.meta.url).href,
    private limitMs = EXTRACTION_MS,
  ) {}

  readonly run: Extractor = (html, url, remainingMs) => {
    const result = this.queue.then(() => this.once(html, url, remainingMs()))
    this.queue = result.catch(() => {})
    return result
  }

  private discard(worker: Worker | undefined = this.worker): void {
    if (!worker) return
    worker.terminate()
    if (this.worker === worker) this.worker = undefined
  }

  private spawn(): Worker {
    const worker = new Worker(this.entry)
    ;(worker as unknown as { unref(): void }).unref()
    worker.addEventListener('close', () => {
      if (this.worker !== worker) return
      this.worker = undefined
      this.onClose?.()
    })
    return worker
  }

  private onClose: (() => void) | undefined

  private once(html: string, url: string, remainingMs: number): Promise<Extracted> {
    const budget = Math.min(this.limitMs, remainingMs)
    if (budget <= 0) return Promise.reject(new Error('The ladder deadline passed before extraction started'))
    const worker = (this.worker ??= this.spawn())
    const id = ++this.seq
    return new Promise<Extracted>((resolve, reject) => {
      const finish = () => {
        clearTimeout(timer)
        worker.onmessage = null
        worker.onerror = null
        this.onClose = undefined
      }
      const timer = setTimeout(() => {
        finish()
        this.discard(worker)
        reject(new ExtractionTimeout())
      }, budget)
      this.onClose = () => {
        finish()
        reject(new Error('The extraction worker exited'))
      }
      worker.onmessage = (event: MessageEvent<Reply>) => {
        if (event.data.id !== id) return
        finish()
        if (event.data.ok && event.data.value) resolve(event.data.value)
        else reject(new Error(event.data.message ?? 'Extraction failed'))
      }
      worker.onerror = (event: ErrorEvent) => {
        finish()
        this.discard(worker)
        reject(new Error(event.message || 'The extraction worker crashed'))
      }
      try {
        worker.postMessage({ id, html, url })
      } catch (error) {
        finish()
        this.discard(worker)
        reject(error instanceof Error ? error : new Error(String(error)))
      }
    })
  }

  close(): void {
    this.discard()
  }
}

export const sharedExtractor = new WorkerExtractor()
