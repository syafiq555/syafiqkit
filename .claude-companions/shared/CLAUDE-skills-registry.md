# Skills registry

Companion to `CLAUDE.md` § Skills by Invocation Pattern. Open it to find a skill or command, or when adding, renaming or removing one. `README.md` holds the other hand-maintained registry, so take a new, renamed or removed one there too, or the two disagree; `ls skills` is the authoritative list to check them against.

## Skills by Invocation Pattern {#skills-by-pattern}

### Direct user invocation {#direct-invocation}

These skills accept explicit user command:

| Skill | When to invoke |
|-------|----------------|
| `commit` | Git commits from staged changes; `/commit push` also pushes |
| `claude-server-token` | One-year `claude setup-token` for a server-side Claude agent, or its renewal, even from the owner's phone |
| `setup-tools` | Set up the gsheets, gchat, gmail, WhatsApp, webread and `remote` tools for whoever runs it, until a real read works |
| `write-summary` | Create a task summary document (typed only) |
| `update-summary` | Update an existing task summary (typed only) |
| `task-summary` | Create/update task summaries with full machinery |
| `ship` | End-to-end release: commit → changelog → push → CI verify → release note |
| `claude-access` | Give the owner's own Claude Code a private MCP server inside their Laravel app |
| `side-domain` | Put a side project on `<name>.<umbrella>` on the VPS, 301 its temporary host, and move uploads to R2 only when it stores any |
| `rolling-deploy` | Make deploys of a Docker app behind Traefik stop taking it down: new version beside the old, swap when healthy, `previous` to go back |
| `store-billing` | In-app subscriptions or top-ups through Google Play or the App Store via RevenueCat: server sync, entitlement, plan switches, paywall |
| `score-loop` | "Score it out of 20 and keep improving": frozen rubric, fresh judge per round. A single review is `done`/`uiux`/`impeccable` |
| `posthog-replay-frames` | "What did this user see", "check the replay": one person's PostHog events, then screenshots of the shared replay at the moments they point to (typed only) |
| `done` | Post-task cleanup orchestrator |
| `quick-done` | Fast cleanup for sessions known to be small and low-risk |
| `full-done` | Special cases: design skills with research, `done`, then `refresh-instructions` on the docs it touched; `ship` in the arguments also deploys (typed only) |
| `scope-doc` | A client's requirements become a detailed Word scope for a quotation, with a client copy and an internal hours version (typed only) |
| `read-summary` | Read task docs or project CLAUDE.md before answering, investigating or implementing |
| `unblock` | "What can I do now / what's blocked / what's left" across a project: items sorted into can-do, waiting and decisions, checked against git, tracker and chat, with unchecked sources named; stale doc lines reported, not edited. Builds the can-do list on a go |
| `judgement` | Mid-task finding not yet yours to decide: measure who it affects, then decide or escalate. Shaping a decided question is `decision-first-output.md` |
| `brainstorming` | Design exploration before creative or architectural work |
| `sizing` | Hours for work ahead (code check plus commit pace), or invoice line items from git commits |
| `md-to-pdf` | Markdown to PDF with rendered Mermaid diagrams |
| `doc-to-md` | `.docx`, `.pdf`, `.xlsx`, scan or photo of a document to Markdown, so each version is a readable diff; scanned pages read by OCR on the machine (Apple Vision on a Mac, tesseract elsewhere), each scanned page kept as a picture for diagrams |
| `docx-red-edits` | Edit someone else's Word file with red changes, their formatting untouched (Word Track Changes is `docx`) (typed only) |
| `sign-pdf` | Sign and date a PDF form with the user's own signature image, after they confirm it; writes a copy, never sends. Certificate signing and form filling are not it (typed only) |
| `hobby-review` | Debrief of a finished book, game or show against its taste rubric (typed only) |
| `excalidraw-board` | Task doc or worklist → black-and-white Excalidraw board. Charts are `dataviz` (typed only) |
| `motion-clip` | Designed launch, promo, explainer or casual feature-announcement video as code (real screens, or drawn UI pieces for an announcement), storyboard and sound approved first; a launch film for strangers flies one camera through the brand's approved look; vehicle manoeuvres, animated stills and spoken-phrase narration cuts go to `references/exact-motion-restyle.md`. Test-run recordings are `setup-playwright` |
| `ai-animation` | Fully AI-generated animated short (story explainer, cartoon series) from text prompts, Google Flow or Seedance picked by cost per finished minute, with a per-length client price list. Words and voice are added in `motion-clip`. Exact paths stay on `motion-clip`'s `exact-motion-restyle.md` |
| `product-still` | Designed still from real captured screens, a branded bar chart from data (`scripts/bar-chart.mjs`), or a designer layout pack PDF of a built site's pages (`scripts/layout-pack.mjs`), rendered to PNG with phone and transparent variants. Video is `motion-clip` |
| `carousel-builder` | TikTok or Instagram photo carousel as HTML slides rendered to JPEG, with measured safe-zone, cap-height, clipping, font and copy checks that fail the build. One image is `product-still` |
| `setup-tracker` | Shared tracker sheet for a project or master, built from a JSON config. UAT scripts and huddles are out of scope |
| `watch` | One check on a repeating schedule (shared sheets with a team Chat space, another skill, a command); alerts only when it is our turn. Building a tracker is `setup-tracker` |
| `weekly-report` | The user's feed for a lead's weekly report to the boss: one haiku per project verifies a draft, last week's items carried forward, sent in Chat format. Sources in `~/.claude/references/weekly-report/` |
| `headless-watch` | Scheduled check with Claude closed: launchd runs `claude -p`, alerts by Telegram `sendMessage` or ntfy (never `--channels`, which steals the bot's poller). A session-only repeat is `/loop`; a cloud agent is `schedule` |
| `understanding-guide` | Large text the user must understand → offline question-and-answer page, every claim checked. Decisions wait until the reader understands |
| `explainer-deck` | Deck explaining a system to a live audience, each mechanism beside a worked example. A page read alone is `understanding-guide` |
| `reverse-engineer` | Rebuild a web app's mechanism the client uses, read through REA, into a task doc a sonnet reviewer verifies |
| `user-manual` | End-user manual for a small system from user tasks, Diátaxis shape; Word/PDF editions. Distinct from `md-to-pdf`; in-app help for a big system is `help-centre` |
| `help-centre` | In-app help centre for a big system, or a manual converted into one: book per role, search, "Help for this screen" map, upkeep rule. Writing the pages is `user-manual` |
| `uat-script` | Client UAT script rendered to a workbook, each check quoting the screen it proves. Trackers are `setup-tracker`, watching testers is `watch` |
| `design-handoff` | Brief for someone ELSE to design a screen, layout decisions withheld. Designing it yourself is `uiux` |
| `learn-designer` | "Learn from this designer": list and fetch every post of an Instagram or TikTok profile, catalogue the redesigns on haiku agents, merge the recurring moves into `uiux`'s redesign recipe. The plugin is public and their artwork would be published, so their images never enter the repo (unenforced: no hook checks for them) |
| `learn-feed` | "Extract the information from this account": list and fetch a creator's posts (film studios included, UI designers not), write one note per post, file them in the private `~/.claude/knowledge/` store with an index that `read-summary` greps when a question's subject matches |
| `taste` | Build, redesign or polish a public-facing page, any verb, with a browser-inspected look-and-fix loop. Needs Node 22+ and Chrome |
| `impeccable` | Only when the user names it (`/impeccable polish`, `audit`…). A bare "polish" or "critique" is `uiux`'s |
| `emil-design-eng` · `emil-animate` · `emil-choreograph` · `emil-gestures` · `emil-mobile-native` · `emil-remove-animations` · `emil-review-animations` | Emil Kowalski's motion and interaction skills (MIT, vendored): what should move and how, building one animation, several moving together, drag and sheets, phone feel, cutting motion, a strict motion review. `uiux` calls them for motion inside a polish; `done` runs the reviewer when a diff adds motion. The library pick list is `emil-design-eng`'s `references/pick-ui-library.md` |
| `gchat-format` | Document posted to a Chat thread. A message to a named person is `casual-message` |
| `casual-message` | Casual 1:1 message in the sender's own voice. A document for Chat is `gchat-format` |
| `continue-session` | Copy-paste prompt that starts a fresh session: task doc path, next goal, uncommitted state |
| `pull-db` | MySQL/MariaDB transfer from a remote server to local dev, a staging refresh from production, or a few safe tables copied into a throwaway test database |
| `reclaim-disk` | Free disk on a developer's Mac: measure, one plan, confirmed caches cleared |
| `patch-advisory` | Security advisory across servers: probe every host, judge real exposure, patch what the user owns, verify, report where asked. Repo dependency advisories are a code change through `ship` (typed only) |
| `notes-summary` | Personal session journal in `~/.claude/notes/`; powers `read-notes` |
| `skill-creator` | New skill: judges whether it should be one, drafts SKILL.md, registers it |
| `update-plugin` | Capture plugin learnings and patch SKILL.md files |
| `setup-project-docs` | Core doc set (PRD, ARCHITECTURE, ARCHITECTURE-ESSENTIALS, CLAUDE/AGENTS), greenfield or by archaeology |
| `ci-ssh-deploy-timeout` | A CI deploy failing at SSH connect but passing on re-run → rule out the allowlist, add connect-only retry (typed only) |
| `update-claude-docs` | Capture a lesson into a CLAUDE.md (the bare call), or create, rewrite or condense one |
| `condense-task-doc` | Condense a bloated task doc; splits over 300 lines or a decisions file over 40 KB |
| `condense-claude-md` | Condense a bloated CLAUDE.md; removes excess |
| `agent-setup` | Create or refresh a project's agents (`code-reviewer`, `product-reviewer`, others) from templates, or when one misfires |
| `haiku` | Run a task or skill on haiku agents, then verify the result |
| `unhobble-instructions` | Audit and rewrite a SKILL.md, agent or CLAUDE.md for overconstraint. The lens is judgement vs constraint, not length |
| `refresh-instructions` | Three-pass refresh (restructure → condense → unhobble) on haiku. This one runs all three, so for one pass alone invoke that skill directly |
| `self-organize-agent-memory` | Bloated inline table in a project agent moves to `.claude/agent-memory/<agent>/`, with an identifier sweep so that no specific fact is silently lost (typed only) |

### Proactive invocation (model auto-fires on symptom match) {#proactive-invocation}

| Skill | Trigger |
|-------|---------|
| `read-summary` | Before answering architectural, investigative or project-context questions |
| `unblock` | "What's unblocking", "what can we do now", "what's blocked", "any development I can do", "what else left", typed bare or as `/read-summary` args |
| `brainstorming` | Before creative or architectural design work |
| `judgement` | About to send an unmeasured either/or ("should I fold this in", "is this in scope"), or about to stay silent on a real finding |
| `haiku` | Brute-force work over more items than one context reads well (every case of a script against the code, every commit since a date, every row of a register), unnamed: split across parallel haiku agents |
| `pull-db` | Session involves remote database work |
| `reclaim-disk` | Laptop storage low or full, "free up space", "what's eating my disk", Docker or System Data too large |
| `motion-clip` | Asked for a launch clip, promo, explainer or reel, or to add music to one, without naming the skill |
| `ai-animation` | Someone wants "full animation" like a reference reel, a cartoon story series made by an AI video model, or asks which AI video tool to use or what one video costs, without naming the skill |
| `product-still` | Website or marketing images built from the product's screens are outdated or wanted ("update the images on our site", "feature image", "transparent version", "phone version"), or a client asks for the "skeleton" or layout of the built site for their designers, without naming the skill |
| `carousel-builder` | Asked for a carousel, photo slides, a swipe or slide post, or to check a slide set's safe zone or text size, without naming the skill |
| `setup-tracker` | A tracker sheet is asked for or complained about ("set up a tracker", "issue log", "the remarks column is too long", "client can't tell what's waiting on them", "put a gantt chart in the tracker"), or a tracker screenshot arrives. Not a per-person weekly huddle or timesheet |
| `watch` | Asked to keep checking or monitor something ("check the tracker every 10m", "recheck every 20 min", "alert me when the client replies"), or to stop watching |
| `weekly-report` | Asked what to report or feed the lead this week ("weekly update for KL", "what do we report to HL"), or a boss's message asking for a summary report of all projects |
| `headless-watch` | A check should run on a schedule with Claude closed ("every 10 minutes during work hours", "alert me on Telegram, otherwise stay quiet"), or a pasted crontab line calling `claude -p` |
| `uat-script` | Test scenarios for a client's acceptance testing are asked for or out of date ("prepare UAT", "test cases for sign-off", "the UAT sheet is out of date"), or a contract promises a test scenario per module |
| `help-centre` | A user manual is called too big or hard to find things in, or guides are wanted inside the app ("put the guide in the system", "help for this screen"), without naming the skill |
| `understanding-guide` | User faces more text than one sitting holds, or asks how it should be presented |
| `explainer-deck` | Asked for slides or a deck to explain how something works to a meeting, without naming the skill |
| `reverse-engineer` | "The same as <app> my client uses" built in our app, or "reverse engineer" / "utilize REA" about a web app someone is logged into |
| `merge-task-docs` | Related task docs: merge into one, fix back-references, delete the sources. With no domain named, scan all of `tasks/` first (`references/sweep.md`, read-only; a question about overlap ends at its table) |
| `store-billing` | A build reaches taking payment inside an app (a paywall, a plan, a top-up, "Play billing", a RevenueCat webhook), even when the request names only the screen or the plan |
| `claude-access` | Someone wants Claude to look things up or act in an app they run ("let Claude read my app", "build an MCP server"), wants a tool added to an existing MCP server or a file handed back as a download link, or a session keeps querying that app's production database for answers |
| `side-domain` | A side project is asked onto a real address or R2 ("put it on auraa.stream", "move it off sslip.io", "move the photos to R2"), or `ship` verifies a side project still on a temporary host |
| `rolling-deploy` | Pushing or restarting causes 502s or downtime ("don't let the system go down when deploying"), without naming the skill |
| `setup-tools` | Someone asks how to get or set up the Sheets, Chat, WhatsApp, web page reader or `remote` tools, or one won't connect on their machine |
| `claude-server-token` | A server's Claude agent reports "credentials expired", "OAuth session expired", a blank `refreshToken` or a 401, or keeps losing its login every few weeks |
| `setup-playwright` | "E2E tests are flaky", "specs pass alone but fail together" |
| `uiux` | Design judgement for UI work at any scope: polish, rethink, redesign, critique a screen (no edits), research. Public-facing page looks go to `taste`. Also fires on a screenshot or a report of what someone saw. A pass fixes what it finds, measures with `scripts/check-render.mjs` (Node 22+, Chrome) and shows before and after |
| `learn-designer` | Fires on a pasted Instagram or TikTok designer profile or post with "I like these designs, use them", even without the word "learn". One screen to fix is `uiux` |
| `learn-feed` | Fires on a pasted Instagram, TikTok or YouTube account or reel that is not a UI designer's (a film studio's counts), with "extract the information", "keep what they teach" or "help us make decisions from it". A designer's feed is `learn-designer` |
| `taste` | Asked to build, redesign or polish a public-facing page, or told one looks generic, cheap or "AI-made" |
| `design-handoff` | About to volunteer a layout or component list for a screen someone else designs, or asked for "the prompt" for another designer |
| `gchat-format` | Asked to send, post or format anything for Google Chat |
| `casual-message` | Asked to reply to, text or tell a NAMED person something; runs before drafting |
| `continue-session` | Session ending with work deferred, or the user is low on context or starting fresh |

### Sub-skills (spawned from other skills) {#sub-skills}

| Skill | Spawned by |
|-------|-----------|
| `task-summary` | `/write-summary`, `/update-summary`, `/done` |
| `read-summary` | Invoked directly; it routes project-wide "what's blocked" asks to `unblock`, which never calls it back |
| `brainstorming` | Invoked directly; `skills/done/SKILL.md` does not call it |

### Commands {#slash-commands}

| Command | Purpose |
|---------|---------|
| `read-notes` | Read a personal session journal (typed only) |
