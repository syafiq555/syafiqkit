# syafiqkit

Personal workflow toolkit for Claude Code — commits, task docs, invoicing, PDF export, Google Chat formatting, remote DB sync, and end-to-end shipping.

**New here?** Start with [docs/GETTING-STARTED.md](docs/GETTING-STARTED.md): install, the daily loop and the ten skills to learn first, on one page.

## Prerequisites

`/syafiqkit:done` uses project agents if available, otherwise requires:
```bash
claude plugin install code-simplifier@claude-plugins-official
claude plugin install feature-dev@claude-plugins-official
```

## Installation

```bash
claude plugin marketplace add https://github.com/syafiq555/syafiqkit
claude plugin install syafiqkit@syafiqkit
```

## Output style

Installing syafiqkit changes how Claude writes its answers. A `SessionStart` hook injects an ADHD-oriented ruleset when a session starts, resumes, is cleared, or compacts — responses lead with the thing to do, multi-step work arrives numbered, estimates use real units, and stock openers and closers are dropped. It applies whether or not you invoke a syafiqkit skill (a *forked* session is the one exception — it gets no ruleset), and **there is no setting to turn it off** — the only way off it today is `claude plugin uninstall syafiqkit@syafiqkit`, which takes the skills with it. If the style gets in your way, say so and it can be made optional. The ruleset is `hooks/RULESET.md` if you want to read what it asks for. On Windows without Git Bash the hook silently does nothing and every skill still works.

## Line, task-doc browser and pictures (terminal and Desktop app)

On Claude Code 2.1.287 or later (Desktop app 2.1.286), a line above your prompt reads `▤  e: enhance  d: docs  g: changes 3  │  w: ○ done › c: ○ commit › p: ○ push › s: ○ ship`. The tools on the left are quiet on purpose; the four chips show how far the session's wrap-up has got: grey `○` not yet, blue `◌` running, green `✓` done, amber `↻` files edited since. They are worked out from this session's own steps plus a git check of the commit and the branch's upstream, so treat them as a guide rather than a record. Press a chip to run that step: commit (`c`) and done (`w`) send straight away; push (`p`) and ship (`s`) show what they will do and ask first. Ship turns green only after the ship skill itself finished (changelog, push, CI check, release note), so a plain push leaves it grey. It is a plugin module, so it needs no setup. The line stays while a pane is open: its buttons still work by click, and its letter keys go to the pane until you close it.

