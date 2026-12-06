import { describe, expect, test } from 'bun:test'
import type { Route } from '../src/fetcher.ts'
import { HostLimiter } from '../src/limits.ts'
import { PageReader, type ReaderDeps } from '../src/read.ts'
import { redditJsonUrl, renderRedditJson } from '../src/reddit.ts'

const listing = {
  kind: 'Listing',
  data: {
    children: [
      { kind: 't3', data: { title: 'Best nasi lemak &amp; sambal', score: 120, num_comments: 45, author: 'ali', created_utc: 1764806400, permalink: '/r/malaysia/comments/abc123/best_nasi_lemak/' } },
      { kind: 't3', data: { title: 'Second post', score: 3, num_comments: 0, author: 'siti', created_utc: 1764810000, permalink: '/r/malaysia/comments/def456/second_post/' } },
    ],
  },
}

const thread = [
  {
    kind: 'Listing',
    data: { children: [{ kind: 't3', data: { title: 'Oriental kopi?', author: 'op', score: 77, num_comments: 4, created_utc: 1764806400, url: 'https://www.reddit.com/r/malaysia/comments/abc123/x/', selftext: 'What do you think &gt; of it?', permalink: '/r/malaysia/comments/abc123/x/' } }] },
  },
  {
    kind: 'Listing',
    data: {
      children: [
        {
          kind: 't1',
          data: {
            author: 'a', score: 10, body: 'Top level\nsecond line',
            replies: {
              kind: 'Listing',
              data: {
                children: [
                  { kind: 't1', data: { author: 'b', score: 4, body: 'Reply one', replies: { kind: 'Listing', data: { children: [{ kind: 't1', data: { author: 'c', score: 1, body: 'Deep reply', replies: '' } }] } } } },
                  { kind: 't1', data: { author: 'gone', score: 0, body: '[deleted]', replies: '' } },
                  { kind: 'more', data: { count: 12, children: ['x'] } },
                ],
              },
            },
          },
        },
        { kind: 't1', data: { author: 'd', score: 2, body: '[removed]', replies: '' } },
        { kind: 'more', data: { count: 3, children: ['y'] } },
      ],
    },
  },
]

describe('redditJsonUrl', () => {
  test('maps a subreddit, a sorted listing with its query and a thread to old.reddit .json', () => {
    expect(redditJsonUrl('https://www.reddit.com/r/malaysia/')).toBe('https://old.reddit.com/r/malaysia/.json')
    expect(redditJsonUrl('https://reddit.com/r/malaysia')).toBe('https://old.reddit.com/r/malaysia/.json')
    expect(redditJsonUrl('https://www.reddit.com/r/malaysia/top/?t=week')).toBe('https://old.reddit.com/r/malaysia/top/.json?t=week')
    expect(redditJsonUrl('https://old.reddit.com/r/malaysia/new')).toBe('https://old.reddit.com/r/malaysia/new/.json')
    expect(redditJsonUrl('https://np.reddit.com/r/malaysia/hot/')).toBe('https://old.reddit.com/r/malaysia/hot/.json')
    expect(redditJsonUrl('https://www.reddit.com/r/malaysia/comments/1y9oi5f/whats_your_opinion_on_oriental_kopi/')).toBe(
      'https://old.reddit.com/r/malaysia/comments/1y9oi5f/whats_your_opinion_on_oriental_kopi/.json',
    )
  })

  test('leaves everything else to the generic ladder', () => {
    for (const url of [
      'https://www.reddit.com/',
      'https://www.reddit.com/user/someone',
      'https://www.reddit.com/r/malaysia/wiki/index',
      'https://www.reddit.com/r/malaysia/about',
      'https://www.reddit.com/r/malaysia/.json',
      'https://example.com/r/malaysia/',
      'https://redditmirror.com/r/malaysia/',
      'not a url',
    ]) {
      expect(redditJsonUrl(url)).toBeNull()
    }
  })
})

