import { createHash } from 'node:crypto'
import { createReadStream, readdirSync, statSync } from 'node:fs'
import { extname, join } from 'node:path'
import { DRIVE, DRIVE_UPLOAD, Google, query } from './google.ts'

const FOLDER_TYPE = 'application/vnd.google-apps.folder'

const SYNC_MIME: Record<string, string> = {
  '.mp4': 'video/mp4',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain',
  '.md': 'text/markdown',
  '.json': 'application/json',
}

export interface FolderSyncOptions {
  localDir: string
  folderId: string
  apply?: boolean
  include?: string[]
  exclude?: string[]
  maxDepth?: number
  guard?: (path: string) => void
}

export interface FolderPlan {
  folder: string
  driveFolderId: string | null
  folderStatus: 'exists' | 'new'
  replace: string[]
  new: string[]
  driveOnly: string[]
}

interface LocalFile {
  name: string
  abs: string
  rel: string
}

interface LocalTree {
  rel: string
  abs: string
  files: LocalFile[]
  dirs: LocalTree[]
  present: Set<string>
}

interface DriveChild {
  id: string
  name: string
  mimeType: string
  md5Checksum?: string
}

export function syncMime(path: string): string {
  return SYNC_MIME[extname(path).toLowerCase()] ?? 'application/octet-stream'
}

