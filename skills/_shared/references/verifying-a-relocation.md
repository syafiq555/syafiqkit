# Verifying a Relocation

Referenced by skills whose passes MOVE content out of a file rather than only rewriting it in place (`unhobble-instructions`, `condense-claude-md`, `condense-task-doc`, and `haiku` when it dispatches any of them). Read it once the split has landed and before reporting the pass clean.

**A relocation's correctness is a property of its pointers, not its prose.** Every check that reads the rewritten file — did bytes move, did meaning survive, do the facts still appear — is answering a question about the inside of a file whose defects are now outside it. The pass moved content; what broke is whatever used to reach that content. A file can read perfectly as one document, preserve every fact, and still have severed every route into itself.

Each shape below survives a full read of the resulting file. The last, a walk of real reader tasks, is the only one that finds a pointer worded for a different moment.

## Inbound links resolve from the citing file, not from where you are reading

A link written `](../be-gotchas.md#anchor)` when both files sit in the same directory resolves one level too high and 404s. The reverse — a pointer left at sibling depth after its target moved down a level — fails identically. Neither errors at authoring time, both look correct in review, and the reader who follows one lands on nothing.

Resolve every inbound link by walking its `../` count from the **citing file's own directory**, not by eye and not from the repo root. `(cd <citing-dir> && ls <path-as-written>)` is the only check that fails when the depth is wrong. Do this for links *into* the moved content as well as the ones the pass wrote — a split changes the depth of both halves, and the ones the pass didn't touch are the ones nobody thinks to check. Paths *inside* the moved text re-base too, including backticked ones that are not links: `references/copy.md` written in a SKILL.md names a file that, from inside `references/`, is just `copy.md` (measured 06/11/2026, ten such paths moved into a skill's `references/run.md` unchanged, caught only at review).

## A pointer that resolves to a different file, and descriptions that still credit the source

The depth check above catches a path that resolves to nothing. It passes a path that resolves to the wrong thing: a split that lands `app/e2e/CLAUDE.md` beside a repo-root `e2e/CLAUDE.md` belonging to another project, cited as a bare `e2e/CLAUDE.md`, is correct from the citing file's folder and wrong for every reader who resolves from the root, which is how agents and most skills read a path. Before writing a pointer to a new file, `find` the repo for its basename; where another file shares it, cite the new one by its full repo path and say which the other is.

The second miss is prose that describes the source's contents rather than linking to them: an agent definition's routing table ("read `app/CLAUDE.md` for the guardrails, the E2E suite, app gotchas"), a pruner's list of files it checks, a root CLAUDE.md's commands row. None is a link, so no pointer check sees it, and each now sends readers to a file that only points onward, while the new file sits in no list that maintains it. After any split, grep the repo (agent and skill definitions included) for the source's path and read each hit's claim about what it holds (measured 17/11/2026: five agent routing tables still credited a split CLAUDE.md with its E2E rules, and the pruner never listed the new file; found only by a review after the commit).

## A documented glob keeps matching after it stops covering

The costlier shape, because it never returns empty. A `CLAUDE.md` documenting `grep .claude/companions/*-gotchas.md` still matches after a split produces `fe-gotchas-api-build.md`, `fe-gotchas-forms.md` and six siblings — it matched 2 of 8 files and reported nonzero, so the instruction kept looking correct while missing ~85% of the content it existed to find. The instruction was the safeguard; the split disabled it and nothing announced that.

Re-run every documented glob, path pattern or `grep` instruction the moved content is subject to, and compare the **match count** before and after — a nonzero result is not evidence of the same result. Patterns live in prose in other files, so they don't appear in the pass's diff: grep for the moved files' old and new naming stems across `CLAUDE.md`, companions and skill bodies to find which instructions were keyed to the old shape.

## A destination nothing ever pointed at

The two shapes above are routes a pass BROKE, so a before/after comparison finds them. This one is a route the pass never created — the file was written, the content is correct, and no parent ever cited it. There is no regression to detect: it reads as a finished split from inside, and the only symptom is silence.

It survives because both halves of the usual check pass. The content is present (a `grep -c` for the moved rows succeeds), and every pointer that exists resolves (nothing dangles, because nothing points). What's missing can only be found by asking the inverse question — not "does each pointer have a file" but **"does each file have a pointer"** — and that question is never prompted by anything in the diff.

Enumerate the destination directory and check each file for at least one inbound citation from outside itself, rather than walking the pointers you wrote and confirming their targets. The check is cheap:

```bash
for f in <dest-dir>/*.md; do
  n=$(grep -rl "$(basename "$f")" . --include="*.md" | grep -v "^$f$" | wc -l)
  [ "$n" -eq 0 ] && echo "ORPHAN: $f"
done
```

Run it across the whole destination directory, not just the files this pass wrote. An orphan is usually **an earlier split that half-landed** — someone extracted the content and never wired the pointer, and it has been invisible ever since precisely because an unreferenced file is also an unread one. Finding a stranger's orphan beside your own new files is the common case, and adopting it into the index you're building is nearly free at that moment and expensive to notice later.

This is distinct from a corrupted pattern matching a substring (`{{#anchor}}` satisfying a search for `{#anchor}`), which `../../unhobble-instructions/references/verifying.md` covers under "Corrupted delimiters hide in substring matches." Here the pattern is intact and still correct as written — the filenames moved out from under it. It is also distinct from that file's "Deletion disguised as routing", where a pointer resolves to a destination that doesn't hold the claimed facts: there the link works and the content is missing; here the content is present and the route to it is gone.

## A destination that resolves but ignores where the project keeps companions

Every check above asks whether the route works. A pass can satisfy all of them and still put the file in the wrong place: the agent writes the companion as a sibling of the file it split (`app/CLAUDE-marketplace.md`) while the project's other six companions live together in a dedicated directory, and the pointer it writes resolves correctly, so nothing fails. The defect is invisible to route-checking by construction — it *is* a working route — and it surfaces later as a companion nobody finds because it isn't where companions are, or as a near-duplicate of one that already existed under a similar name.

**Check:** before accepting a relocation, list the project's existing companions and confirm the new file joined them — same directory, same filename convention. `ls` the directory the incumbent pointers name, rather than reading only the pointer the pass wrote. Where a near-name already exists there, diff the two for overlap before keeping both, and make the new file's header say which sibling covers what so the next reader can tell them apart. Measured 2026-09-03: an `unhobble-instructions` pass on `app/CLAUDE.md` wrote `app/CLAUDE-app-marketplace-sync.md` as a sibling while that same file cited four companions in `.claude-companions/shared/`, one of them already called `CLAUDE-marketplace-sync.md`. **Tell: you verified a companion by following the pointer the pass wrote, and never looked at where the file's other companions live.**

## A relocation that never happened

Every shape above assumes the write landed and something else broke. The cheaper failure is that it didn't: the dispatched agent's report claims a companion was created, or an anchor was added to an existing one, and neither is true — no dangling pointer to trip a check, because the check that would trip is "does this destination exist at all," which nothing prompts unless the destination is a NEW path the report just introduced. A pointer to an existing, unrelated file resolves fine; only the specific anchor or the specific new file is missing, and a shallow `ls` on the directory can pass if the report named a file that happens to share a directory with real ones.

Measured 2026-09-20/21 on the same `haiku` dispatch, twice: a report claimed an anchor (`#{binding-gotchas}`) was added to an existing companion — the companion existed, the anchor didn't. A second, larger report on a later pass claimed a new file (`prod-procedures.md`, given a specific byte size and content description in the report's own table) had absorbed several paragraphs of extracted content — the file did not exist anywhere on disk, and the citing file's two pointers to it were dangling. Both were caught only because the orchestrator re-ran the exact checks below against the report's specific claims, not because anything about the resulting file read as broken — it read as a normal, successful condense either way.

