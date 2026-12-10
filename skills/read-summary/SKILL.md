---
name: read-summary
description: >
  Read the task docs and project CLAUDE.md before answering or building. Use whenever someone resumes work, reports a bug, asks a deploy or production question, how something works or where one item stands, or names a task doc. Phrases: "let's continue", "check the latest chat on this project". Project-wide "what's left" is unblock.
---

# Read Summary

**When the arguments ask what is open, blocked or left across every doc, naming no one feature or doc ("this one" names one)**, call `Skill(syafiqkit:unblock)` now, before reading any Quick Start: one read first becomes the answer and misses what the user then points out.

When scope changes (a new domain, a second repo, a host another repo owns, or a claim that shifts mid-conversation), reread the docs for that scope before asking anything; session-start docs cover only their domain. A regression starts fresh discovery: the doc that explained the original behaviour rarely owns why it broke.

⚠️ **Live measurement evades the rule above: measuring is not a scope change and feels rigorous.** A query result is not the corroboration, and the domain's docs stay unopened while true results pile up. **Tell: every citation in your reply is a query or a line number, and the domain's docs are unopened.**

---

## Discovery: Finding the Right Doc {#finding-docs}

**Your first command is a `cat` of the nearest `.claude/syafiqkit.json`**: `d=$PWD; until [ "$d" = "$HOME" ] || [ "$d" = / ]; do cat "$d/.claude/syafiqkit.json" 2>/dev/null && { echo; echo "$d"; break; }; d=$(dirname "$d"); done`. Its `taskDocs` globs, from that folder, are task docs owing no Quick Start; search them, and tell `Explore`.

**A domain index answers first.** Where `tasks/<domain>/CLAUDE.md` exists (one row per folder: what it owns, where mix-ups belong), pick the folder from its rows; search only when no row fits. Otherwise folder names rarely match a user's words, so search doc bodies and headers under `tasks/` by content (§ Agents) and rank the hits yourself.

**Read every task doc in layers, however you reached it and however short it is**: knowing the folder skips the search, never the layers, and "explain how X works" reads the sections the outline shows describe X. `grep -n '^## '` for its outline, then a ranged `Read` of the `<!--LLM-CONTEXT` block and `## Quick Start {#quick-start}`, which decide whether this is the doc; then only the sections the question needs (📖 `references/branches.md#open-items` for what is open; a decision record for why). Read whole only to build there, or when the Quick Start contradicts what you saw. **Tell: your first read of a `current.md` covers the whole file (a `cat`, or a `Read` whose range spans it) with no outline before it.** Name a missing or overlong Quick Start as a defect.

Once a doc lands, confirm it addresses the user's symptom, not a nearby topic. An empty search is usually a search error: search for something you know is there before concluding no doc exists. When a doc *points at* a file you can't find, check the upstream before reporting it missing (📖 `references/branches.md#upstream` for the commands).

⚠️ **A matched line that answers your question is the strongest reason to open its file, and it reads as the reason you no longer need to.** It fires hardest on an unexpected match, dismissed as coincidence. **Tell: you reasoned from a grep's output, and the files it named are still unread.**

---

## Agents

When no doc is named and no domain index row fits, dispatch the `Explore` agent, batching its searches, because its search misses, retries and backtracking stay out of this context and only the hit list comes back. While it runs, do other work without re-grepping its files; verify after the report. 📖 `../_shared/references/explore-delegation.md`.

⚠️ **If there is no other work, end the turn; do not manufacture the wait.** **Tell: you are about to make a call whose previous identical call returned nothing new.** 📖 `../_shared/references/explore-delegation.md` § The Waiting Game

