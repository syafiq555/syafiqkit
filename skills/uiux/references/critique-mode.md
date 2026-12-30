# Critique mode

Read this when asked to review, audit or critique an existing screen ("what's wrong with this", "is this good", "audit the page"). A critique's job is judgement, so fixing waits until the reader has the findings and picks changes.

**When the ask is how a person really uses it** and a recording of them exists, start from the recording rather than the screens: what they were trying to finish, where they stopped, and how often they left for another tool (📖 `../../_shared/references/recorded-calls.md` § How, step 6). The friction is often between screens, which a review of each screen alone misses.

## How to run it: two views, kept apart

Two separate reviews, so neither colours the other:

- **Design judgement.** The screen as a rendered picture (screenshot first, source second): hierarchy, whether one action leads, the job the screen serves, consistency with the app's language, the screen's motion moments (`motion-routing.md` § Motion every screen ships, each marked seen, missing or unverified), the tells in `ai-look-tells.md`, and the heuristics under Scoring.
- **Evidence from the render.** The screen at 375, 768 and 1280px against `verification-checklist.md`: overflow, truncation, targets, contrast, states (empty, loading, error, disabled).

**Captures.** A subagent cannot see an image pasted into the conversation, so both views need screenshots at the three widths as files on disk. Where the page opens in a browser, `../scripts/check-render.mjs <url> --out <dir>` makes them (it also writes the `-blur8` and `-blur20` captures the design view needs, plus the render evidence); otherwise use a browser tool, a Playwright spec or the project's run skill, and write "blur: not captured" in the report header. They are ready to dispatch once you have opened each file and seen that it shows the state under review, since an error page, an empty result from a fixture id copied from another database, or a toggle that never toggled makes every reviewer report the capture.

**Two reviewers.** Dispatch two `general-purpose` agents in one message, with `name:` left off (a named agent's report never reaches you), one per view. Both report without editing or running git commands, because one view's edit would colour the other. Give each prompt what its agent needs to judge without you: the screenshot paths, this skill's `references/` paths, a one-line audience and job for the screen (from the user, or inferred and labelled), the parts this work did not change (checked against the diff, 📖 `../../done/references/design-review-merge.md` § `impeccable` critique) with the question of how the change sits beside them, and a return shape of one entry per finding (what is seen, the evidence, who is affected, the smallest change) plus what they cannot show. The design agent also gets the five questions from `SKILL.md` (Swap, Squint, Signature, Token, Exclude), the `-blur8` and `-blur20` captures where they exist, and the path of `composition-moves.md` with this instruction: when the screen reads boring, plain, flat, busy or without a focal point, name that symptom and the move the file maps to it as the smallest change, and say which screens the move would harm. When the user named the symptom ("no focal point"), the finding that answers it leads and names the mapped move (one odd element for "no focal point"), even when other moves follow. For a landing page, portfolio or brochure site it also gets `marketing-pages.md` as its yardstick for structure, proof, type and colour only, skipping its dials and design-read steps.

**One report.** Merge the two reports yourself into one ranked list of findings, with the heuristic scores assigned from both.

If the three widths cannot be captured, or all you have is a pasted image (one width, and not passable to a subagent), run the design view inline, mark the evidence view "not measured: no render at 375/768/1280", and tell the user what would complete it: a URL plus a browser tool, or three screenshots saved as files. If agents are not available, do the views in order and say they were not isolated; a second view otherwise inherits the first view's verdict.

## Scoring

Score the ten usability heuristics (Nielsen) 0 to 4 each, 40 total: visibility of status, match to the real world, user control and undo, consistency, error prevention, recognition over recall, flexibility for experts, minimal design, error recovery, help. A 4 means genuinely excellent. Most real interfaces land between 20 and 32, so a screen scoring 38 on first read means the scoring was generous.

Mark a heuristic n/a when it does not apply (flexibility for experts and help on a landing page, campaign or portfolio) and "not observable" when static renders cannot show it (user control and undo, error prevention, error recovery are often this). Print the score over the applicable maximum (say 26/32) rather than over 40, since n/a rows are not scored, and print the ten rows as a table so the gaps show. Nothing stores a score between sessions: a trend needs the earlier number carried by the user or a task-doc line.

## What the report holds

- Findings ranked by what the reader loses, not by how easy the fix is. Lead with the one that most blocks the screen's job.
- Each finding: what is seen, which heuristic or tell it breaks, who is affected, and the smallest change that would answer it. A look finding names its symptom in the user's words (boring, plain, no focal point) and its move in `composition-moves.md`, so the fix pass starts there.
- What works, in one or two lines, so a later fix pass does not break it.
- Fixing waits on the user's pick, so end the reply on that decision (which findings to fix first), asked through `AskUserQuestion`.

Method adapted from the critique command in impeccable (Apache-2.0, `github.com/pbakaus/impeccable`).
