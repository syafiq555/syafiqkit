<!--LLM-CONTEXT
Status: ✅ Grading method proven on sources #1 to #24; verdicts live in the decisions files
Domain: plugin-maintenance/external-guidance; not here: skill-density and condense decisions → ../doc-condensation/
Gotchas (critical; full list in ## Critical Gotchas below):
  - A generic-advice claim describes a different system: match its assumed dynamics before weighing it (D55)
  - A research agent's figure is graded by finding the number on the page, never by finding the URL
Related:
  - ../doc-condensation/current.md (owns D54 and every skill-density decision this evaluation fed, plus D63: the later-found scope boundary on the judgment-over-prescription claim)
  - ../agent-architecture/current.md (sibling feature: agent delegation + verification rigor)
  - ../madr-structure/current.md (sibling feature: the MADR format itself)
  - ../output-style-hook/current.md (sibling feature: the ayghri/i-have-adhd source: findings adopted, structure rejected)
Last updated: 2026-12-11 (source #24: @ale.uiux merged into the redesign recipe)
-->

# Plugin Maintenance: Evaluating External Guidance

## Quick Start (read this first in next session) {#quick-start}

**Where we are**: Outside guidance is judged per claim against measured local evidence: adopt, already adopted, reject or unverified, each with the command or ADR that decided it. A usable artifact also gets a build decision (depend / adapt / build) per capability. Sources #1 to #24 are graded; the record is under Sources graded and in the decisions files.

**Immediate next actions** (item 0 first; the rest in any order):
0. Refresh what source #24 touched, fix the `doc_contract.py` errors, then ship (Next Steps, Deferred from source #24).
1. Reply to the consumer on their sequencing question (companion dirs first). Draft under Next Steps; Syafiq sends it, since who they are is not recorded here. It is ready to send (1.437.1 shipped long ago).
2. Test `learn-designer`'s installed-copy handling headless (Next Steps, Checks to run).
3. Re-read source #6's facts against the live pages before relying on them; each carries its page and read date, the only part that ages.

**Blocked**: none recorded.

**Success looks like**: every claim in a piece of guidance carries a verdict (adopt / already adopted / reject / unverified) and the command or ADR that decided it, with no claim left as an impression.

**Key facts for cold start**:
- `haiku/SKILL.md` is at 4,997 (measured 09/12/2026, 1.576.7) of its 5,000-token re-attach ceiling, so the next rule added there needs a trim first.
- A "cleared" ceiling is a dated tokenizer measurement, not a settled state: re-count with a tokenizer before calling a skill under it (the ceiling row in Critical Gotchas).

**Gotchas that will trip you**: see the [quick gotcha list](#quick-gotchas) under Critical Gotchas.

---

## Overview {#overview}

Outside guidance (a vendor article, a framework blog, a colleague's "you should be doing X") is usually right *somewhere* and wrong *here*. The failure mode is treating it as gospel or as noise. This feature holds the grading method and the record of each evaluation.

Sources graded before #6 are D-ids: the Claude 5 context-engineering article, a `/doctor` report and the plugin's own corpus (`decisions/grading-method.md`: D55, D56, D59), a consumer's audit run (D61) and the official `frontend-design` plugin (`decisions/applying-verdicts.md`: D61, D-fork-the-gap-not-the-source). The `superdesign` pass (#9) is under Sources graded.

---

## Sources graded {#sources}

Source #6 (2026-08-20) was Anthropic's live reference docs for CLAUDE.md, skills and subagents, the first mechanism source. **A mechanism source cannot be rejected on local evidence**: when the harness changes, a correct rule goes wrong with no edit, diff or failing check. 10 of 12 local statements were wrong or silent (`decisions/applying-verdicts.md`, D-source-6-harness-drift).

Source #11 (2026-10-09) was two design skills, `impeccable` and `taste-skill`. Parts were adopted into `uiux` as 1.373.0 (a critique mode, a generic-look list, a design read, a stop rule, a marketing-page reference), then both were vendored whole as `taste` and `impeccable` (1.406.9), and the user settled who owns which design request (`#vendored`). The owner merged them into `uiux` as modules on 2026-11-15 (`#modules`) and reverted the merge on 2026-11-16 (`#reverted`, evidence in `#checks`). The three are separate skills again: `done` merges their reviews into one score, and `taste` carries 2.5.1's scroll scenes (`#after-revert`). Nothing is open on source #11 (`decisions/source-11-design-skills.md`).

Source #12 (2026-11-21) was Emil Kowalski's skills repo and a three-tips design video. Eight skills were vendored whole as `emil-*` (MIT) and reached through `uiux` and `done`, since Syafiq's prompts never say "animate"; the video's moves went into `uiux/references/composition-moves.md` and `taste`'s layout reference. Scored 17, then 20 of 20, in a score loop with fresh-session trigger tests. Open, partly: `uiux` fits the 5,000-token re-attach window only through its design pass to Verify by Looking (about 4,800 of 6,000 tokens, `decisions/source-13-ui-handling.md`), and the whole file does not. `done` is back under it after the 17/11 and 02/12 refreshes (`decisions/reattach-ceiling.md#d-ceiling-crept-back`). Still open: each trigger check was one run (n=1). Details in `decisions/source-12-motion-and-composition.md`.

Source #13 (2026-11-22) was the owner's 60 days of UI sessions, mined for where he corrected Claude (redesigns delivered as polish, design skills only auditing, defects he found by eye after Claude had looked, generic results, slow passes), plus a survey of published design skills. It became 1.465.0: `uiux` gained a measured screen check (`scripts/check-render.mjs`), a design probe, a six-step fix-then-show pass and `uiux/app-kit/` (taste 2.1's app tools); `impeccable` moved to 4.10.0 and `taste` to 2.5.1 wholesale. Scored 17/18, then 20/20, by a retained and a fresh judge. Open, still n=1: prose hand-offs to a sibling were skipped in fresh sessions, and the command form held in one confirmation run only (22/11/2026 headless `uiux` runs; `skills/_shared/references/editing-skills-checklist.md` § Sibling hand-off by name cites it). Details in `decisions/source-13-ui-handling.md`.

Source #14 (2026-11-24) was a 20 s poster-tips video (@createwithalena): boring → change the layout, doesn't stand out → exaggerate the scale, plain → add detail, no focal point → contrast. Graded as judgement. `uiux/references/composition-moves.md` was re-indexed by the complaint a user makes, with two new moves; `taste`, `uiux`'s critique and `done`'s design review point at it. Shipped 1.468.0 (score loop 18 to 20 of 20) and 1.468.2. 1.468.3 to 1.468.17: `taste` bends for a move on a section marked `data-move` (Syafiq's call), its two checkers excusing only that section's heading and subject. A 15-round score loop stopped at 19 and 18 of 20 by the owner's call; the rest was fixed unscored. Details in `decisions/source-14-symptom-moves.md`.

Source #15 (2026-11-27) was three reels (audio transcribed, frames read): a store header that hides on scroll down and returns on scroll up, a golden-ratio type scale, and ten animation hacks. Four went in as 1.487.0; the rest were already covered. `uiux` gained the shop header rule in `references/mobile-first.md` § Navigation. Its primary source is a Proof3 test on Joseph Joseph published by Mida (revenue per user +15.55%, purchases +6.27%, desktop and tablet only), and the reel showed phones, so phone use is marked inference. `emil-animate` gained a refused-submit shake, an `interpolate-size` accordion with a tested JS fallback and a theme switch without a colour flash; `emil-review-animations` checks all three, and `uiux` routes "motion nobody calls motion" to them. Score loop: 16 and 17, then retained 19 and fresh 20 of 20. A code reviewer in the same round found two defects the judges had scored as passing. Details in `decisions/source-15-reels-header-motion.md`.

Source #16 (2026-12-03) was a pasted roundup: five "Claude design plugins", five paid UI sites, twelve inspiration galleries and ten social-post frameworks. Only Hallmark (MIT) and unslop (CC BY 4.0) carried liftable method. `uiux` gained eight AI-look tells with a diff grep, and a redesign now shows a five-line direction (product, character, world, moments, signature) and waits for the user's yes (Syafiq's pick). Six curl-readable galleries went to `uiux/references/case-study-research.md`, and `taste` uses them for one non-hero move. `taste` got the speck grain recipe. `carousel-builder` now writes copy with AIDA, FAB, STAR, SCQA or PREP and seeds a starter banned-word list. Score loop stopped at its two-round cap (15 of 20). Details in `decisions/source-16-anti-slop-roundup.md`.

Source #17 (2026-12-04) was the `Belluxx/sharp-search` repo (a search and fetch MCP "that passes bot checks"), plus surveys of open-source fetchers, per-site routes (Reddit, TikTok, Shopee, Lazada and others) and paid services. Kept: its fetch ladder (browser look, then the Facebook and Slack link-preview agents), its per-hop SSRF guard and its hard-site test list. Rejected: its Docker SearXNG search, running a site's JavaScript locally and its one-run benchmark. Built as `tools/webread-mcp` (on for Syafiq only), adding a Reddit `.json` route, block-page verdicts and untrusted wrapping. Details and Syafiq's decisions in `decisions/source-17-sharp-search-web-access.md`.

Source #18 (2026-12-05) was a reel listing nine single-purpose galleries, plus animos.app. Each gallery was adopted for the part it serves (nav, hero, call to action, bold phone sites, interactions and share images, dashboards, social posts), and Refero's DESIGN.md pages became one direction source a user asks for, since its robots bar AI crawlers by name. They live in `uiux/references/case-study-research.md` § Galleries by the part, with a written note per part. animos gave three moves, built as `motion-clip`'s `showcase` beat. Score loop 18/20 from a fresh judge; then tried on GB Mart's campaign templates, where two of three findings were built. Details in `decisions/source-18-part-galleries-animos.md`.

Source #19 (2026-12-07) was a reel of inspiration sites in nine crafts (components, text animation, fonts, 3D and scroll, colours, sections, backgrounds, general, sounds). 15 new sites went into `uiux/references/case-study-research.md` § Sources by craft, which `uiux`'s research dispatch and its motion routing now point to; five were already listed, and three (Kawaii Design, Animation Dictionary, Super Visuals) had no address found. A headless Sonnet run of `uiux` on a landing-page prompt opened the section. Nothing is open (`decisions/source-19-craft-sources-reel.md`).

Source #20 (2026-12-08) was a designer's whole Instagram, @uidesignmahsa: 99 of 135 posts pulled (22 app redesigns, the rest tools, tips and personal), catalogued by eight haiku agents from images, reel frames and Whisper transcripts. Her method became a standing rule in `uiux` for every pass, admin screens included with the extras trimmed (Syafiq's call): name what is wrong, a "so you can" job per fix, the subject, its one action and the deciding figure lead. `uiux/references/redesign-recipe.md` holds a screen-and-job lookup, the seven steps with admin forms (Carbon, Atlassian, NN/g quoted), her measured sizes, the 22 examples and a worked admin example; her look is the light-only `glance-first` style for the `consumer` and `wallet` kinds. Shipped as 1.575.0 and 1.575.1; score loop fresh 20/20 in round 8, then applied to four GB Mart screens. Open: the ceiling ideas in the decision record's § Left. Details in `decisions/source-20-mahsa-redesigns.md`.

Source #22 (2026-12-09) was the first real `learn-designer` run, on Ariakit's Instagram (@ariakitjs, a React component library): 47 of 47 posts listed from signed-in Chrome, typed by caption, 12 fetched (most reels are music with the words on screen), catalogued by two haiku agents into 8 designs (2 fixes of a Claude draft, 6 concepts). It made the recipe's first merge: look and showing sections per designer, 7 desktop and admin blocks, a "Details a first pass misses" table (their fixing-Claude series), and four "Choose by scenario" lines where the designers disagree (tab overflow, where a delete lives, radius, active item). Fresh judges 17, 15, 18/20; a headless `uiux` run on a test admin page read the recipe's first 70 lines only, yet switched to Ariakit's scrolling tabs "because open records can keep growing", so the checklist got a pointer near the top. Shipped as 1.578.0; 1.578.1 then listed the six details above the steps table and, through a `refresh-instructions` pass, split the 28 example blocks into `uiux/references/redesign-examples.md` (recipe 58 KB to 26 KB, examples file 34 KB), checked by a four-task reader walk (all pass). Open: 35 posts typed from captions alone, among them component reels that may hold screens.

Source #23 (2026-12-10) was Adrien Ninet's Instagram (@adrien.ninet) through `learn-designer`: 502 of 502 posts listed, 0 redesigns of a real product (415 tool posts), 27 fetched, 18 design posts in 15 blocks. Syafiq chose to include all of them, landing pages too ("ya all 15, run refresh instruction later then /done"; the count was 15 posts when asked). Most screens were built by AI tools, so they are marked weaker evidence and never outvote another designer. The recipe set became four files (`redesign-recipe.md`, `redesign-examples.md`, `redesign-examples-adrien.md`, `redesign-sources.md`). Fresh judges 14, 16, 18/20. The first headless run read the recipe and opened no example block, so the recipe now asks for the opened block to be named in the plan; the second run opened both of Adrien's dashboard blocks but still did not name them. Lesson for the next feed: an AI-tool creator costs the full run and yields little, so judge the caption counts before fetching. Shipped in 1.578.37.

Source #24 (2026-12-11) was @ale.uiux on Instagram, run as `learn-designer` and `learn-feed` in one command: 300 of 301 posts listed, 61 design posts fetched (the over-50 question was asked), 58 usable, 239 sorted by caption only. Syafiq's answer to that question, "Ya that's why i run 2 skills", means each skill takes its own share: design posts to the recipe, the rest to the knowledge store. The store got nothing (tool lists, tutorials, news, and the store's gate skips UI), so 16 pattern captions went to a component shortlist in `uiux/references/redesign-examples-ale.md`. Fresh judges 14, 17, 19/20; a headless run on an orders table opened and used the data table block. Score judges had missed that three of the new moves (table header case, card edge plus shadow, motion length) contradicted `app-screens.md` and the `emil-*` rules; the `/done` product reviewer found it, so `merging.md` now checks a new move against both, and those win. A pricing-page request went to the marketing path and never reached the sign-up blocks until `marketing-pages.md` pointed at them (confirmed on a second headless run). Shipped in 1.578.53 and 1.578.54.

Source #21 (2026-12-09) was two Anthropic talks: "Prompting 101" (reached through an Instagram repost that mislabelled it as Claude Code tips; beginner material, nothing graded) and "Prompting for Agents", read whole from its captions. Ten of its eleven claims were already covered. The gap: research-agent briefs had no stop. `haiku` now briefs every research agent with a finish line, a search budget (5 simple, up to 15 hard), a gap rule and a per-result judgement, and `uiux`, `read-summary` and `update-plugin` name it in their own briefs (1.576.1 to 1.576.4). Details in `decisions/source-21-prompting-for-agents.md`.

Source #7 (2026-09-05) was a survey rather than a single document: eight published UI/UX skills and a set of primary design references, retrieved by two haiku research agents and graded per capability into a second pass on `uiux` (D-second-pass-on-uiux). Every cited URL resolved, and five of the agents' figures were still wrong: a real page about the subject carrying a different number. Key finding: URL resolved does not grade the figure: verify numbers by finding them on the page. Details in `decisions/applying-verdicts.md#D-second-pass-on-uiux`.

Source #8 (2026-09-07) was one of source #7's eight, read whole this time: the `ui-ux-pro-max` repo (its docs site is an unofficial translation and client-rendered, so unreadable by curl). Three haiku agents split the skill body, the data files and the docs. A catalog-first source graded into a procedure-first skill yields the judgements the catalog encodes: write the system down, name who a look is wrong for, mode and density keyed to the job, and none of its rows. Details in `decisions/applying-verdicts.md#D-third-pass-on-uiux`.

Sources #9 and #10 have no paragraph of their own. #9 (`superdesign`, MIT, 2026-09-15) was the fourth pass on `uiux`, from a source that is about 90% CLI mechanics for a canvas product this plugin does not use. Four judgements were adopted (read the render branch, not the import name; capture the before on a redesign; partial source yields invention; never fabricate brand identity) and the rest rejected (auth, payload budgeting, asset routing, resume state, Petite-Vue templates). No decisions file holds its verdicts; `uiux/references/ai-look-tells.md` cites the source. #10 (2026-10-08) was a whole-plugin comparables survey, whose hook-output cap finding (10,000 characters) is fixed in `../output-style-hook/current.md`; its verdicts are in `decisions/skill-survey-2026-10.md`. Two agent figures failed the on-page check and were dropped.
---

## Architecture / Data Model {#architecture}

The method is four steps, in order. Steps 1-2 are cheap; step 3 is what makes the verdict defensible.

1. **Enumerate the claims discretely.** A 9-claim article gets 9 verdicts. Prose summaries hide the claims that are already adopted and the ones that are false.
2. **Measure the corpus before judging.** Per-artifact size, density, and arrival rate, never impressions:
   ```bash
   # per-file density (bytes/line), the hot-path signal
   for f in skills/*/SKILL.md; do echo "$(echo "scale=1;$(wc -c<$f)/$(wc -l<$f)"|bc) $f"; done | sort -rn
   # emphasis dilution
   grep -rc '⚠️' --include='*.md' skills/ .claude/agents/ CLAUDE.md | awk -F: '{s+=$2} END {print s}'
   # arrival rate: the number that decides density-vs-rate arguments
   git log --since="7 days ago" --numstat --format='' -- 'skills/**/*.md' \
     | grep -E '^[0-9]+\s+[0-9]+' | awk '{a+=$1; d+=$2} END {printf "added %d removed %d net %+d\n", a, d, a-d}'
   ```
   **Ranking files by that net figure needs the disqualify-in-window-creations step D61 added** (`audit-instructions` Step 1, before that skill's 2026-08-01 removal): a new file's whole length otherwise counts as growth and ranks it first. Any future re-run of this measurement needs the same guard reimplemented.
3. **Grade each claim against a local ADR or a command: not against plausibility.** Four verdicts: **adopt**, **already adopted**, **reject** (name the ADR or decision that refutes it), **unverified** (the claim is about a tool; run it).
4. **Record the verdicts.** A rejected claim returns in six months wearing new words; the verdict table is what stops it being re-litigated from scratch.

---

## Files {#files}

Key files where evaluation outcomes landed: `doc-condensation/decisions/structural-mechanics.md` (D54), `update-plugin` and `done` (Gates B/L), `uiux/` for adopted source claims (v1.240.0, v1.242.0).

---

## Task Status {#task-status}

| Item | Status |
|------|--------|
| Grading method and record of sources #1 to #21 | Recorded; open follow-ups are under Next Steps |

---

## Key Technical Decisions {#decisions}

Which file holds which decision (split by topic on 2026-10-10; each decision lives in exactly one file):

| File | Holds |
|------|-------|
| `decisions/grading-method.md` | How to reach a verdict: D55, D56, D59 |
| `decisions/applying-verdicts.md` | How to act on a verdict: D-fork-the-gap-not-the-source, D-verdict-records-lever, D61, D-consumer-22-graded, D-source-6-harness-drift, D-paths-glob-readopted-from-the-docs-that-were-already-rejected, D-second-pass-on-uiux, D-third-pass-on-uiux |
| `decisions/reattach-ceiling.md` | The 5,000-token re-attach ceiling: D-ceiling-found-not-yet-cleared, D-pointers-are-suggestions, D-reorder-beats-extract, D-ceiling-pass-two, D-ceiling-cleared, D-ceiling-crept-back (17/11/2026: `done`, `ship` back under) |
| `decisions/agent-and-edit-traps.md` | Traps in trusting a check, an agent or a scripted edit: D-agent-broke-its-own-pointer-check, D-scripted-anchor-matched-the-wrong-occurrence, D-a-model-that-declines-a-rule-reports-it-as-absent |
| `decisions/house-style-ownership.md` | Whose CLAUDE.md shape the skills enforce: D-rewrite-skills-branch-on-file-ownership, D-house-style-applies-everywhere |
| `decisions/skill-survey-2026-10.md` | Source #10, a whole-plugin comparables survey: the hook-cap finding, verified figures, borrowable candidates |
| `decisions/source-20-mahsa-redesigns.md` | Source #20, a designer's whole Instagram made `uiux`'s standing redesign recipe: the decisions table, the 10-criterion rubric, score log rounds 1 to 8, and § Left (the unbuilt ceiling ideas) |
| `decisions/source-21-prompting-for-agents.md` | Source #21, Anthropic's "Prompting for Agents" talk graded claim by claim: the research-agent stop rule it added to `haiku`, and its checks |
| `decisions/source-15-reels-header-motion.md` | Source #15, three design reels: the per-tip verdicts, the shop header rule and three `emil-animate` recipes, the score loop and the code reviewer's catches |
| `decisions/source-14-symptom-moves.md` | Source #14, a poster-tips video: `composition-moves.md` re-indexed by the user's complaint, the `data-move` bend in `taste`, the 15-round score loop |
| `decisions/source-16-anti-slop-roundup.md` | Source #16, Hallmark, unslop, inspiration galleries and social frameworks: per-item verdicts, where each landed in `uiux`, `taste` and `carousel-builder`, the score loop and headless checks |
| `decisions/source-19-craft-sources-reel.md` | Source #19, a reel's inspiration sites by craft: per-site verdicts with the address checks, the three not found, where they landed in `uiux` |
| `decisions/source-18-part-galleries-animos.md` | Source #18, nine single-purpose galleries and animos.app: per-site verdicts with access and robots facts, where each landed, the checks, and the GB Mart trial |
| `decisions/source-17-sharp-search-web-access.md` | Source #17, sharp-search graded part by part, the per-site disguise matrix measured on this Mac, the open-source, per-site and paid-service surveys, the steering options, and Syafiq's decisions behind `tools/webread-mcp` |
| `decisions/source-13-ui-handling.md` | Source #13, the owner's UI sessions and a 2026-11 design-skill survey: the five failure patterns with quotes, why each mechanism (check-render, design probe, fix-then-show, full re-vendors, app-kit), the frozen 20-check rubric and its two rounds |
| `decisions/source-12-motion-and-composition.md` | Source #12, Emil Kowalski's skills (eight vendored as `emil-*`, MIT) and a three-tips video: why they are copied whole and reached through `uiux` and `done`, the frozen score-loop rubric and its rounds (17 then 20 of 20) |
| `decisions/source-11-design-skills.md` | Source #11, `impeccable` and `taste-skill`: the `uiux` 1.373.0 adoption and its rejections, the whole vendoring and its routing table (superseded), and the 2026-11-15 merge into `uiux` as modules |

---

## Critical Gotchas {#gotchas}

### Grading a claim {#grading-a-claim}

| Symptom | Cause | Fix |
|---------|-------|-----|
| Advice sounds obviously right and contradicts a local ADR | The advice assumes different system dynamics (edit frequency, who controls the artifact, what an arriving rule costs) | Name the assumed dynamics and compare to yours before weighing merits. A centrally-controlled prompt edited quarterly ≠ an incident-driven accumulator at 22 commits/week |
| A duplication count looks damning (`N files share this shape`) | A shared *format* counts identically to a duplicated *rule* | Open three of the N. Distinct content = not duplication, no cut available |
| A verdict has no command or ADR behind it | It is an impression wearing a verdict's clothes | Downgrade to "unverified" and go run the thing, or cite the ADR |
| A tool's report lists a finding as already-decided (a `Verdict` column, a **Remove** row) | Generated output arrives shaped as a to-do list, which reads as more settled than prose making the same claim | Grade it with the same four verdicts anyway. The formatting is not evidence |
| A report's flag contradicts a fix you know shipped | Its numbers are a snapshot of run time; a flag on a since-fixed file inverts rather than softens | Re-measure before acting. A stale metric arrives looking rigorous, which is worse than none |
| A report names paths that return nothing | It ran in a different project: `/doctor` audits the tree it was invoked in | Check provenance before treating any named path as actionable |
| A grading agent's finding cites a line number and reads as settled | Its line numbers are usually right even when its claim is wrong: that is what makes it convincing | Re-read the cited lines yourself before acting. Record disproved findings; a wrong finding costs more than a missing one |
| An agent proposes extracting a "cold path" to `references/` | A section read on every invocation (mode selection, a routing table) is hot path | Ask which invocations skip it. If none, extraction is D50's treadmill |
| A report's row looks like another project's, so you dismiss it | Provenance and staleness are different tests: an MCP server configured at **user scope** (`~/.claude.json` `.mcpServers`) is live in every project, and a missing `.mcp.json` proves nothing | Enumerate every config scope, then re-measure. Being right for the wrong reason teaches the wrong rule |
| A measurement's top-ranked file is one created inside the window | Its whole length counts as "added", so a brand-new file outranks every real grower and crowds out the signal | Disqualify in-window creations (`git log --diff-filter=A`) before ranking. **Tell: the reported growth equals the file's total length** (D61) |
| An instruction names a path under `tasks/` that resolves on this checkout | `tasks/` is not shipped to installs, and installs are version-scoped: no literal path reaches it, so the step is unfollowable exactly where it was written for | State the step as source-checkout-only, or route the write through the skill owning the ownership gate: D61 |
| A skill is over the re-attach ceiling by a bytes/4 estimate | The estimator over-reports this corpus by about 12% (more on denser files), in one direction, so every error presents as a breach to fix. Five skills were flagged on 2026-09-11, three of them not breaches | Count with a tokenizer, never bytes/4 (count command in `skills/update-plugin/references/harness-constraints.md`). Last full count 2026-09-12: all 38 skills under 5,000, largest `haiku` 4,837, `agent-setup` 4,655 (so not "marginally over", as once recorded), `unhobble-instructions` 4,566; it really did reach 5,119 (119 over) before a reorder pass, and no check reports a re-crossing |
| A condensing pass deletes a rule as "stated elsewhere" | The other copy was deduped in the same pass, so the rule survives in no file (2026-09-11) | Grep the whole tree for the practice in its own vocabulary before deleting |
| A plugin named as a step's prerequisite in a shipped skill | That plugin is a dependency colleagues may not have, not a citation (issue #28, caught by a reviewer, 2026-09-15). D-fork-the-gap-not-the-source had turned this down on 2026-08-11 on the same ground: colleagues install syafiqkit without the plugin | Name the outcome the step needs, not the plugin. The restraint check became self-sufficient prose inline and the plugin a named-where-installed resource, with no `## Dependencies` row |

### Measuring before judging {#measuring}

Step 2's corpus measurement is where a verdict is won or lost, and its traps (a ratio that *rises* after a successful extraction · a stale size projection · line count reading healthy on long table rows) are owned by `../doc-condensation/current.md`: D50 and D54. Read them there before running the commands above; they are density decisions this doc consumes, not grading decisions it owns.

### Quick gotcha list {#quick-gotchas}

**Gotchas that will trip you**:
- **Generic advice describes a different SYSTEM, not just a different opinion**: match the advice's assumed dynamics against yours before weighing its merits, see D55
- **A vendor's claim about its own tooling still needs running, and two tools can share a name**: `claude doctor` (CLI) ≠ `/doctor` (in-session); one is installation health, the other a 10-check audit, see the Bugs Fixed row
- **A report's numbers are a snapshot of when it ran: re-measure before acting; 3 of 3 live-state flags failed**: the one marked **Remove** would have disabled a server used 3 days earlier, see D56
- **A report generated in ANOTHER project names paths that do not exist here, but provenance is not staleness**: a user-scope MCP server reads as another project's row while being live in every project; run both checks, see D56
- **A raw duplication count is not duplication**: 13 files shared a table *format*, not a rule; opening three settled it, see D55
- **An agent's finding is a hypothesis whose line numbers are usually right even when the claim is wrong**: that is what makes it convincing; 3 of this corpus's findings died on re-reading the cited lines, see D59
- **A "cold path to extract" that every invocation reads is hot path**: the commonest way a density pass becomes D50's treadmill, see D59
- **A mechanism fact expires silently; it is never refuted**: advice graded in July stays graded, a harness fact read in August can be false by October with nothing to signal it, so each one carries its source page and read date (D-source-6-harness-drift)
- **A pointer defers a rule and never delivers one: there is no loader**: a `📖` is a suggestion the reading model may decline, so extraction trades certainty for probability; name the trigger and use `${CLAUDE_SKILL_DIR}` for an absolute path (D-pointers-are-suggestions)
- **What falls past a skill's 5,000-token cut matters more than how far over it is**: reordering is strictly better than extraction, since content moved above the boundary is certain to survive (D-reorder-beats-extract)
- **A check that can never pass is as broken as one that can never fail, and reads as a crisis**: 38 of 127 pointers reported broken when two were; the failure rate itself was the tell (D-agent-broke-its-own-pointer-check)
- **The plugin's own ADRs outrank an external claim when they disagree, because they were measured here**: D23→D50 already ran the article's headline experiment, see ../doc-condensation/current.md
- **A source that is a working artifact gets a build decision per capability, not one verdict**: depend / adapt / build can all be right for different parts of the same plugin, see D-fork-the-gap-not-the-source
- **An official plugin's DEFAULT can be inverted for your use even when its content is good**: greenfield "invent a palette" applied to an existing app produces the inconsistency it exists to prevent; a wrapper inherits that no matter how the trigger is worded
- **A research agent's figure is graded by finding the number on the page, never by finding the page**: every URL resolved and five figures were still wrong, two attributed to a page carrying a different number, see D-second-pass-on-uiux
- **A figure found on the page can still be the row's counter-example**: an agent reported "150–300ms (guideline 8)" from a row whose Don't column says not to present that range as a requirement; read the column, not just the cell, see D-third-pass-on-uiux
- **A catalog source is graded for the judgements its rows encode, never for the rows**: a category-to-look table is the stock-look machinery a judgement skill exists to interrupt, see D-third-pass-on-uiux
- **A growth ranking counts a file created in the window as having grown by its whole length**: the top-ranked entry is then an artifact that hides the real grower, see D61
- **An instruction naming a path under `tasks/` is unfollowable off this checkout: `tasks/` is not shipped and installs are version-scoped**: there is no absolute path that fixes it, see D61

---

## Bugs Fixed {#bugs-fixed}

| ID | Severity | Issue | Fix |
|----|----------|-------|-----|
| B1 | - | Article credits `claude doctor` with rightsizing skills/CLAUDE.md "matching the 80% reduction". Root cause: the installed v2.1.220 CLI reports **installation health only**: version, platform, install method, search binary, auto-update status. No skill inspection, no CLAUDE.md analysis | Ran it before relying on it. Nothing in the plan was allowed to depend on it. A vendor's claim about its own tooling is still a claim |
| B2 | - | This doc's own prior wording read as "doctor does nothing," which would have discouraged running the useful one. Root cause: **Two different tools share the name.** `claude doctor` (CLI) is the installation check above; in-session **`/doctor` is a 10-check audit**: memory files, plugins, MCP usage, hooks, context weight, version, denied commands | Distinguish them wherever either is named. `/doctor` is worth running; its *findings* still need local re-measurement before they count as verdicts: D56 |

---

## Last Session (2026-12-11) {#last-session}

- Source #24 graded and merged (Sources graded).

## Next Steps {#next-steps}

### Deferred from source #24
- [ ] Asked for 11/12/2026 ("i forgot to run refresh before done include the 2 errors to and ship"), in this order:
  1. `refresh-instructions` on what source #24 touched: `skills/uiux/references/redesign-{recipe,examples-ale,sources}.md`, `skills/learn-designer/SKILL.md` and this doc.
  2. Fix the `doc_contract.py tasks/plugin-maintenance` errors. The "2" came from a cut-off check reported as `agent-architecture` and `doc-condensation` only; errors are in 9 files across 8 folders (also `doc-to-md`, `headless-watch`, `madr-structure`, `output-style-hook`, `project-docs`, `setup-tools`).
  3. `/ship`, with the release note covering everything since the last one posted to the colleagues' group.

### Reply owed
- [ ] Their sequencing call (build companion dirs first, as the prerequisite unblocking 5 of 6 routing verdicts) is sound and unanswered. Reply to them (grading of their findings: `decisions/applying-verdicts.md#D-consumer-22-graded`). Draft: "Your pick was right: create `.claude-companions/` first, then run `condense-claude-md` on each of your three CLAUDE.md files, which moves sections into companions. Of your 14 findings on the plugin itself, 10 were already handled by later releases, two we kept on purpose, and two were real and are now fixed (`hobby-review`'s gate count, `brainstorming`'s over-broad trigger). Update the plugin to 1.437.1 or later to pick those up." 1.437.1 has shipped, so it can go now.

### Checks to run
- [ ] `learn-designer`'s installed-copy handling is untested (`decisions/source-20-mahsa-redesigns.md#learn-designer`); the over-50 question was exercised by source #24. Test it headless from a throwaway copy (`rsync` the checkout to `/tmp`, `--plugin-dir` there), since the run edits the recipe.
- [ ] Ariakit's 35 caption-typed posts (tabs in detail, checkbox and checkbox-card recipes, text field, breadcrumbs, tooltips) were never opened; a follow-up `learn-designer` run on those codes may add screens to the recipe.
- [ ] The research-agent rule holds on one test prompt only (n=1 per version, a pricing comparison). Worth one more headless run on a different research shape (a `/uiux` case study) before calling it settled; `haiku/SKILL.md` sits at 4,997 of 5,000 tokens, so the next rule there needs a trim first (`decisions/source-21-prompting-for-agents.md#checks`).

### Unbuilt ideas
- [ ] Offered, not built: turn `ai-look-tells.md`'s grep into a script `uiux` runs, and add carousel structure checks (slide 1 a hook, last slide an action).
- [ ] The ceiling ideas (wireframes, a "pick in 30 seconds" opener, missing block sizes, a second admin example) and the 36 uncatalogued posts are unbuilt: `decisions/source-20-mahsa-redesigns.md#left`. `uiux/SKILL.md` sat at 4,972 tokens when it shipped, so the next rule added there needs a condense first.

### Open calls
- [ ] Decide whether the re-attach ceiling wants a recurring measurement rather than periodic clearing passes. `D-ceiling-cleared` held for three weeks before five skills drifted back over, and the re-crossing was found by accident while answering an unrelated question. The measurement is one command over `skills/*/SKILL.md`; the open question is where it should live so that it runs without someone thinking to ask. Four skills re-crossed on 2026-09-29; the current state is `../doc-condensation/current.md` blocker 5.
- [ ] Open, from issue #28: the "four or more" tell shipped as "several" because house style bans mechanical thresholds, and the product reviewer's objection is unresolved. The count forced an enumeration step, and every other check in that section is phrased as an act to perform, while the end-state wording of the theme tell no longer forces. Settle it on the next pass over that tell.

### Deferred / accepted
- [ ] Ceiling idea from round 2, not chosen 09/12 (Syafiq kept "send to the plugin repo"): a project-local recipe `uiux` reads, so a colleague's run changes their `uiux` at once.
- [ ] `/doctor`'s "can also fix issues" half is still untested: this run was read-only and nothing was applied from it. Accepted: it is user-run, and no verdict here depends on its fix mode.

### Doc health and closed items
- [x] ~~taste has no direction stop~~: done 03/12/2026 (1.515.3, Syafiq's call): `taste` step 1 stops for the five direction lines on a complaint about an existing page; a fresh build runs through (`taste/SOURCE.md`).
- The superseded ownership-branch decision (D-rewrite-skills-branch-on-file-ownership, `decisions/house-style-ownership.md`) is not yet collapsed into its successor; the 2026-10-10 split moved it unchanged.
- [x] ~~Overview count and "Sources graded so far" stop~~ (ticked 2026-12-09): stale; the Overview names no count, and Sources graded runs through #20.
- [x] ~~Three decisions files lacked a `Gotchas` line and the Key Technical Decisions wrapper~~ (ticked 2026-12-09): stale; all three now have both.
