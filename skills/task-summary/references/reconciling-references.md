# Reconciling Back-References

When creating, `Glob: tasks/**/current.md` and add bidirectional `Related:` refs for any connected domains.

## When Updating: Reconcile Back-References

The multi-domain scan (§1, `resolving-path.md`) finds docs to update from code changes, inputs, and verbal requests — docs that *own* work. Some docs own no work; they only mirror a feature's status: roadmaps, index/hub docs, anything listing the feature in a row or `Related:` link. Nothing in a git diff points at them, so a work-driven scan never reaches them and their mirrored status drifts silently (a roadmap row still saying "uncommitted" weeks after ship).

After updating a feature doc, close the loop on what refers back to it:

1. `Grep tasks/**/*.md` for the updated doc's path and its feature name/vocabulary — in every repo the feature spans, the one you edited included. A cross-repo feature's loudest mirrors often live in the *other* repo's tree, where a same-repo grep can't reach them.
2. For each doc that mentions it — roadmap rows, hub tables, `Related:` lists — check whether the status it mirrors still matches reality; flip stale "uncommitted/pending/not pushed" hedges to match.
3. Status-sync only: touch the row/line referencing the feature and keep the rest of the index doc as it is.

Signal you've found a mirror needing sync: the referencing doc describes the feature in the past tense of an older state than the doc you just updated.

## Three Other Reconciliation Cases

The feature-name grep above misses three other reconciliation cases, each needing its own vocabulary to search for rather than the feature's name:

### A Changed Project Fact in a Derived View

A project doc set (every `PRD.md` and `ARCHITECTURE*.md`, a sub-project's `docs/<project>/` set included, or whatever the project's CLAUDE.md calls a derived view of its task docs) restates the task docs' dates, status and decisions, but never links back to them and sits outside `tasks/`, so the grep above can't reach it. The rules written inside `.claude/agents/*.md` are copies of the same kind. `scripts/derived_docs.py` searches both; a view with another name goes in with `--also <glob>`.

Two kinds of term find two kinds of stale line:

| What moved | Search for | Why the other kind misses it |
|---|---|---|
| A date, a rule, a figure | The **old value** (`1 January`, `unentitled`, `24 hours`) | The feature's name returns every line about it |
| A feature shipped, a question was answered | The feature's **name** (`Jodoo`, `guest checkout`); the script marks lines whose nearby words say it isn't built or is undecided | "Planned" was never a value anyone changed, so nothing prompts a search for it |

A derived view states the fact in its own words, so search the bare noun as well as the phrase. Fix each wrong line to the new value, keeping the sentence's claim and the rest of the view as it is, then read the whole paragraph or table row again: a neighbouring sentence often restates the rule you just replaced. (22/12/2026: a doc called a sync "Planned" two months after it shipped, and a commit that rewrote one rule left the old one two sentences later.)

In an agent file, correct or remove only the row that is wrong; its tables are not re-derived here (`agent-setup` owns that). Where the new value is a deploy state (built to live, staging to prod), check it by ancestry against the deploy branch before writing it into the view: the task doc you are updating may itself be the stale side. A hit that records history rather than the present (a dated decision row, a planned-versus-built table, a quote) stays as it is. So does every file outside the named views: versioned client documents, verbatim captures and archives deliberately hold old values, and "fixing" them rewrites what was sent or said. No derived views in the project means nothing to do. In the output, quote the script's `DERIVED DOCS:` line and name the lines fixed, so an empty diff reads as checked, not skipped; `/done` and `/quick-done` copy that line into their summary. A set stale beyond those lines goes to `setup-project-docs`, which reconciles it with the code.

### A Fixed Bug

A doc describing it may never mention the feature, only the defect. Grep the symptom, flag or command the gotcha names (`RELOAD_NGINX`, the error string) plus its hedges ("still", "until they're fixed", "can never"). Every hit asserting the bug is live flips to fixed, with the reason it is now safe. Run the command that settles it before flipping anything, and be willing to flip the other way: a doc claim that contradicts your session's experience is as often right as stale, and an unverified "correction" discredits a correct source. A stale status is out of date; a stale gotcha misleads, since the next session re-fixes a solved bug or routes around a problem that no longer exists.

### A Moved Fact

If the session split a doc, extracted a section, or renamed an anchor, grep the file/anchor name instead of any claim — a move leaves every claim true and only the routing wrong, so a claim-based grep finds nothing to fix. Nothing 404s; the emptied file still resolves as a router, and every `📖 <file>` that promised a fact now lands the reader where the fact isn't. `grep -rn "escrow-engine.md" tasks/` and repoint each hit at the leaf that now owns the fact, prioritizing `Gotchas:` teasers and `Next Steps` items (their contract is "one-line fact + the file with detail," so a reader may act on the teaser alone) — then mark the emptied file a router in the index.
