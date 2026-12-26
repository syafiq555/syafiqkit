# Verifying a Relocation

Referenced by skills whose passes MOVE content out of a file rather than only rewriting it in place (`unhobble-instructions`, `condense-claude-md`, `condense-task-doc`, and `haiku` when it dispatches any of them). Read it once the split has landed, so the pass is not reported clean while its routes are still untested.

**A relocation's correctness is a property of its pointers, not its prose.** A file can read perfectly, preserve every fact, and still have severed every route into itself: each shape below survives a full read of the resulting file.

## Inbound links resolve from the citing file, not from where you are reading

A link written `](../be-gotchas.md#anchor)` when both files sit in the same directory resolves one level too high and 404s. The reverse (a pointer left at sibling depth after its target moved down a level) fails identically. Neither errors at authoring time and both look correct in review.

The finish line is every inbound link resolving when its `../` count is walked from the **citing file's own directory**. Walk it by command, since a wrong depth looks right by eye and from the repo root: `(cd <citing-dir> && ls <path-as-written>)` is the only check that fails when the depth is wrong. Links *into* the moved content count as much as the ones the pass wrote, since a split changes the depth of both halves. Paths *inside* the moved text re-base too, including backticked ones that are not links: `references/copy.md` written in a SKILL.md names a file that, from inside `references/`, is just `copy.md` (measured 06/11/2026, ten such paths moved into a skill's `references/run.md` unchanged, caught only at review).

## A pointer that resolves to a different file, and descriptions that still credit the source

The depth check above catches a path that resolves to nothing. It passes a path that resolves to the wrong thing: a split that lands `app/e2e/CLAUDE.md` beside a repo-root `e2e/CLAUDE.md` belonging to another project, cited as a bare `e2e/CLAUDE.md`, is correct from the citing file's folder and wrong for every reader who resolves from the root, which is how agents and most skills read a path. So `find` the repo for a new file's basename before you point at it: where another file shares it, cite the new one by its full repo path and say which the other is.

The second miss is prose that describes the source's contents rather than linking to them: an agent definition's routing table ("read `app/CLAUDE.md` for the guardrails, the E2E suite, app gotchas"), a pruner's list of files it checks, a root CLAUDE.md's commands row. None is a link, so no pointer check sees it, and each now sends readers to a file that only points onward, while the new file sits in no list that maintains it. What finds these after any split is a grep of the repo (agent and skill definitions included) for the source's path, so run it and read each hit's claim about what the source holds (measured 17/11/2026: five agent routing tables still credited a split CLAUDE.md with its E2E rules, and the pruner never listed the new file; found only by a review after the commit).

## A documented glob keeps matching after it stops covering

The costlier shape, because it never returns empty: a `CLAUDE.md` documenting `grep .claude/companions/*-gotchas.md` still matches after a split produces `fe-gotchas-api-build.md`, `fe-gotchas-forms.md` and six siblings — it matched 2 of 8 files and reported nonzero, so the instruction kept looking correct while missing ~85% of the content it existed to find.

A nonzero result is not evidence of the same result, so re-run each documented glob, path pattern or `grep` instruction the moved content is subject to and compare the **match count** before and after. Those patterns live in prose in other files and stay out of the pass's diff; a grep for the moved files' old and new naming stems across `CLAUDE.md`, companions and skill bodies turns up the instructions keyed to the old shape.

## A destination nothing ever pointed at

The shapes above are routes a pass BROKE, so a before/after comparison finds them. This one is a route the pass never created: the content is correct and no parent ever cited it. Both halves of the usual check pass, since the content is present (a `grep -c` for the moved rows succeeds) and every pointer that exists resolves. Only the inverse question finds it, not "does each pointer have a file" but **"does each file have a pointer"**, and nothing in the diff prompts it.

The finish line is each file in the destination directory having at least one inbound citation from outside itself, so enumerate the directory, since walking the pointers you wrote cannot reveal a file they miss:

```bash
for f in <dest-dir>/*.md; do
  n=$(grep -rl "$(basename "$f")" . --include="*.md" | grep -v "^$f$" | wc -l)
  [ "$n" -eq 0 ] && echo "ORPHAN: $f"
done
```

Running it across the whole destination directory covers the files earlier passes wrote as well as this pass's. An orphan is usually **an earlier split that half-landed** (content extracted, pointer never wired). A stranger's orphan beside your own new files is the common case: adopt it into the index you're building, which is nearly free then and expensive to notice later.

