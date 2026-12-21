---
name: read-summary
description: >
  Read the task docs and project CLAUDE.md before answering or building. Use whenever someone resumes work, reports a bug, asks a deploy or production question, how something works or where one item stands, or names a task doc. Phrases: "let's continue", "check the latest chat on this project". Project-wide "what's left" is unblock.
---

# Read Summary

**When the arguments ask what is open, blocked or left across every doc, naming no one feature or doc ("this one" names one)**, call `Skill(syafiqkit:unblock)` now, before reading any Quick Start: one read first becomes the answer and misses what the user then points out.

Session-start docs cover one domain, so when scope changes (a new domain, a second repo, a host another repo owns, or a claim that shifts mid-conversation), the docs for that scope are the ones that hold the answer, so they come before any question. A regression starts fresh discovery: the doc that explained the original behaviour rarely owns why it broke.

**Live measurement evades the rule above, because measuring is not a scope change and feels rigorous:** a reply whose every citation is a query or a line number, with the domain's docs unopened, has fallen for it.

---

## Discovery: Finding the Right Doc {#finding-docs}

**The nearest `.claude/syafiqkit.json` decides which files count as task docs, so it comes first**: `d=$PWD; until [ "$d" = "$HOME" ] || [ "$d" = / ]; do cat "$d/.claude/syafiqkit.json" 2>/dev/null && { echo; echo "$d"; break; }; d=$(dirname "$d"); done`. Its `taskDocs` globs, from that folder, are task docs owing no Quick Start; search them, and tell `Explore`.

**A domain index answers first.** Where `tasks/<domain>/CLAUDE.md` exists (one row per folder: what it owns, where mix-ups belong), pick the folder from its rows; search only when no row fits. Otherwise search doc bodies and headers under `tasks/` by content (§ Agents) and rank the hits yourself.

**Knowing the folder skips the search, not the layers, and a short doc earns them too**: `grep -n '^## '` for its outline, then a ranged `Read` of the `<!--LLM-CONTEXT` block and `## Quick Start {#quick-start}`, which decide whether this is the doc; then the sections the question needs (for "explain how X works", those whose outline headings say they describe X; 📖 `references/branches.md#open-items` for what is open; a decision record for why). A whole read is for building there, or for when the Quick Start contradicts what you saw; a first read of a `current.md` that covers the whole file (a `cat`, or a `Read` whose range spans it) with no outline before it skips the layers that decide whether this is the doc. A missing or overlong Quick Start is a defect to name.

A doc that lands may cover a nearby topic, so check it addresses the user's symptom. An empty search is usually a search error: search for something you know is there before concluding no doc exists. A file a doc *points at* may live upstream when you can't find it locally, so check there before reporting it missing (📖 `references/branches.md#upstream` for the commands).

**A matched line that answers your question is the strongest reason to open its file, and it reads as the reason you no longer need to:** reasoning from a grep's output while the files it named stay unread is the failure.

---

## Agents

When no doc is named and no domain index row fits, dispatch the `Explore` agent, batching its searches, so its misses stay out of this context. While it runs, do other work, then use its hit list in place of re-grepping its files. 📖 `../_shared/references/explore-delegation.md`.

**With no other work, ending the turn beats manufacturing the wait**, and a call whose previous identical call returned nothing new is manufacturing it. 📖 `../_shared/references/explore-delegation.md` § The Waiting Game

