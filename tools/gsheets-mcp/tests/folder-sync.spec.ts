import { afterEach, beforeEach, expect, test } from 'bun:test'
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { driveFolderSync, patternMatcher } from '../src/folder-sync.ts'
import { Google } from '../src/google.ts'

const md5 = (s: string) => createHash('md5').update(s).digest('hex')
const FOLDER = 'application/vnd.google-apps.folder'

let dir: string
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'folder-sync-'))
  mkdirSync(join(dir, 'out'))
  writeFileSync(join(dir, 'slide-1.jpg'), 'one')
  writeFileSync(join(dir, 'slide-2.jpg'), 'two')
  writeFileSync(join(dir, 'post.txt'), 'caption')
  writeFileSync(join(dir, '.hidden.txt'), 'secret')
  writeFileSync(join(dir, 'out', 'a_9x16.mp4'), 'video')
  writeFileSync(join(dir, 'out', 'a_raw.mp4'), 'raw')
})
afterEach(() => rmSync(dir, { recursive: true, force: true }))

interface Call {
  method: string
  url: string
  body?: string
}

function fakeDrive(opts: { children?: Record<string, any[]>; wrongMd5?: boolean } = {}) {
  const calls: Call[] = []
  const children: Record<string, any[]> = opts.children ?? {
    root: [
      { id: 'id-slide-1', name: 'slide-1.jpg', mimeType: 'image/jpeg' },
      { id: 'id-notes', name: 'notes.txt', mimeType: 'text/plain' },
    ],
  }
  const sessions = new Map<string, string>()
  let nextId = 1
  const fetcher = async (input: string, init: RequestInit = {}): Promise<Response> => {
    const method = init.method ?? 'GET'
    const url = String(input)
    const body = typeof init.body === 'string' ? init.body : undefined
    calls.push({ method, url, body })
    if (url.startsWith('https://session/')) {
      const content = await (init.body as Blob).text()
      return Response.json({ id: sessions.get(url), md5Checksum: opts.wrongMd5 ? 'deadbeef' : md5(content) })
    }
    if (url.includes('/upload/drive/v3/files')) {
      const id = method === 'PATCH' ? decodeURIComponent(new URL(url).pathname.split('/').pop()!) : `new-${nextId++}`
      const session = `https://session/${id}`
      sessions.set(session, id)
      return new Response('', { headers: { location: session } })
    }
    if (method === 'POST') {
      const made = { id: `folder-${nextId++}` }
      return Response.json(made)
    }
    const q = new URL(url).searchParams.get('q') ?? ''
    const parent = /'([^']+)' in parents/.exec(q)?.[1] ?? ''
    return Response.json({ files: children[parent] ?? [] })
  }
  return { g: new Google({ get: async () => 'token' } as any, fetcher), calls }
}

test('dry run plans replace, new and Drive-only per folder and writes nothing', async () => {
  const { g, calls } = fakeDrive()
  const out = await driveFolderSync(g, { localDir: dir, folderId: 'root' })
  expect(out.dryRun).toBe(true)
  const root = out.plan.find((p) => p.folder === '.')!
  expect(root.replace).toEqual(['slide-1.jpg'])
  expect(root.new).toEqual(['post.txt', 'slide-2.jpg'])
  expect(root.driveOnly).toEqual(['notes.txt'])
  const sub = out.plan.find((p) => p.folder === 'out')!
  expect(sub.folderStatus).toBe('new')
  expect(sub.new).toEqual(['a_9x16.mp4', 'a_raw.mp4'])
  expect(out.summary).toEqual({ replace: 1, new: 4, driveOnly: 1, foldersToCreate: 1 })
  expect(calls.every((c) => c.method === 'GET')).toBe(true)
})