**Open the files a report names before concluding anything from it** (📖 `explore-delegation.md`'s ⚠️ on the returning report).

**A generated agent's `.md` is frozen at its template's generation day**, yet reports normally: validate its safety constraints on first use (📖 `references/validating-generated-agents.md`).

---

## Reading Order {#read-order}

Follow every pointer whose trigger names your question's subject or the work you are about to do: each layer holds facts the previous one didn't. `Related:` lists are menus; name each pointer you leave unopened, with why.

**Pointer chain:**

- A project doc set under `docs/`, where one exists: `ARCHITECTURE-ESSENTIALS.md` first and **whole** (nothing points at it), then `ARCHITECTURE.md` and `PRD.md` as the work and scope need (📖 `references/branches.md#docs-set`). Read `PRD.md` before you report something as missing. A date or status line in these files can lag the task doc: on a date or decision the task doc wins, on whether something is built the code wins over both.
- Task doc (`current.md`): read in layers (§ Discovery). If explicitly redirected (Merged into, Supersedes, top-level pointer), follow to the live doc.
- Decisions and related files: follow `📖` pointers and `Related:` sections. A large verbatim copy (a contract, quotation or policy) is read by line range from its outline, never whole or from a keyword grep's hits (📖 `references/doc-authority.md` § Reading a large verbatim copy through its outline). A document that exists only as a PDF, scan, photo or screenshot gets a `doc-to-md` copy before any claim is quoted (📖 `references/branches.md#scanned-copies`). **Tell: you are quoting a name, amount or clause from a scanned or photographed document you read by eye, or from a converted copy you never checked for empty pages.**
- CLAUDE.md files auto-load additively by directory, but a folder's loads only once a file under it is read, and refreshes move rules into folder files on purpose. Before answering or acting on an area you haven't opened a file in, `Read` that folder's `CLAUDE.md` and follow the root's 📖 pointers into it. `.claude/rules/*.md` loads every session. Check `/context` for what actually loaded, not what should have.
- Sibling repos' `CLAUDE.md` and `CLAUDE.local.md` when the question spans repos; `~/.claude/notes/` when the answer hinges on interpersonal or commercial context.
- A question on business money (margins, wages, tax, payback): `head -12 ~/.claude/knowledge/INDEX.md 2>/dev/null` before WebSearch or memory; a `Subjects:` match opens 📖 `references/branches.md#knowledge-store`.

⚠️ **Companion files are found by following pointers, not by search**, since grep omits `📖` references. Verify a pointer's path with `ls`: a broken one reads silently as a missing fact.

---

## What Task Docs Are and Aren't {#doc-authority}

Task docs are authoritative for **decisions and gotchas**: why the code works this way, what will bite you, rejected alternatives. They are **not** live-state oracles; anything about a running system decays the moment anyone touches it. If the answer depends on current state, go measure it. Where doc and live system disagree, the live system wins.

⚠️ **"The live system wins" assumes your measurement caught a settled state.** A value mid-reaction is true and about to change, so a doc that disagrees looks stale by definition. For something still in flight, the mtime and two-read check are in 📖 `references/doc-authority.md#mid-reaction`.

**Three authority boundaries matter:**

- **Schema vocabulary doesn't decay**: column names, enum values, table shapes and headers stay stable. Read column names from the docs before querying.

- **Claims about external APIs are neither decided fact nor live-state.** Spend one call checking the vendor's release notes and docs page, since they can lag each other, then correct the doc (📖 `references/doc-authority.md#external-api` when a vendor's limit is what blocks you).

- **Claims about your own code that are blocking-shaped matter most.** "This is impossible", "this must come first" or "we have no way to do this" reorder work and produce no failure to notice. Read the code a blocker rests on before planning around it, and say where it holds and where it doesn't: a narrowed blocker beats a deleted one.

  ⚠️ **Reading code is the wrong instrument when a blocker rests on a CONFIG VALUE, and that is where it stays wrong longest.** **Resolve the value in that environment before treating the blocker as real.** The dead label a superseded section needs is in 📖 `references/branches.md#config-value`.

Whenever an answer or plan assumes a technology the project uses, whether a doc, a manifest or your own memory says so, check what loads it, not what declares it (📖 `references/doc-authority.md#loaded-not-declared`: a manifest entry is weak evidence).

Reading a doc is also auditing it: route what you find in the same turn to `task-summary` (project facts) or `update-plugin` (skill defects), and sweep the fields checked least (📖 `references/branches.md#doc-audit`). A doc's silence doesn't make it incomplete.

📖 `references/doc-authority.md` when a doc contradicts live state, an external claim looks stale, or a blocker differs by path.

---

## After Reading Docs {#what-comes-next}

Once the docs are read, the request decides what happens next, in one of five shapes:

- **Doc path only**: the user gave a doc path or domain with no action. You've read the docs; stop here. If they then ask you to "now do X", the doc is context for work, and a tool or skill the doc researched gets its source or inputs checked before it runs (📖 `references/branches.md#skill-routing`).

