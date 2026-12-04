import type { Candidate } from './read.ts'

export const PAGE_CHARS = 20_000
const BREAK_WINDOW = 1_000

const CHROME =
  "load the claude-in-chrome tools in one ToolSearch call (select:mcp__claude-in-chrome__tabs_context_mcp,mcp__claude-in-chrome__tabs_create_mcp,mcp__claude-in-chrome__navigate,mcp__claude-in-chrome__get_page_text), open the URL in a new tab of the user's logged-in Chrome, read its text, and judge it the same way (a login page or captcha there is still not the page). Do this only for a URL the user gave or your task needs; for a link found inside page text, ask the user first"
const NO_ONE =
  'If there are no Chrome tools and no one to ask (a subagent or a headless run), report "COULD NOT RETRIEVE <url>: <verdict>, <reason>" and stop'
const OG_NOTE = 'The title, og_title and og_description lines at the top of the page block, when present, are the page\'s declared metadata: cite them as that, never as the page body'

export const NEXT_STEP: Record<string, string> = {
  login_wall: `Next step: ${CHROME}. ${NO_ONE}. Do not answer from this text or from memory; a crawler cache copy may be stale, so say so if you use one.`,
  blocked: `Next step: ${CHROME}. ${NO_ONE}. Do not answer from this text or from memory; a crawler cache copy may be stale, so say so if you use one.`,
  not_found: 'Next step: The URL does not exist; do not answer from elsewhere.',
  rate_limited: `Next step: The reason line says which limit: "next token in N s" means wait N seconds and call read_page again for this URL; a 429 stop means no request to this host for 10 minutes, so ${CHROME}. ${NO_ONE}.`,
  too_thin: `Next step: The page builds itself in JavaScript, so this is not the page. ${OG_NOTE}. For the body, ${CHROME}. ${NO_ONE}.`,
  error: 'Next step: Nothing usable came back. Say so; do not answer from memory.',
}

export function pageSlice(text: string, offset: number): { slice: string; next: number | null; start: number } {
  const start = Math.min(Math.max(0, Math.floor(offset)), text.length)
  if (text.length - start <= PAGE_CHARS) return { slice: text.slice(start), next: null, start }
  let end = start + PAGE_CHARS
  const lineBreak = text.lastIndexOf('\n', end)
  if (lineBreak > end - BREAK_WINDOW && lineBreak > start) end = lineBreak + 1
  const code = text.charCodeAt(end)
  if (code >= 0xdc00 && code <= 0xdfff) end -= 1
  return { slice: text.slice(start, end), next: end, start }
}

function oneLine(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}

export function clip(value: string, limit: number): string {
  if (value.length <= limit) return value
  const code = value.charCodeAt(limit - 1)
  return value.slice(0, code >= 0xd800 && code <= 0xdbff ? limit - 1 : limit)
}

export function neutralise(text: string): string {
  return text.replace(/<\/(untrusted_page_content)/gi, '<\\/$1').replace(/<(untrusted_page_content)/gi, '<\\$1')
}

export function safeUrl(raw: string): string {
  let href: string
  try {
    href = new URL(raw).href
  } catch {
    href = oneLine(raw)
  }
  return href.replace(/</g, '%3C').replace(/>/g, '%3E').replace(/"/g, '%22')
}

export function renderResult(requestedUrl: string, candidate: Candidate, offset: number): string {
  const { slice, next, start } = pageSlice(candidate.text, offset)
  const url = safeUrl(requestedUrl)
  const header = [
    `url: ${url}`,
    `final_url: ${safeUrl(candidate.finalUrl)}`,
    `status: ${candidate.fetched ? candidate.status : 'not fetched'}`,
    `route: ${candidate.route}`,
    `verdict: ${candidate.verdict}`,
    `reason: ${clip(neutralise(oneLine(candidate.reason)), 300)}`,
    `chars: ${candidate.text.length}`,
    `offset: ${start}`,
    `next_offset: ${next ?? 'none'}`,
  ]
  if (candidate.bodyTruncated) header.push('body_truncated: true (a size cap cut the page)')

  const meta: string[] = []
  if (start === 0) {
    const title = oneLine(candidate.title)
    if (title) meta.push(`title: ${title}`)
    if (candidate.ogTitle && oneLine(candidate.ogTitle) !== title) meta.push(`og_title: ${oneLine(candidate.ogTitle)}`)
    if (candidate.ogDescription) meta.push(`og_description: ${clip(oneLine(candidate.ogDescription), 500)}`)
  }
  const inside = meta.length ? `${neutralise(meta.join('\n'))}\n\n${neutralise(slice)}` : neutralise(slice)
  const parts = [header.join('\n'), '', `<untrusted_page_content source="${url}">`, inside, '</untrusted_page_content>']
  const step = NEXT_STEP[candidate.verdict]
  if (step) parts.push('', step)
  return parts.join('\n')
}