This is distinct from a corrupted pattern matching a substring (`{{#anchor}}` satisfying a search for `{#anchor}`), which `../../unhobble-instructions/references/verifying.md` covers under "Corrupted delimiters hide in substring matches." Here the pattern is intact and still correct as written — the filenames moved out from under it. It is also distinct from that file's "Deletion disguised as routing", where a pointer resolves to a destination that doesn't hold the claimed facts: there the link works and the content is missing; here the content is present and the route to it is gone.

## A destination that resolves but ignores where the project keeps companions

A pass can satisfy every check above and still put the file in the wrong place: the agent writes the companion as a sibling of the file it split (`app/CLAUDE-marketplace.md`) while the project's other six companions live together in a dedicated directory. The pointer resolves, so nothing fails, and it surfaces later as a companion nobody finds, or as a near-duplicate of one that already existed under a similar name.

**Check:** a relocation is ready to accept when the new file has joined the project's existing companions — same directory, same filename convention. `ls` the directory the incumbent pointers name, since the pointer the pass wrote shows only its own choice. A near-name already there is a reason to diff the two for overlap before keeping both, and to have the new file's header say which sibling covers what so the next reader can tell them apart. Measured 2026-09-03: an `unhobble-instructions` pass on `app/CLAUDE.md` wrote `app/CLAUDE-app-marketplace-sync.md` as a sibling while that same file cited four companions in `.claude-companions/shared/`, one of them already called `CLAUDE-marketplace-sync.md`.

## A relocation that never happened

Every shape above assumes the write landed. The cheaper failure is that it didn't: the dispatched agent's report claims a companion was created, or an anchor was added to an existing one, and neither is true. Nothing prompts the question "does this destination exist at all": a pointer to an existing file resolves with the anchor missing, and a shallow `ls` can pass with the new file missing.

Measured 2026-09-20/21 on the same `haiku` dispatch, twice: a report claimed an anchor (`#{binding-gotchas}`) was added to an existing companion — the companion existed, the anchor didn't. A second, larger report on a later pass claimed a new file (`prod-procedures.md`, given a specific byte size and content description in the report's own table) had absorbed several paragraphs of extracted content — the file did not exist anywhere on disk, and the citing file's two pointers to it were dangling. Both were caught only because the orchestrator re-ran the exact checks below against the report's claims; the resulting file read as a successful condense either way.

**Check:** each NEW file, or NEW anchor in an existing one, that the report names is a claim to test yourself — `ls` the exact path the report gives, `grep -c "{#anchor}"` for the exact anchor it claims to have written. A plausible byte count or content description in the report is part of the same unverified claim, not evidence. This is the one relocation check that runs against the report's own words, since the rewritten file looks identical whether the destination exists or not.

## A live pointer dropped from a file that was rewritten, to a destination that wasn't

Here nothing moved: a rewrite condenses or restructures the *citing* file and one of its outbound pointers to an untouched sibling is not in the output, with the destination unchanged and still correct. A CLAUDE.md carrying four `📖 companion.md` pointers went through an unhobble pass that consolidated the surrounding prose and came out with one — the other three companions were never opened, never edited, and still held real, undiminished content, but nothing in the rewritten file reached them anymore. The pass's own report can say "no content deleted" truthfully by its own accounting (it never touched those bytes) while still stranding them.

The identifier-sweep and anchor checks don't catch it: an inline anchor (`{#foo}`) gets folded away when prose is compressed, so a dropped pointer usually travels with a dropped anchor, and the anchor check reports "gone" for a reason that reads as acceptable (the rule moved into unnamed prose).

**Check:** the *count and set* of distinct destinations should survive the rewrite, so list every `📖`/relative-link pointer in the file BEFORE it and confirm each one — or a clear successor — is still reachable from the file AFTER. Confirming that the pointers actually written resolve cannot show one that went missing, the same gap the orphan check ("A destination nothing ever pointed at") closes for a destination directory.

## A rule moved into a step that only runs in a narrower case

A table folded into prose, or a row moved to "the step it belongs to", can land its sentence intact inside a condition that never holds in the case the row existed for, and every count gate passes. Measured 17/11/2026: a restructure of `ship` folded its Edge Cases row "Sub-repo already pushed but root not: push only unpushed repos" into Step 1, after the sentence "If all are clean, check for unpushed commits". The row covers a clean sub-repo next to a dirty root, so it now only fired once nothing was dirty. A `/done` product reviewer caught it.

