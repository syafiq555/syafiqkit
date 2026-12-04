import { existsSync } from 'node:fs'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const CANDIDATES = ['/opt/homebrew/bin/pdftotext', '/usr/local/bin/pdftotext', '/usr/bin/pdftotext']

export function findPdftotext(): string | null {
  const onPath = Bun.which('pdftotext')
  if (onPath) return onPath
  return CANDIDATES.find((path) => existsSync(path)) ?? null
}

export type PdfReader = (bytes: Uint8Array, limitMs?: number) => Promise<{ ok: true; text: string } | { ok: false; message: string }>

export const PDF_LIMIT_MS = 15_000

export const readPdf: PdfReader = async (bytes, limitMs = PDF_LIMIT_MS) => {
  const binary = findPdftotext()
  if (!binary) return { ok: false, message: 'The page is a PDF and the pdftotext binary was not found (install poppler: brew install poppler)' }
  const budget = Math.min(PDF_LIMIT_MS, limitMs)
  if (budget <= 0) return { ok: false, message: 'The 25 s deadline left no time to run pdftotext' }
  const dir = await mkdtemp(join(tmpdir(), 'webread-pdf-'))
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    const file = join(dir, 'page.pdf')
    await writeFile(file, bytes, { mode: 0o600 })
    const proc = Bun.spawn([binary, '-q', '-enc', 'UTF-8', '-layout', file, '-'], { stdout: 'pipe', stderr: 'pipe' })
    let timedOut = false
    timer = setTimeout(() => {
      timedOut = true
      proc.kill()
    }, budget)
    const [text, errText] = await Promise.all([new Response(proc.stdout).text(), new Response(proc.stderr).text()])
    const code = await proc.exited
    if (timedOut) return { ok: false, message: `pdftotext timed out after ${Math.ceil(budget / 1000)} s` }
    if (code !== 0) return { ok: false, message: `pdftotext failed (exit ${code}): ${errText.trim().slice(0, 200)}` }
    return { ok: true, text: text.replace(/\f/g, '\n\n').replace(/\n{4,}/g, '\n\n\n').trim() }
  } finally {
    clearTimeout(timer)
    await rm(dir, { recursive: true, force: true })
  }
}
