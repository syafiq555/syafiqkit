---
name: read-summary
description: >
  Read the task docs and project CLAUDE.md before answering or building. Use whenever someone resumes work, reports a bug, asks a deploy or production question, how something works or where one item stands, or names a task doc. Phrases: "let's continue", "check the latest chat on this project". Project-wide "what's left" is unblock.
---

# Read Summary

**When the arguments ask what is open, blocked or left across every doc, naming no one feature or doc ("this one" names one)**, call `Skill(syafiqkit:unblock)` now, before reading any Quick Start: one read first becomes the answer and misses what the user then points out.

**When the arguments ask to plan the whole team's sprint** ("asked me to lead the sprint", "plan our sprint", a sprint planning deck), call `Skill(syafiqkit:weekly-report)` now: its team sprint plan run starts from the last sprint's deck and everyone's records, which `unblock` does not read.

A change of scope (a new domain, a second repo, a host another repo owns, a claim that shifts) brings unread docs, so read them ahead of any question. Treat a regression as fresh discovery, since the doc that explained the behaviour rarely owns why it broke. Live measurement replaces no doc (📖 `references/doc-authority.md` § Incidents behind the read-summary rules).

---

## Discovery: Finding the Right Doc {#finding-docs}

**The nearest `.claude/syafiqkit.json` decides which files count as task docs, so it comes first**: `d=$PWD; until [ "$d" = "$HOME" ] || [ "$d" = / ]; do cat "$d/.claude/syafiqkit.json" 2>/dev/null && { echo; echo "$d"; break; }; d=$(dirname "$d"); done`. Its `taskDocs` globs, from that folder, are task docs owing no Quick Start; search them, and tell `Explore`.

**A domain index answers first.** Where `tasks/<domain>/CLAUDE.md` exists (one row per folder: what it owns, where mix-ups belong), pick the folder from its rows. With no row fitting, search doc bodies and headers under `tasks/` by content (§ Agents) and rank the hits yourself.

**Knowing the folder skips the search, not the layers, short docs included**. The goal is the sections the question needs, reached through the outline (`grep -n '^## '`), then a ranged `Read` of the `<!--LLM-CONTEXT` block and `## Quick Start {#quick-start}`, which decide whether this is the doc. For "explain how X works", the sections needed are those whose headings describe X; for what is open, 📖 `references/branches.md#open-items`; for why, a decision record. A whole `current.md` (a `cat`, or a spanning `Read` range) earns its cost for building there or when the Quick Start contradicts what you saw, outline still first. Name a missing or overlong Quick Start as a defect.

A doc may cover a nearby topic, so check it addresses the symptom. Confirm an empty search with something you know is there before concluding no doc exists. A file a doc points at may live upstream, so check there (📖 `references/branches.md#upstream`) before you report it missing. Open the file behind a matching line, since grep shows only the hit.

---

## Agents

When no doc is named and no domain index row fits, dispatch the `Explore` agent with batched searches, so its misses stay out of this context. Carry on with other work and take its hit list as your grep; with nothing else to do, end the turn, since its return arrives unpolled. Its conclusions are leads until you open the files they rest on. 📖 `../_shared/references/explore-delegation.md` (§ The Waiting Game; its ⚠️ on the returning report).

### Validating Generated Agents

A project's `.claude/agents/*.md` holds only what its template held on generation day, and a stale one still returns a normal-looking report. Once per session, at the first project-agent dispatch (not again after a regeneration), open each and read one section for the property, not the template's wording, since generation restates rules in project vocabulary. 📖 `references/validating-generated-agents.md` for the two constraints to ask about and what a missing one means.

---

## Reading Order {#read-order}

Follow every pointer whose trigger names your question's subject or your next work; each layer holds facts the previous one didn't. `Related:` lists are menus: name each one you leave unopened, with why, so the user can catch a wrong skip.