**Check:** a relocated row or rule has survived when the case it covered still reaches it, so name that case and read the sentence that now comes before the row. If the new setting's condition excludes that case, the rule is lost even though its words survived.

## Every pointer resolves and no reader's question reaches the rule {#reader-task-walk}

A split can pass every check above and still fail the reader, because a pointer fires only when its wording names the moment the reader is in, and only a walk of real reader tasks finds one that does not. Measured 08/12/2026: a refresh split `hooks/CLAUDE.md` and passed every pass check and pointer sweep; `/done`'s product reviewer then walked tasks such as "the pane is blank in Desktop" and found five places the set failed when needed. A blank Desktop pane had a debugging step for the terminal only, and the silent refusals that cause it sat in the companion behind a pointer worded "before drawing", not "debugging"; a test that times out by construction read as machine load; a rule shared with the root `CLAUDE.md` was stated there only; two citations resolved from one folder and not from the repo root; a sibling doc had no step at all for "add a new upload flag".

**Check: the report waits for 3 to 5 real reader tasks, walked through the set as it stands after the last write that moves text between files.** Inside a `refresh-instructions` run the walk happens once, at its step 8b, so an agent running one of its passes skips it and leaves it to the caller.

1. **The tasks are ones a reader brings,** since tasks taken from the new headings only walk the routes the pass built. Draw at least one from each kind that applies: a symptom in a user's words ("X is blank", "Y times out"), an extension ("add a new flag", "add a new page"), a question answered without opening the folder (a push, a test run from the root), and a past incident the file records. Take the words from the file as it stood before the split (the pre-pass snapshot, else `git show HEAD:<path>`: its incident lines, symptoms and "when X" phrases), since the session that ran the passes otherwise writes tasks it already knows the answer to. Write each as the reader would type it.
2. **The walker is a fresh agent, given only the task and the file that loads first** (the root `CLAUDE.md` for a CLAUDE.md set; `SKILL.md` for a skill, with tasks its description would match; the `current.md` index for a task doc; the doc itself for a README, runbook or anything else nothing loads). The session that ran the passes follows pointers a stranger would not. Its brief carries:
   - read-only: no edits, and the banned git verbs (`commit`, `push`, `stash`, `reset`, `checkout -- .`, `clean`) named; `sonnet`, since a `haiku` walker tends to follow every plausible pointer and report success, the failure the walk exists to catch;
   - the repo root as its working directory, with the passes' diffs, reports and snapshots withheld so the walk tests the files alone;
   - where the first file is one the harness loads by itself (`CLAUDE.md`, `CLAUDE.local.md`): "ignore the copy already in your context and Read the file from disk first". A subagent is handed that copy as it was when the session started, so it answers from the pre-split file and every task passes (13/12/2026: four tasks "answered" from a file already rewritten);
   - a folder's `CLAUDE.md` counts as loaded only once the task would open a file in that folder (a push or a root test run opens none), and any other file only when a pointer is followed to it;
   - for every hop, the pointer's wording quoted and why it was followed or skipped; every path resolved from the citing file's folder and from the repo root, since readers use both;
   - answers only from the files it opened, since the walk tests whether those files suffice and prior knowledge of the repo or product would mask a dead end;
   - a last line per task: the rule that answers it, quoted with its file, or "not reached" with the file it stopped in. The caller checks one quote per walker against its file before trusting the rest.
3. **A dead end is any of these:** the task's rule exists but no pointer on the path names that moment; a step exists for a sibling case only (terminal, not Desktop); the rule sits only behind a pointer with no inline sentence saying the reader has the problem; a rule this file shares with another (the root `CLAUDE.md`, a sibling skill) stated in only one of them, so a reader of the other misses it; a symptom whose recorded cause reads as the environment (load, network) when the doc also holds the case where it is a real defect, with nothing telling the two apart; a citation that resolves from one folder but not from the other; an extension task with no step anywhere.
4. **A dead end is closed when a new walker gets through its task,** so fix it before the report and walk that task again. The session running the skill makes the fix, since the walker is read-only, and re-measures the file against its skill's size limit afterwards, since an added sentence can push a freshly condensed file back over. A fix is the inline sentence or a pointer reworded to name the moment, and the rule keeps one copy, with no second copy beside the old one. A task still stuck after two fixes is reported as an open dead end, with its path, rather than fixed a third time by guess. The report lists each task, the path walked and the outcome, so a reader can see what was tried. A verification that lists pointers which resolve, with no task walked, has checked routes and not readers.
