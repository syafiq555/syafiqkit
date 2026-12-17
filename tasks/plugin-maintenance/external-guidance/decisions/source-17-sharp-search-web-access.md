<!--LLM-CONTEXT
Status: ✅ Graded 04/12/2026; built as `tools/webread-mcp`, released to colleagues 17/12/2026 (1.592.0) with the disguised routes off by default
Domain: plugin-maintenance/external-guidance (web access, source #17); not here: the webread tool's code and its own task doc → ../../../../tools/webread-mcp/
Gotchas (critical):
  - sharp-search's 66% vs 69% benchmark is one run with a phrase oracle: directional only
  - Reddit threads answer bot agents with a 344-character stub; `old.reddit.com/<path>/.json` with a bot agent returns the full post
Related: `../current.md` (index), `../../../../tools/webread-mcp/tasks/server/current.md` (the tool built from this record)
Last updated: 2026-12-09 (restructured to theme-file shape; no content change)
-->

# Web access: source #17, sharp-search and how others read blocked sites {#source-17}

Date: 04/12/2026. Source: Syafiq asked to "see how sharp search works", research how others read sites a normal fetch cannot (Shopee, Lazada, TikTok, Reddit and the like), and how to make Claude Code use our own tool instead of the built-in one, with "don't blindly follow, not everything they do is good". Researched by seven haiku agents (three on the sharp-search code, one on our own research flow, three surveys) and one docs agent; every figure below was re-checked by the main session against the code, `gh api` or a curl of the page before it was used. What got built is `tools/webread-mcp/` (its own task doc: `tools/webread-mcp/tasks/server/current.md`).

## Key Technical Decisions {#decisions}

Syafiq's decisions of 04/12/2026.

| Question | Answer |
|---|---|
| Use sharp-search's disguises? | Asked "will it cause problem for the platforms… we are not gonna abuse"; told the risk is ours (a temporary IP block, a civil terms breach on paper, never mixed with his cookies); allowed with guardrails: per-host limit, stop after a 429, no cookies |
| Rate limit shape | "Use basket for the limit instead of block the whole minute": token bucket, 8 burst, one back every 7.5 s |
| Enforcement | Gentle nudge only; WebFetch and WebSearch stay |
| Exa | Not used |
| Rollout | "just me first when all tested okay then we can release when i say so" |
| Search | Stays on WebSearch; only fetching was built, since every recorded research failure was a fetch |

## sharp-search graded {#sharp-search}

`github.com/Belluxx/sharp-search`, commit `0bd6550` (02/12/2026), MIT, Python, 501 stars: "Search MCP that passes bot checks. No browser, no API keys."

| Part | What it does (file:line at 0bd6550) | Verdict |
|---|---|---|
| Search | Hands the query to a bundled SearXNG on 127.0.0.1:8888 inside Docker and keeps SearXNG's order; no merging, re-ranking or dedupe of its own (`server.py:96-115`, `:139`). Brave removed, Yahoo added (`searxng/settings.yml`) | Skip: needs Docker; the README's "merges results" is SearXNG's work, not the repo's |
| Fetch | curl_cffi with `impersonate="safari"` (`fetch.py:359`), then on a refusal (202, 401, 403, 405, 429) or a sparse page retries as Slackbot and as the Facebook link-preview agent (`fetch.py:331-373`) | Adopt the ladder, measured first (below) |
| JS challenges | Runs the page's scripts in happy-dom inside a Deno binary, 10 s and 768 MB limits, and replays one same-site navigation (`fetch.py:278-302`, `challenge/challenge.mjs`) | Skip: runs a site's JavaScript on this Mac |
| SSRF guard | Resolves, requires a global address, pins curl to it, re-checks every redirect (`fetch.py:206-255`) | Adopt |
| Output | Plain text, no untrusted marker (`server.py:130-145`, `fetch.py:381`); `--http` binds 0.0.0.0 with no auth (`server.py:316`) | Do better: wrap page text as untrusted |
| Benchmark | "64 bot-protected pages", sharp-search 42/64 (66%), Exa 44/64 (69%), Claude Code 13% (`README.md:15-33`). `tests/bots.py` holds 61 URLs (counted), the harness is not in the repo, one run, a phrase oracle | Directional only: the top two differ by 2 pages. Adopt the idea of a fixed hard-site list with a phrase only the real page carries |

## Measured before building (04/12/2026, this Mac) {#measured}

| Site | Browser look (impit chrome / curl_cffi safari) | Facebook preview agent | Slackbot |
|---|---|---|---|
| reddit.com/r/malaysia/ | 167 KB shell, no og:title | full page (983 KB) | full page |
| zillow.com | 403 | 200, real | 403 |
| tiktok.com/@khaby.lame | 1 KB shell | 6 KB og stub (name, followers) | 1 KB |
| instagram.com/natgeo/ | real | real | real |
| shopee.com.my product page | 200 with og:title | 403 | 200, no title |
| g2.com, etsy.com | 403 | 403 | 403 |

Browser-look alone (impit chrome and firefox) passed none of g2, zillow, etsy, reddit `.json` or the Shopee API. Bun's own `fetch` with the bot agents matched curl_cffi exactly, so the tool stayed in Bun like the other `tools/`. Later in the session: Reddit threads answer the bot agents with a 344-character "identified as a social crawler" stub, while `old.reddit.com/<path>/.json` with a bot agent returns the full post and comments; `old.reddit.com/r/malaysia/top.json` with a browser agent answers 200 with a "Welcome to Reddit" login page.

## How others do it {#survey}

Open-source fetchers (stars and push dates by `gh api`, 04/12/2026): curl_cffi (MIT, 6,955, TLS impersonation, no JS), Scrapling (BSD-3, 107,892, HTTP tier plus a stealth browser tier), Camoufox (MPL-2.0, 14,168, patched Firefox, "can still be detected" per its README), trafilatura (Apache-2.0, 7,283, text extraction), Crawl4AI (Apache-2.0, 88,462, Playwright), Firecrawl (AGPL-3.0, 216,422; self-host needs Redis, Postgres and a browser service), FlareSolverr (MIT; its README says captcha solvers don't work and it must not face the internet), Jina Reader (hosted: every URL goes through their servers). Not adopted: anything AGPL (would bind our code), anything running a browser per fetch, anything hosted for private URLs.

Per site, for occasional research rather than bulk scraping:

| Site | Official route | What works without one |
|---|---|---|
| Reddit | Data API closing to new apps (new access stopped 31/10/2026, public access closes by March 2027, RSS ended 13/11/2026, per a third-party ADR quoting Reddit's 30/09/2026 admin post; Reddit's own post not read) | `old.reddit.com` `.json` with a link-preview agent (measured), else the user's logged-in browser |
| TikTok | Research API is for non-profit academics only; `tiktok.com/oembed` answers 200 for a video but its docs say embed "will be deprecated soon" | Facebook preview agent gives name and follower count only |
| YouTube | Data API v3, 10,000 units a day free | yt-dlp for one video |
| Shopee | Open Platform is the seller API; an Affiliate API exists (Malaysian eligibility not checked) | `/api/v4/*` needs signed headers (403 measured); search is drawn in JavaScript; the user's Chrome |
| Lazada | Open Platform login only (not read) | plain fetch of the catalog page returns the real page (measured) |
| Instagram, Facebook | Meta Content Library is academic only; Graph API needs business review | public profile pages answer plain fetches (measured); instaloader exists |
| X | pay per use, $0.005 per post read (docs.x.com pricing) | not tested |

Paid services (vendor pricing pages, re-checked where noted): Exa "$4 per 1k" and "$5/1k searches" confirmed on exa.ai/pricing (the survey's "$7" was not on the page); Bright Data's free 5,000 requests and $1.50 per 1k SERP could not be confirmed (page drawn in JavaScript); Firecrawl $99 per 100k credits; ZenRows and ScrapingBee from $19. Syafiq: "I plan to not use exa tho", so no paid fallback was wired. Worth copying from research pipelines later: hyperresearch's clustering of syndicated copies so one press release does not count as several sources.

## Steering Claude to our tool {#steering}

Mechanism facts are in `.claude-companions/shared/CLAUDE-mechanics.md` § Where a rule goes (plugin `PreToolUse` hooks fire inside subagents; no plugin can ship a deny rule; `alwaysLoad` keeps an MCP tool beside the built-ins). Offered: a plugin hook that refuses WebFetch and WebSearch, the hook plus a user deny rule, or a gentle nudge. Syafiq picked "Gentle nudge only". Result: in three fresh `claude -p --model sonnet` sessions every one called `read_page` first, unprompted.