- A project doc set under `docs/`: `ARCHITECTURE-ESSENTIALS.md` first and **whole** (nothing points at it), then `ARCHITECTURE.md` and `PRD.md` as needed (📖 `references/branches.md#docs-set`, read before reporting something missing). On a date or decision the task doc wins over these; on whether something is built the code wins over both.
- Task doc (`current.md`): read in layers (§ Discovery: Finding the Right Doc). If redirected (Merged into, Supersedes, top-level pointer), follow to the live doc, where later facts land.
- Decisions and related files: follow `📖` pointers and `Related:` sections. Take a large verbatim copy through its outline (📖 `references/doc-authority.md` § Reading a large verbatim copy through its outline), and give a document that exists only as a PDF, scan, photo or screenshot a `doc-to-md` copy, checked for empty pages, before quoting any claim from it (a bug or glanced screenshot needs none; 📖 `references/branches.md#scanned-copies`).
- CLAUDE.md files auto-load additively by directory, but a folder's loads only once you read a file under it, and refreshes move rules into folder files on purpose. Before answering or acting on an area you haven't opened a file in, `Read` that folder's `CLAUDE.md` and follow the root's 📖 pointers into it. `.claude/rules/*.md` loads every session. Check `/context` for what loaded.
- Other repos' `CLAUDE.md`/`CLAUDE.local.md`; `~/.claude/notes/` for people, money.
- **Recorded calls** (a recorder tool such as `insighter`, found by `ToolSearch`, or meeting notes): for design work or a build others have a say in (not a one-line fix), and for what was said, wanted or agreed, search them: name first, then screen words by that day. **The final reply carries `Calls: [what they held, or nothing found]`**, or the user takes the search as never run (📖 `../_shared/references/recorded-calls.md`).
- A question about how to do, choose, price or design something, or a script, post or video to make: `grep -m1 '^Subjects:' ~/.claude/knowledge/INDEX.md 2>/dev/null` before WebSearch or memory; a fitting subject opens 📖 `references/branches.md#knowledge-store`.

Grep misses companion pointers, so follow them; `ls` a broken path, since it reads as a missing fact.

---

## What Task Docs Are and Aren't {#doc-authority}

Task docs are authoritative for **decisions and gotchas**: why the code works this way (ADRs, rejected options), traps and invariants, vocabulary, ownership and blast radius, why a third-party tool was picked, and that an env difference was once chosen. They are **not** authoritative on the running system: what prod's DB, `.env` or a bucket holds now, whether a flag is on or a row exists, whether an "open" bug is still open, what a third-party tool actually does (its delete/write scope lives in its source), or whether the envs still differ in the chosen way. Decisions are the doc's to settle; states are yours to measure.

**The mirror trap**: answer a settled decision from the doc, since a question, prose options or an explanation of why the system behaves so re-opens it (behaviour questions like "why did it charge me?" most of all). What is left to ask is what the user's own context decides: a preference, a priority, a fact they alone hold.

Where doc and live system disagree, the live system wins once its state has settled, since a value mid-reaction can make a correct doc look stale. Where stale docs bite hardest: 📖 `references/doc-authority.md` § Measuring live state. 📖 `references/doc-authority.md#mid-reaction` when something is still in flight.

Read the code path an "OPEN" bug blames before changing anything, since the doc's diagnosis is a hypothesis (📖 `references/doc-authority.md` § A doc's diagnosis for an open bug is a hypothesis, not a fact).

### Three authority boundaries

**Schema vocabulary doesn't decay** (column names, enum values, table shapes, headers): read column names from the docs before querying. External API claims and blocking claims do need checking.

"The vendor requires X" claims: 📖 `references/doc-authority.md#external-api` before planning around one.

#### Blocking claims about your own code

A claim that something is impossible or must go first reorders work and fails silently, so read the code it rests on before planning around it, and say where it holds and where not: a narrowed blocker beats a deleted one.

**A blocker resting on a CONFIG VALUE is a guess until the value is resolved in that environment**, since adapter, client and credential code all read healthy while the value is wrong. 📖 `references/branches.md#config-value`.

### While reading

Before assuming a technology, read what loads it (script-tag layout, container registration, import sites), since a declared dependency may be unwired. 📖 `references/doc-authority.md#loaded-not-declared`.

📖 `references/doc-authority.md` when a doc header's shorthand bears on your next step, before saying a doc ID to the user, when a doc records both an ask and a conclusion, or when a `decisions/` file may be a router.

Route what you find while reading, in the same turn, to `task-summary` (project facts) or `update-plugin` (skill defects); an offer waiting on the user's reply dies with the conversation. 📖 `references/branches.md#doc-audit` for what to sweep.

---

## After Reading Docs {#what-comes-next}

### Doc path only

A doc path or domain with no action: the read is the deliverable. On a later "now do X", check a researched tool's source, or a skill's required input (its name states only its subject), before running or recommending it.

### Investigation

A question about current state is finished once the docs, then investigation, have answered the question asked, not an adjacent one.