**Check:** for every claim in the report naming a NEW file or a NEW anchor in an existing one, verify it directly — `ls` the exact path the report gives, `grep -c "{#anchor}"` for the exact anchor it claims to have written. Don't substitute a directory listing or a "companions exist" sanity check; the report's specific claim is what needs confirming, and a plausible-sounding byte count or content description in the report is not evidence, it's part of the same unverified claim. This is the one relocation check that has to run against the report's own words rather than against the file being rewritten, because the file being rewritten will look identical whether the destination exists or not — only its outbound pointer says otherwise, and only if you resolve it.

## A live pointer dropped from a file that was rewritten, to a destination that wasn't

The three shapes above all involve content that moved. This one doesn't — a rewrite condenses or restructures the *citing* file, and one of its outbound pointers to an untouched sibling simply isn't in the output, with nothing in the diff calling it a deletion because the destination file itself is unchanged and still correct. A CLAUDE.md carrying four `📖 companion.md` pointers went through an unhobble pass that consolidated the surrounding prose and came out with one — the other three companions were never opened, never edited, and still held real, undiminished content, but nothing in the rewritten file reached them anymore. The pass's own report can say "no content deleted" truthfully by its own accounting (it never touched those bytes) while still stranding them.

The identifier-sweep and anchor checks upstream in this pass's own verification don't catch it: an anchor embedded inline in prose (`{#foo}`) is exactly what gets folded away when prose is compressed into a merged paragraph, so a dropped pointer usually travels together with a dropped anchor and neither raises the alarm on its own — the anchor check reports "gone" for a reason that reads as acceptable (the rule moved into unnamed prose) and misses that a citation went with it.

