<!--LLM-CONTEXT
Status: ✅ 1.578.12 shipped (09/12/2026); 1.578.76 makes the gate topic-free, reading the index Subjects line on demand (12/12/2026); 97 notes from three feeds and one research note; ✅ 1.580.4 (13/12/2026): film studios are filed too and `motion-clip` reads the store; 174 notes indexed (27/12/2026); ✅ 1.626.0 (31/12/2026) the store is opened by the kind of work, not only how-to questions
Domain: plugin-maintenance / knowledge-store; not here: a designer's feed feeding uiux's redesign recipe → external-guidance
Gotchas (critical; full list in ## Gotchas below):
  - Agent fact-check verdicts are snippet-level leads: 3 of 5 hand-checked DIFFERS were wrong (09/12 and 11/12/2026)
  - This repo is public and a push cannot be taken back, so the store's third-party content stays in `~/.claude/knowledge/` (unenforced: no hook in `.githooks` checks for it)
Related: tasks/plugin-maintenance/external-guidance/current.md (learn-designer, the sibling feed skill); tasks/plugin-maintenance/doc-routing/current.md (how read-summary finds docs)
Last updated: 2026-12-31
-->

# syafiqkit: knowledge store for creator feeds

## Quick Start (read this first in next session) {#quick-start}

**Next action**: none owed; open items are in Next Steps.
**Current state**: 290 notes indexed (31/12/2026). The newest feed, @ahmadiesamir (AI filmmaker), gave 9 notes, one per technique instead of one per post, because 40 picked reels mostly repeated one camera-move grid. Of the earlier notes, 33 on short-video openings and AI animation craft (@viralish, @tudormorari.ai) also feed three skills (`motion-clip/current.md`, D-short-video-reference). Also included: @zeeuiux (9 notes on brand ideas, launch films, prompting and pricing; the designs went to the recipe), film studios, two interface design tips (@ux.kia: fonts by use, words for motion), and three `motion-technique` notes from one creator's reels (@withian.t; filed from a single shared reel link, a feed of one; 20/12/2026).
**Success looks like**: a later session about to hand over a price, a reply, a script, a screen or a tool choice reads the fitting note unprompted, whatever words the request used, and quotes figures as the creator's claims.
**Blocked**: nothing blocked.
**Gotchas**: agent verdicts are leads, not proof; the whisper `small` model misspells company names, so the caption's spelling wins.

## Overview

`learn-feed` turns a creator's feed (a film studio's included, a UI designer's not) into one note per post (a principle, one example, one claim to check) under `~/.claude/knowledge/sources/<creator>/`, plus `INDEX.md`, a one-line-per-note index with the gate rules at its top. A session searches the index for the kind of work before handing it over (📖 `skills/_shared/references/knowledge-notes.md`); `video` greps it for film techniques before writing a film's story.

## Key Technical Decisions

| Decision | Rationale |
|----------|-----------|
| Store in `~/.claude/knowledge/`, outside every repo | Someone else's content and a public plugin; mirrors `~/.claude/notes/` |
| Plain-markdown index, grep, no embeddings | Under ~500 notes one grep is enough and an index has nothing to go stale; Claude Code's own memory is an index plus topic files read on demand. Revisit past 500 notes or when questions stop sharing words with titles |
| A note keeps the principle plus ONE example and at most one claim to check, never every figure (user, 09/12/2026) | The goal is how to think about a situation; a table of numbers goes stale and buries the idea. A post that is only a news figure is not filed. The 54 first notes were rewritten this way (53 kept, 1 removed), 27% smaller overall and 40% smaller outside the unchanged verdict lists |
| Each note carries `use_when`, `as_of`, `source_kind`, `verification`, `status` | Provenance and a relevance line are what a later reader needs to decide whether and how far to trust a note |
| Gate: on-demand reading of the index's `Subjects:` line. Two places name the moment: one inline bullet in `read-summary`'s Reading Order (any how-to, choose, price or design question), and a `## Knowledge Store` section near the top of the user's global `CLAUDE.md` that fires outside a project (Syafiq, 12/12/2026). No question kinds are listed anywhere. | A short pointer to a reference failed 3 of 3 fresh runs. The bullet naming the moment (before WebSearch or memory) worked. A list of question kinds had to be widened per feed (11/12/2026: the 30 developer-tool notes were unreachable until it was), and a plain logo question never opened the store at all. Headless `claude -p --model haiku` (3 how-to questions and 2 controls, 2 runs each, 12/12/2026): before, 0 of 6 opened the store. With the global bullet as a list item deep in `~/.claude/CLAUDE.md` (line 108 of 195), 13 of 18 did (runs of 6, 5 and 2; misses went straight to WebSearch). Moved to its own `## Knowledge Store` section near the top as "your first tool call is...", 12 of 12 did, and 7 of 8 controls skipped it (a recipe question once opened it). A temporary new topic added only to `Subjects:` plus one note was found. A SessionStart hook also scored 7 of 7 and was dropped: Syafiq prefers CLAUDE.md, so where a rule sits in that file is the lever. |
| Code and bug work search the store too, for a tool or approach choice (Syafiq, 31/12/2026: "we never know i might also learn from creators"). A note still says nothing about how a project's own code or deploys work now | The earlier rule kept the store out of code work |
| 31/12/2026, widens the Gate row above: search by the kind of work, once it is known, in any session. Told by the global `CLAUDE.md` and, for colleagues, a SessionStart line printed only where the index exists. A per-message `UserPromptSubmit` reminder was built, tested and removed (Syafiq) | Audit of 324 `read-summary` runs since 09/12: 34 searched; of 290 that did not, Haiku judged 28 had a fitting note (leads, not checked one by one), 14 of those asks starting "check". Replays of 6 invented work cases opened a fitting note in 4 to 5 per run, with or without the reminder; bug-fix and meeting-time controls opened none. Not in `RULESET.md`: it loads for users with no notes |
| A URL inside a note is not a page the session saw | A test answer cited a note's old agent-checked URL as its own source |
| `Check later` is the one claim the Example's figure rests on (or a real-world input to a modelled one); the agent verdict list keeps only that line; a model note's Principle ends with one sentence naming the calculation's shape (user, 09/12/2026) | The earlier shape verified a side fact, left 77 verdicts describing claims the note no longer states, and lost the recipe a session needs to rebuild a break-even. Notes with no matching claim say `- none (no claim checked behind the example)` and carry no verdict list. Notes shrank from 2,776 to 1,405 bytes on average |
| Index plus one note per post, grep over embeddings, provenance fields on every note | Researched 09/12/2026 by Haiku agents, pages read by them, not re-opened by me: Claude Code's memory is an index of one-liners with topic files read on demand ([docs](https://code.claude.com/docs/en/memory)); its team found agentic search beat vector RAG, with stale indexes the cost of embeddings ([Pragmatic Engineer](https://newsletter.pragmaticengineer.com/p/building-claude-code-with-boris-cherny), [Cline](https://cline.bot/blog/why-cline-doesnt-index-your-codebase-and-why-thats-a-good-thing)); Cursor kept embeddings at codebase scale ([Cursor](https://cursor.com/blog/semsearch)); source, creator, published and captured dates on a note follow the Reel2MD plugin ([listing](https://community.obsidian.md/plugins/reel-to-md)); separating source-backed facts from inference follows a second-brain write-up ([Towards AI](https://pub.towardsai.net/claude-second-brain-build-a-memory-that-can-prove-what-it-knows-2a3f9d2d203a)); the collector's fallacy is the failure to avoid ([zettelkasten.de](https://www.zettelkasten.de/posts/collectors-fallacy)) |
| A film studio's reels are filed as notes, not only built into `motion-clip` (Syafiq, 13/12/2026) | A source build works only on the author's checkout and files nothing. Technique notes take `type: motion-technique`, `source_kind: reader-observation` and end "seen in frames"; they are cited as seen in that creator's reel and do not age by the 90-day figure rule |
| Separate skill from `learn-designer`, sharing its `fetching.md` | The deliverable differs (notes against a recipe merge); the fetch mechanics are identical and stay in one file |

## Gotchas

| Issue | Rule |
|-------|------|
| Agent fact-check verdicts, 29 of 129 `DIFFERS` | Two of two hand-checked were wrong: one compared a different fact (station margin against a price cut), one compared a 2024 page with a 2026 figure. Store as "agent, snippet level"; check at the primary source before a decision |
| An agent's summary reversed a study's finding, and another read a creator's clip length as the model's maximum (24/12/2026) | Before a claim enters a skill, read it on its page in your own session, with the sentence in view: the reversed one had reached a skill and two notes before a judge caught it |
| 7 of 25 reels failed the first download | "Empty media response" on first try; all downloaded on retry |
| "Exactly ONE example" in a brief | Agents returned 2 to 3 bullet fragments of figures, a table in disguise. The schema now says ONE sentence, no bullets, only figures the post states; a second pass collapsed all 53 |
| A reframed claim in an Example | A rewrite turned "cost of matching the RM3,400 floor for 20 staff" into "cost of raising the floor". Check a sample of rewritten Examples against the old note's wording, not only its numbers |
| Transcriber started before retries | `transcribe.py` takes only the files present at start; rerun it on the late ones |
| `read-summary` sits near its 5,000-token limit (4,968 of 5,000 on 24/12/2026, measured by `skills/ship/scripts/skill-limits.py`) | Any growth in that file pushes its tail past compaction: move text to `references/` or cut first |
| A feed on a new subject | Add it to the index header's `Subjects:` line when filing (step 7); nothing else, since no skill lists question kinds any more |
| Testing an unreleased plugin change headless | `claude -p --model haiku --plugin-dir <checkout>` loads the checkout instead of the installed cache copy; count `tool_use` inputs naming `knowledge` in `--output-format stream-json --verbose`. Back up `INDEX.md` before adding a test topic and restore it, since an interrupted run leaves the fixture in the real store |
| A headless test of `read-summary` writes | A test run can reach a server and the real store: one ran a command on a server, and another found a note wrong at its primary source and set `needs-recheck` despite `--disallowedTools "Edit" "Write"`. So deny `remote` and `ssh`, and expect store writes through `Bash` |

## Next Steps {#next-steps}

### Verification still owed
- [ ] The headless `motion-clip` run that found the notes ran before the sentence was shortened and the skill refreshed (13/12/2026); re-run it on the next film request or before relying on it

### Retrieval and answer quality
- [ ] Re-count real use around 07/01/2027 (`~/.claude/scripts/knowledge-usage.py`, baseline 34 of 324); if notes are still missed, add the per-message reminder. Single-turn replays cannot show whether a long session forgets the start text
- [ ] An itemised-quote request still searches the client's product name, not pricing words (missed in every replay)
- [ ] Forked sessions and agents a session starts get no start text
- [ ] A consumer-phrased money question ("how much of a beer is tax") bypassed the store twice; widen the `read-summary` bullet's trigger only if it recurs
- [ ] Tool answers rarely show what a note added beyond a web search (fresh judge 7/10, 11/12/2026): have the answer apply the note's principle or say it added nothing

### Budgets and tooling
- [ ] Skill listing is at 21,982 of 22,000 characters (13/12/2026): the next description growth is blocked by the pre-commit
- [ ] `status` flips by hand today (`needs-recheck` on a failed primary-source check, `superseded` on replacement); decide whether a step or script should do it
- [ ] Product review gaps not built: a recheck route from `/done` or `update-claude-docs` into the store, and scaling step 6 to the claim count on a re-run

### Note content (user's calls)
- [ ] Product review gaps still open (user's calls): `DguBRYzSazA` lost the pay benchmarks its `use_when` promises; a few Principles are platitudes (`DgHvto3STgF`, `Df60uBmMNpB`); the pre-rewrite notes exist only in a temp folder, so copy them somewhere durable if a restore may be wanted

## Score loop (09/12/2026) {#score-loop}

Rubric out of 20, frozen from the brief ("extract a non-design creator's feed into our knowledge; research how people build personal knowledge; best way to store and retrieve; integrate with read-summary so it knows when it is needed and when not"): (1) extraction end to end incl. fetch failures, big feeds, re-runs, missing tools [4]; (2) storage: provenance, as_of, relevance line, claim vs verified, index rebuildable by script [4]; (3) retrieval: store opened for money/sector questions, skipped for code questions, graceful skip when absent [5]; (4) trust: creator-claim quoting, agent checks never proof, stale notes flagged [3]; (5) grounded in researched practice, within the 5,000-token and 22,000 listing limits [2]; (6) colleague without store or tools not harmed, no third-party content in the repo [2]. Stop rule (the user's): 18/20 from a fresh judge plus one fresh headless session whose tool calls are read. Conventions: the second-feed run and a `status` flip step are known open items (judge how the skill handles their absence); agent verdicts are leads by decision; `casual-message` edits are a peer's and out of scope.

Round 1: 14/20 (fresh judge; gaps: status flips not reaching the index, header not created by the script, YouTube unmeasured, thin research record, a creator handle in this doc). Round 2: 19/20 fresh judge after fixes, plus fresh headless sessions: store opened for 4 of 6 money questions (misses: both phrasings of the beer-tax question), skipped for 3 of 3 plugin questions. Stop rule met.
