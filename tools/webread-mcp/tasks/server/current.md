<!--LLM-CONTEXT
Status: Released to colleagues in plugin 1.592.0 (17/12/2026) through `/setup-tools`, with link preview and screenshots off by default; on Syafiq's Mac both are on. 171 offline tests
Domain: tools / webread-mcp; not here: picture-making from our own product screens → ../../../../skills/product-still
Gotchas: the disguised routes (Facebook and Slackbot user agents) were allowed only with the per-host limit, no cookies and stop-on-429; never loosen them without asking (../../CLAUDE.md#guardrails)
Related: ../../README.md, ../../CLAUDE.md, ../../../gchat-mcp/tasks/server/current.md, ../../../../tasks/plugin-maintenance/external-guidance/decisions/source-17-sharp-search-web-access.md (the research and the user's decisions behind this tool)
Last updated: 2026-12-17: released, two switches added (`src/options.ts`), `bin/enable`. 2026-12-09: a non-real github.com result adds a `gh api` Next step line (CLAUDE.md#decisions); a fresh headless session that emptied the github.com bucket switched to `gh api` from it. 2026-12-05: `screenshot: true` (headless Chromium via playwright-core, every request refetched through impit with the guard per hop, rendered page judged as `screenshot_verdict`), two review rounds (CLAUDE.md#guardrails, Screenshots table)
-->

# webread-mcp: the server

## Quick Start (read this first in next session) {#quick-start}

**Next action**: close the rebinding hole in the screenshot path (`../../CLAUDE.md`, the known limit under Screenshots), then build the three screenshot upgrades in Next Steps. Until the hole is closed, screenshots are never offered to a colleague.
**Blocked on**: nothing.
**Current state**: released 17/12/2026. Syafiq's go: "i think can live the webread already and let them know on the mechanism". On the disguises he chose "Off, but they can switch it on" (`bin/enable --link-preview`, or `WEBREAD_LINK_PREVIEW=1`). Screenshots need `WEBREAD_SCREENSHOTS=1`, which only `CLAUDE.md` and the README mention. His own registration (user scope, this checkout) sets both, so his sessions work as before. WebFetch and WebSearch stay available ("Gentle nudge only").
**What the default opens** (17/12/2026, one read each): Wikipedia, Cloudflare and Claude docs, Lazada search, YouTube, Instagram, zillow.com's home page, The Star and paultan.org all `real`; reddit.com/r/malaysia `blocked`; a TikTok profile `too_thin`. So link preview mainly buys Reddit. Two fresh sessions on the default: one quoted a paultan.org story word for word, the other said Reddit had refused and answered from news sites, labelled as such.
**Success looks like**: asking Claude for a Reddit thread, a TikTok profile or a Zillow page returns the page's own words with `verdict: real`, and a login wall or block page is reported as such instead of being summarised.

## Overview

`read_page(url, offset?, screenshot?)`: fetch ladder (impit Chrome, Facebook link-preview UA, Slackbot UA), verdict per result, Markdown text in `<untrusted_page_content>`, 20,000 characters per call. With `screenshot: true` (Syafiq's pick 05/12/2026 over "the page's pictures" and "image URLs", when asked "can we make our page tool also got image option one ?"), headless Chromium renders the page and the result adds a 1280px JPEG of the top two screens plus `screenshot:` and `screenshot_verdict:` lines. Why each guardrail exists: `../../CLAUDE.md`.

```mermaid
flowchart LR
  A[read_page] --> B[text ladder: impit, Facebook, Slackbot]
  B --> C{screenshot: true?}
  C -- no --> T[text result]
  C -- yes --> D{verdict not_found / rate_limited / unfetched, or offset > 0?}
  D -- yes --> S[text + screenshot: not taken]
  D -- no --> E[Chromium: every request refetched by impit, guard on each hop, main page costs a token]
  E --> F[rendered page judged again]
  F --> R[text + JPEG + screenshot_verdict]
```

## Screenshots checked live (05/12/2026, one run each)

| URL | Text verdict | Screenshot verdict | What the picture shows |
|---|---|---|---|
| en.wikipedia.org/wiki/Kuala_Lumpur | real | real | the article and its photo collage |
| reddit.com/r/malaysia/ | real (reddit-json) | real | the subreddit after a JS challenge the browser passed |
| zillow.com | real (facebook-link-preview) | blocked | a "Press & Hold" bot check, flagged on the `verdict:` line too |
| shopee.com.my/search?keyword=kasut | too_thin | real | a language pop-up over the results (a known limit, CLAUDE.md#traps) |
| http://github.com/ | real | real | github.com after the https redirect |

## Checked live (04/12/2026, `--runs 3`)

| URL | Passed | Verdict | Route |
|---|---|---|---|
| reddit.com/r/malaysia/ and one thread | 3/3 each | real | reddit-json |
| zillow.com | 3/3 | real | facebook-link-preview |
| tiktok.com/@khaby.lame | 3/3 | too_thin (expected: name and follower count in the og header, no posts) | facebook-link-preview |
| instagram.com/instagram/ | 2/3 | real; run 3 too_thin (0 characters beside 86 scripts) | impit-chrome |
| shopee.com.my/search?keyword=kasut | 0/3 | too_thin (20 characters beside 21 scripts: results drawn in JavaScript) | impit-chrome |
| lazada.com.my catalog, youtube watch page, cloudflare docs, wikipedia | 3/3 each | real | impit-chrome |
| wikipedia nonexistent page | 3/3 | not_found | impit-chrome |

Not covered by any route, measured with curl 04/12/2026: g2.com and etsy.com (403 on all three), which `read_page` reports as `blocked` with the Chrome next step.

## Next Steps {#next-steps}

- [ ] 🔴 Next screenshot upgrades, all three picked by Syafiq 05/12/2026: (1) return the rendered page's text when the text ladder says `too_thin` and the screenshot reads `real` (`judgeRendered` already extracts it, then drops it); (2) a scroll position so a lower part of a long page can be shot (clip origin is fixed at y 0 today, and `offset > 0` skips the shot); (3) a phone-width look (viewport fixed at 1280 today).
- [ ] 🔴 Close the screenshot rebinding hole: connect to the address the guard approved, or re-check the connected peer
- [ ] 🟡 `an empty bucket stops the navigation` fails about 1 run in 4 of the full suite on a busy Mac (2 of 8 on the old code too): Chromium stalls ("Routing requests took over 20 s") before the limiter answers. The test retries twice; the stall itself is not explained
- [ ] 🟡 Shopee search and Instagram's flaky run: `screenshot: true` now shows the rendered page, but its text is not returned and Shopee's language pop-up covers the results; the text route is still the user's logged-in Chrome (claude-in-chrome). Returning the rendered page's text for a `too_thin` result is the next step if wanted.
- [ ] 🟡 Screenshot nits left from the 05/12/2026 round-3 review: a step timing out with under 1 s left still says "took over 0 s" instead of "budget ran out"; a script navigation to a 200 page during settle keeps the first load's status for the verdict; a page scrolling inside an app-shell container (body `overflow: hidden`) is reported as "the whole page"; a failing `playwright-core` install is retried on every server start.
- [ ] 🟡 `tests/hard-sites.ts` has no `--screenshot` mode (planned, not built); live screenshot checks were run by hand with `bin/webread-mcp read <url> --screenshot`.
- [ ] 🟡 Soft 404 pages with status 200 and long text (Shopee "The product doesn't exist") read as `real`; add a signature when a real case matters.
- [ ] 🟡 DNS rebinding between the guard's lookup and the fetch's own is not closed (accepted, see CLAUDE.md).