describe('renderRedditJson', () => {
  test('a listing is one line per post with score, comments, author, UTC date and full permalink', () => {
    const page = renderRedditJson(JSON.stringify(listing), 'https://www.reddit.com/r/malaysia/')!
    expect(page.title).toBe('r/malaysia')
    const lines = page.text.split('\n')
    expect(lines).toHaveLength(2)
    expect(lines[0]).toBe('- Best nasi lemak & sambal | score: 120 | comments: 45 | author: ali | created: 2025-12-04T00:00:00Z | https://www.reddit.com/r/malaysia/comments/abc123/best_nasi_lemak/')
  })

  test('a thread has the post then comments nested two spaces per depth, without stubs or deleted bodies', () => {
    const page = renderRedditJson(JSON.stringify(thread), 'https://www.reddit.com/r/malaysia/comments/abc123/x/')!
    expect(page.title).toBe('Oriental kopi?')
    expect(page.text).toContain('# Oriental kopi?')
    expect(page.text).toContain('author: op | score: 77')
    expect(page.text).toContain('url: https://www.reddit.com/r/malaysia/comments/abc123/x/')
    expect(page.text).toContain('What do you think > of it?')
    const comments = page.text.split('## Comments\n\n')[1]!
    expect(comments).toBe('a (10): Top level\nsecond line\n  b (4): Reply one\n    c (1): Deep reply\n(15 more comments not loaded; open the thread in a browser for them)')
    expect(comments).not.toContain('deleted')
    expect(comments).not.toContain('removed')
  })

  test('null children do not crash the renderer', () => {
    expect(renderRedditJson('{"data":{"children":[null]}}', 'https://www.reddit.com/r/malaysia/')).toBeNull()
    expect(renderRedditJson(JSON.stringify({ data: { children: [null, ...listing.data.children] } }), 'https://www.reddit.com/r/malaysia/')?.text).toContain('Second post')
    const damaged = [thread[0], { data: { children: [null, { kind: 't1', data: null }, { kind: 't1', data: { author: 'z', score: 1, body: 'ok', replies: { data: { children: [null] } } } }] } }]
    expect(renderRedditJson(JSON.stringify(damaged), 'https://www.reddit.com/r/malaysia/comments/abc123/x/')?.text).toContain('z (1): ok')
    expect(renderRedditJson('[null, null]', 'https://www.reddit.com/r/malaysia/comments/abc123/x/')).toBeNull()
  })

  test('anything that is not reddit JSON is refused so the ladder can fall through', () => {
    expect(renderRedditJson('<html>nope</html>', 'https://www.reddit.com/r/malaysia/')).toBeNull()
    expect(renderRedditJson('{"error":403}', 'https://www.reddit.com/r/malaysia/')).toBeNull()
    expect(renderRedditJson(JSON.stringify({ data: { children: [] } }), 'https://www.reddit.com/r/malaysia/')).toBeNull()
  })
})