**A report's conclusions rest on files you haven't seen: open them first** (📖 `../_shared/references/explore-delegation.md`'s ⚠️ on the returning report).

**A generated agent's `.md` is frozen at its template's generation day**, yet reports normally, so its safety constraints get validated on first use (📖 `references/validating-generated-agents.md`).

---

## Reading Order {#read-order}

Follow every pointer whose trigger names your question's subject or the work you are about to do: each layer holds facts the previous one didn't. `Related:` lists are menus; name each pointer you leave unopened, with why.

**Pointer chain:**

- A project doc set under `docs/`, where one exists: `ARCHITECTURE-ESSENTIALS.md` first and **whole** (nothing points at it), then `ARCHITECTURE.md` and `PRD.md` as the work and scope need (📖 `references/branches.md#docs-set`, which holds the read-before-reporting-missing rule). A date or status line in these files can lag the task doc: on a date or decision the task doc wins, on whether something is built the code wins over both.
- Task doc (`current.md`): read in layers (§ Discovery). If explicitly redirected (Merged into, Supersedes, top-level pointer), follow to the live doc.
- Decisions and related files: follow `📖` pointers and `Related:` sections. A large verbatim copy (a contract, quotation or policy) is read by line range from its outline, since a keyword grep's hit is a line cut loose from its section (📖 `references/doc-authority.md` § Reading a large verbatim copy through its outline). A document that exists only as a PDF, scan, photo or screenshot gets a `doc-to-md` copy before any claim is quoted (📖 `references/branches.md#scanned-copies`), since a name, amount or clause quoted from a scan or photo read by eye, or from a converted copy never checked for empty pages, is the failure this prevents.
- CLAUDE.md files auto-load additively by directory, but a folder's loads only once a file under it is read, and refreshes move rules into folder files on purpose. Before answering or acting on an area you haven't opened a file in, `Read` that folder's `CLAUDE.md` and follow the root's 📖 pointers into it. `.claude/rules/*.md` loads every session. Check `/context` for what loaded.
- Other repos' `CLAUDE.md`/`CLAUDE.local.md`; `~/.claude/notes/` for people, money.
- **Recorded calls** (a recorder tool such as `insighter`, found by `ToolSearch`, or meeting notes): for design work or a build others have a say in (not a one-line fix), and for what was said, wanted or agreed, search them: name first, then screen words by that day. **The final reply carries `Calls: [what they held, or nothing found]`** (📖 `../_shared/references/recorded-calls.md`).
- A question about how to do, choose, price or design something: `grep -m1 '^Subjects:' ~/.claude/knowledge/INDEX.md 2>/dev/null` before WebSearch or memory; a fitting subject opens 📖 `references/branches.md#knowledge-store`.

**Grep misses companion pointers, so follow them.** A broken path reads as a missing fact, so `ls` it.

---

## What Task Docs Are and Aren't {#doc-authority}

Task docs are authoritative for **decisions and gotchas**: why the code works this way, what will bite you, rejected alternatives. They are **not** live-state oracles: a running system's state decays the moment anyone touches it. If the answer depends on current state, measure it. Where doc and live system disagree, the live system wins.

**"The live system wins" assumes your measurement caught a settled state.** A value mid-reaction is true and about to change, so a doc that disagrees looks stale. For something still in flight, the mtime and two-read check are in 📖 `references/doc-authority.md#mid-reaction`.

**Three authority boundaries matter:**

- **Schema vocabulary doesn't decay**: column names, enum values, table shapes and headers stay stable. Read column names from the docs before querying.

- **Claims about external APIs are neither decided fact nor live-state.** Spend one call checking the vendor's release notes and docs page, since they can lag each other, then correct the doc (📖 `references/doc-authority.md#external-api` when a vendor's limit is what blocks you).

- **Claims about your own code that are blocking-shaped matter most.** A claim that something is impossible, has to go first or has no way to be done reorders work and produces no failure to notice. Read the code a blocker rests on before planning around it, and say where it holds and where it doesn't: a narrowed blocker beats a deleted one.

  **A blocker that rests on a CONFIG VALUE is a guess until the value is resolved in that environment: reading code is the wrong instrument there, and it stays wrong longest.** The dead label a superseded section needs is in 📖 `references/branches.md#config-value`.

Whenever an answer or plan assumes a technology the project uses, whether a doc, a manifest or your own memory says so, check what loads it, not what declares it (📖 `references/doc-authority.md#loaded-not-declared`: a manifest entry is weak evidence).

Reading a doc is also auditing it: route what you find in the same turn to `task-summary` (project facts) or `update-plugin` (skill defects), and sweep the fields checked least (📖 `references/branches.md#doc-audit`). A doc's silence doesn't make it incomplete.

📖 `references/doc-authority.md` when a doc contradicts live state, an external claim looks stale, or a blocker differs by path.

---

## After Reading Docs {#what-comes-next}

The request decides what happens next, in one of five shapes:

- **Doc path only**: the user gave a doc path or domain with no action, so the read is the deliverable. If they then ask you to "now do X", the doc is context for work, and a tool or skill the doc researched gets its source or inputs checked before it runs (📖 `references/branches.md#skill-routing`).