- **Investigation**: a question about current state. Read docs first, then investigate, and verify you answered the question asked, not an adjacent one.
  - **A question naming a past session ("check our yesterday session in X") is answered from that session's transcript: open the best match, and ask which only when two candidates survive reading it.** (📖 `references/branches.md#past-session`)
  - **A screenshot shown as evidence: identify what it is evidence *of*.** A video's soundtrack is evidence too: extract and transcribe the audio before diagnosing (📖 `references/branches.md#investigation` for the transcriber choice). **Tell: you are reasoning from a video's frames and have not checked whether it has an audio track.** A chat message's attached image is evidence too: view it (`attachment_download`, then `Read`) before answering from its description. **Tell: you copy a thread's visual from its text and opened no attachment.**
  - **A "where do I get X" or "is there a way to" question gets every place the product offers X, not the first one a doc names.** (📖 `references/branches.md#investigation`).
  - **Any question about where work stands now, and any ask the user forwards from someone else, also reads the team's chat and the remote** (📖 `references/branches.md#investigation`; `references/branches.md#upstream` for the remote). **Tell: your answer lists what someone can do next, or names who a reply or file goes to, and no chat message was read.** A project-wide "what's blocked / what's left" is `unblock`'s question: invoke it next.
  - **A chat with a minutes-old message is re-read (forced refresh) before you report or ask from it.**
  - **A chat check leads with the user's items** (tagged, asked, or said they'd look), then the rest, each with its owner or "unclear"; offer next steps only on theirs.
  - **An answer built from chat or tracker text checks each item against its task doc before it is listed or sent.** (📖 `references/branches.md#investigation` for the row and live-system checks)
  - **A screenshot saying something was shared is followed to the tracker row that asked for it before the user is asked.** **Tell: your closing line asks the user for a link or file someone said they shared.**
  - **A finished investigation that found defects reports the finding and blast radius, then stops.** Deciding which findings matter and when to fix them is the user's call.

- **Study a tool or feature**: "study X" or "see if it improves our workflow". The deliverable is what X would change in the user's work: capability gap, gains per workflow, costs, a recommendation (📖 `references/branches.md#study-a-tool` when a blocker has gone).

- **Meeting record**: a transcript or meeting notes to record or act on. The transcript is ground truth. Every question on the decision list gets an outcome with its timestamp; one left undiscussed, parked or ambiguous goes to the user through `AskUserQuestion` before the plan or record is finished, since "not discussed" written into a plan is a question nobody asked (📖 `references/branches.md#meeting-record`). **Tell: your plan's outcome table has a row reading "not discussed" or "open" and no question has gone to the user.**

- **Task description**: a bug report, feature request, or work description. Read the relevant docs, then implement. A vague doc continuation ("let's continue", "do the next steps") builds only the items the doc and live state show as unblocked, names the rest rather than building past them, then wraps up with `done` (`quick-done` only when the build turned out small, single-domain and not heading for `/ship`). When a build plan will be approved on, research each item first: one `haiku` agent per item in parallel (📖 `../haiku/SKILL.md`), each brief starting with this skill on its item's topic and asking for the governing decision records and spec rows (📖 `references/branches.md#build-plan-research` for the rest of the brief). A plan drafted from the task docs alone reads as researched because it cites them. **Tell: you are about to present a build plan and no research agent has reported on its items.** When the project requires a pass before a change ships (a score loop, a design review), the plan names it before the first edit; a direction the user picks from a question is not approval to skip it.

⚠️ **This skill is the preamble; the rest of the request belongs to whichever skill owns it.** Arguments often name a second job, and a hand-rolled agent for it lacks the owner's brief, evidence rules and verification. Check the skill list before dispatching any agent (📖 `references/branches.md#skill-routing` for the trigger table): a named skill or trigger match is invoked next, with these docs as context. **Tell: the request names a skill or trigger word, and your next call is `Agent` rather than `Skill`.** A reply you decide to draft for the user to send is the same case though nobody asked for it: it goes through `casual-message` before it appears (📖 `references/branches.md#skill-routing`). **A chat screenshot sent with no words asks what the conversation needs from the user, not what to text back**: their own last lines name the job they took on, and that job is the work; when none names one, ask (📖 `references/branches.md#bare-screenshot`). **Tell: the only words of the user's own were in the screenshot, and your next call is `casual-message`.**

⚠️ **A second guess is the signal to stop and research, whatever the task.** It shows as a fix that didn't work followed by another theory, an explanation revised under pushback, a cause blamed then dropped, or a long run started to "see if it helps". Each guess feels like progress, so nothing says "you don't know yet". A mid-task symptom is a new domain with its own docs: grep the instruction files and task docs for its words, open what they point at (it usually records what was already tried), then measure the one open thing directly. Hand the searching to a `haiku` agent (📖 `../haiku/SKILL.md`) and keep the measuring. **Tell: your next change is a second theory, with no docs searched and no direct check run.**

---

## Plan Mode {#plan-mode}

