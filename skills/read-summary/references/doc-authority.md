# What a Task Doc Is Authoritative For

Opened when a doc's claim about a running system or an open bug is load-bearing for your answer.

## A doc's diagnosis for an open bug is a hypothesis, not a fact

A doc that labels a bug "OPEN" and proposes a root cause records what the author believed then, not a fact to act on. Read the code path it blames before changing anything: the real cause is often adjacent but different in kind, or a fix in another doc has since contradicted it (tell: the prescribed fix addresses something other than the bug row's cause).

A task doc is authoritative for decisions and gotchas, not a live-state oracle. It is authoritative for why it is built this way (ADRs, rejected options), what will bite you (gotchas, traps, invariants), vocabulary, ownership and blast radius, why a third-party tool was picked, and that a difference between two envs was once chosen. It is not authoritative for anything that reports the running system: what prod's DB, `.env` or a bucket holds **right now**, whether a flag is on, a table exists or a row is populated, whether a bug it calls "open" is still open, **what a third-party tool actually does** (its delete/write scope lives in its source, never in our summary), or **whether the envs still differ that way, or the current difference is the chosen one** (see below). A claim that records a decision is the doc's to settle; a claim that reports a state is one to measure.

**The mirror trap**: when the doc has already settled a decision, use it; don't re-derive the fork and hand it back as a question. A decision-heavy doc often records the tradeoff, the rejected options and the chosen answer for the fork you're about to raise, and presenting that fork reads as not having read it. Ask only what the user's own context decides (a preference, a priority, a fact only they hold), not a tradeoff the doc's decisions already resolved.

The trap needs no `AskUserQuestion`: laying out options in prose, or explaining why the system behaves so, re-opens a settled decision as surely. It fires hardest on behaviour questions ("why did it charge me?") rather than decision questions ("should it charge?"), which feel like they need reasoning instead of a lookup.

A well-read doc feels grounded, which is where the trap sits: a live-state answer from a stale snapshot inherits that confidence unearned. When the answer depends on current system state, measure it yourself. When doc and live system disagree, the live system wins. Five cases where stale docs bite hardest:

- **Running a researched tool**: a doc that researched tool X does not license running it once the task becomes "let's use X" and X writes or deletes. A summary (stack, license, install command) describes the box, not the paths inside. Read the tool's source for data-loss reports before the first destructive command; if you cannot name the exact paths from code you have read, you are not ready.
- **Remote state from local absence**: a local file's absence describes wiring, not existence. "Prod's `.env` has no `AWS_*`" does not mean the bucket is gone. Ask the remote directly with a call that tells presence from denial (e.g., `HeadBucket`: 403 = exists, 404 = absent).
- **A config difference marked deliberate**: "by design" reads as an ADR, which the doc is authoritative for, so the difference stops being a question. But the label and the values are separate claims: the choice may be real while values drifted. Nobody re-examines a difference marked deliberate, so treat it as needing *more* verification, not less. Read the values from the running system and confirm they're still the ones the label describes.
- **"It's the staging environment"**: a live-state claim, not a label property. A doc saying "staging exists for e2e, flag is on" describes what it was set up to be, not what it is now. Test-ness lives in a concrete value (an API-key prefix, bucket name, DB name, `mode` field): read that value from the running process.
- **A `file:line` anchor under a rule that is still true**: an essentials or architecture doc cites where a constraint is enforced, and the citation decays on the next edit of that file while the rule stays correct. The two fail independently, which is what makes this awkward. An anchor landing on unrelated code reads as evidence the *rule* is stale, and deleting the rule is the expensive mistake. Open the file and find the symbol before concluding anything; the constraint usually moved a few lines. The same applies to any count a doc states about the codebase (`177 models`, `518 views`): correct on the day written, decaying silently after, and never worth trusting over a `find | wc -l` you can run in a second.

## A doc's shorthand ID isn't self-explanatory

A MADR-style ID (`D8`, `R2`, `D-gateway-fee-cap`) is handy for internal cross-reference but opaque to a user. When a doc-sourced ID appears in a question or answer to the user, say what it refers to. Keep the ID alongside as a back-reference if useful, not as the whole answer: "keep D8 or switch to D16?" makes them re-open the doc to find out what is asked.

Numeric IDs are not unique across split doc sets. Older docs number chronologically per feature (`D-1`, `D-2`, ...), so once split the same `D-3` names a different decision in each file. Always qualify with the feature or file. Newer decisions use a topic slug (`D-gateway-fee-cap`), self-describing and colliding only when two decisions in one domain share a topic.

## A doc header's shorthand is not its architecture

"React" in a header may mean the library, an SDK or one layer of a larger stack: the *surface* the project actually uses. Stopping at the shorthand leaves you wrong about the layer. When the architecture matters to your next step, read past the tables to the prose and confirm on disk before building on it.

## A doc that records both an ask and a conclusion

A doc that records both what someone ASKED FOR and what a session CONCLUDED can misdirect. Both read as authoritative decisions. A conclusion that resolved one *premise* (a cost, a constraint, a feasibility question) is often written as though it settled the whole request, and it is the later, narrower sentence a reader scopes from. Scope from the ask and treat the conclusion as one input to re-check, particularly where its stated reason resolved a premise rather than the request itself. **Tell: the sentence you are scoping from begins "the work is therefore".**

## Telling a router from a decisions file

A `decisions/` file can be pure routing (an index with no ADRs), and treating its summary as a decision re-opens a settled question. A router can carry a Quick Start that reads as substantive. The mechanical check: `grep -cE "^### D([0-9]|-[a-z0-9])" <file>` returning 0 means no decisions, whatever it looks like. The pattern covers variant IDs (`D-1`, `D66`, `D-gateway-fee-cap`) but not unrelated headers like `### Deferred`, so verify the project's convention before trusting a 0 as "this is a router."

## External API claims {#external-api}

Claims about external APIs are neither decided fact nor live-state: "the vendor requires X" describes someone else's system, and nothing updates it. A false constraint makes the correct fix look unavailable, so check its release notes and docs page with one call (they can lag each other), then correct the doc.

## A declared technology is not a loaded one {#loaded-not-declared}

A manifest entry is weak evidence, since a dependency is declared once and left unwired. Confirm against what loads the technology: read the entry point (the script-tag layout, the container registration, the import sites).

## Incidents behind the read-summary rules

Each entry backs a rule in SKILL.md; the rule stays there, the story lives here.

- **Live measurement is not corroboration** (SKILL.md top): Measured 2026-09-20: a designer's ledger questions were answered from SQL and controllers alone, and the domain's companion then contradicted two of them: direction comes from the amounts (never the transaction type), and a "running balance" is account-wide. Neither is guessable from the schema.
- **A live peer's wait is arranged by you** (SKILL.md top): Measured 2026-10-27: a clip session waited on the user while its builder sat one `ListAgents` call away; the user had to say "communicate with the session", and the peer's first reply carried a selector change that would have broken the capture.
- **Doc siblings may sit upstream** (SKILL.md {#finding-docs}): Measured 2026-10-12: a task doc's `decisions/` siblings were reported absent while they sat one commit ahead on `origin`.
- **A settled state, not a mid-reaction one** (SKILL.md {#doc-authority}): Measured 2026-09-03: a credentials file read three minutes into a container start showed intact tokens, was used to declare an incident write-up wrong, and the write-up had been right. 📖 `../../ship/references/ship-deploy-verification.md` § Reading a Destination That Is Still Reacting.
- **A blocker on a config value** (SKILL.md {#doc-authority}): Measured 2026-09-11: `tasks/credit/engine/current.md` carried "Request 2C2P production credentials" as a 🔴 blocker, while `config('services.payment_gateway.driver')` had defaulted to `'curlec'` and production resolved `curlec` in both `printenv` and `config()`.
- **Read the entry point, not the manifest** (SKILL.md {#doc-authority}): Measured 2026-09-01: `vite`, `tailwindcss` and `alpinejs` were installed and declared in a Laravel app that ships Bootstrap 5 and jQuery from static files, with no `@vite` directive in any of its 518 views and no build output, and its frontend doc had recorded half of it.
- **A request that names a skill** (SKILL.md {#what-comes-next}): Measured 2026-10-07: "research uiux" went to a general web agent, and `uiux` ran only after the user asked "u didnt use the uiux skill for research?".
- **A second guess** (SKILL.md {#what-comes-next}): Measured 2026-10-29: two hours of guessed fixes for a suite that failed under parallel load, one of them a fix the project's own diagnosis doc already recorded as not working.
- **Delegated plan defaults** (SKILL.md {#plan-mode}): Measured 2026-10-07: six part-payment rules from a Plan agent went into an approved plan this way, including a fee that could be charged twice.
- **Decision-first opens** (SKILL.md {#decision-first}): Measured 2026-09-14: ~12 consecutive replies opened that way before the user asked what the spam was.
- **Sibling doc answers a question** (SKILL.md {#decision-first}): Measured 2026-10-21: a "build or reword" question went out while the owning domain held the opposite answer. Same for a defect reported as new: measured 2026-10-26, a stale receipt balance went out as a finding while the `Related:` payments doc held the bug and the user's decision from two weeks before.
- **Build plan research** (SKILL.md {#what-comes-next}): 17/11/2026: a four-card plan treated a 15-day payout cycle as the payable wait; per-item research caught it, along with a missing permission and an unrouted payment callback. The user asked for this pass "everytime we want to build something".
- **Open item about something nothing uses** (SKILL.md {#decision-first}): 15/11/2026: "redesign all 8" and "wire up the expired email" were both answered, then reversed once history showed the templates were preview-page leftovers and the email duplicated a live one.

## Reading a large verbatim copy through its outline

A large verbatim copy (a contract, quotation or policy) with a `<name>-outline.md` beside it is read through the outline: find the section's line range there and read only that range (`sed -n 'START,ENDp'`), not the whole copy. Run the generator's `--check` first where the outline names one: a stale outline gives wrong ranges without any error. Where there is no outline, list the copy's headings or bold section lines with `grep -n` first and read the range you need.

⚠️ **"Does the copy say anything about X?" is a read too, so a keyword grep across the copy is not exempt from the outline rule.** It feels like a search, but its hits are lines cut loose from their section: a long table row trimmed for display loses its decision column, a clause worded differently never matches, and a neighbouring row that narrows the hit ("future", "Stage 2") goes unread. Ask the outline which sections own the topic (sellers, fulfilment), then read those ranges whole. A grep for an exact ID or phrase is fine for locating a line, but read its section before quoting it. Measured 17/11/2026: two seller questions were checked by keyword-grepping a 1,490-line requirements copy and the quotation copy, with lines cut at 400 characters, while both outlines sat beside them. **Tell: your grep's target is the copy itself, not its `-outline.md`, and you are about to quote or rely on a hit.**

## Measuring something still in flight {#mid-reaction}

Where something is in flight, check the artifact's mtime against when the event began, or take two reads far enough apart to disagree. A single read taken mid-change is true for that moment only; the Incidents list above holds the settled-state case (2026-09-03).