- **Investigation**: a question about current state. Read docs first, then investigate, and verify you answered the question asked, not an adjacent one.
  - **A question naming a past session ("check our yesterday session in X") is answered from that session's transcript: open the best match, and ask which if two candidates survive reading it.** (📖 `references/branches.md#past-session`)
  - **A screenshot shown as evidence is evidence *of* one thing: name it.** A video's soundtrack is evidence too: extract and transcribe the audio before diagnosing (📖 `references/branches.md#investigation` for the transcriber choice). A chat message's attached image is evidence too: view it (`attachment_download`, then `Read`) before answering from its description.
  - **A "where do I get X" or "is there a way to" question gets every place the product offers X, not the first one a doc names.** (📖 `references/branches.md#investigation`).
  - **Any question about where work stands now, and any ask the user forwards from someone else, also reads the team's chat and the remote** (📖 `references/branches.md#investigation`; `references/branches.md#upstream` for the remote), because an answer that lists what someone can do next, or names who a reply or file goes to, with no chat message read, has skipped it. A project-wide "what's blocked / what's left" is `unblock`'s question: invoke it next.
  - **A chat check leads with the user's items** (tagged, asked, or said they'd look), then the rest, each with its owner or "unclear".
  - **A chat read goes stale and skims skip things: refresh and open them before reporting** (📖 `references/branches.md#chat-check`).
  - **A chat with a person**: `grep -rli '<name>' ~/.claude/notes`; read its Quick Start.
  - **An answer built from chat or tracker text checks each item against its task doc before it is listed or sent.** (📖 `references/branches.md#investigation` for the row and live-system checks)
  - **A "shared" screenshot is followed to the tracker row that asked for it before asking.**
  - **A finished investigation that found defects reports the finding and blast radius, then stops.** Deciding which findings matter and when to fix them is the user's call.

- **Task description**: a bug report, feature request, or work description. Read the relevant docs, then implement. A vague doc continuation ("let's continue", "do the next steps") builds the items the doc and live state show unblocked, names the rest, then wraps up with `done` (`quick-done` for a small, single-domain build not heading for `/ship`). Before a build plan goes for approval, research each item: one `haiku` agent per item in parallel (📖 `../haiku/SKILL.md`), each brief starting with this skill on its item and asking for its decision records and spec rows (rest of the brief: 📖 `references/branches.md#build-plan-research`). A plan citing only the task docs reads as researched; one presented before any research agent has reported on its items is not. When the project requires a pass before a change ships (a score loop, a design review), the plan names it before the first edit, and design skills a brief names run before its first screen edit, copy included, since a first build step that edits a screen with the design skills coming later is the failure; a picked direction is not approval to skip either.

- **Study or adopt a tool**: "study X", or wanting to try a tool someone else uses, a chat saying they will included (over Investigation, Task description). **Before any install or offer, research rivals and show finalists' real screens** (📖 `references/branches.md#study-a-tool`), since an install question naming one option was asked before rivals were researched.

- **Meeting record**: a transcript or meeting notes to record or act on (📖 `references/branches.md#meeting-record`).

**This skill is the preamble; the rest of the request belongs to whichever skill owns it.** Match the arguments' job to its owner by what the user wants done, not the words: "improve the design", "this page not nice" or "is the width consistent" is `uiux`'s, a video or post link sent as "nice idea" `motion-clip`'s, one to study `learn-feed`'s, a press or motion that feels off an `emil-*` skill's, a post to a space `gchat-format`'s, a task doc update `task-summary`'s (the full map: 📖 `references/branches.md#skill-routing`). **Before invoking a design, still or motion owner, write `Goal: for [who], so they [feel or do]: [what]` as reply text (the Skill arguments alone leave the reader without it), search the recorded calls and write their `Calls:` line (§ Reading Order), and say back what they like in any example they sent.** Invoke the owner with these docs as context: arguments that ask for work another skill owns, followed by a screenshot, `Explore`, `Agent` or a plan instead of `Skill`, leave the owner unused. A reply you decide to draft for the user to send is the same case though nobody asked for it: it goes through `casual-message` before it appears (📖 `references/branches.md#skill-routing`). **When a chat asks the user for their own plan, or they send a chat screenshot with no words, help them think before drafting**: options, a lean, the one fact that decides it (📖 `references/branches.md#bare-screenshot`), because a `casual-message` call before they have picked what it should say is premature.

**A second guess is the signal to stop and research, whatever the task**, since a next change that is a second theory, with no docs searched and no direct check run, is the failure. It shows as a fix that didn't work followed by another theory, an explanation revised under pushback, a cause blamed then dropped, or a long run started to "see if it helps". A mid-task symptom is a new domain with its own docs: grep the instruction files and task docs for its words, open what they point at, then measure the one open thing directly. Hand the searching to a `haiku` agent (📖 `../haiku/SKILL.md`) and keep the measuring.

