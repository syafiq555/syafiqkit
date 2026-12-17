# webread-mcp

An MCP server for Claude Code that reads a web page's own text and says whether it is the real page. One tool: `read_page`.

Use it when you need a page's exact words, figures or quotes, or when WebFetch failed. WebFetch answers from a model summary; `read_page` returns the page itself.

## Tool

`read_page(url, offset?)` returns one text block:

```
url, final_url, status, route, verdict, reason, chars, offset, next_offset

<untrusted_page_content source="...">
title, og_title, og_description (page-controlled, so inside the block, first page only)

the page as Markdown (links kept), at most 20,000 characters
</untrusted_page_content>

Next step: ...   (only when the verdict is not real)
```

On a github.com page that did not come back real (except a 404), an extra `Next step: This is GitHub.` line comes first, naming `gh api` commands for stars, licence, releases and the README, since webread allows only a short burst of requests per site.

| Verdict | Meaning |
|---|---|
| `real` | The page's own content. The only verdict to quote from |
| `login_wall` | A login page, a login redirect or a "Welcome to Reddit" style wall |
| `blocked` | 401/403/405/202 or a bot-check page (Cloudflare, Anubis, Imperva, captcha), even on HTTP 200 |
| `too_thin` | Almost no text beside scripts: the page builds itself in JavaScript |
| `not_found` | The URL does not exist (404 or 410) |
| `rate_limited` | The host's bucket is empty and the next token is more than 8 s away, or the host answered 429 within 10 minutes. Nothing was fetched or the ladder stopped |
| `error` | Network failure, deadline, refused address, a PDF with no `pdftotext`, a binary file |

For a long page, pass the returned `next_offset` as `offset` to read the next 20,000 characters.

Screenshots are not available in this release (`CLAUDE.md` § Screenshots).

HTML is read with Readability (falling back to the whole body) and turned into Markdown. PDFs are read with `pdftotext` (`brew install poppler`); JSON and plain text are returned as they are.

## How it fetches

By default it makes one attempt, `impit` with Chrome's request fingerprint. A site that refuses is reported as `blocked`.

With `WEBREAD_LINK_PREVIEW=1` (`bin/enable --link-preview`) it goes on, and stops at the first real page: a plain fetch as the Facebook link-preview crawler, then as Slackbot. Reddit subreddit, listing and thread URLs are then first read as `old.reddit.com/<path>/.json` and rendered as compact Markdown (route `reddit-json`). This opens Reddit and the name and bio on a TikTok profile, but the site has not agreed to it and may count it as breaking its terms, so it is a choice each person makes.

Either way: it never sends cookies or auth headers, keeps to a per-host token bucket (a burst of 8, then one request every 7.5 s, waiting up to 8 s for a token), stops for 10 minutes after any 429, refuses private and loopback addresses on every redirect, and gives up after 25 s or 5 MB. Why those limits exist: `CLAUDE.md`.

## Install

Needs Bun (https://bun.sh). Register it once, from the plugin's installLocation checkout (look it up in `~/.claude/plugins/known_marketplaces.json`), not from `~/.claude/plugins/cache`, whose folder changes on every version:

```bash
<installLocation>/tools/webread-mcp/bin/enable                  # or add --link-preview
```

`/setup-tools` walks through the same thing.

The launcher runs `bun install` on first start. Check it with `claude mcp get webread` (Status: Connected), then start a new Claude Code session to load it.

The registration holds an absolute path, so after moving the checkout the server fails without a message: `claude mcp remove webread -s user`, then add it again from the new path.

## Manual check

```bash
bin/webread-mcp read https://en.wikipedia.org/wiki/Kuala_Lumpur
bin/webread-mcp read <url> --offset 19881
WEBREAD_LINK_PREVIEW=1 bin/webread-mcp read https://www.reddit.com/r/malaysia/
```

## Tests

```bash
bun test                           # offline
bunx tsc --noEmit
bun tests/hard-sites.ts --runs 3   # live, spends real requests, prints a per-URL matrix
```