export function patternMatcher(pattern: string): (rel: string) => boolean {
  if (pattern.length > 2 && pattern.startsWith('/') && pattern.endsWith('/')) {
    const re = new RegExp(pattern.slice(1, -1))
    return (rel) => re.test(rel)
  }
  const source = pattern
    .split('**')
    .map((part) => part.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*').replace(/\?/g, '[^/]'))
    .join('.*')
  const re = new RegExp(`^${source}$`)
  const basenameOnly = !pattern.includes('/')
  return (rel) => re.test(basenameOnly ? rel.slice(rel.lastIndexOf('/') + 1) : rel)
}

function wanted(include: string[], exclude: string[]): (rel: string) => boolean {
  const inc = include.map(patternMatcher)
  const exc = exclude.map(patternMatcher)
  return (rel) => (inc.length === 0 || inc.some((m) => m(rel))) && !exc.some((m) => m(rel))
}

function scan(abs: string, rel: string, depth: number, maxDepth: number, keep: (rel: string) => boolean, guard: (path: string) => void): LocalTree {
  const tree: LocalTree = { rel, abs, files: [], dirs: [], present: new Set() }
  const entries = readdirSync(abs, { withFileTypes: true })
    .filter((e) => !e.name.startsWith('.'))
    .sort((a, b) => a.name.localeCompare(b.name))
  for (const e of entries) {
    const childRel = rel ? `${rel}/${e.name}` : e.name
    const childAbs = join(abs, e.name)
    tree.present.add(e.name)
    if (e.isDirectory()) {
      if (depth < maxDepth) {
        const sub = scan(childAbs, childRel, depth + 1, maxDepth, keep, guard)
        if (sub.files.length > 0 || sub.dirs.length > 0) tree.dirs.push(sub)
      }
    } else if (e.isFile() && keep(childRel)) {
      guard(childAbs)
      tree.files.push({ name: e.name, abs: childAbs, rel: childRel })
    }
  }
  return tree
}

async function listChildren(g: Google, folderId: string): Promise<DriveChild[]> {
  const out: DriveChild[] = []
  let pageToken: string | undefined
  do {
    const page = await g.call(
      'GET',
      `${DRIVE}${query({
        q: `'${folderId.replace(/['\\]/g, '\\$&')}' in parents and trashed = false`,
        fields: 'nextPageToken,files(id,name,mimeType,md5Checksum)',
        pageSize: 1000,
        pageToken,
        corpora: 'allDrives',
        includeItemsFromAllDrives: true,
        supportsAllDrives: true,
      })}`,
    )
    out.push(...(page.files ?? []))
    pageToken = page.nextPageToken
  } while (pageToken)
  return out
}

function md5Of(path: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const hash = createHash('md5')
    createReadStream(path)
      .on('data', (chunk) => hash.update(chunk))
      .on('error', reject)
      .on('end', () => resolve(hash.digest('hex')))
  })
}

async function createFolder(g: Google, name: string, parentId: string): Promise<string> {
  const made = await g.call('POST', `${DRIVE}${query({ supportsAllDrives: true, fields: 'id' })}`, {
    body: { name, mimeType: FOLDER_TYPE, parents: [parentId] },
  })
  return made.id
}

export async function driveFolderSync(g: Google, opts: FolderSyncOptions) {
  const { localDir, folderId, apply = false, include = [], exclude = [], maxDepth = 3, guard = () => {} } = opts
  if (!localDir.startsWith('/')) throw new Error('localDir must be absolute')
  if (!statSync(localDir, { throwIfNoEntry: false })?.isDirectory()) throw new Error(`${localDir} is not a folder`)
  guard(localDir)
  const tree = scan(localDir, '', 0, maxDepth, wanted(include, exclude), guard)

  const plan: FolderPlan[] = []
  const created: string[] = []
  const uploaded: { path: string; id: string; action: 'replaced' | 'new' }[] = []
  const matched: string[] = []
  const mismatched: { path: string; local: string; drive: string | null }[] = []

  async function visit(node: LocalTree, driveId: string | null, missing: boolean): Promise<void> {
    const remote = driveId ? await listChildren(g, driveId) : []
    const remoteFile = (name: string) => remote.find((r) => r.name === name && r.mimeType !== FOLDER_TYPE)
    const remoteDir = (name: string) => remote.find((r) => r.name === name && r.mimeType === FOLDER_TYPE)
    const entry: FolderPlan = {
      folder: node.rel || '.',
      driveFolderId: driveId,
      folderStatus: missing ? 'new' : 'exists',
      replace: node.files.filter((f) => remoteFile(f.name)).map((f) => f.name),
      new: node.files.filter((f) => !remoteFile(f.name)).map((f) => f.name),
      driveOnly: remote.filter((r) => !node.present.has(r.name)).map((r) => (r.mimeType === FOLDER_TYPE ? `${r.name}/` : r.name)),
    }
    plan.push(entry)

    if (apply) {
      for (const f of node.files) {
        const existing = remoteFile(f.name)
        const size = statSync(f.abs).size
        const mime = syncMime(f.name)
        const fields = 'id,md5Checksum'
        const done = existing
          ? await g.resumableUpload('PATCH', `${DRIVE_UPLOAD}/${encodeURIComponent(existing.id)}${query({ uploadType: 'resumable', supportsAllDrives: true, fields })}`, {}, mime, f.abs, size)
          : await g.resumableUpload('POST', `${DRIVE_UPLOAD}${query({ uploadType: 'resumable', supportsAllDrives: true, fields })}`, { name: f.name, parents: [driveId] }, mime, f.abs, size)
        uploaded.push({ path: f.rel, id: done.id, action: existing ? 'replaced' : 'new' })
        const local = await md5Of(f.abs)
        const drive: string | null = done.md5Checksum ?? (await g.call('GET', `${DRIVE}/${encodeURIComponent(done.id)}${query({ supportsAllDrives: true, fields: 'md5Checksum' })}`)).md5Checksum ?? null
        if (drive === local) matched.push(f.rel)
        else mismatched.push({ path: f.rel, local, drive })
      }
    }

    for (const dir of node.dirs) {
      const name = dir.abs.slice(dir.abs.lastIndexOf('/') + 1)
      let childId = remoteDir(name)?.id ?? null
      const missingChild = !childId
      if (!childId && apply) {
        childId = await createFolder(g, name, driveId!)
        created.push(dir.rel)
      }
      await visit(dir, childId, missingChild)
    }
  }

  await visit(tree, folderId, false)

  const total = (key: 'replace' | 'new' | 'driveOnly') => plan.reduce((n, p) => n + p[key].length, 0)
  const summary = {
    replace: total('replace'),
    new: total('new'),
    driveOnly: total('driveOnly'),
    foldersToCreate: plan.filter((p) => p.folderStatus === 'new').length,
  }
  if (!apply) return { dryRun: true, summary, plan, next: 'Nothing was written. Call again with apply true to upload.' }
  return { dryRun: false, summary, plan, createdFolders: created, uploaded, verification: { matched: matched.length, mismatched, ok: mismatched.length === 0 } }
}