- **A question naming a past session** ("check our yesterday session in X"): answer it from its transcript (📖 `references/branches.md#past-session`).
- **Name what a screenshot is evidence of.** A video's soundtrack is evidence too: transcribe it before diagnosing (📖 `references/branches.md#investigation` for the transcriber).
- **A chat message's attached image**: the listing shows only file names, so fetch each with `attachment_download` (webp to PNG before `Read`) and view it before answering or building (📖 `references/branches.md#investigation`).
- **"Where do I get X" or "is there a way to"** gets every place the product offers it: read the menu or route definitions and open each candidate screen.
- **Where work stands now, or any ask the user forwards, also reads the team's chat and the remote** (📖 `references/branches.md#upstream`), since decisions, handovers and asks land there before any doc; so read chat ahead of naming what is next or who a reply or file goes to. List the latest messages, since a keyword search misses other wording, of the space the project's instructions name, plus the user's DM with anyone an item turns on. A project-wide "what's blocked / left" is the opening rule's case, so hand it to `unblock` first.
- **A chat with a person**: `grep -rli '<name>' ~/.claude/notes`; read its Quick Start.
- **Check each item from chat or tracker text against its task doc (grep row number or subject), and live data against the system, before listing or sending, since such a line is a lead, not its state** (📖 `references/branches.md#investigation`).
- **Before reporting something "not sent", "still to ask" or "no reply", check the direct chat with that person**, since docs miss side channels.
- **Follow a "shared" screenshot to the tracker row that asked for it before asking**, as the row may answer you.
- **A finished investigation that found defects reports findings and blast radius, then stops**; what to fix and when is the user's call.

#### A check of what is waiting in a chat account

Lead with the user's items (tagged, asked, or said they'd look), then the rest with owner or "unclear".

**A chat read goes stale and skims skip things: refresh and open the chats before reporting.** 📖 `references/branches.md#chat-check`.

### Task description

**Unasked:** a new build, design or public post gets `haiku` research first (design research too if seen; skip fixes and small changes); claims are checked at source; a `Next:` prompt asks its open decisions through `AskUserQuestion` first, follows the Quick Start order and leaves code uncommitted unless its goal is to commit.

A bug report, feature request or work description: read the docs, then implement. An "investigate" or "why" ask stops at findings and blast radius, while a "fix" or build ask implements. "Let's continue" or "do the next steps" builds what doc and live state show unblocked, names the rest, then runs `done` (`quick-done` for a small single-domain build not heading for `/ship`). With no topic named, start from the newest task doc and recent commits, after checking `ListAgents` that no live session is holding that work.

**A build plan is ready for approval once each item is researched**, by one `haiku` agent per item in parallel (📖 `../haiku/SKILL.md`), each brief starting with this skill on its item and asking for its decision records and spec rows (📖 `references/branches.md#build-plan-research`). A plan citing only task docs is not yet researched, so present it after they report. Name in it, ahead of the first edit, any pass the project sets before shipping (score loop, design review), and run the design skills a brief names ahead of the first screen edit, copy included; picking a direction leaves both still owed.

### Study or adopt a tool

A "study X" ask, or wanting to try a tool someone else uses (including a chat where the user says they will), takes this section over Investigation and Task description. Deliver what it would change in the user's work: capability gap, gains per workflow, costs, recommendation.

Rival research is for a pick still open, a tool only a colleague uses included; only an "install X" the user has already decided on, or an already-picked tool, skips it. **For an open pick, research rivals and show finalists' real screens before any install or offer**, since one person's setup is one candidate. 📖 `references/branches.md#study-a-tool`.

### Meeting record

A transcript or meeting notes to record or act on. 📖 `references/branches.md#meeting-record`.

### Skill routing

**This skill is the preamble; the rest of the request belongs to whichever skill owns it**, matched on what is wanted, not the words used. Invoke the owner with `Skill`, these docs as context; a screenshot, `Explore` or plan in its place leaves it unused.

Single-job requests too: "improve the design", "this page not nice", "design a whole app", "is the width consistent" are `uiux`'s. 📖 `references/branches.md#skill-routing` maps job to skill.

**Before invoking a design, still or motion owner, write `Goal: for [who], so they [feel or do]: [what]` as reply text (Skill arguments never reach the user), search the recorded calls and write their `Calls:` line (§ Reading Order), and say back what they like in any example sent.** A screen that looks bad or confuses, not a bug, takes three `Skill` calls (`uiux`, `impeccable`, `taste`) and a `haiku` research `Agent` before any plan.

A reply you draft for the user to send, asked for or not, goes through `casual-message` before it appears, since an inline draft drifts from their voice. This means a reply the user wants, not one inferred from a bare screenshot (📖 `references/branches.md#bare-screenshot`).

#### Bare chat screenshot

