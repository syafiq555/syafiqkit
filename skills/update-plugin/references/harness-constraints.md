# How the Harness Actually Reads Skills

Read when a patch is saved but the session still behaves as before. Find the symptom: a rule disappears late in a long session (first section); a skill is never chosen on its own (second); a tool left out of `allowed-tools` still runs (third); a "check X now" step fired once and never again (fourth); or you are choosing how tightly to phrase a constraint (last).

Four harness facts decide whether a patch reaches a session. None is derivable from the file itself, and each fails silently. The last section is a shape rule for constraints, not a harness fact.

## After compaction, only the first 5,000 tokens survive

After a skill is invoked, Claude re-attaches only its first 5,000 tokens on later turns of the same session. Anything past that boundary silently stops existing while the skill still reports as invoked.

**Count tokens with a tokenizer; `bytes ÷ 4` is not a token count and on this corpus it manufactures breaches.**

```
python3 -c "import tiktoken,sys; print(len(tiktoken.get_encoding('cl100k_base').encode(open(sys.argv[1]).read())))" <file>
```

Run it without `-I`: `tiktoken` lives in the user's site-packages, which isolated mode skips, so an agent run with `python3 -I` reports "not installed" and falls back to a byte estimate (09/12/2026: three audit agents did).

The mod's `/task-docs` list shows this count for every skill (`4998/5k`; a `~` marks a fallback estimate, used when no `python3` with tiktoken is found), so a glance there replaces running it per skill. Run the command above to check one file, and always before trusting a `~` figure, which can read low as well as high.

Bytes suit prose density and before/after deltas within one file. The ceiling is stated in tokens, and converting between the two is where the wrong number enters.

Two consequences follow:

**Position matters as much as size.** A guard, mode selection, or verification step that sits at the tail vanishes exactly when a session has run long enough to need it. Place structural checks, forks, and verify steps above the boundary; reference tables and catalogs below.

**An oversized skill costs its neighbours.** Re-attached skills share a 25,000-token budget filled most-recently-invoked first. Once that budget exhausts, older skills drop *entirely*. A session invoking five skills has room for roughly one at ceiling; trimming an oversized skill restores context for every neighbour, which justifies the edit even when that skill's own tail seems expendable.

Evidence: the divisor was prescribed here until 2026-09-12. That day this corpus averaged **4.46 bytes per token** (`cl100k_base`), so the divisor over-reported by about **12%**, more on denser files (`unhobble-instructions` ran 4.70 that day and over-reported by 17%; a ratio from one file generalises badly). On 2026-12-05, across 74 `SKILL.md` files, the average had fallen to **4.27**, about a 7% over-report, so the ratio moves with the corpus and needs re-measuring. Measured across all 38 skills on 2026-09-12, **none exceeded 5,000 real tokens**, while the estimate flagged three: `haiku` at 5,566 against 4,837 real, and `agent-setup` at 5,283 against 4,655 (a task doc recorded it as "marginally over" on that basis). By 2026-09-29 five skills were genuinely over as they grew, so re-measure rather than trust a count. An inflated figure reads as a breach to fix rather than a ruler to doubt, so the response is a real extraction pass against an imaginary overage, which reports success either way. The per-file ratio varies, so the estimate errs both ways: `motion-clip` estimated 4,676 at bytes ÷ 4.46 and counted 5,300 (29/11/2026).

## The description is the complete trigger surface

The frontmatter `description:` (capped at 1,536 characters including `when_to_use`) is matched against what users say, so it is the entire routing surface. Name the user's intent, the words users actually use where distinctive, the artifacts they mention, and the edge cases that separate this skill from its neighbours. Anthropic's guidance asks for "what the Skill does and specific triggers/contexts for when to use it" (platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices) and warns that Claude tends to "undertrigger", so a description should say to use the skill whenever the user wants that outcome "even if they don't explicitly ask" for it by name (github.com/anthropics/skills, `skill-creator`). A phrase list matches only the wordings collected; an intent clause covers the rest. No source, and none of this plugin's trigger rounds, has measured one style against the other.

**All descriptions share one listing budget, and the per-skill cap is not the binding limit.** Claude Code caps the whole listing at `skillListingBudgetFraction` of the context window (default `0.01`: about 10k tokens on a 1M window, 2k on 200K). Over it, every name stays but the least-invoked skills lose their descriptions, so Claude "can still invoke those skills but is less likely to choose one on its own" (code.claude.com/docs/en/settings-reference.md#skilllistingbudgetfraction; code.claude.com/docs/en/skills.md § Skill descriptions are cut short). On 29/11/2026 the plugin's descriptions totalled 61,393 characters, and 31 proactive-table skills showed as bare names; cutting each to 350 or fewer brought it to about 20,000. Hold both: each description at most 350 characters, and the plugin's total under 22,000 (about 19,000 after the cut). Measure from the checkout root with `python3 skills/ship/scripts/skill-limits.py --total`, the one method every check uses: `/ship` prints the same line after its per-skill check, and this repo's pre-commit hook runs it on the staged files with `--staged --strict` and blocks a commit over 22,000.

`disable-model-invocation: true` removes a skill from the listing entirely (`/name` still works). Use it only for a skill nothing calls and nobody expects to fire on its own, and only on the user's request (decision record: `tasks/plugin-maintenance/skill-authoring/decisions/skill-listing-budget.md`).

The description carries routing vocabulary, and enforcement logic lives in the body. A boundary clause belongs there as the one phrase that routes a near-miss to another skill; the reasoning behind the boundary lives in the body, which is not read until after the skill has fired. Stacked negations (`Do NOT use for…`) usually did not improve triggering; they only lengthened the description, because the body's constraint already says what they enforce.

## `allowed-tools` pre-approves, never restricts

The `allowed-tools` field waives permission prompts but does not prevent tool use: every tool stays callable whether listed or absent. Only `disallowed-tools` removes a tool. An unlisted tool appears blocked but isn't.

## The body enters context once, never re-read

Invoking a skill drops its rendered text into the session as a single message that persists for the duration; Claude Code does not re-open the file on later turns. A rule meant to hold across multiple steps must read as a standing instruction: "check X before each write" carries across; "now check X" fires once and is gone after the first action.

Corollary: sharpening wording on an existing rule is worth more than adding a sibling rule, since a re-read never happens to catch what a session skimmed on the first pass.

## Match constraint shape to operation fragility

Where several approaches are valid and context decides the right one, prose stating the mechanism lets a reader handle cases the session didn't anticipate. Where an operation is fragile or has to produce identical results every time, an exact command, path, or literal value is the deliverable: dissolving it into prose destroys precision, since a paragraph has nowhere to place a port number without becoming a table again.

The failure runs both ways. Converting a mechanism to judgment produces readers who handle new cases; converting a procedure to judgment produces readers who guess and fail silently.

## A gate that runs before any skill is global CLAUDE.md, not a skill or a hook

Read when a rule must fire on a question before the first tool call, or a skill's own Reading Order keeps being skipped because no skill was invoked yet. A skill body, a task doc and a bullet deep in `CLAUDE.md` all load too late or sit too far down: on 12/12/2026 the knowledge-store grep fired for 13 of 18 headless Haiku runs from a Judging-Scope bullet and 12 of 12 once it became its own top section worded "your first tool call is...". A SessionStart hook scored as well and was dropped on the user's preference, so offer a hook only when the user asks. Write the rule as a topic-free gate that reads a growing file (the store's `Subjects:` line), so a new subject never needs another edit. Test with `claude -p --model haiku --output-format stream-json --verbose`, counting `tool_use` inputs that touch the file, on 3 gated and 2 control questions.