test('apply replaces an existing file by id with a resumable PATCH, so its link survives', async () => {
  const { g, calls } = fakeDrive()
  const out: any = await driveFolderSync(g, { localDir: dir, folderId: 'root', apply: true, include: ['slide-1.jpg'] })
  const patch = calls.find((c) => c.method === 'PATCH')!
  expect(patch.url).toContain('/upload/drive/v3/files/id-slide-1')
  expect(patch.url).toContain('uploadType=resumable')
  expect(calls.filter((c) => c.method === 'POST')).toHaveLength(0)
  expect(out.uploaded).toEqual([{ path: 'slide-1.jpg', id: 'id-slide-1', action: 'replaced' }])
  expect(out.verification).toEqual({ matched: 1, mismatched: [], ok: true })
})

test('apply creates a missing folder, then uploads into it', async () => {
  const { g, calls } = fakeDrive()
  const out: any = await driveFolderSync(g, { localDir: dir, folderId: 'root', apply: true, include: ['out/*_9x16*.mp4'] })
  const create = calls.find((c) => c.method === 'POST' && !c.url.includes('/upload/') && c.body)!
  expect(JSON.parse(create.body!)).toEqual({ name: 'out', mimeType: FOLDER, parents: ['root'] })
  const start = calls.find((c) => c.method === 'POST' && c.url.includes('/upload/'))!
  expect(JSON.parse(start.body!)).toEqual({ name: 'a_9x16.mp4', parents: [expect.stringMatching(/^folder-/)] })
  expect(out.createdFolders).toEqual(['out'])
  expect(out.uploaded.map((u: any) => u.path)).toEqual(['out/a_9x16.mp4'])
})

test('an existing Drive subfolder is reused, not created again', async () => {
  const { g, calls } = fakeDrive({ children: { root: [{ id: 'd-out', name: 'out', mimeType: FOLDER }], 'd-out': [{ id: 'old', name: 'a_raw.mp4', mimeType: 'video/mp4' }] } })
  const out: any = await driveFolderSync(g, { localDir: dir, folderId: 'root', apply: true, include: ['out/*.mp4'] })
  expect(out.createdFolders).toEqual([])
  expect(calls.some((c) => c.method === 'PATCH' && c.url.includes('/files/old'))).toBe(true)
})

test('a Drive-only file is reported and never deleted', async () => {
  const { g, calls } = fakeDrive()
  const out: any = await driveFolderSync(g, { localDir: dir, folderId: 'root', apply: true, include: ['post.txt'] })
  expect(out.plan[0].driveOnly).toEqual(['notes.txt'])
  expect(out.plan[0].driveOnly).not.toContain('slide-1.jpg')
  expect(calls.some((c) => c.method === 'DELETE')).toBe(false)
})

test('a checksum Drive disagrees with is reported as mismatched', async () => {
  const { g } = fakeDrive({ wrongMd5: true })
  const out: any = await driveFolderSync(g, { localDir: dir, folderId: 'root', apply: true, include: ['post.txt'] })
  expect(out.verification.ok).toBe(false)
  expect(out.verification.matched).toBe(0)
  expect(out.verification.mismatched).toEqual([{ path: 'post.txt', local: md5('caption'), drive: 'deadbeef' }])
})

test('dotfiles, excluded files and folders past maxDepth are skipped', async () => {
  const { g } = fakeDrive()
  const out = await driveFolderSync(g, { localDir: dir, folderId: 'root', exclude: ['*_raw*'], maxDepth: 0 })
  expect(out.plan).toHaveLength(1)
  expect(out.plan[0]?.new).toEqual(['post.txt', 'slide-2.jpg'])
  const deeper = await driveFolderSync(g, { localDir: dir, folderId: 'root', exclude: ['*_raw*'] })
  expect(deeper.plan.find((p) => p.folder === 'out')?.new).toEqual(['a_9x16.mp4'])
})

test('patterns: globs on the relative path or name, and /regex/', () => {
  expect(patternMatcher('slide-*.jpg')('week/slide-3.jpg')).toBe(true)
  expect(patternMatcher('out/*_9x16*.mp4')('out/x_9x16_v2.mp4')).toBe(true)
  expect(patternMatcher('out/*_9x16*.mp4')('other/x_9x16.mp4')).toBe(false)
  expect(patternMatcher('post.txt')('post.txt')).toBe(true)
  expect(patternMatcher('/^out\\/.*\\.mp4$/')('out/a.mp4')).toBe(true)
})
