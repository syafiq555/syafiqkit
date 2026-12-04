import { Readability } from '@mozilla/readability'
import { parseHTML } from 'linkedom'
import TurndownService from 'turndown'

export interface Extracted {
  title: string
  ogTitle: string
  ogDescription: string
  text: string
  scriptCount: number
  hasPasswordInput: boolean
  cut: boolean
}

const MIN_READABILITY = 400
const MIN_SHARE = 0.35

function turndown(): TurndownService {
  const service = new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced', bulletListMarker: '-', linkStyle: 'inlined' })
  service.remove(['script', 'style', 'noscript', 'iframe', 'template'])
  service.remove((node) => node.nodeName.toLowerCase() === 'svg')
  service.addRule('image', {
    filter: 'img',
    replacement: (_content, node) => {
      const element = node as HTMLElement
      const alt = (element.getAttribute('alt') ?? '').replace(/\s+/g, ' ').trim()
      const src = element.getAttribute('src') ?? ''
      return alt && src && !src.startsWith('data:') ? `![${alt}](${src})` : ''
    },
  })
  return service
}

function meta(document: Document, key: string): string {
  const node = document.querySelector(`meta[property="${key}"], meta[name="${key}"]`)
  return (node?.getAttribute('content') ?? '').trim()
}

function absolutise(document: Document, base: string): void {
  for (const [selector, attr] of [['a[href]', 'href'], ['img[src]', 'src']] as const) {
    for (const node of Array.from(document.querySelectorAll(selector))) {
      const value = node.getAttribute(attr)
      if (!value || value.startsWith('#') || /^(javascript|data|mailto|tel):/i.test(value)) continue
      try {
        node.setAttribute(attr, new URL(value, base).href)
      } catch {}
    }
  }
}

