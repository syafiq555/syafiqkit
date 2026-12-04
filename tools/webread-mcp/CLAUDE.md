# webread-mcp: decisions and traps

Setup and the tool are in `README.md`. This file records why it is built this way.

## Why it exists {#why}

Claude's built-in WebFetch answers from a model summary of the page, not the page: it once returned a price table for a URL that was a 404, and it fails on bot-protected sites. `read_page` returns the page's own text and says honestly whether what came back is the real page. A wrong "real" costs more than a wrong "blocked", so every signature leans toward refusing to call a result real.

## The guardrails and why {#guardrails}

Syafiq allowed the link-preview disguises (routes 2 and 3) only on these conditions. Do not loosen any of them without asking him.

| Guardrail | Why |
|---|---|
| A token bucket per host, in memory (`src/limits.ts`): capacity 8 (a short burst), one token back every 7.5 s (a sustained 8 a minute), each request attempt costs 1. An empty bucket waits for the next token when it arrives within 8 s and inside the 25 s deadline, otherwise the verdict is `rate_limited` with the seconds to the next token and nothing is fetched (replaced a fixed 4-per-60-s window on 04/12/2026) | A ladder is up to 3 requests plus redirect hops, so one careless loop could hammer a site while wearing someone else's user agent. Redirect hops count against the host they hit. The fixed window of 4 starved a 5-thread research run in a headless test, since each page can use 3 attempts; the bucket allows the burst and keeps the sustained rate. The clock and sleep are injected (`deps.now`, `deps.sleep`) so tests are deterministic |
| A 429 from any route stops the ladder for that host for 10 minutes, with no retry under another disguise; the stop overrides any tokens left | A 429 under a disguise that then retries under another is the behaviour that gets a link-preview UA banned |
| Routes 2 and 3 never send cookies or auth headers; impit has no cookie jar | The user's logins are never part of a disguised request, and a `Set-Cookie` from a redirect is not replayed (tested) |
| SSRF guard (`src/guard.ts`): resolve the host, refuse private, loopback, link-local, multicast, CGNAT, reserved, and IPv4-mapped, NAT64 (`64:ff9b::/96`, `64:ff9b:1::/48`), 6to4 and IPv4-compatible wrappers of private IPv4; http and https only; no embedded credentials | The URL comes from model output, which page text can steer. Redirects are followed by hand (max 5) so the guard runs on every hop |
| 25 s total deadline across the whole ladder, 5 MB body cap | A stalled site or a huge download must not hang a session |
| Buckets and the 429 cooldown are keyed by a host group (`hostKey` in `src/limits.ts`): lowercase, trailing dot and leading `www.` stripped, and reddit.com with every subdomain shares the key `reddit.com` | A 429 on old.reddit.com (the recipe's host) left www.reddit.com free, so the generic ladder then fired all three disguises at it, and `example.com.` got a fresh bucket. The reddit recipe also returns a rate-limited attempt as the answer rather than falling through to the generic ladder |
| Extraction runs in a Bun Worker (`src/extractor.ts`, entry `src/extract-worker.ts`, one long-lived worker, calls serialised) under a hard budget of 5 s capped by the time the 25 s ladder has left; on timeout the worker is terminated and recreated and the result is verdict `error` ("Extraction took over 5 s (pathological HTML); not read") that also stops the ladder. This is the backstop. The fast path inside it: HTML is cut at 3,000,000 characters, and a page nested deeper than 500 tags skips the DOM and Markdown path for a plain-text strip (`src/extract.ts`, `extractHtml` stays a pure function); any extraction throw becomes verdict `error` with a reason | 2,000 nested divs (about 10 KB) froze the server for 28.8 s inside turndown, and 20,000 threw RangeError. Depth 500 costs about 0.35 s. The depth scan and the flat path use only `[^<>]` tag patterns and `indexOf` loops (comments, script and style blocks, title), never a lazy `[\s\S]*?` or `[^>]*` across `<`: a re-review measured the first fix at 14.9 s on `<a ` repeated 80,000 times, since `[^>]*?` crossed every later `<`. The scan keeps a tag stack, so unclosed `<li>`/`<p>`/`<td>` (the `IMPLIED_END` map) and markup inside comments do not count as depth. Two review rounds each found a new super-linear input in hand-written HTML scanning (a lazy `[^>]*?`, a `toLowerCase()` that changes length on "İ", prefix matches such as `<svg-icon/>`, a quadratic `[ \t]+\n`), so the rule is: scans are one left-to-right pass with `indexOf`, tags are counted from `<name` alone (a `<` inside an attribute value cannot hide depth), lowercase is ASCII-only (`asciiLower`), and anything the scans miss is stopped by the worker budget, not by another regex patch. The hostile-input tests are in `tests/hostile.test.ts`, which also drives a stuck worker through the full reader. The cap is above the 1 MB first suggested because en.wikipedia.org/wiki/Kuala_Lumpur is 1.47 MB, and a cut page is reported as `body_truncated` |
| Page-controlled metadata (title, og_title, og_description) is printed inside the untrusted block, first page only; the model-supplied URL is rendered as `new URL(url).href` with `<`, `>` and `"` escaped | The header sits outside the wrapper, so a title or a URL containing a newline could forge `verdict: real`. The next-step text for `too_thin` points at the top of the block |
| A PDF read failure stops the ladder; `pdftotext` gets the smaller of 15 s and the time left | A failure on the PDF's bytes does not change under another disguise, and a re-download only spends the host's tokens. A reddit thread's `more` stubs are counted into a final "N more comments not loaded" line instead of vanishing |

Known limit: the guard resolves the name, then the fetcher resolves it again, so a DNS answer that changes between the two (rebinding) is not caught. The tool reads public pages for a single local user, so this is accepted and written here rather than hidden.

The limiter is per process. The MCP server lives as long as the Claude session, so the limits hold there; `webread-mcp read <url>` is a fresh process each time and therefore not limited, which is fine for a manual check but not for scripting a crawl.

## Decisions {#decisions}

| Decision | Why |
|---|---|
| Ladder: impit with `browser: "chrome"`, then Bun `fetch` as Facebook link-preview, then as Slackbot (04/12/2026) | Measured 04/12/2026: reddit.com/r/malaysia/ needs route 2 or 3; zillow.com and tiktok.com/@khaby.lame need 2; shopee product pages work on 1 and get 403 on 2; lazada, instagram, youtube and cloudflare docs work on 1 |
| The ladder stops at the first `real` result; among non-real results it keeps one carrying og:title or og:description over one without, then the one with the most text (og rule 04/12/2026: tiktok.com/@khaby.lame gets 14 characters on route 1 and an og-only stub on route 2, and the stub's name and bio are the only facts on offer) | A reading of "keep the richest real result" that kept going after a real page would send a disguised request for every short legitimate page. A 404 (`not_found`), a 429 and an SSRF refusal also stop the ladder: another disguise would not change the answer, and for 429 it is forbidden |
| Verdict comes from body signatures as well as status (`src/signatures.ts`, one list to grow) | Measured: old.reddit.com/r/malaysia/top.json answered 200 with title "Welcome to Reddit" (a login wall); reddit's "Prove your humanity" page arrived with 11 KB of text. Status alone calls both real |
| Reddit subreddit, sorted-listing and `/comments/` URLs (hosts reddit.com, www, old, np) are tried first as `https://old.reddit.com<path>/.json<query>` through the Facebook then Slackbot routes, rendered as compact Markdown (route name `reddit-json`); a non-200 or non-JSON answer falls through to the generic ladder, a 429 stops everything (`src/reddit.ts`, 04/12/2026) | Measured 04/12/2026: that URL with a bot UA returns full JSON, while www.reddit.com `.json` through impit gets 403. The HTML page for a thread can be a 344-character "your user agent has been identified as a social crawler" stub that carries an og:title |
| A page with under 400 characters of text beside scripts or an og:title is `too_thin`; "has been identified as a social crawler" is a `blocked` signature at any length (04/12/2026) | The reddit stub above read `real` because it had an og:title. A plain tiny page with no scripts and no og tags (example.com) still reads `real`, which the coordinator's wording ("any page under 400") would have turned `too_thin` |
| Generic block markers (`captcha`, `cf-chl`, robot-check titles) only count on pages with under 2,000 characters of text; specific ones (Anubis, Imperva container, "Access to this page has been denied", reddit titles) count at any length | A real article that discusses captchas must stay real. The captcha marker matches widget markup (`g-recaptcha`, `h-captcha`, `cf-turnstile`...), not the bare word |
| Under 2,000 characters of text, no og:title and 5 or more scripts is `too_thin` | A client-rendered shell is not the page. The og facts are still printed in the header of a `too_thin` result |
| Readability on linkedom, falling back to the whole body when Readability keeps under 400 characters or under 35% of the body text | Readability picks one article, which is right for an article and wrong for a listing or a search page |
| Images are kept only with alt text and a non-`data:` source | A reddit page carried a 40 KB inline SVG as a Markdown image |
| Page text is wrapped in `<untrusted_page_content source="...">`; a closing tag inside the page is neutralised; the result carries `_meta.provenance.untrusted_content` | A page is attacker-controlled text. The wrapper and meta tell the model it is data, and a page that prints the closing tag cannot end it early |
| Paging re-serves a cached copy for 5 minutes (`offset` above 0 only, `real` results only, 20 entries) | A second page must not spend the host's request budget or return a different page than the first |
| Tool carries `readOnlyHint`, `openWorldHint` and `_meta["anthropic/alwaysLoad"]: true` | Read-only, no permission prompt; always loaded so the model sees it beside WebFetch instead of having to search for it |
| PDFs go through the `pdftotext` binary, found by absolute path (`Bun.which`, then Homebrew and system locations) | A spawned server has no shell PATH. A missing binary is verdict `error` naming pdftotext, never an empty `real` |
| `tests/hard-sites.ts` is a live suite, outside `bun test`, and waits for tokens in the per-host bucket between URLs | It spends real requests on real sites, so it must follow the same limits as the tool. It prints a per-URL matrix with the route used |

## Running it {#running}

```bash
cd tools/webread-mcp
bun install
bun test                       # offline, a few seconds, uses a local Bun.serve
bunx tsc --noEmit
bun tests/hard-sites.ts --runs 1   # live; 3 runs by default
bin/webread-mcp read <url> [--offset <n>]
```

Offline tests inject the guard (`makeGuard({ allowAddresses: ['127.0.0.1'] })`) because the real guard refuses loopback by design; a test that uses the real guard against the local server is the proof of that refusal.

## Traps {#traps}

- **Shopee search pages answer 403 with `{"error":90309999}` on every route** (measured 04/12/2026); product pages work on route 1. The suite lists the search page and reports it as a fail, which is the honest result.
- **Some sites answer 404 or a soft "not found" page to a disguise.** A real 404 stops the ladder; a soft 404 with status 200 is only caught by a title signature on short pages (`soft-404-title`), so a long "product does not exist" page (Shopee) can read `real`. Add a signature when one shows up.
- **Reddit list items run together in the Markdown** (`-   [Best](...)-   [Hot](...)`) because of its custom elements; the text is complete, only the line breaks are missing.
- **Registration goes through `claude mcp add --scope user`, from the plugin's installLocation checkout, not `plugins/cache`** (the cache folder changes on every version). See `README.md`.
