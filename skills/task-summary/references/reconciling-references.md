# Reconciling Back-References

A new doc is linked when `Glob: tasks/**/current.md` has shown the connected domains and `Related:` refs run both ways.

## When Updating: Reconcile Back-References

The multi-domain scan (§1, `resolving-path.md`) finds docs that *own* work. Roadmaps, index/hub docs and `Related:` lists merely mirror a feature's status, so no diff points at them and they drift silently (a roadmap row still "uncommitted" weeks after ship).

So a feature-doc update ends with every mirror matching reality. `Grep tasks/**/*.md` for the updated doc's path and its feature name/vocabulary, in every repo the feature spans, the one you edited included: a cross-repo feature's loudest mirrors often live in the *other* repo's tree, where a same-repo grep can't reach them. Stale "uncommitted/pending/not pushed" hedges in roadmap rows, hub tables and `Related:` lists flip to the true status. This is a status sync, so the edit stays on the row or line referencing the feature and the rest of the index doc keeps its text.

## Three Other Reconciliation Cases

The feature-name grep misses these, each needing its own search vocabulary:

### A Changed Project Fact in a Derived View

A project doc set (every `PRD.md` and `ARCHITECTURE*.md`, a sub-project's `docs/<project>/` set included, or whatever the project's CLAUDE.md calls a derived view of its task docs) restates the task docs' dates, status and decisions, but never links back to them and sits outside `tasks/`, so the grep above can't reach it. The rules written inside `.claude/agents/*.md` are copies of the same kind. `scripts/derived_docs.py` searches both; a view with another name goes in with `--also <glob>`.

Two kinds of term find two kinds of stale line:

| What moved | Search for | Why the other kind misses it |
|---|---|---|
| A date, a rule, a figure | The **old value** (`1 January`, `unentitled`, `24 hours`) | The feature's name returns every line about it |
| A feature shipped, a question was answered | The feature's **name** (`Jodoo`, `guest checkout`); the script marks lines whose nearby words say it isn't built or is undecided | "Planned" was never a value anyone changed, so nothing prompts a search for it |

A derived view states the fact in its own words, so keep each term to one or two words, and for a reversed rule add its bare noun ("guest" beside "guest checkout"). A wrong line takes the new value while the sentence's claim and the rest of the view stay as they are. A neighbouring sentence often restates the rule just replaced, so the fix is done when the whole paragraph or table row reads true. (22/12/2026: a doc called a sync "Planned" two months after it shipped, and a commit that rewrote one rule left the old one two sentences later.)

In an agent file the change stops at the wrong row, corrected or removed, since re-deriving its tables is `agent-setup`'s job. Agent files are committed and a published fact cannot be recalled, so a new value from a private source (a gitignored or private file, a chat, an email, a server) stays out of one: remove the stale row or make it generic (unenforced). A deploy state (built to live, staging to prod) is settled by ancestry against the deploy branch before it goes into a view, because the task doc you are updating may itself be the stale side. A hit that records history rather than the present (a dated decision row, a planned-versus-built table, a quote) stays as it is. So does every file outside the named views: versioned client documents, verbatim captures and archives deliberately hold old values, and "fixing" them rewrites what was sent or said. No derived views in the project means nothing to do. The output quotes the script's `DERIVED DOCS:` line and names the lines fixed, so an empty diff reads as checked, not skipped; `/done` and `/quick-done` copy that line into their summary. A set stale beyond those lines goes to `setup-project-docs`, which reconciles it with the code.

### A Fixed Bug

A doc describing it may name the defect and never the feature, so the search terms are the symptom, flag or command the gotcha names (`RELOAD_NGINX`, the error string) plus its hedges ("still", "until they're fixed", "can never"). A hit asserting the bug is live flips to fixed, with the reason it is now safe, once the command that settles it has run. It can settle the other way: a doc claim that contradicts your session's experience is as often right as stale, and an unverified "correction" discredits a correct source. A stale status is merely out of date; a stale gotcha misleads, since the next session re-fixes a solved bug or routes around a problem that no longer exists.

### A Moved Fact

A split doc, extracted section or renamed anchor leaves every claim true and the routing wrong, so a claim-based grep finds nothing to fix and the file or anchor name is what to search. Nothing 404s; the emptied file still resolves as a router, and every `📖 <file>` that promised a fact now lands the reader where the fact isn't. With `grep -rn "escrow-engine.md" tasks/`, each hit moves to the leaf that now owns the fact, `Gotchas:` teasers and `Next Steps` items first (their contract is "one-line fact + the file with detail," so a reader may act on the teaser alone), and the emptied file is marked a router in the index.