export function tidy(markdown: string): string {
  return markdown
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function markdownOf(html: string): string {
  return tidy(turndown().turndown(html))
}

export const MAX_HTML_CHARS = 3_000_000
export const MAX_NESTING = 500
const VOID_TAGS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr'])

const IMPLIED_END: Record<string, string[]> = {
  p: ['p'],
  li: ['li'],
  dt: ['dt', 'dd'],
  dd: ['dt', 'dd'],
  option: ['option'],
  tr: ['td', 'th', 'tr'],
  td: ['td', 'th'],
  th: ['td', 'th'],
}

const FOREIGN = new Set(['svg', 'math'])
const BLOCKS = ['script', 'style', 'noscript', 'template', 'svg']

export function asciiLower(text: string): string {
  return text.replace(/[A-Z]+/g, (run) => run.toLowerCase())
}

function boundary(char: string | undefined): boolean {
  return char === undefined || char === '>' || char === '/' || /\s/.test(char)
}

function blockNameAt(lower: string, at: number): string | null {
  for (const name of BLOCKS) {
    if (lower.startsWith(name, at + 1) && boundary(lower[at + 1 + name.length])) return name
  }
  return null
}

export function stripBlocks(html: string): string {
  const lower = asciiLower(html)
  const out: string[] = []
  let from = 0
  for (let at = lower.indexOf('<', from); at >= 0; at = lower.indexOf('<', from)) {
    if (lower.startsWith('<!--', at)) {
      const end = lower.indexOf('-->', at + 2)
      out.push(html.slice(from, at), ' ')
      if (end < 0) return out.join('')
      from = end + 3
      continue
    }
    const name = blockNameAt(lower, at)
    if (!name) {
      out.push(html.slice(from, at + 1))
      from = at + 1
      continue
    }
    out.push(html.slice(from, at), ' ')
    const openEnd = lower.indexOf('>', at)
    if (openEnd < 0) return out.join('')
    if (name === 'svg' && lower[openEnd - 1] === '/') {
      from = openEnd + 1
      continue
    }
    const closer = `</${name}`
    let close = lower.indexOf(closer, openEnd)
    while (close >= 0 && !boundary(lower[close + closer.length])) close = lower.indexOf(closer, close + 1)
    if (close < 0) return out.join('')
    const closeEnd = lower.indexOf('>', close)
    if (closeEnd < 0) return out.join('')
    from = closeEnd + 1
  }
  out.push(html.slice(from))
  return out.join('')
}

export function nestingDepth(html: string): number {
  const stack: string[] = []
  const open = new Map<string, number>()
  let foreignFrom = -1
  let deepest = 0
  const tag = /<(\/?)([a-zA-Z][\w:-]*)(?![\w:-])([^<>]*)/g
  const source = stripBlocks(html)
  const drop = (): string => {
    const name = stack.pop() as string
    open.set(name, (open.get(name) ?? 1) - 1)
    if (foreignFrom >= stack.length) foreignFrom = -1
    return name
  }
  for (let match = tag.exec(source); match; match = tag.exec(source)) {
    const name = asciiLower(match[2] as string)
    if (VOID_TAGS.has(name)) continue
    if (match[1]) {
      if (!open.get(name)) continue
      while (drop() !== name);
      continue
    }
    if ((match[3] as string).trimEnd().endsWith('/') && foreignFrom >= 0) continue
    const implied = IMPLIED_END[name]
    while (implied && implied.includes(stack[stack.length - 1] as string)) drop()
    if (FOREIGN.has(name) && foreignFrom < 0) foreignFrom = stack.length
    stack.push(name)
    open.set(name, (open.get(name) ?? 0) + 1)
    deepest = Math.max(deepest, stack.length)
    if (deepest > MAX_NESTING) return deepest
  }
  return deepest
}

function entities(text: string): string {
  return text
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
}

function plainText(html: string): string {
  const stripped = stripBlocks(html)
    .replace(/<\/(p|div|li|tr|h[1-6]|section|article|br)\s*>|<br\s*\/?>/gi, '\n')
    .replace(/<[^<>]*>/g, ' ')
  return tidy(entities(stripped).replace(/[ \t]+/g, ' ').replace(/ ?\n ?/g, '\n'))
}

function tagAttribute(tag: string, name: string): string {
  const found = tag.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i'))
  return found?.[1] ?? found?.[2] ?? ''
}

function metaByRegex(html: string, key: string): string {
  for (const tag of html.match(/<meta\b[^<>]*>/gi) ?? []) {
    if (tagAttribute(tag, 'property') === key || tagAttribute(tag, 'name') === key) return entities(tagAttribute(tag, 'content')).trim()
  }
  return ''
}

function extractFlat(html: string): Extracted {
  const lower = asciiLower(html)
  const titleOpen = lower.indexOf('<title')
  const titleStart = titleOpen < 0 ? -1 : lower.indexOf('>', titleOpen)
  const titleEnd = titleStart < 0 ? -1 : lower.indexOf('</title', titleStart)
  const title = titleEnd < 0 ? '' : entities(html.slice(titleStart + 1, titleEnd)).replace(/\s+/g, ' ').trim()
  return {
    title,
    ogTitle: metaByRegex(html, 'og:title'),
    ogDescription: metaByRegex(html, 'og:description') || metaByRegex(html, 'description'),
    text: plainText(html),
    scriptCount: (html.match(/<script\b/gi) ?? []).length,
    hasPasswordInput: /<input\b[^<>]*type\s*=\s*["']?password/i.test(html),
    cut: false,
  }
}

export function extractHtml(input: string, url: string): Extracted {
  const cut = input.length > MAX_HTML_CHARS
  const html = cut ? input.slice(0, MAX_HTML_CHARS) : input
  if (nestingDepth(html) > MAX_NESTING) return { ...extractFlat(html), cut }
  try {
    return { ...extractDom(html, url), cut }
  } catch {
    return { ...extractFlat(html), cut }
  }
}

function extractDom(html: string, url: string): Omit<Extracted, 'cut'> {
  const { document } = parseHTML(html)
  const title = (document.querySelector('title')?.textContent ?? '').replace(/\s+/g, ' ').trim()
  const ogTitle = meta(document, 'og:title')
  const ogDescription = meta(document, 'og:description') || meta(document, 'description')
  const scriptCount = document.querySelectorAll('script').length
  const hasPasswordInput = document.querySelector('input[type="password"]') !== null

  absolutise(document, url)
  const body = document.body
  for (const node of Array.from(body?.querySelectorAll<Element>('script, style, noscript, template, svg') ?? [])) node.remove()
  let bodyText: string
  try {
    bodyText = body ? markdownOf(body.innerHTML) : ''
  } catch {
    bodyText = body ? plainText(body.innerHTML) : ''
  }

  let text = bodyText
  try {
    const { document: copy } = parseHTML(html)
    absolutise(copy, url)
    const article = new Readability(copy as unknown as Document).parse()
    if (article?.content) {
      const candidate = markdownOf(article.content)
      if (candidate.length >= MIN_READABILITY && candidate.length >= bodyText.length * MIN_SHARE) text = candidate
    }
  } catch {}

  return { title, ogTitle, ogDescription, text, scriptCount, hasPasswordInput }
}
