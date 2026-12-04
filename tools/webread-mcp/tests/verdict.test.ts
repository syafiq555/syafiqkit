import { describe, expect, test } from 'bun:test'
import { extractHtml } from '../src/extract.ts'
import { type Facts, judge } from '../src/verdict.ts'

const URL_ = 'https://example.com/page'

function facts(html: string, status = 200, finalUrl = URL_): Facts {
  const extracted = extractHtml(html, finalUrl)
  return { status, kind: 'html', requestedUrl: URL_, finalUrl, html, extracted, textChars: extracted.text.length }
}

const paragraph = 'The committee met on Tuesday to review the proposal in detail and recorded each objection raised by members. '.repeat(8)

const article = `<!doctype html><html><head><title>Budget review</title><meta property="og:title" content="Budget review"><meta property="og:description" content="What changed"></head>
<body><nav><a href="/">Home</a></nav><article><h1>Budget review</h1><p>${paragraph}</p><p>${paragraph}</p><p>See <a href="/annex">the annex</a>.</p></article><script>1</script></body></html>`

const redditWall = `<html><head><title>Welcome to Reddit</title></head><body><div>Log in to continue</div><script>x</script></body></html>`

const cloudflare = `<html><head><title>Just a moment...</title></head><body><div id="cf-chl-widget">Checking your browser</div><script>cf-chl</script></body></html>`

describe('judge', () => {
  test('a real article is real', () => {
    const result = judge(facts(article))
    expect(result.verdict).toBe('real')
  })

  test('a login wall returned as 200 is login_wall', () => {
    expect(judge(facts(redditWall)).verdict).toBe('login_wall')
  })

  test('a Cloudflare challenge returned as 200 is blocked', () => {
    expect(judge(facts(cloudflare)).verdict).toBe('blocked')
  })

  test('Reddit prove-your-humanity is blocked even with plenty of text', () => {
    const page = `<html><head><title>Reddit - Prove your humanity</title></head><body><p>${paragraph}${paragraph}${paragraph}</p></body></html>`
    expect(judge(facts(page)).verdict).toBe('blocked')
  })

  test('Anubis and Imperva markers are blocked', () => {
    expect(judge(facts('<html><head><title>Making sure</title></head><body><script id="anubis_version" type="application/json">"1"</script></body></html>')).verdict).toBe('blocked')
    expect(judge(facts('<html><head><title>x</title></head><body><div id="sec-if-cpt-container">wait</div><script>a</script></body></html>')).verdict).toBe('blocked')
  })

  test('a page that merely mentions captcha stays real, a captcha widget on a thin page is blocked', () => {
    const page = article.replace('See', 'A captcha is a test. See')
    expect(judge(facts(page)).verdict).toBe('real')
    const widget = '<html><head><title>One more step</title></head><body><div class="g-recaptcha" data-sitekey="k"></div><p>Please verify.</p><script src="r.js"></script></body></html>'
    expect(judge(facts(widget)).verdict).toBe('blocked')
  })

  test('status rules', () => {
    expect(judge(facts(article, 403)).verdict).toBe('blocked')
    expect(judge(facts(article, 405)).verdict).toBe('blocked')
    expect(judge(facts(article, 202)).verdict).toBe('blocked')
    expect(judge(facts(article, 401)).verdict).toBe('login_wall')
    expect(judge(facts(article, 429)).verdict).toBe('rate_limited')
    expect(judge(facts(article, 404)).verdict).toBe('not_found')
    expect(judge(facts(article, 410)).verdict).toBe('not_found')
    expect(judge(facts(article, 502)).verdict).toBe('error')
  })

  test('a 404 that is really a block page stays blocked', () => {
    expect(judge(facts(cloudflare, 404)).verdict).toBe('blocked')
  })

  test('a script shell with almost no text is too_thin', () => {
    expect(judge(facts('<html><head><title>App</title></head><body><div id="root"></div><script src="a.js"></script></body></html>')).verdict).toBe('too_thin')
  })

  test('the social crawler notice is blocked even with an og:title', () => {
    const page = '<html><head><title>Oriental kopi</title><meta property="og:title" content="What\'s your opinion on oriental kopi"></head><body><p>Your user agent Mozilla/5.0 facebookexternalhit/1.1 has been identified as a social crawler and is shown a reduced page.</p></body></html>'
    const result = judge(facts(page))
    expect(result.verdict).toBe('blocked')
    expect(result.reason).toContain('social-crawler-notice')
  })

  test('a thin page is too_thin even when it has an og:title and no scripts', () => {
    const page = '<html><head><title>Stub</title><meta property="og:title" content="Stub"><meta property="og:description" content="d"></head><body><p>Short note.</p></body></html>'
    expect(judge(facts(page)).verdict).toBe('too_thin')
  })

  test('a redirect to a login path is login_wall', () => {
    const page = facts(article, 200, 'https://example.com/accounts/login/?next=/page')
    expect(judge(page).verdict).toBe('login_wall')
  })

  test('a password form on a short page is login_wall', () => {
    const page = `<html><head><title>Account</title></head><body><form><input type="password"><p>${paragraph.slice(0, 600)}</p></form><script>1</script></body></html>`
    expect(judge(facts(page)).verdict).toBe('login_wall')
  })

  test('a short page with no scripts stays real', () => {
    expect(judge(facts('<html><head><title>Example Domain</title></head><body><h1>Example Domain</h1><p>This domain is for use in examples.</p></body></html>')).verdict).toBe('real')
  })

  test('plain text and json are real, an empty body is too_thin', () => {
    const base = { status: 200, requestedUrl: URL_, finalUrl: URL_, html: '', extracted: null }
    expect(judge({ ...base, kind: 'text', textChars: 12 }).verdict).toBe('real')
    expect(judge({ ...base, kind: 'text', textChars: 0 }).verdict).toBe('too_thin')
    expect(judge({ ...base, kind: 'binary', textChars: 0 }).verdict).toBe('error')
  })
})

describe('extractHtml', () => {
  test('keeps the title, og fields and absolute links', () => {
    const out = extractHtml(article, URL_)
    expect(out.title).toBe('Budget review')
    expect(out.ogTitle).toBe('Budget review')
    expect(out.ogDescription).toBe('What changed')
    expect(out.text).toContain('[the annex](https://example.com/annex)')
    expect(out.text).not.toContain('<script')
  })

  test('falls back to the whole body when Readability returns little', () => {
    const page = `<html><head><title>List</title></head><body><ul>${'<li><a href="/i">Item with a reasonable amount of words in it</a></li>'.repeat(30)}</ul></body></html>`
    const out = extractHtml(page, URL_)
    expect(out.text.match(/Item with/g)?.length).toBe(30)
  })
})