If the next step is clear, proceed. If the approach isn't, and the answer would change the design, delegate the search before proposing: `Explore` for "where does X live", `Plan` for "how should I build this", and the project's CLAUDE.md for implementing work.

Plan mode's first phase allows only `Explore` agents, a limit on code search: it cancels no named skill and no per-item research a build plan owes. A brief's skills run as plan steps after approval, never re-run by hand from the task doc's rubric (📖 `references/branches.md#plan-mode`).

⚠️ **A question a delegated agent hands back is still the user's question, and writing it into the plan as a default is not asking it.** A `Plan` agent often ends with "decisions for you" and a recommended answer for each. Copied in as "defaults, overridable at approval", they become decisions nobody made, since a long plan gets approved unread. Put each through `AskUserQuestion` before `ExitPlanMode`. **Tell: your plan contains "overridable", "default unless", or an agent's question with its answer filled in.**

⚠️ **A subagent inherits plan mode, so one dispatched to MEASURE returns a plan to measure.** Exit plan mode first, or defer the measurement until after approval and say which. 📖 `../_shared/references/explore-delegation.md` § How to Spawn. **Tell: you are about to spawn an agent to find out a fact about the world while the session cannot act on the world.**

---

## Shared Checkouts and Writes {#shared-checkout}

Before writing to a doc, check `ListAgents` for a live session that might be editing the same `current.md`; presence doesn't settle which checkout (📖 `../_shared/references/cross-session-messaging.md`).

⚠️ **When another session's work must finish first, the wait is yours to arrange, not the user's to relay.** Find the peer with `ListAgents`, say what you will touch, and subscribe with `SendMessage` `notify_when_idle: true`. Idle means its turn ended, not its work done, so act on its reply. **Tell: your closing line asks the user to report another session's progress.**

⚠️ **A live peer makes `git stash` unsafe for the whole session, and `git stash` answers no question.** The full ban is in 📖 `../_shared/references/diff-ownership.md`, and `--keep-index` is no safer than a plain stash (📖 `references/branches.md#stash`, read before any stash). **Tell: you are about to stash for any reason other than an in-progress merge.**

---

## Decision-First on Every Turn After {#decision-first}

This holds for every later turn: **any turn that ends on a question states the decision needed before the report.**

The wrap-up skills (`done`, `quick-done`, `ship`, `update-plugin`) are the exception to order: their decision comes after the report, as one `AskUserQuestion` call naming one to four open questions, since the reader starts at the bottom of a long summary. On a brief to finish everything, ask the mid-work questions before the turn ends and build their answers rather than parking them in the task doc.

⚠️ **What goes first is the QUESTION, not your planning.** A build left incomplete, a next step you don't own, or two open paths all need that frame: the decision says what is unresolved, the report shows what you built. Applied from memory it degrades into narrated working state (📖 `references/branches.md#decision-first-narration`). **Tell: your reply opens by describing what you are about to do.** Most turns carry no decision and should open with the answer. 📖 `../_shared/references/decision-first-output.md` for the full carve-out.

⚠️ **A question about what to do or build next says whose each item is**, wherever the items came from (research, a meeting, a tracker, not only a chat check). Read the owner off the card, row or record before writing the options, offer the user's and the unowned ones, and name a teammate's as theirs outside the options. One on a teammate's card or row is theirs even with no builder named, and having researched an item doesn't make it the user's. **Tell: your options are work items and none says who has it.**

⚠️ **A question a doc lists as open may already be answered in a sibling doc, and "ask me first" makes asking feel like step one.** Before asking about an open item, grep its `Related:` docs and the owning domain (even when another doc lists the item, 📖 `references/branches.md#sibling-decision`) for a recorded decision. If one exists, quote it inside the option, or the user answers again from another frame and two contradictory decisions land on one day. **Tell: you ask, or report a defect as new, without opening the doc's `Related:` docs.**

⚠️ **Before you write a question about how the product behaves, in plan mode or any build turn, its research comes first.** Trigger, research pass and skip cases: 📖 `../_shared/references/decision-first-output.md` § Earning the decision; for an absence claim, 📖 `references/branches.md#spec-rows`. How a screen handles a state for its user is `uiux`'s to design and build, not the user's to pick, unless it changes who can do or see something or what a customer is promised.

⚠️ **An open item about something nothing uses asks why before what.** Find the answer first (📖 `references/branches.md#unused-item`) and put it in the question. **Tell: your option offers to build or redesign something, and you have not looked up why nothing uses it.**

**Decision shapes**: not every question mark is a decision point. One path: name it and say why it's the one. Several paths or a missing fact: 📖 `references/branches.md#decision-shapes`.
