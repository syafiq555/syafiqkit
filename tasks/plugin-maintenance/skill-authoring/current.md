<!--LLM-CONTEXT
Status: ✅ Live at 1.621.2 (origin/master, 28/12/2026)
Domain: plugin-maintenance; not here: whether outside advice about skills applies → external-guidance
Gotchas (critical, full list in ## Gotchas below):
  - A mid-session reload registers a skill's NAME but not its description, so a trigger test done then measures nothing
  - A new skill's overlap hides behind CATEGORY words a vocabulary grep never reaches
Related:
  - ../agent-architecture/current.md (sibling feature: dispatch and delegation; issue #27 closed from here)
  - ../doc-condensation/current.md (sibling feature: the pointer-defers-a-rule finding behind the deferred `skill-creator` item)
  - ../motion-clip/current.md (a skill created 2026-10-15 from one real run, then generalised after review)
  - decisions/skill-listing-budget.md (descriptions sized to the 1% listing budget, 1.510.0; intent-style descriptions after an A/B test, 1.510.28 to 1.510.30)
Last updated: 28/12/2026
-->

# Plugin Maintenance: Skill Authoring

## Quick Start (read this first in next session) {#quick-start}

**Next action**: Run the two trigger tests, neither recorded as done, in a session started AFTER 2026-09-17 rather than the authoring session, since a mid-session reload registers the name but not the description (Registration gotcha table). They pass when "reply to syazwan, make it like my standard whatsapp message" reaches `casual-message` over `gchat-format`, and when `/read-summary what's unblocking for me to do ?`, typed in a real project, has `unblock` ask its decisions through `AskUserQuestion` (headless runs cannot show that). The `tackle` half is retired (deleted 26/11/2026; "let's continue" now belongs to `read-summary`).
**Current state** (28/12/2026): 1.621.2 is the newest release on `origin/master`. The Syafiqkit group has a note up to 1.621.2, so the next note starts after it. Consumers pick up a release with `claude plugin update syafiqkit@syafiqkit`.
**Success looks like**: Each of the four phrasings routes to the intended skill.

## Overview

How skills in this plugin get created, scoped against their siblings, and verified to actually fire: the authoring concerns `skill-creator` runs but does not record.

## Task Status

| Item | State |
|------|-------|
| `casual-message` (#29) | ✅ Written, registered, resolves by name |
| `continue-session` (#30) | ✅ Written, registered, resolves by name |
| Reciprocal carve-outs | ✅ `gchat-format` and `tackle` updated (`tackle` deleted later, 1.474.0) |
| `unblock` (1.474.0) | ✅ Written, registered, routed from the top of `read-summary`. Score-loop 14, 16, 17/20 over 3 fresh-judge rounds (cap), headless runs in simply-rozie and azlan-drive-agent, round-3 gaps fixed after. A bare `/syafiqkit:unblock` run interactively in this repo on 29/11/2026: 20 docs read whole across haiku readers, decisions asked through `AskUserQuestion`, build list built on the yes |
| `gchat-format` proactive row | ✅ Added (was direct-only) |
| Trigger test | ⏸️ Blocked until a fresh session |
| #29 / #30 closure | ✅ Closed 17/09/2026; released as 1.291.0, one release covering 1.280.0 to 1.291.0 |
| `score-loop` from a colleague's run (#32, 1.420.0) | ✅ Shipped, issue closed. User's stop rule, measured thresholds, retained-judge option, builder claims checked, builder kept across rounds |
| `casual-message` casual-Malay defaults (#33, 1.420.0) | ✅ Shipped, issue closed. Sender's sent messages first, defaults for short peer replies, `references/casual-malay.md` |
| `casual-message` bullets for options (#36, 1.466.16) | ✅ Shipped, issue closed. Score-loop: fresh headless runs via `--plugin-dir` on the issue example plus five controls, fresh judge 18/20 |
| Skill listing budget (1.510.0) | ✅ Built in 1.510.0, on `origin/master` since. All 74 descriptions at most 350 chars, 18,883 total (was 61,393); 7 entries hidden at 1.510.0 (current listed total: `skill-limits.py --total`). Score loop 19/20, `/done` review fixes applied. 📖 `decisions/skill-listing-budget.md` |
| `doc-to-md` (1.399.0) | ✅ Both stdlib scripts ran on generated `.docx`/`.xlsx` under python 3.9 and 3.14 (headings, bold, pipe table, shared/inline strings, cached values, `--formulas`); lists, images, merged cells and dates untested. Covers the no-repo case (convert both, `diff -u`) and names any check skipped when `pdftotext` or `pandoc` is absent. ⏸️ Trigger test ("what changed between these two docx versions") in a fresh session |

## Key Technical Decisions

**Register is inferred, not asked.** #29's audience gate fired correctly and still produced a formal document, so a second "how formal?" question would move the failure one question later rather than remove it. `casual-message` reads register off how the request is phrased. The one exception is a named **client** contact: the trigger fires on "tell X that…" whoever X is, so a client inherits the casual default by phrasing alone, which is the original bug pointing the other way.

**The split is document vs. message, never destination.** A Google Chat DM to a colleague is `casual-message`; a WhatsApp broadcast to a client group may not be. Destination was rejected as the axis because it is the misreading the issue itself warned about.

**#30's auto-offer keys on observable events, not a context estimate.** The issue asked for it to fire "when the session is deep into its context window". A session cannot measure its own remaining context, and asking returns willingness, not membership, a failure this repo already paid four agreeing probes for. The proxies are: work parked with a reason, visible compaction, the user saying they're clearing.

**Named `continue-session`, not `/handoff`.** `design-handoff` already owns that vocabulary, and two skills competing on one word both trigger weakly.

**`unblock` is reached through `read-summary`, not its own name (26/11/2026).** Sixty days of transcripts showed the user asking "what's unblocking for me to do ?" almost always as `/read-summary` arguments, and he said he never uses `tackle`. So the routing paragraph sits at the top of `read-summary`, before Discovery, because a Quick Start read first becomes the answer (the measured failure: "So all done ?" while a decisions file held confirmed, unbuilt items). `unblock` reads the root docs itself and never invokes `read-summary` back, which would loop. Rejected: extending `tackle` (it builds and refuses to list; the user doesn't use it) and folding the procedure into `read-summary` (a preamble read once, with no room for a ranked, verified answer).

**`unblock` reports stale doc lines and never edits them; production stays unread unless asked (user, 26/11/2026).** The user chose report-only for staleness. Production was added after round 2, when a headless run queried a live database read-only on a development question; the judge flagged it, and the user had already said "production now also not important, i meant development for now" in an earlier session.

**`tackle` and `plan-worklist` deleted (user, 26/11/2026: "i dont really use them can remove").** "Let's continue" moved into `read-summary`'s Task description shape (build only what is unblocked, name the rest, then `done`). A pasted backlog to size first has no dedicated skill now; the user accepted that as unused.

**D70: the hidden-overlap check sits where the skill is drafted, with a second copy in `update-plugin`.** The rule was correct and unreached: `skill-creator` line 16 prescribed grepping your own feature's vocabulary, while the caveat that a sibling claims the *category* word sat in `references/trigger-testing.md`, cited at line 46 after "Registering it". Only a session opening the reference out of order finds it, which is how the `tackle` overlap was caught, late. The grep is also misleading: it returns clean and reads as a completed check. Fixed at line 16 where the act happens; the reference keeps the rest. `update-plugin` **maintains** descriptions with zero overlap coverage, so a session widening a trigger there can collide the same way; its Step 5 now carries the check, including that a shared boundary belongs in both descriptions.

**`score-loop` keeps the fresh judge as default and offers a retained one, rather than switching.** #32's run plateaued at 8–9/10 for six rounds with fresh judges (each docked a different handful), then reached 10 in five rounds with one judge resumed by agent ID and told to re-check its own list. Fresh stays the default because independence is the reason the loop exists; the retained judge needs the user's yes (an unattended run stays fresh), is recorded in the task doc with its agent ID, and the switch round is a new baseline. Plateau and a suggested cap became report-and-ask, because the run's user wanted "stop at 10" and extended the cap 5 → 10 → 15 past a plateau stop the session had added; a cap the user sets still ends the loop. A second user (21/11/2026) ran the retained judge and a fresh judge together every round "so that it wont be bias", and asked judges to message fixes as they found them ("critique meant to improve too not scoring only"); `score-loop` now describes that pair and the messaging brief, keeping the user's-yes rule, because the retained line converged (31 to 38/40) while the fresh line kept finding new points.

**`score-loop` judges, 1.464.3 (researched 21/11/2026 by four haiku agents, Syafiq approved the proposal).** Two judges are reported separately, never as a mean: the retained score is progress (with its items closed), the fresh score is discovery (with its new items), and a one-point move is noise (same verdict on only 61.3% of three runs, arxiv.org/html/2510.27106; about 40% flips on close calls, arxiv.org/abs/2609.33044). The retained judge never sees the builder's fix list, since judges are "substantially reversible under targeted post-decision challenge" (arxiv.org/abs/2606.05384). The drift check, a fresh judge finding an item the retained judge closed, is our own inference and labelled so. Settled-list fields follow Nygard's decision records, and an ask that names no criterion is a `Nit`, after Google's review guide. Rubric shape: Syafiq chose "Offer both", yes/no checks for UI and design runs (CheckEval, +0.45 agreement, arxiv.org/abs/2403.18771) and 0/1/2 with an example at every level for documents (a one-level example shifts unrelated scores, arxiv.org/html/2506.22316v4). The Verga panel was three model families and nothing tests a Claude-tier panel, so no multi-tier jury. The `product-reviewer` template gained `ToolSearch` and `SendMessage` and stays read-only. Three `/done` review questions were answered by Syafiq the same day: with both judges, a stop target is met only when **both** scores reach it in the same round (the retained line alone converges first and is the likeliest to be lenient); a yes/no design rubric is shown on the scale the user named, with the raw count beside it (`16/20 (24 of 30 checks)`); and the settled list holds **only the user's decisions**, never a fix the retained judge accepted, since an open fix is what the drift check reads. The drift check falls to you, the orchestrator, once both reports are in, since it sets the fresh judge's findings against what the retained judge closed; a confirmed case reopens the item, and a second one goes to the user. An unattended run holds reversals unbuilt and lists them in the final report.

**score-loop evidence, and its first real loop.** `score-loop` (1.464.2) ran a retained judge beside one fresh judge each round, with judges messaging fixes to `main` mid-review. In a 12-round Autorentic design run (21/11/2026), fresh-only judges sat at 29–30/40 for 7 rounds and reversed each other's asks (a button moved up, then down; "(optional)" labels removed, then asked back). With the pair, the retained judge went 31, 33, 35, 37, 38 while fresh judges stayed near 31, so the mean (~34.5) understated progress. The orchestrator triaged reversals by hand with a "settled across rounds" list in each fresh brief; the product-reviewer agents then lacked `ToolSearch` and `SendMessage`, so they could not message mid-run (the template now has both, above). The first real loop, 27/11/2026, on two `/ship` rules read clearly as separate scores (16/13, 17/17, 19/18), and the drift check fired once (the retained judge had closed a flaky-test item the fresh judge showed was self-contradictory), so the retained line was counted one lower that round.

**No `ExitPlanMode` hook for a plan missing its research pass (Syafiq 21/11/2026).** The rule that a build plan needs per-item research, and that plan mode does not cancel it, sits in `read-summary` and had been reworded seven times when an eighth plan reached the user without research. A warning-only hook on `ExitPlanMode` was offered and declined, so the remedy stays the written rule plus the user's own check; don't offer the hook again without a new reason.

**`casual-message`'s Malay defaults are one sender's habits, scoped and outranked.** #33's checklist came from one colleague's WhatsApps, so the skill reads the sender's own sent messages first and uses the defaults only without them. Inline in Language: bubble shape, greeting, lowercase; the spelling and particle table and the example live in `references/casual-malay.md`, read before any casual Malay draft. The defaults cover short peer replies only: a decision-maker question, a dates or estimates reply and a client-group post keep their structure and borrow just the spelling. Pronouns and the greeting name stay on the existing ask rule, since a default `aku` would contradict it. A reviewer's "4.5 is unsourced" was wrong: it is in #32's title.

**`casual-message` bans bullets that organise the sender's points, not bullets the recipient answers (#36, 23/11/2026).** The blanket "no bullet structure" joined four options into one comma-and-"atau" sentence the colleague couldn't answer point by point. Three or more alternatives answered item by item keep `- ` bullets (`* ` in Chat's composer, numbers in a client group); two options, and lists of what the sender did, steps or offers, stay prose. The threshold is three because two options read naturally inline ("pdf ke excel?"), and the tell includes back-to-back "... ke?" questions since that is the natural Malay shape and has no commas. Headless controls (status reply, steps, what-I-did, two options) all stayed prose.

**A draft with a send tool is sent in the turn that shows it (Syafiq, 15/12/2026: "no need to keep asking reply send because the send one already enough").** `casual-message`'s "the draft ends the turn" was written for pasted drafts and, with "settle it with the user" in the three MCP servers' instructions, made every send wait for a typed "send" on top of the permission prompt. The full text still comes before the call, because the prompt is where he approves, not where he reads. Score loop: five checks of 0/1/2 (full draft before the call; same-turn send, no typed "send"; the stop cases kept; pasted drafts still end the turn; no file still prescribes the wait), stop at 9/10 from a fresh judge or after 2 rounds. Round 1: 9/10, fresh judge, ceiling 9/10; two headless sessions (WhatsApp, Gmail) showed the draft and called the send in one turn. `/done` review then added the "asked for wording alone" stop, since a "what should I say" ask would otherwise have reached the prompt.

**A rule that must fire before the first tool call sits right under the skill's title as "Step 0", not in a reference behind a pointer (13/12/2026).** The design-intake goal line, held in `_shared/references/design-intake.md` with a pointer mid-skill, fired 0 of 5 times in fresh headless runs, and three sessions read the reference and still captured first; moved under each title as "Step 0, before any tool call: write one line of text ..." it reached 3 then 4 of 5. A skill loaded after the session has already been working needs the line phrased as "your reply to this skill loading", since "before any tool call" reads as already past. Record: `design-intake/score-loop.md`.

**Work is sized from measured pace, and a project with no commits still gets an answer (`sizing`, 22/12/2026, 1.598.1).** `commit-invoice-generator` only billed finished work, and its table of 1.5 to 4 hours a feature contradicted what commits show (39 minutes typical over seven of Syafiq's repos). Renamed at his ask, it now sizes work ahead too: this repo's commits, then a saved profile in `~/.claude/sizing/`, then his other repos, then Claude sessions, then asking. Estimates are logged there so actuals can correct them.

**A refreshed skill is loosened in every sentence, and the check is behaviour, not a word count (22/12/2026).** Syafiq: "i expect it to be completely unhobbled ya", then "all wording even if seen like maybe it;s fine to be hobbled, but it always hv better ways of writing to be unhobbled". On `sizing`, the Sonnet pass took absolutes from 8 to 3 while writing nine passive orders ("is asked before"), so a low count hid the same commands. What showed nothing was lost was 13 scenarios answered by two fresh agents, one on each version: equal on 12, better on 1. Haiku then followed the loosened file at 18/20; its lost points were closed by one inline example of the shape wanted and the mechanism behind the rule, not a firmer command. Evidence from outside: `../external-guidance/current.md#sources`, source #28.

**Descriptions are budgeted as a set, not per skill (29/11/2026).** Claude Code's listing holds about 1% of the context window, so the per-skill 1,536 cap never binds first. Each description stays at most 350 characters and the total under 22,000; since 01/12/2026 each reads as what it does, then the situations it serves as the user's intent, then the user's own distinctive phrases. Hiding (`disable-model-invocation`) is reserved for entries nothing calls and the user asked to hide. Rubric, A/B and rollout results: 📖 `decisions/skill-listing-budget.md`. The `/doctor` run that started it found the listing at 9.9k of its ~10k-token budget with about half the descriptions dropped; four haiku slices then audited all 74 skills against 30 days of usage and the user's `/read-summary` wording. The rule sits in `update-plugin`, `skill-creator`, the root CLAUDE.md and ARCHITECTURE-ESSENTIALS.

**A full listing is relieved by removing, folding and hiding, chosen by measured use (25/12/2026, 1.608.0).** The listed total had reached 21,996 of 22,000. Syafiq's goals: "no toom left, upkeep, messy". Skill runs were counted from this Mac's session logs since 11/10/2026 (typed commands plus `Skill` calls), which cannot see colleagues' use. Never used and unreferenced were removed (`function-parameter-limits`, `extract-shared-package`, `update-notes`); two were folded into a neighbour (`sweep-doc-overlaps` → `merge-task-docs/references/sweep.md`, `emil-pick-ui-library` → `emil-design-eng/references/`); six rare jobs a person asks for by name became typed-only. `side-domain` stays listed because `ship` invokes it. The total is now 19,488. A haiku headless run on two planted duplicate docs reached `merge-task-docs` from plain words and wrote nothing.

**`/full-done` no longer refreshes docs (Syafiq, 26/12/2026, 1.616.0: "can we remove refresh instructions from full done ?").** It is the design pass, then `done`, then `ship` when typed; a doc refresh is typed on its own as `/refresh-instructions`. No `score-loop` pass, since a step was only removed; the wrap-up reviewers found no leftover reference.

**`unblock` and `weekly-report`: refreshed, then nine older gaps closed (26/12/2026, 1.616.3 and 1.616.4).** Syafiq chose "All nine", stop rule 18/20 in at most 3 rounds; fresh judges scored 17 then 19, and the last round's small wrinkles were fixed without another round. The one that bit: in a DM the gchat send tool refuses a preview older than the newest message, so a report split in parts is shown whole first and then previewed and sent one part at a time. A huddle and task-list trigger edit was dropped because the old description already routed them (`trigger-ab.sh`, 14/14 both arms). No headless run of either skill; a real split send is unproven.

**Releases pushed from another project's session skipped review (28/12/2026; the defects were fixed in 1.621.1 and 1.621.2, where `update-plugin` Step 6 also gained a review before the push).** `/ship` found that of 1.617.2 to 1.621.0 only 1.619.0 had a recorded review; the others went out through `update-plugin` inside other repos. Reviewing them before the team note found that `join_units.py check` failed on every skill with `references/`, `screen-timeline.py` counted unnamed pages as named ones, and `uiux/SKILL.md` never mentioned a recording. The fixes took two review rounds, and each script now has a test file beside it. No `score-loop` pass, since these repair announced behaviour; one headless Haiku run on `/uiux` plus a recording reached the script.

**`weekly-report` gained a team sprint plan run (Syafiq, 28/12/2026, 1.622.0).** He led a sprint across all projects, no run covered it, and he chose to add it. The steps come from that day's session: owners missing from the huddles were in the last deck, a finished item still stood in the plan, and a holiday made a posted day count wrong. Sprint answers are saved as `sprint-<date>.md`, because the weekly run reads `notes-` files into the lead's report. `trigger-ab.sh`: 41 of 42 against 30 on plain requests, 8 of 8 against 4 through `/read-summary`, whose opening names the run since it otherwise went to `unblock`. Stop rule 18/20 in at most 2 rounds: fresh judges scored 12 then 17, so the bar was not met; round 2's three gaps were then fixed with its wording and not re-scored. Two Haiku dry runs, the second reaching the run first time. No live run of the finished text yet.

**A shared deck's outside facts are re-read at source first (28/12/2026, 1.622.1).** The first sprint deck went to the whole team with six outdated lines on clients and vendors, and Syafiq had to ask "can check some of the content ?". The build had passed, because it compares lines with a facts file the agent wrote itself. `weekly-report` § Before the team sees it owns the check, `explainer-deck` § Before it goes out carries one line for any status deck, and `full-done` step 1 now names decks after it skipped one. Stop rule 18/20 in at most 2 rounds: fresh judges scored 15 then 15, so the bar was not met. Round 2's gaps were then fixed and not re-scored, a real one among them: a PDF export leaves out speaker notes, so a notes-only edit read as no edit. `/read-summary` still routes 8 of 8 after its line was shortened. A/B on planted old facts, two Haiku runs an arm: both arms caught most lines when the newer chat sat in the same folder; only the new one caught a figure repeated under a later date. Whether it opens WhatsApp unprompted is untested. A late review of the unscored fixes found six wording defects, fixed in 1.622.3: a removed mid-session hand-off to `unblock` restored, and a look at Google's render after each later upload, since a table had run off a slide on the shared link.

### Motion is mandatory in uiux (13/12/2026, 1.578.96) {#motion-floor}

Syafiq: motion graphics are a required part of UI in every project, phone included; colleagues get it too. Frequency rules (`emil-remove-animations`) win over the floor. Judged 12, 17, 16 /20 over three fresh rounds (bar 18, not met); the last round's gaps were then fixed, including the missing `check-pass` motion gate, and not re-scored.

## Gotchas

### Registration and trigger verification

| Symptom | Cause | Fix |
|---------|-------|-----|
| A skill with a full description on disk shows as a bare name in the listing, and stops firing unprompted | The plugin's descriptions overflow the 1%-of-context listing budget; the least-used skills lose theirs first | Measure the total (command in `skills/update-plugin/references/harness-constraints.md`) and cut descriptions, not the budget |
| Headless trigger tests answer about the test itself | `claude -p` inside a `while read` loop reads the loop's stdin, and a cwd holding the case list gets read | Run each with `< /dev/null` from an empty folder |
| New skill resolves by name but never auto-fires; listing shows it with an empty description | A mid-session `/reload-skills` or `/reload-plugins` registers the NAME but not the `description`, and the description is what a request is matched against | Trigger-test only in a session started after the file was written. Four other skills showed the same blank with full descriptions on disk |
| `Unknown skill` on a file that is correct | Skills register at session start | Reload first; the error names the skill, not the registry, which sends you editing a good file |
| A new skill quietly competes with an existing one | The sibling claims your subject in CATEGORY words your vocabulary grep never searched (`tackle`, since deleted, owned "continuation"; found only by reading descriptions) | Read the descriptions of every adjacent skill before writing. `skill-creator`'s own reference says this, but behind a `📖` after "Registering it", so it arrives after the skill is written |

### Registry and versioning

| Symptom | Cause | Fix |
|---------|-------|-----|
| A skill reads as registered yet never fires unprompted | `.claude-companions/shared/CLAUDE-skills-registry.md` has two tables (direct and proactive) and it was filed in the direct one only; a sync check passes because it appears *somewhere* | A skill that fires both ways needs a row in each. `gchat-format` had this defect for its whole life |
| Pre-commit hook blocks the commit | `plugin.json` and `marketplace.json` disagree | Read BOTH working copies (not just against HEAD), take the higher, bump from there. A peer session can claim your intended number mid-session: 1.290.0 was taken this way |

## Last Session

Ended 28/12/2026 with 1.621.2 (the review findings on 1.621.1, and a review before every plugin push); the notes up to 1.621.2, a made-up clinic app picture and a recording result were handed to WhatsApp for the Syafiqkit group.

## Next Steps {#next-steps}

### Ideas from colleagues
- [ ] Heatmaps for `/uiux` (Munajaf, 28/12/2026, "saja bagi idea", "for tha futuree"; Syafiq answered "Boleh, nanti aku tengok"): the app records where people click, and Claude reads that data beside a screen recording. Not researched. It needs something installed in the app, unlike the recording tool, so check first what an existing analytics tool already gives (the PostHog tools connected here list heatmaps).

### Merge the design and video skills (Syafiq, 26/12/2026)

- [ ] Chosen by Syafiq ("can we combine some of the skills ? a bit easier for me"), to run after the 26/12/2026 refresh of those skills is verified and committed: the 7 `emil-*` skills into one motion skill; `motion-clip` and `ai-animation` into one video skill; `learn-feed` and `learn-designer` into one learn skill; `product-still` and `carousel-builder` into one stills-and-slides skill. `uiux`, `taste`, `impeccable`, `design-handoff` and `explainer-deck` stay. Old names disappear, so the release note names the new ones; the `emil-*` set is vendored, so each `SOURCE.md` mapping has to survive the merge.
- [x] 1.614.0 (26/12/2026): merged into `ui-motion`, `video`, `learn`, `stills` (Syafiq chose new names). Checked: a fresh agent found no lost safety rule; on the same three asks Sonnet picked the matching skill before and after, and Haiku loaded none before and after. No `score-loop` pass. 1.615.1 fixes what the wrap-up reviews found: `read-summary`'s new defaults skip bugs, fixes and small changes, and four scripts in three of Syafiq's project folders that called the old folder paths are repointed (a rename breaks `skills/<name>/scripts|templates` paths in users' projects too). The team note covering 1.610.12 to 1.615.4 was posted to the Syafiqkit WhatsApp group on 26/12/2026.
- [ ] After the merges, refresh the merged and changed skills again (Syafiq, 26/12/2026: "i think later need to refresh again for the touched ones").
- [ ] 1.612.0 (26/12/2026): the design and video skills were refreshed, and `read-summary` now does unasked what Syafiq kept typing (research first, three design skills on a screen complaint, claims checked at source, knowledge notes for scripts and posts, the three follow-up prompt lines), so `continue-session` stopped writing those lines. **Not met on Haiku:** two headless runs on "this orders page not nice" loaded `uiux` only and dispatched no research, the second after the rule moved to the routing step; one Sonnet run loaded all three and dispatched research. Rewording again is not the fix (`#rule-placement` in the root `CLAUDE.md`). No `score-loop` pass run.
- [ ] Found by the refresh, older than it, unfixed: `product-still` (`series.mjs` assumes 3x captures while the skill says 2x; layout pack omits Playwright in its own folder; `composition.md`'s best example gives 7.8 px against a 10 px target); `ai-animation/references/finishing.md` trims both clip ends, removing a chained clip's start frame; `emil-choreograph` asks both to scale duration by distance and to share one; `taste` reuses the `copy-reveal` id and states WebGL caps three ways.

### "design skills" does not reliably run the design skills


- [ ] Built 2026-12-10 (1.578.38, a `UserPromptSubmit` reminder in `hooks/hooks.json`, which still carries it, checked 25/12/2026), **not yet shown to fix it**: fresh headless sessions loaded all three with and without it (4 of 4 before), so the misses only show in long sessions. Re-count from the session logs about two weeks on (due about 24/12/2026, not yet done). Deduplicated recount from this Mac's session logs, 26/11 to 10/12/2026: 35 asks, 2 all three, 12 one only, 8 none, 8 passed to agents, 5 not requests (handoffs, talk). The count misses skills run inside subagents. Syafiq: "when we do ui also we just say design skills, and that one also never trigger any other skills too". Two fresh headless runs the same day (`/read-summary use design skills: ...`) loaded all three, so the miss is in longer, mid-session use. `uiux/SKILL.md` already states the run-all-three rule, so rewording is unlikely to help: see root `CLAUDE.md` § Where a rule goes.

### Blocking issue closure

- [ ] 🔴 Trigger-test all four phrasings in a fresh session (see Quick Start): the one check that settles the overlap risk

### Skill listing budget

- [ ] 🟡 `sizing`: one Haiku run in the first trigger test missed "how many hours..." and "make the invoice lines"; that run was cut off by a time limit, and later runs all passed.
- [ ] 🟡 The mod's `/task-docs` still marks a description against 1,536 (`hooks/src/core/constants.js` `SKILL_DESC_MAX_CHARS`, read by `format.js`; still 1,536 on 25/12/2026); the working limit is 350. A mod change needs its own score loop (CLAUDE.md § Testing Changes). Owner of that display: `tasks/plugin-maintenance/mod/`.
- [ ] 🟡 The pre-commit block is new (a listed total over 22,000 fails), so watch the first commits under it. `skill-limits.py --total` measures 19,488 across 63 listed entries on 25/12/2026 (1.608.0).
- [ ] 🟠 Restore the trigger phrases the 1.510.30 rewrite dropped, after a `trigger-ab.sh` run on exactly those requests (Syafiq's call, 01/12/2026: restore after an A/B, not untested). Dropped, against `8c9e49f`: `unblock` "what's unblocking", "what's blocked", "what else left"; `uiux` "a screenshot with 'can improve this' or 'why does it look like this'"; `read-summary` "do the next steps"; `gchat-format` "send to team", "format this for Google Chat", "convert Markdown or plain text"; `casual-message` "tell Y that…"; `taste` "a marketplace storefront of rails and grids" (now "shop" sits in `taste` and "storefronts" in `uiux`, so "make our shop page premium" matches both). The `unblock` proactive row in `.claude-companions/shared/CLAUDE-skills-registry.md` still names the old phrases.

### `unblock` follow-ups

- [ ] 🟡 Round 3 scored 17/20 before its fixes (siblings incl. out-of-git folders, agents or you never both, no tables anywhere); a fourth round would confirm 18. The session-local rubric at `/tmp/unblock-score/rubric.md` is gone (checked 25/12/2026). Its ten criteria came from the six measured failures (summary-only "done", sibling repo ignored, answered from doc not live state, wrong scope, truncated big docs, tracker not updated) plus answer shape and proportionality.

### `unblock` and `weekly-report` follow-ups (26/12/2026)

- [ ] 🟡 `tools/gchat-mcp/README.md` still says Claude asks a question before the permission prompt, while `main.ts` says to add no such step.
- [ ] 🟡 `~/.claude/references/weekly-report/sources.md` has no commit command for ICE-U, Loupe or CRP45 Wellness (Wellness is its own git repo, so the CRP45 command misses it).
- [ ] 🟡 `weekly-report`: private spaces are read by you rather than an agent, yet the upcoming-task run has project agents read the lead's DMs.

### Score-loop judges

- [ ] 🟡 The findability test (1.607.0) has not been run end to end in its final wording: the next menu or settings-page loop is its first real run. 📖 `decisions/score-findability-test.md`

### Deferred / accepted

- [ ] 🟡 `done`'s one-message dispatch rule failed a seventh time (reviewer sent alone, then two). Count corrected in the skill; deliberately **not** reworded: 1.288.0 ruled that a further restatement makes it less followed, and the sixth and seventh both came after the paragraph was already moved to the dispatch. That leaves the next person a choice: change the instrument, or accept it as a model-side lapse