---

## Plan Mode {#plan-mode}

If the next step is clear, proceed. If the approach isn't, and the answer would change the design, delegate the search before proposing: `Explore` for "where does X live", `Plan` for "how should I build this", and the project's CLAUDE.md for implementing work.

Plan mode's first phase allows only `Explore` agents, a limit on code search: it cancels no named skill and no per-item research a build plan owes. A brief's skills run as plan steps after approval, not re-run by hand from the task doc's rubric (📖 `references/branches.md#plan-mode`).

**A question a delegated agent hands back is still the user's question, and writing it into the plan as a default is not asking it.** A `Plan` agent often ends with "decisions for you" and a recommended answer for each. Copied in as "defaults, overridable at approval", they become decisions nobody made, since a long plan gets approved unread. Put each through `AskUserQuestion` before `ExitPlanMode`, because a plan containing "overridable", "default unless", or an agent's question with its answer filled in has already decided it.

**A subagent inherits plan mode, so one dispatched to MEASURE returns a plan to measure.** Exit plan mode first, or defer the measurement until after approval and say which; spawning an agent to find out a fact while the session cannot act is the case. 📖 `../_shared/references/explore-delegation.md` § How to Spawn.

---

## Shared Checkouts and Writes {#shared-checkout}

A live session may be editing the same `current.md`, so before writing to a doc check `ListAgents`; presence doesn't settle which checkout (📖 `../_shared/references/cross-session-messaging.md`).

**When your work depends on another session finishing first, the wait is yours to arrange, not the user's to relay.** Find the peer with `ListAgents`, say what you will touch, and subscribe with `SendMessage` `notify_when_idle: true`. Idle means its turn ended, not its work done, so act on its reply.

**A live peer makes `git stash` unsafe for the whole session, and `git stash` answers no question; an in-progress merge is the only exception.** The full ban is in 📖 `../_shared/references/diff-ownership.md`, and `--keep-index` is no safer than a plain stash (📖 `references/branches.md#stash`, read before any stash).

---

## Decision-First on Every Turn After {#decision-first}

This holds for every later turn: **any turn that ends on a question states the decision needed before the report.**

The wrap-up skills (`done`, `quick-done`, `ship`, `update-plugin`) are the exception to order: their decision comes after the report, as one `AskUserQuestion` call naming one to four open questions, since the reader starts at the bottom of a long summary. A brief to finish everything wants its answers built, and a question parked in the task doc leaves them unbuilt, so mid-work questions go to the user before the turn ends.

**What goes first is the QUESTION, not your planning.** A build left incomplete, a next step that is someone else's, or two open paths all need that frame: the decision says what is unresolved, the report shows what you built. Applied from memory it degrades into narrated working state (📖 `references/branches.md#decision-first-narration`), and a reply that opens by describing what you are about to do is that degradation. Most turns carry no decision, and those open with the answer. 📖 `../_shared/references/decision-first-output.md` for the full carve-out.

**A question a doc lists as open may already be answered in a sibling doc.** Asking again gets an answer from another frame, and two contradictory decisions land on one day. So before asking about an open item, grep its `Related:` docs and the owning domain (even when another doc lists the item, 📖 `references/branches.md#sibling-decision`) for a recorded decision, and quote any found inside the option; asking, or reporting a defect as new, without opening the doc's `Related:` docs is how the same item gets two answers.

**Before you write a question about how the product behaves, in plan mode or any build turn, its research comes first.** Trigger, research pass and skip cases: 📖 `../_shared/references/decision-first-output.md` § Earning the decision; for an absence claim, 📖 `references/branches.md#spec-rows`. How a screen handles a state for its user is `uiux`'s to design and build, not the user's to pick, unless it changes who can do or see something or what a customer is promised.

**An open item about something nothing uses asks why before what.** Find the answer first (📖 `references/branches.md#unused-item`) and put it in the question, since an option that offers to build or redesign it without that lookup rests on a guess.

**Decision shapes**: one path: name it and why. The options are for the user to pick from, so they carry the user's own items and unowned ones, and a teammate's item sits outside them, named as theirs (an item on a teammate's card is theirs even with no builder named, and having researched it doesn't make it the user's: `references/branches.md#decision-shapes`). Work items, several paths or a missing fact: 📖 `references/branches.md#decision-shapes`.