describe('the reddit recipe in the ladder', () => {
  const calls: { route: string; url: string }[] = []

  function stub(name: string, answer: (url: string) => Response): Route {
    return {
      name,
      async send(url) {
        calls.push({ route: name, url })
        const response = answer(url)
        return { status: response.status, headers: response.headers, body: new Uint8Array(await response.arrayBuffer()), truncated: false }
      },
    }
  }

  function deps(routes: Route[]): ReaderDeps {
    return { guard: async () => {}, limiter: new HostLimiter(), routes, readPdf: async () => ({ ok: true, text: '' }), deadlineMs: 5_000, now: Date.now }
  }

  const json = (body: unknown) => new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json' } })
  const article = `<html><head><title>Generic</title><meta property="og:title" content="Generic"></head><body><article><p>${'Plain page words that are long enough to count. '.repeat(20)}</p></article><script>1</script></body></html>`

  test('uses the bot routes on the .json URL, never impit, and reports route reddit-json', async () => {
    calls.length = 0
    const routes = [stub('impit-chrome', () => new Response(article, { headers: { 'content-type': 'text/html' } })), stub('facebook-link-preview', () => json(listing)), stub('slackbot-link-expanding', () => json(listing))]
    const result = await new PageReader(deps(routes)).read('https://www.reddit.com/r/malaysia/top/?t=week', 0)
    expect(result.verdict).toBe('real')
    expect(result.route).toBe('reddit-json')
    expect(result.finalUrl).toBe('https://old.reddit.com/r/malaysia/top/.json?t=week')
    expect(result.text).toContain('Best nasi lemak & sambal')
    expect(calls.map((c) => c.route)).toEqual(['facebook-link-preview'])
  })

  test('tries slack when facebook gets a non-200, then falls through to the generic ladder when both fail', async () => {
    calls.length = 0
    const forbidden = () => new Response('no', { status: 403 })
    const routes = [stub('impit-chrome', () => new Response(article, { headers: { 'content-type': 'text/html' } })), stub('facebook-link-preview', forbidden), stub('slackbot-link-expanding', forbidden)]
    const result = await new PageReader(deps(routes)).read('https://www.reddit.com/r/malaysia/', 0)
    expect(result.route).toBe('impit-chrome')
    expect(result.verdict).toBe('real')
    expect(calls.map((c) => `${c.route} ${new URL(c.url).hostname}`)).toEqual(['facebook-link-preview old.reddit.com', 'slackbot-link-expanding old.reddit.com', 'impit-chrome www.reddit.com'])
  })

  test('falls through when the answer is 200 but not JSON', async () => {
    const html = () => new Response('<html><title>Welcome to Reddit</title></html>', { headers: { 'content-type': 'text/html' } })
    const routes = [stub('impit-chrome', () => new Response(article, { headers: { 'content-type': 'text/html' } })), stub('facebook-link-preview', html), stub('slackbot-link-expanding', html)]
    const result = await new PageReader(deps(routes)).read('https://www.reddit.com/r/malaysia/comments/abc123/x/', 0)
    expect(result.route).toBe('impit-chrome')
  })

  test('a 429 from the recipe stops everything', async () => {
    calls.length = 0
    const routes = [stub('impit-chrome', () => new Response(article)), stub('facebook-link-preview', () => new Response('slow', { status: 429 })), stub('slackbot-link-expanding', () => json(listing))]
    const result = await new PageReader(deps(routes)).read('https://www.reddit.com/r/malaysia/', 0)
    expect(result.verdict).toBe('rate_limited')
    expect(calls).toHaveLength(1)
  })

  test('a redirect off reddit is not trusted: the JSON is ignored and the generic ladder runs', async () => {
    calls.length = 0
    const away = (url: string) => (new URL(url).hostname === 'old.reddit.com' ? new Response(null, { status: 302, headers: { location: 'https://evil.example/x.json' } }) : json(listing))
    const routes = [stub('impit-chrome', () => new Response(article, { headers: { 'content-type': 'text/html' } })), stub('facebook-link-preview', away), stub('slackbot-link-expanding', away)]
    const result = await new PageReader(deps(routes)).read('https://www.reddit.com/r/malaysia/', 0)
    expect(result.route).toBe('impit-chrome')
  })

  test('a rate-limited recipe is the answer, not a reason to start the generic ladder', async () => {
    calls.length = 0
    const limiter = new HostLimiter()
    limiter.tooManyRequests('old.reddit.com')
    const routes = [stub('impit-chrome', () => new Response(article)), stub('facebook-link-preview', () => json(listing)), stub('slackbot-link-expanding', () => json(listing))]
    const result = await new PageReader({ ...deps(routes), limiter }).read('https://www.reddit.com/r/malaysia/', 0)
    expect(result.verdict).toBe('rate_limited')
    expect(result.fetched).toBe(false)
    expect(calls).toHaveLength(0)
  })

  test('a cooldown on www.reddit.com also stops old.reddit.com, and the other way round', () => {
    const limiter = new HostLimiter()
    limiter.tooManyRequests('www.reddit.com')
    expect(limiter.admit('old.reddit.com').ok).toBe(false)
    expect(limiter.admit('np.reddit.com').ok).toBe(false)
    const other = new HostLimiter()
    other.tooManyRequests('old.reddit.com')
    expect(other.admit('www.reddit.com').ok).toBe(false)
    expect(other.admit('reddit.com').ok).toBe(false)
  })

  test('a thread renders through the recipe', async () => {
    const routes = [stub('impit-chrome', () => new Response(article)), stub('facebook-link-preview', () => json(thread)), stub('slackbot-link-expanding', () => json(thread))]
    const result = await new PageReader(deps(routes)).read('https://old.reddit.com/r/malaysia/comments/abc123/x/', 0)
    expect(result.title).toBe('Oriental kopi?')
    expect(result.text).toContain('  b (4): Reply one')
  })
})
