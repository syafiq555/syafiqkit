<!--LLM-CONTEXT
Status: Built and registered 04/12/2026 (user scope, Syafiq's Mac only), not released to colleagues, shipped in plugin 1.521.0; 146 offline tests pass, live suite 29 of 33 over 3 runs (10 of 11 on the final code); fresh headless sessions picked read_page over WebFetch 3 of 3
Domain: tools / webread-mcp
Gotchas: the disguised routes (Facebook and Slackbot user agents) were allowed only with the per-host limit, no cookies and stop-on-429; never loosen them without asking (../../CLAUDE.md#guardrails)
Related: ../../README.md, ../../CLAUDE.md, ../../../gchat-mcp/tasks/server/current.md, ../../../../tasks/plugin-maintenance/external-guidance/decisions/source-17-sharp-search-web-access.md (the research and the user's decisions behind this tool)
Last updated: 2026-12-04: first build, round 2 (social-crawler signature, og-only pages too_thin, reddit-json recipe, token bucket), og-carrying result preferred when no route is real, registered at user scope, 3-run live suite, headless nudge check, then three review rounds (host-group limits, metadata inside the untrusted block, extraction in a worker with a 5 s budget; CLAUDE.md#guardrails)
-->

# webread-mcp: the server

## Quick Start (read this first in next session)

**Next action**: use it day to day; release to colleagues only when Syafiq says (decided 04/12/2026: "just me first when all tested okay then we can release when i say so").
**Blocked on**: release is Syafiq's call. Nothing else. The code went out in plugin 1.521.0 unannounced and switched off for colleagues (Syafiq 04/12/2026: "we will publish it's released to public after some testing"; he chose to leave the pushed code rather than revert). No release note was sent, so the note at public release introduces the tool in full, not as a change since 1.521.0.
**Current state**: registered at user scope on Syafiq's Mac (`claude mcp get webread` shows Connected). `cd tools/webread-mcp && bun test` 146 pass, `bunx tsc --noEmit` clean, `bun tests/hard-sites.ts` 29 of 33 over 3 runs (table below). The only nudge is the server instructions plus `_meta["anthropic/alwaysLoad"]`; WebFetch and WebSearch stay available by Syafiq's choice ("Gentle nudge only"), and in three fresh headless sessions (`claude -p --model sonnet`, a Zillow headline, a `/syafiqkit:read-summary` Reddit weekly question, the G2 homepage) every one called `read_page` first. The Reddit run read the weekly top list and six threads with comments.
**Success looks like**: asking Claude for a Reddit thread, a TikTok profile or a Zillow page returns the page's own words with `verdict: real`, and a login wall or block page is reported as such instead of being summarised.

## Overview

`read_page(url, offset?)`: fetch ladder (impit Chrome, Facebook link-preview UA, Slackbot UA), verdict per result, Markdown text in `<untrusted_page_content>`, 20,000 characters per call. Why each guardrail exists: `../../CLAUDE.md`.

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

## Next Steps

- [ ] 🟡 Release to colleagues, when Syafiq says: a `setup-tools` entry or README step for registering it, a pointer in `skills/haiku/references/writing-the-prompt.md` § Briefing a research dispatch ("if `read_page` is available, fetch with it and grade figures against its text"), a `score-loop` pass with a headless session given his own `/read-summary` words, and his call on whether the disguised routes ship to colleagues at all.
- [ ] 🟡 Shopee search and Instagram's flaky run need a rendered page: the route is the user's logged-in Chrome (claude-in-chrome), which `read_page` already names as the next step.
- [ ] 🟡 Soft 404 pages with status 200 and long text (Shopee "The product doesn't exist") read as `real`; add a signature when a real case matters.
- [ ] 🟡 DNS rebinding between the guard's lookup and the fetch's own is not closed (accepted, see CLAUDE.md).