**Check:** enumerate every `📖`/relative-link pointer in the file BEFORE the rewrite, and confirm each one — or a clear successor — is still reachable from the file AFTER. Don't check the reverse (does every current pointer resolve); check that the *count and set* of distinct destinations survived, the same way the section above checks a destination directory for orphans rather than trusting the pointers actually written.

## A rule moved into a step that only runs in a narrower case

A table folded into prose, or a row moved to "the step it belongs to", can land its sentence intact inside a condition that never holds in the case the row existed for. Every count gate passes, because the row is accounted for and its words are present. Measured 17/11/2026: a restructure of `ship` folded its Edge Cases row "Sub-repo already pushed but root not: push only unpushed repos" into Step 1, after the sentence "If all are clean, check for unpushed commits". The row covers a clean sub-repo next to a dirty root, so it now only fired once nothing was dirty. A `/done` product reviewer caught it.

**Check:** for each relocated row or rule, read the sentence that now comes before it and name the case the original covered. If the new setting's condition excludes that case, the rule is lost even though its words survived. **Tell: you confirmed a folded table row by finding its words at the destination, without reading the condition they now sit under.**

## Every pointer resolves and no reader's question reaches the rule {#reader-task-walk}

Every check above asks about routes: does each pointer land, does each file have one. A split can pass all of them and still fail the reader, because a pointer fires only when its wording names the moment the reader is in. Measured 08/12/2026: a refresh split `hooks/CLAUDE.md` and passed every pass check and pointer sweep; `/done`'s product reviewer then walked tasks such as "the pane is blank in Desktop" and found five places the set failed when needed. A blank Desktop pane had a debugging step for the terminal only, and the silent refusals that cause it sat in the companion behind a pointer worded "before drawing", not "debugging"; a test that times out by construction read as machine load; a rule shared with the root `CLAUDE.md` was stated there only; two citations resolved from one folder and not from the repo root; a sibling doc had no step at all for "add a new upload flag".

**Check: after the last write that moves text between files, walk 3 to 5 real reader tasks through the final set before reporting.**

1. **Pick tasks a reader brings, not tasks the new headings suggest.** Headings were written by the pass, so tasks taken from them walk the routes the pass built. Draw at least one from each kind that applies: a symptom in a user's words ("X is blank", "Y times out"), an extension ("add a new flag", "add a new page"), a question answered without opening the folder (a push, a test run from the root), and a past incident the file records. Take the words from the file as it stood before the split (its incident lines, symptoms and "when X" phrases), since the session that ran the passes otherwise writes tasks it already knows the answer to. Write each as the reader would type it.
2. **The walker is a fresh agent, given only the task and the file that loads first** (the root `CLAUDE.md` for a CLAUDE.md set, `SKILL.md` for a skill, the `current.md` index for a task doc). The session that ran the passes knows where everything went and follows pointers a stranger would not. Its brief carries:
   - read-only: no edits, and the banned git verbs (`commit`, `push`, `stash`, `reset`, `checkout -- .`, `clean`) named; `sonnet`, since a `haiku` walker tends to follow every plausible pointer and report success, the failure the walk exists to catch;
   - the repo root as its working directory, and none of the passes' diffs, reports or snapshots;
   - a folder's `CLAUDE.md` counts as loaded only once the task would open a file in that folder (a push or a root test run opens none), and any other file only when a pointer is followed to it;
   - for every hop, the pointer's wording quoted and why it was followed or skipped; every path resolved from the citing file's folder and from the repo root, since readers use both;
   - answers only from the files it opened, never from what it knows of the repo or product;
   - a last line per task: the rule that answers it, quoted with its file, or "not reached" with the file it stopped in. The caller checks one quote per walker against its file before trusting the rest.
3. **A dead end is any of these:** the task's rule exists but no pointer on the path names that moment; a step exists for a sibling case only (terminal, not Desktop); the rule sits only behind a pointer with no inline sentence saying the reader has the problem; a rule this file shares with another (the root `CLAUDE.md`, a sibling skill) stated in only one of them, so a reader of the other misses it; a symptom whose recorded cause reads as the environment (load, network) when the doc also holds the case where it is a real defect, with nothing telling the two apart; a citation that resolves from one folder but not from the other; an extension task with no step anywhere.
4. **Fix each dead end before the report, then walk that task again with a new walker.** A fix is the inline sentence or a pointer reworded to name the moment, never a new copy of the rule beside the old one. A task still stuck after two fixes is reported as an open dead end, with its path, rather than fixed a third time by guess. The report lists each task, the path walked and the outcome, so a reader can see what was tried. **Tell: your verification of a split is a list of pointers that resolve, and no task was walked.**
