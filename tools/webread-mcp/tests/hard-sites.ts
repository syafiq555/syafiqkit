import { ALL_ON } from '../src/options.ts'
import { HostLimiter } from '../src/limits.ts'
import { PageReader, defaultDeps } from '../src/read.ts'
import { matchSignature } from '../src/signatures.ts'

interface Site {
  url: string
  expect: string
  group: 'bot-protected' | 'ordinary' | 'control'
  expectVerdict?: 'not_found' | 'too_thin'
}

const SITES: Site[] = [
  { url: 'https://www.reddit.com/r/malaysia/', expect: 'comments:', group: 'bot-protected' },
  { url: 'https://www.reddit.com/r/malaysia/comments/1xw2d4j/malaysianborn_doctor_who_developed_and_introduced/', expect: 'Malaysian-born doctor', group: 'bot-protected' },
  { url: 'https://www.zillow.com/', expect: 'Zestimate', group: 'bot-protected' },
  { url: 'https://www.tiktok.com/@khaby.lame', expect: 'Followers', group: 'bot-protected', expectVerdict: 'too_thin' },
  { url: 'https://www.instagram.com/instagram/', expect: '@instagram', group: 'bot-protected' },
  { url: 'https://shopee.com.my/search?keyword=kasut', expect: 'kasut', group: 'bot-protected' },
  { url: 'https://www.lazada.com.my/catalog/?q=kasut', expect: 'Lazada Malaysia', group: 'bot-protected' },
  { url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', expect: 'Never Gonna Give You Up', group: 'ordinary' },
  { url: 'https://developers.cloudflare.com/workers/', expect: 'Cloudflare Workers', group: 'ordinary' },
  { url: 'https://en.wikipedia.org/wiki/Kuala_Lumpur', expect: 'Petronas Towers', group: 'control' },
  { url: 'https://en.wikipedia.org/wiki/Zzzz_no_such_page_webread', expect: '', group: 'control', expectVerdict: 'not_found' },
]

const args = process.argv.slice(2)
const runsAt = args.indexOf('--runs')
const runs = runsAt >= 0 ? Number(args[runsAt + 1]) : 3
if (!Number.isInteger(runs) || runs < 1) {
  console.error('usage: bun tests/hard-sites.ts [--runs <n>]')
  process.exit(2)
}

const limiter = new HostLimiter()
const reader = new PageReader({ ...defaultDeps(ALL_ON), limiter })

async function politely(url: string): Promise<void> {
  const host = new URL(url).hostname
  while (limiter.available(host) < 3) await Bun.sleep(2_000)
}

interface Cell {
  pass: boolean
  verdict: string
  route: string
  note: string
}

async function once(site: Site): Promise<Cell> {
  await politely(site.url)
  const result = await reader.read(site.url, 0)
  const base = { verdict: result.verdict, route: result.fetched ? result.route : '-' }
  const haystack = `${result.title}\n${result.ogTitle}\n${result.ogDescription}\n${result.text}`.toLowerCase()
  const phrase = haystack.includes(site.expect.toLowerCase())
  if (site.expectVerdict) {
    const pass = result.verdict === site.expectVerdict && phrase
    return { ...base, pass, note: pass ? '' : result.verdict !== site.expectVerdict ? result.reason : 'phrase missing' }
  }
  const blocked = matchSignature(result.title, result.text, result.text.length) !== null
  const pass = result.verdict === 'real' && phrase && !blocked
  const note = pass ? '' : result.verdict !== 'real' ? result.reason : !phrase ? 'phrase missing' : 'block signature in text'
  return { ...base, pass, note }
}

const matrix: Cell[][] = SITES.map(() => [])
for (let run = 0; run < runs; run++) {
  for (const [i, site] of SITES.entries()) {
    matrix[i]!.push(await once(site))
  }
}

const date = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kuala_Lumpur', day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date())
console.log(`webread hard sites, ${date}, ${runs} run(s)\n`)
console.log(['pass', 'group', 'url', ...Array.from({ length: runs }, (_, r) => `run ${r + 1}`)].join(' | '))
for (const [i, site] of SITES.entries()) {
  const cells = matrix[i]!
  const passed = cells.filter((cell) => cell.pass).length
  const shown = cells.map((cell) => `${cell.pass ? 'PASS' : 'FAIL'} ${cell.verdict} via ${cell.route}`)
  console.log([`${passed}/${runs}`, site.group, site.url, ...shown].join(' | '))
}
const failures = SITES.flatMap((site, i) => matrix[i]!.filter((cell) => !cell.pass).map((cell) => `${site.url}: ${cell.note}`))
if (failures.length) console.log(`\nWhy not:\n${[...new Set(failures)].map((f) => `- ${f}`).join('\n')}`)
const total = matrix.flat().length
const passedTotal = matrix.flat().filter((cell) => cell.pass).length
console.log(`\n${passedTotal}/${total} passed`)