- **Wrap-up on the line**: the done, commit, push and ship chips run each step (push and ship show what they do and the exact message first, and ask again); commit and push in one step is `/commit push`; Refresh, Shrink, Condense and Split are buttons on a doc's page in `/task-docs` and send in one press, since they publish nothing (the doc rewrites snapshot each file first; a file with uncommitted edits has no git copy to fall back on). The `/task-docs` list shows the mod's version.
- **Enhance** (`e`): type a rough prompt, press Enhance, and haiku rewrites it in the box: the ask in a sentence or two, then `Context from` the docs that own it (a headless `claude -p` on haiku runs `/syafiqkit:read-summary` for real in auto permission mode with file edits switched off, the band showing each step it takes, and keeps the 3 to 6 facts that matter for this ask, so your session starts informed; about a minute and US$0.07 a press, with a quicker two-call fallback marked `quick read` if that run fails), `Use /<skill>` for the skills that fit (uiux, design-handoff, gchat-format and so on), then Scope, Check against and Done when lines where the draft implies them, and at most three `[bracketed]` choices for you to fill in. It adds no features or scope you didn't ask for and never copies a secret. Nothing is sent: check it, edit it, then press Enter. Undo puts your original back; a draft under 8 characters, a `/command`, an error or a timeout leaves the prompt untouched and says why.
- **`/task-docs` (or Docs)** — a filterable list of task docs (each shown once under its folder, recently changed first, size warnings beside the doc), `CLAUDE.md` files (nested ones as a folder tree), rules and project docs, plus a closed OTHER DOCS tree of every other `.md` in the repo. Task docs come from the session folder, the folders above it, and repos up to four folders below it (each in its own folded group). Task docs kept as one file each outside `tasks/` join the list once a `.claude/syafiqkit.json` in the session folder or a folder above it names them: `{ "taskDocs": ["Knowledge/projects/*.md"] }`. The skills that read and write task docs (`/read-summary`, `/task-summary`, `/done`, `/unblock` and others) follow the same file, so they update those docs in place and never create a `tasks/` tree for them. Only `current.md` is listed per task; open one to read it rendered, list its `decisions/` files by name and open the one you click on its own page (with Prev and Next), pick its open checklist items and send them to Claude (after `/syafiqkit:read-summary`). It refreshes while the doc changes, and after you send items the Docs button returns to that doc. Mermaid diagrams show as pictures in terminals that can draw them (in iTerm2, start Claude Code with `CLAUDE_CODE_FORCE_TERMINAL_IMAGES=1`). With [Typst](https://typst.app) installed (`brew install typst`), the doc itself is drawn typeset in the terminal (tables, headings, code colours, math); press `t` for the plain text view, which is also what you get without Typst.
- **`/changes` (or Changes)** — review what changed without opening an editor: a file tree (staged first) with a toolbar to stage, unstage or discard the selected file or folder, and stacked diffs with line numbers, red and green rows and the changed words marked. It opens on your unstaged files when there are any. Discard asks first, in Claude Code's own question box, and only applies to working-tree changes; there is no commit button here (the band's commit chip stays).
- **Pictures under answers** (terminal, macOS-first): when Claude writes a ```` ```mermaid ```` block, a `$$ … $$` equation, a Markdown image of a local file or the full path of a local video, the picture appears after the answer's text (the equation needs Typst, the video frame needs `ffmpeg`). Claude is told this is available. If you also install the separate, optional [Intelligent UI](https://github.com/razorback16/cc-intelligent-ui) plugin, which draws whole answers as pictures, ours stands aside while it is on.
- **Images (N)** — appears in the band once Claude shows you PNG screenshots through its `show_image` tool (an e2e run's screenshots, for example). The pane does not open by itself. In iTerm2 pictures need `CLAUDE_CODE_FORCE_TERMINAL_IMAGES=1`; Open in viewer uses your system's image viewer.

It draws nothing in the VS Code panel or `claude -p`. It runs with your permissions: it runs `git`, `chmod` (best effort, to keep its cache private), for diagrams `npx @mermaid-js/mermaid-cli@12.0.0`, and when present `typst`, `ffmpeg` and macOS `sips` for pictures, plus `perl` once to read the terminal's cell size. The mod itself writes only to `~/.claude/doc-pane-cache`; the first diagram also makes `npx` fill its own package cache, which can take minutes. Diagrams draw with Brave, Google Chrome or Playwright's browser when one is installed; with none, `npx` also downloads a browser. Set `SYAFIQKIT_MOD=0` in your shell before starting Claude Code (setting it in `settings.json` is untested) to turn the mod off and keep the skills; `claude --safe-mode` or disabling the plugin turns off everything.

## Commands

| Command | Description |
|---------|-------------|
| `/read-notes` | Read a personal session journal (typed only) |

## Shell tools

**To set any of these up, ask Claude "set up the Google Sheets / Google Chat / WhatsApp / web page reader / remote tool for me".** The `/setup-tools` skill walks you through it, including your own Google Cloud project, and checks it works. Google Chat needs a Google Workspace account; Sheets works with personal Gmail too.

| Tool | Description |
|------|-------------|
| `remote` | Run commands on your servers over SSH, upload files and download one file. Needs Bun and a one-time setup: see [`tools/remote-cli/README.md`](tools/remote-cli/README.md) |
| `gsheets-mcp` | MCP server for Google Sheets and Drive, switched on per project with `bin/enable`. It renews its own sign-in and replies in shared tracker cells without changing other people's text colours. Needs Bun and a one-time Google sign-in: see [`tools/gsheets-mcp/README.md`](tools/gsheets-mcp/README.md) |
| `gchat-mcp` | MCP server for Google Chat as you: list spaces and DMs, read and search messages, download the files people attach (Drive links excepted), and send a message (with files if you like), edit or delete your own, only after you approve it in Claude Code's permission prompt, which Claude cannot answer and which reaches your phone through Remote Control. Registered for every project with `bin/enable`. Needs Bun, the Chat and People APIs enabled in your OAuth client's Cloud project, and a one-time sign-in: see [`tools/gchat-mcp/README.md`](tools/gchat-mcp/README.md) |
| `gmail-mcp` | MCP server for Gmail as you: search and read mail (a whole thread as plain text), download attachments, and send a plain-text email or a threaded reply, with files, only after you approve it in Claude Code's permission prompt. A preview shows From, To, Cc, Bcc, subject, body and files first; the send is refused if anything changed since, and the same message is never sent twice within 10 minutes. Registered for every project with `bin/enable`. Needs Bun, the Gmail API in your OAuth client's Cloud project, and a one-time sign-in: see [`tools/gmail-mcp/README.md`](tools/gmail-mcp/README.md) |
| `webread-mcp` | MCP server that reads a web page's own text word for word (`read_page`) and says whether it is the real page, a login wall, a block page or missing. No sign-in. One Chrome-style request, no cookies, a few requests a minute per site; `bin/enable --link-preview` also retries a refusing site as a link-preview bot, off unless you choose it |
| `whatsapp-mcp` | MCP server for WhatsApp as you: list chats and groups, read one (and fetch older messages of a chat on demand), search across chats, save an image or file from a message, show what a reply answers, filter to voice notes, and send a text message, file or image only after you approve it in Claude Code's permission prompt. Links as a linked device with a QR scan; catches up on demand (about 6 seconds, nothing runs in the background), so each answer states when it last synced. Unofficial client, so read the limits first. Registered for every project with `bin/enable`. Needs Bun: see [`tools/whatsapp-mcp/README.md`](tools/whatsapp-mcp/README.md) |

## I want to…

| I want to | Run |
|-----------|-----|
| Commit what's staged | `/commit` |
| Commit and push | `/commit push` |
| Release to production (commit, changelog, push, check CI) | `/ship` |
| Give a side project its own address (and R2 for its photos, if it has any) | `/side-domain` |
| Stop deploys taking a Docker app down for a few seconds each time | `/rolling-deploy` |
| Let your own Claude Code read or change the data in an app you run | `/claude-access` |
| Sell subscriptions or top-ups in an app through Google Play or the App Store | `/store-billing` |
| Wrap up after a task (review, tidy, update docs) | `/done` — or `/quick-done` for a small session, `/full-done` for a special one |
| Read a task doc before answering or building | `/read-summary <path>` |
| See what you can do now, what's blocked and on whom, checked against git, tracker and chat | `/unblock` |
| Hand work off to a new or parallel session | `/continue-session` |
| Shrink a CLAUDE.md or task doc, or split a task doc over 300 lines or with a decisions file over 40 KB | `/condense` |
| Tidy any living doc in one go (restructure, shorten, drop over-strict rules) | `/refresh-instructions` |
| Merge overlapping task docs | `/merge-task-docs` (with no domain named it looks across every domain first) |
| Write or update a task doc | `/task-summary` — `/write-summary` and `/update-summary` are the same skill under other names |

Four skills can rewrite a CLAUDE.md, so pick by what you want: `/condense` to make it shorter, `/update-claude-docs` to add a lesson or rebuild it to the house layout, `/refresh-instructions` for the full tidy, `/unhobble-instructions` when the rules read like commands and should read like judgement.

## Skills

| Skill | Description |
|-------|-------------|
| `/commit` | Create git commits from staged changes; single-repo and multi-repo. Add `push` (`/commit push`) to push as well |
| `/read-summary` | Load existing task summary for context |
| `/unblock` | What you can do now, what's waiting on whom, and what needs your decision, from every task doc read whole and checked against git, tracker and chat; says what it couldn't check and lists stale doc lines without editing them |
| `/score-loop` | Score work against a fixed rubric out of N (10 criteria scored 0/1/2, or yes/no checks for a design, shown on the scale you name), fix the gaps, re-score with an independent reviewer, and repeat until it meets your stop rule; if the score stalls it asks whether to keep one reviewer beside a fresh one (both scores shown, both must reach your target), go on or stop |
| `/judgement` | Something came up mid-task that may not be yours to decide — measure who the change newly affects, then decide it yourself or escalate with the number attached |
| `/write-summary` | Create new task documentation (thin pointer → `task-summary`; typed only) |
| `/update-summary` | Append findings to existing summary (thin pointer → `task-summary`; typed only) |
| `/task-summary` | Create/update task summary docs with path resolution, templates, cross-refs |
| `/done` | Post-task cleanup — simplify, review, update docs |
| `/setup-project-docs` | Establish a project's core doc set (PRD, ARCHITECTURE, ARCHITECTURE-ESSENTIALS, CLAUDE.md/AGENTS.md) — for a greenfield project or an existing codebase adopting docs for the first time |
| `/update-claude-docs` | Create / rewrite-to-best-practice / condense / capture-into CLAUDE.md files — the CLAUDE.md analog of task-summary |
| `/update-plugin` | Scan the session for plugin learnings and patch the affected skill files — the plugin equivalent of update-claude-docs |
| `/ship` | End-to-end ship: commit → changelog → push → CI verify → release note |
| `/side-domain` | Put a side project on its own subdomain of your umbrella domain (Docker and Traefik on your VPS), permanently redirect the temporary address it had, and move uploaded files to Cloudflare R2 only when the app keeps any. You click in Cloudflare; it does the server, the app settings and every check. `/ship` runs it when a side project goes live on a temporary address |
| `/rolling-deploy` | For a Docker Compose app behind Traefik: a deploy starts the new version beside the old one, moves visitors over once it is healthy, and keeps the old one if it is not. Carries the deploy script, a local test rig that counts failed requests, and the list of things two running versions share (migrations, sessions, page files, scheduled and queue jobs) |
| `/claude-access` | Add a private MCP server to your Laravel app, so your own Claude Code answers from it and acts in it without touching the production database. It asks whether Claude may change things, makes a token that opens nothing else, tests it with a real Claude session on throwaway data, then connects your Claude Code |
| `/store-billing` | Build the server and app side of in-app subscriptions and top-ups through RevenueCat: a signed webhook that only triggers a re-read, one writer of what each user bought, an hourly re-sync, plan switches that replace the old subscription, and a paywall that says "done" only once the server agrees. Carries the mistakes a real build made before launch, so the next app skips them |
| `/pull-db` | Transfer MySQL/MariaDB DB from remote server to local dev, refresh a staging server from production, or copy a few safe tables into a throwaway test database to check a change on real rows |
| `/reclaim-disk` | Free disk space on a developer's Mac: measure first, show a plan, clear the caches and build output you confirm, run an app's own temp cleanup, ask item by item before anything personal |
| `/patch-advisory` | Answer a security advisory across your servers: probe every host and container read-only, judge which are really exposed (version, the precondition, reachability), patch or mitigate the ones you own with a rollback copy, verify the running process, record it and reply where it was asked (typed only) |
| `/sizing` | Size work in hours before it starts, size what is left partway when an estimate looks off, or turn commits into invoice lines |
| `/design-handoff` | Write a brief for someone ELSE to design a screen (external designer, Claude Design, contractor) — purpose, audience, business and legal rules, measured failures; layout, components and step count stay theirs. Designing it yourself is `/uiux` |
| `/gchat-format` | Convert Markdown to Google Chat syntax — for a document posted to a thread (release note, status update, announcement) |
| `/casual-message` | Write a casual 1:1 message in your own voice — a WhatsApp reply, a colleague DM, "tell X that…"; short, in a copyable fence, matches how you actually talk (including casual Malay/Manglish) |
| `/continue-session` | Produce the copy-paste prompt that starts a fresh session where this one stopped — doc path, next goal, uncommitted state; next session asks open decisions |
| `/md-to-pdf` | Convert Markdown to PDF with rendered Mermaid diagrams |
| `/doc-to-md` | Convert a Word, PDF, Excel file, scan or photo of a document to Markdown, so versions can be compared as git diffs; scanned pages are read by OCR on your own machine |
| `/docx-red-edits` | Red line someone else's Word file: real tracked changes with margin notes and a red reading copy, or plain red text for owners who mark up by hand; their formatting stays as it was |
| `/sign-pdf` | Sign, initial and date a PDF form with your own signature, found on your laptop. You confirm the signature and the boxes first, and get a signed copy checked by eye; the original stays untouched (typed only) |
| `/excalidraw-board` | Draw a task doc or worklist as a black-and-white Excalidraw discussion board (gates, waiting-on, parked-with-revive-trigger, live decisions strip), pasted into the user's excalidraw.com tab (typed only) |
| `/video` | Make or re-record a promo, ad or explainer film (real screens, drawn UI or AI animation), or price AI video. Make a short launch or promo video for any product (app, website, physical product or brand) from its real screens or photos, in vertical, square and widescreen (or as an App Store or Google Play preview), with an original music track, an optional free voice-over with captions that follow the spoken words, and background pictures that move in depth. For a launch film meant to win over strangers it can fly one camera through the whole film (dives into numbers and buttons, ring bursts, typed key phrases), in the look your team already approved, and a finished film is scored from frames by a fresh judge. You approve a storyboard and a quick draft before the full render, and an automatic check flags text that flashes past too fast to read, text off the centre line and a product that shows up too late. New films keep their words centred, and can add a 3D phone or laptop carrying the real screen and full-frame title cards between close-ups. For a casual feature announcement it can also draw simplified UI pieces, tilted stickers and a counter on one flat colour, with drawn stickers instead of emoji. For a car or object that must move exactly right (a driving-test manoeuvre, parking), it computes the real path, renders it from several camera angles in Blender and has AI restyle each shot into a polished 3D look, keeping the motion exact. Characters can be animated from a single still, and a narrated film can be cut so each shot starts on a spoken phrase: re-record the voice and every cut moves with it. It also makes a fully animated short story video (a cartoon explainer series for TikTok or Reels) drawn by an AI video model from written prompts, and price it for a client. It studies the video they like (shot length, how it was made), picks the cheapest tool that holds the look (Google Flow's free daily credits and free upscale, or Seedance by the second), tests free before any quote, writes prompts from one fixed description of the world plus a timed shot list, drafts cheap and renders the final once, adds the words, logo and voice in the edit, and turns tool cost plus your hours into a price list per video length |
| `/stills` | Still pictures and TikTok or Instagram slide posts from real screens. Make a designed still image from your product's real screens, like the step pictures on a "how it works" page or a feature or hero image: cropped screen cards that float, numbered steps, a connector line and an icon badge. It ships a desktop image, a separate phone image and transparent-background copies, with the source kept so a product change is a quick re-render. It also turns a data finding (a share or a size by area) into a branded bar chart image in desktop and phone sizes, puts a real screen on a 3D phone or laptop for a website hero, makes a film's cover in each shape, and builds a layout pack: a PDF of a built site's pages at phone and desktop width, labelled with which parts are pictures to supply and which the page draws from data, for another team's designers. It also makes a swipeable photo post for TikTok or Instagram from your brand's fonts and colours and real screenshots of your product: each slide is written as a small web page and saved as a full-size JPEG. Every slide is then measured, and the build stops with a marked-up picture if any text sits under the app's own buttons or caption, is too small to read on a phone, is cut off, fell back to the wrong font, or uses a dash or a word your copy rules ban |
| `/understanding-guide` | Turn several long reports, specs or legal drafts into an offline question-and-answer page you can actually read: three plain questions per topic, every claim checked against its source, proof one tap away |
| `/explainer-deck` | Make a Google Slides deck that explains how a system or document works in a meeting: every rule drawn as a picture (a split, a fee cut, two options side by side) beside a worked example, figures checked against the source, and each slide checked as Google draws it |
| `/reverse-engineer` | Rebuild something your client already does in another web app (their accounting, booking or POS system) inside your own: reads their real records without changing anything, finds the habits and hand-written workarounds that become your requirements, and writes it up in a task doc that a second reviewer checks before any design |
| `/user-manual` | Write an end-user manual for a small system: scope, tutorials, E2E screenshots, Word/PDF editions |
| `/help-centre` | Put the guides inside a big app as a help centre, or convert a manual that has outgrown one document: a guide per reader role, search, a "Help for this screen" link on each screen, and a rule that keeps each page in step with its screen |
| `/scope-doc` | (Type its name to run it.) Turn a client's requirements into a detailed scope in Word that a quotation can be copied from: every ask included, unclear items as provisional sums, a client copy and one with internal hours pages |
| `/uat-script` | Build a client UAT script: checks per role tied to the requirement and quotation line they prove, rendered to a workbook, with a check that quoted screen text still exists |
| `/brainstorming` | Design exploration before creative/architectural work |
| `/agent-setup` | Create/update project agents using Bootstrap pattern |
| `/ci-ssh-deploy-timeout` | (Type its name to run it: it no longer starts on its own.) Diagnose + fix flaky CI deploys that SSH-timeout to a server (rules out firewall, applies connect-only retry) |
| `/setup-tools` | Set up the Google Sheets, Google Chat, WhatsApp, web page reader and `remote` tools on your machine: your own Google Cloud project, sign-in and switch-on, step by step, checked with a real read |
| `/claude-server-token` | Move a server's Claude agent onto a one-year `claude setup-token` token, or renew it, including a phone-only login run from this Mac |
| `/setup-playwright` | Set up a Playwright E2E suite, or harden a flaky one (per-worker fixtures, seeded test data, throttle-safe auth) |
| `/setup-tracker` | Set up or fix a shared tracker spreadsheet for a project or for all projects: a status that says whose turn it is, a one-line latest update with history underneath, counts across the top so nobody needs a guide, built in one go from a settings file, plus an optional Gantt timeline tab of milestones and what each department owes by week |
| `/weekly-report` | Put together your part of the weekly report your lead sends the boss: what each project did, what is stuck, what needs the boss and how many issues are open, each line checked against the chat, commits and trackers, last week's items carried forward, then sent to the lead in Chat format. Leading sprint planning? It also plans the whole team's sprint: reads the last deck and everyone's records, asks each person only what's missing, and builds the deck |
| `/watch` | Check something again and again and get asked only when it is your turn: a shared tracker and test sheets (and the team's Chat space), or another skill on a repeat such as a customer-desk recheck. It stays quiet when nothing moved, keeps one job per thing, checks your other sessions so two don't answer the same item, and stops cleanly |
| `/headless-watch` | Run any check on a schedule while Claude is closed, and get a Telegram (or ntfy) message only when something needs you, plus one "still watching" line a day and a warning if the watcher itself breaks |
| `/hobby-review` | Socratic debrief of a hobby item against the taste rubric in the matching task doc (typed only) |
| `/haiku` | Run a task or a named skill on haiku agents instead of the current session, with a verification pass over what comes back. Also fires unnamed on brute-force work over many items (every row, case or commit), split across parallel agents |
| `/merge-task-docs` | Find related task docs, in one domain or across all of them, and merge them, reconciling all back-references |
| `/notes-summary` | Create, update, or read a personal session journal outside the repo |
| `/condense` | Aggressively condense a bloated CLAUDE.md or task doc in place; a task doc over 300 lines, or a decisions file over 40 KB, is split into a routing index plus smaller `decisions/` files |
| `/unhobble-instructions` | Audit + rewrite a SKILL.md/agent/CLAUDE.md/command for overconstraint vs. genuine fact, per Anthropic's "Unhobbling Claude" framing |
| `/refresh-instructions` | Full three-pass refresh on any living doc — CLAUDE.md, task doc, `docs/` set file, README or runbook — restructure, condense, then unhobble, each on haiku and verified in sequence |
| `/skill-creator` | Create a new skill — place it, draft it, register it, and verify its trigger actually fires |
| `/posthog-replay-frames` | What one user did and saw in PostHog: their raw events, then screenshots of the shared replay at the moments that matter, checked against any AI summary (typed only) |
| `/self-organize-agent-memory` | Dispatch a project agent onto its own bloated `.md` file to decide what stays inline vs. what moves to its own agent-memory (typed only) |
| `/taste` | Build, redesign, restyle, polish or improve a landing page, marketing site or portfolio with real art direction: deals a layout, type and palette per page kind, licensed stand-in photos and real logos, then a finish gate (layout, containment, copy and phone checks in a real browser) before it reports. Vendored from tasteskill 2.5.1 (MIT); needs Node 22+ and Chrome |
| `/ui-motion` | Build, choreograph, review or cut UI motion, plus gestures, component polish and mobile-web feel, vendored from emilkowalski/skills (MIT): whether something should animate and with which curve and duration, building an animation, coordinating several, drag and swipe sheets, making a web app feel native on a phone, cutting needless motion, and a strict motion review. `/uiux` calls it for the motion part of a polish or redesign, and `/done` runs its review when a change adds motion |
| `/impeccable` | Design-director toolkit for any interface, run only when named (`/impeccable`, `/impeccable polish`, `audit`, `bolder`…; a bare "polish" is `/uiux`): modes, a craft floor of bans, per-command playbooks. Vendored from impeccable 4.10.0 (Apache-2.0); its launcher downloads a binary on first use |
| `/uiux` | Design judgement for UI work at any scope: polish, rethink, or redesign from one element to a whole module, greenfield or existing app; mobile-first by default, judges whether an existing design language or stack is dated, designs for people who scan rather than read; critiques an existing screen with a scored review before touching it; hands any look change to a public-facing page to `/taste`, whatever the verb; also fires on a UI screenshot or a "looks wrong" report that never names UI, or when asked how real products solve a pattern (case studies, researched and verified); runs a website go-live check against the live site (indexing, sitemap, speed, security routes, WordPress settings and hidden login); every design pass ends with fixed screens, a measured screen check (`check-render`: contrast, clipped text, overlaps, tap size, pointer cursor, uneven cards) and before/after pictures |
| `/learn` | Learn a creator's Instagram, TikTok, YouTube or Threads feed: a UI designer's redesigns go into `/uiux`'s recipe, the rest into notes. For a designer it lists and downloads every post to a scratch folder (carousel slides, TikTok slideshows, video frames, voiceover transcripts), catalogues the redesigns on parallel agents, then merges the moves they repeat into `/uiux`'s redesign recipe, keeping both where they disagree with an earlier designer. The designer is credited and their images never enter the plugin. Needs `yt-dlp`, `gallery-dl`, `ffmpeg`, a speech-to-text tool, and the Chrome extension for Instagram. For any other feed, a film studio's techniques included, it keeps what the feed teaches: lists the posts, fetches the ones you choose, writes one note per post on parallel agents and files them in a private `~/.claude/knowledge/` folder with a one-line-per-note index. Each note names the decision it helps and marks figures as the creator's claims; an agent's fact-check is kept as a lead, not proof. Sessions open the index when the work at hand (a price, a reply, a script, a screen, a code approach) matches a note's subject |
| `/quick-done` | Cheap docs-only wrap-up for a small session — CLAUDE.md capture + task-doc update, and no review of any kind (no code review, simplifier, or product lens) |
| `/full-done` | The long wrap-up for special cases: design skills with research on changed screens, then `/done`. `/full-done ship` also puts it live; without that word nothing deploys (typed only) |

## Usage

```bash
# After completing a feature
/done

# Ship to production
/ship

# Start a session with context
/read-summary auth/login

# Sync production database locally
/pull-db

# Generate invoice from commits
/sizing invoice --since="2025-01-01" --until="2025-01-31"

# Format a release note for Google Chat
/gchat-format

# Reply to a colleague in your own voice
/casual-message

# Brief someone else to design a screen
/design-handoff

# Running low on context — get the prompt for a fresh session
/continue-session
```

## Updating / Uninstalling

```bash
claude plugin update syafiqkit@syafiqkit
claude plugin uninstall syafiqkit@syafiqkit
```