**When a chat asks the user for their own plan, or they send a chat screenshot with no words, help them think before drafting** (options, a lean, the one fact that decides it); `casual-message` waits until they have picked what it should say, as an early draft may answer the wrong need.

Read the user's own last lines first: a job they took on there is the work; if none, ask. 📖 `references/branches.md#bare-screenshot` when the chat names such a job, or a message asks them to think something through.

### A second guess

**A second guess is the signal to stop and research**: a failed fix followed by another theory, an explanation revised under pushback, a cause blamed then dropped, or a long run to "see if it helps". A mid-task symptom, a first one included, is a new domain with its own docs: grep instruction files and task docs for its words, open what they point at, then measure the one open thing directly. Hand the searching to a `haiku` agent (📖 `../haiku/SKILL.md`) and keep the measuring. 📖 `references/branches.md#second-guess`.

---

## Plan Mode {#plan-mode}

If the next step is clear, proceed. If the approach isn't, and the answer would change the design, delegate the search before proposing: `Explore` for "where does X live", `Plan` for "how should I build this", and the project's CLAUDE.md for implementing work.

Plan mode's first phase allows only `Explore` for code search; it cancels no named skill or per-item research a build plan owes. Read-only passes (`uiux` research, a `design-handoff` read, `haiku` research) run in plan mode too. A brief's other skills run as plan steps after approval, not re-run by hand from the task doc's rubric (📖 `references/branches.md#plan-mode`).

**Put an agent's "decisions for you" through `AskUserQuestion` before `ExitPlanMode`**, since long plans get approved unread, and an "overridable" or "default unless" answer written into one passes as agreed. Writing an agent's question into the plan as a default or filled-in answer is not asking it.

**A subagent inherits plan mode, so one dispatched to measure returns a plan**: exit plan mode first, or defer the measurement until approval and say so. 📖 `../_shared/references/explore-delegation.md` § How to Spawn.

---

## Shared Checkouts and Writes {#shared-checkout}

A live session may be editing the same `current.md`, so before writing to a doc check `ListAgents`; presence doesn't settle which checkout (📖 `../_shared/references/cross-session-messaging.md`).

**When your work depends on another session, arrange the wait yourself**: find it with `ListAgents`, say what you will touch, and subscribe with `SendMessage` `notify_when_idle: true`. Idle means its turn ended, not its work, so act on its reply. 📖 `references/branches.md#peer-wait`.

**A live peer makes `git stash` (`--keep-index` included) unsafe for the whole session**, since it can carry off the peer's uncommitted work, and `git stash` answers no question; an in-progress merge is the only exception. Read 📖 `references/branches.md#stash` before any stash.

---

## Decision-First on Every Turn After {#decision-first}

On every later turn, **any turn ending on a question states the decision needed before the report.** Exception: wrap-up skills (`done`, `quick-done`, `ship`, `update-plugin`) put it after the report, as one `AskUserQuestion` call with one to four questions, since readers start at the bottom. Ask mid-work questions before the turn ends; parked in a task doc, they leave a "finish everything" brief unbuilt.

### Decision-first narration

**What goes first is the QUESTION, not your planning.** An incomplete build, someone else's next step or two open paths each need that frame (📖 `references/branches.md#decision-first-narration`). Turns with no decision open with the answer, since an account of what you are about to do only delays it. 📖 `../_shared/references/decision-first-output.md` for the wrap-up carve-out.

### A question a sibling doc already answers

Before asking about an open item or reporting a defect as new, grep its `Related:` docs and the owning domain (a storage rule belongs to storage even when a compliance doc lists it) for a recorded decision, and quote it inside the option, so a settled call is not re-opened (📖 `references/branches.md#sibling-decision`).

### Spec rows and product behaviour

**Research comes before any question about how the product behaves**, in plan mode or build (📖 `../_shared/references/decision-first-output.md` § Earning the decision: trigger, pass, skip cases). How a screen handles a state is `uiux`'s to design and build, not the user's to pick, unless it changes who can do or see something or what a customer is promised.

📖 `references/branches.md#spec-rows` before asking what the spec settles, sending a researched default, or saying the spec or code has nothing on something.

### Unused item: why before what

Before offering to build or redesign something nothing uses (a template with no sender, a notification with no dispatch site, a job no schedule runs), find what last used it and put the answer in the question (📖 `references/branches.md#unused-item`).

### Decision shapes

Build options from the user's own and unowned items, reading each owner off its card, row or record first, since a teammate's work is not the user's to pick. Name a teammate's item as theirs outside the options, even with no builder named and even if you researched it. 📖 `references/branches.md#decision-shapes` for one path, several paths or a missing fact.
