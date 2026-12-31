# Trigger Testing for Skill Creator

When a skill is written, test whether its description actually fires — a skill that never matches looks fine until a user tries to summon it.

## Test your own description

Take three or four phrasings you'd plausibly use months from now — including a vague one, and one that names the artifact but not the action — drawn from what the user has actually typed (the args of the skill they start sessions with, such as `read-summary`, rather than invented questions), and check honestly whether this description would win against the other skills' descriptions. Where it wouldn't, the fix is usually vocabulary in the description, rather than more explanation in the body. Include one phrasing that shares no word with the description: a phrase list misses it, and an intent clause ("whenever someone wants X") should still catch it.

To choose between two wordings of a description, run the same set of about 20 realistic prompts (half should fire, half near-misses that should not) three times each against both, and keep the one with the higher right-skill rate; one run per prompt is too noisy to separate them (agentskills.io/skill-creation/optimizing-descriptions uses 3 runs and a 0.5 threshold). `scripts/trigger-ab.sh` does this:

1. Cases: a tab-separated file of `id`, expected skill (bare name, or `none`), request. `references/trigger-cases-sample.tsv` holds 60 for syafiqkit's own skills; another plugin writes its own in the same shape. Add the user's own wordings from `~/.claude/history.jsonl` (its `display` field), which beat invented ones.
2. Arms: `git worktree add --detach /tmp/old HEAD` for the wording before your edit, and the working tree for after.
3. Run from the plugin checkout (the recipe needs a git checkout of the plugin you are editing, not an installed copy): `${CLAUDE_SKILL_DIR}/scripts/trigger-ab.sh --prompts cases.tsv --arm old=/tmp/old --arm new=$PWD --runs 3` (default model sonnet; pass `--model` for each tier the skill must fire on). It costs one model call per case, arm and run: the 60 samples on two arms are 360, so trim to about 20 cases for a quick check.
   A brand-new skill that scores 0 everywhere is usually the budget, not the wording: the script holds the skill list at Claude Code's default 1%, and a full list drops the descriptions of never-used skills first. Rerun with `--budget <the user's skillListingBudgetFraction>`; a pass there with a fail at 1% means people on the default reach it only by typing its name, so say that in the changelog (17/12/2026: 0 of 6 at 1%, 6 of 6 at 2%).
4. Read: it prints each case some arm missed (`old 1/3 (none)` means one right, the others reached no skill) and a total per arm. Keep the wording with the higher total, then fix the cases it still misses; a case both arms miss is the request's wording, not yours. `--plugin-dir` already replaces an installed plugin of the same name (checked 01/12/2026), and the script also switches the installed copy off as a safeguard.

**After release, count what real asks did.** `python3 -I ${CLAUDE_SKILL_DIR}/scripts/asks-reached.py --ask '<words people type>' --skill <name[,name]> --since <date>` reads your own session logs and reports how many asks reached the skill, so a recount weeks later is measured the same way. A skill called by another skill counts too, so the figure does not prove the description fired on its own.

## Test the near-miss

Name something adjacent that should route elsewhere, and confirm the description's exclusions actually send it there. A skill that fires too eagerly costs more than one that fires too rarely, because it displaces the right skill silently.

## Check for hidden overlap

The failure the above tests can't see is a sibling whose description already claims your subject in words you'd never grep for — you're searching your feature's vocabulary and it names the category. A skill about redesigning pages doesn't grep "UI/UX work", so the category name hides your overlap until a user summons both.

Open the descriptions of every skill in adjacent territory and read what they claim, rather than inferring from names or the registry table's one-line summary. What makes this worth the time is that overlap isn't symmetric in cost: where two skills prescribe *incompatible* workflows for one request — one gating all implementation behind an approval dialogue, the other building small changes directly — whichever fires decides the collaboration model, and the user experiences a spacing fix turning into an interrogation.

When you find real overlap, a clause in each description naming the boundary is the fix, and it belongs in *both* files. The new skill deferring upward is only half of it; the incumbent goes on claiming the same ground, so update its description too. Nothing checks this automatically, and a new skill's trigger is a claim about every existing trigger.

## Measuring it: `claude plugin eval`

The tests above are judgements; Claude Code ships a harness that measures them. Each case is a prompt a user would type, run in a fresh session, so it sidesteps the mid-session registration trap (name registered, description not). A `tool_used: Skill` grader reports whether the skill fired on that phrasing. Write cases for the phrasings above, including the near-miss that should route elsewhere, then adjust the `description` and re-run. The commonest first finding is the skill not being chosen on natural phrasing (code.claude.com/docs/en/plugin-evals.md, read 2026-10-08).

A hand-run fresh session (`claude -p "<phrasing>" --model <tier> --output-format stream-json --verbose`, reading the first `Skill` call, with `--plugin-dir <checkout>` so the edited copy loads rather than the installed one) works too, with two traps. **It runs on the user's default model unless `--model` names one**, often the most expensive tier, and a pass there says nothing about the tier the user's sessions and agents actually run. Name the tier the user works on (ask, or follow their stated preference) and test each tier the skill must fire on. **Plan mode can change the result:** in one measured case a build request ("redesign the site") went straight to scoping questions in plan mode and invoked the skill first outside it (2026-11-15, one Opus run on a design skill since reverted), so test outside plan mode as well, in a throwaway worktree when the request would edit files.

## Baseline eval

`claude plugin eval` runs a no-plugin baseline arm and reports the difference, which is the comparison to reach for first. Running it by hand instead, move the skill directory out before the without-skill arm — an installed skill gets discovered and used anyway, which contaminates the comparison.
