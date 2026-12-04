export const REDDIT_ROUTE = 'reddit-json'

const HOSTS = new Set(['reddit.com', 'www.reddit.com', 'old.reddit.com', 'np.reddit.com'])
const SORTS = new Set(['hot', 'new', 'top', 'rising', 'best', 'controversial'])

export function redditJsonUrl(input: string): string | null {
  let url: URL
  try {
    url = new URL(input)
  } catch {
    return null
  }
  if ((url.protocol !== 'https:' && url.protocol !== 'http:') || !HOSTS.has(url.hostname.toLowerCase())) return null
  const segments = url.pathname.split('/').filter(Boolean)
  if (segments[0]?.toLowerCase() !== 'r' || !segments[1] || segments[1].endsWith('.json')) return null
  const rest = segments.slice(2)
  const subreddit = rest.length === 0
  const sorted = rest.length === 1 && SORTS.has((rest[0] as string).toLowerCase())
  const thread = rest[0]?.toLowerCase() === 'comments' && Boolean(rest[1])
  if (!subreddit && !sorted && !thread) return null
  return `https://old.reddit.com/${segments.join('/')}/.json${url.search}`
}

interface Child {
  kind: string
  data: Record<string, any>
}

interface Listing {
  data?: { children?: Child[] }
}

const WWW = 'https://www.reddit.com'

function iso(seconds: unknown): string {
  return typeof seconds === 'number' ? new Date(seconds * 1000).toISOString().replace('.000Z', 'Z') : '-'
}

function decode(text: string): string {
  return text.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x200B;/g, '').replace(/&amp;/g, '&')
}

function oneLine(text: string): string {
  return decode(text).replace(/\s+/g, ' ').trim()
}

function children(listing: unknown): Child[] | null {
  const found = (listing as Listing | null | undefined)?.data?.children
  return Array.isArray(found) ? found.filter((child) => child && typeof child === 'object') : null
}

function renderListing(posts: Child[]): string {
  const lines = posts
    .filter((post) => post?.kind === 't3' && post.data)
    .map((post) => {
      const d = post.data
      return `- ${oneLine(String(d.title ?? ''))} | score: ${d.score ?? '-'} | comments: ${d.num_comments ?? '-'} | author: ${d.author ?? '-'} | created: ${iso(d.created_utc)} | ${WWW}${d.permalink ?? ''}`
    })
  return lines.join('\n')
}

function renderComments(nodes: Child[], depth: number, out: string[], hidden: { count: number }): void {
  const pad = '  '.repeat(depth)
  for (const node of nodes) {
    if (node.kind === 'more') {
      const stated = Number(node.data?.count)
      hidden.count += stated > 0 ? stated : Array.isArray(node.data?.children) ? node.data.children.length : 0
      continue
    }
    if (node.kind !== 't1' || !node.data) continue
    const d = node.data
    const body = decode(String(d.body ?? '')).trim()
    if (body && body !== '[deleted]' && body !== '[removed]') {
      out.push(`${pad}${d.author ?? '-'} (${d.score ?? '-'}): ${body.replace(/\n/g, `\n${pad}`)}`)
    }
    const replies = children(d.replies)
    if (replies) renderComments(replies, depth + 1, out, hidden)
  }
}

function renderThread(post: Child, comments: Child[]): string {
  const d = post.data
  const head = [
    `# ${oneLine(String(d.title ?? ''))}`,
    `author: ${d.author ?? '-'} | score: ${d.score ?? '-'} | comments: ${d.num_comments ?? '-'} | created: ${iso(d.created_utc)}`,
    `url: ${d.url ?? `${WWW}${d.permalink ?? ''}`}`,
  ]
  const selftext = decode(String(d.selftext ?? '')).trim()
  if (selftext) head.push('', selftext)
  const out: string[] = []
  const hidden = { count: 0 }
  renderComments(comments, 0, out, hidden)
  if (hidden.count > 0) out.push(`(${hidden.count} more comments not loaded; open the thread in a browser for them)`)
  return [...head, '', '## Comments', '', out.join('\n')].join('\n').trim()
}

export interface RedditPage {
  title: string
  text: string
}

export function renderRedditJson(body: string, originalUrl: string): RedditPage | null {
  try {
    return renderParsed(JSON.parse(body), originalUrl)
  } catch {
    return null
  }
}

function renderParsed(json: unknown, originalUrl: string): RedditPage | null {
  if (Array.isArray(json)) {
    const post = children(json[0])?.find((child) => child.kind === 't3' && child.data)
    const comments = children(json[1])
    if (!post || !comments) return null
    return { title: oneLine(String(post.data.title ?? '')), text: renderThread(post, comments) }
  }
  const posts = children(json)
  if (!posts) return null
  const text = renderListing(posts)
  if (!text) return null
  const subreddit = new URL(originalUrl).pathname.split('/').filter(Boolean)[1] ?? ''
  return { title: `r/${subreddit}`, text }
}
