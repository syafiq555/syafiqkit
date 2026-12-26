# Split Decision Tree

Picks the lever when a split is needed (dense table, distinct topics, or file over budget).

## Lever #1: Subdir CLAUDE.md

**Decision:** Does this rule apply primarily to one subdirectory?

The seam-test answers it (`structural-splits.md` #6, also auto-loading and the parent's pointer):

- A pass (used heavily in one subdir, lightly elsewhere) gets `app/<subdir>/CLAUDE.md` (or `resources/js/CLAUDE.md`, `tests/CLAUDE.md`, etc.), with a pointer left in the parent.
- A fail that is **feature-scoped** belongs in that feature's task doc.

## Lever #2: Companion File

For genuinely cross-cutting sections (no subdir owner, failed seam-test, or high reference frequency).

**Decision:** Is this a rule governing a routine choice, or a symptom-indexed gotcha?

- **Routine choice** (which tool to reach for, what to check before an action): it stays inline in the always-loaded file however seldom it is referenced (why: `structural-splits.md` #7).

- **Symptom-indexed** (implementation detail, gotcha table, how to debug X): it moves to `.claude-companions/<shared|local>/CLAUDE-<topic>.md` (`local/` is gitignored and never committed, since publishing private content cannot be undone), clustered by reader-search topic, behind a symptom index. Frequency alone does not decide eviction: a reader arrives only while holding a failure to solve.

A row mixing judgment with exact values (IP, command, id) splits within itself: the values go to a companion, the mechanism stays inline. 📖 `prose-vs-value-split.md` for patterns.

Open 📖 `structural-splits.md` to execute a companion split as well as to choose the lever, since it owns `shared/` vs `local/`, where `.claude-companions/` goes for the global `~/.claude/CLAUDE.md` or a multi-repo checkout, the `.gitignore` check on a repo's first `local/` write, the machine-specific-path sweep for a move into `shared/`, and the per-category symptom index.

**Default shape: an index file, not a pointer block.** A split producing more than one companion gets `CLAUDE-<layer>-gotchas.md` as a thin router: subject rows and their destination files, nothing else. The parent points at the index rather than enumerating siblings. A parent's pointer block is hand-maintained and drifts silently: a later companion is correct but unreachable while the parent still reads as complete. With an index, adding one is a one-line edit in the obvious place, and the orphan check is meaningful (one inbound citation per companion). The layer name cannot organise content, but it can front the set as router. A file outside the set points at the router rather than `leaf.md#{anchor}`, even when it knows the topic; the extra hop lets leaves move or split without touching their callers. Measured 2026-10-02: a rules file repointed at eight leaf anchors was reverted to the router by the user.

The index stays a router. Its rows say when to read each file, in the reader's own symptom vocabulary (the words they hold on arrival, not the filename restated). A reader who cannot tell from the row whether a file is theirs opens two or three, which costs more than the single dense file the split replaced. The one thing that belongs inline in the index is a constraint every companion is subject to, since no single file owns it.

## Lever #3: Task Doc

**Decision:** Is this rule specific to a feature in progress or a domain initiative? If yes, its home is `tasks/<domain>/<feature>/current.md`, written via `update-claude-docs`, rather than CLAUDE.md or a companion: task-scoped rules retire when the feature ships or is shelved, while CLAUDE.md rules are perpetual and accumulate.

## Reference: Pointer Requirements

Only a `📖` pointer makes a companion reachable, so write it to be followed (trigger wording and symptom index: `structural-splits.md` § The pointer is the whole ballgame). A stale, empty or misnamed target leaves a reader nowhere, so before finishing, `ls` shows the companion exists in git at a path matching the pointer exactly (no trailing `.md`, correct case and nesting). Each pointer also needs its context: buried in a 200-line section it reads as "maybe important", while "If you hit X, see…" reads as actionable.

**Pointer format:** `📖 See .claude-companions/shared/CLAUDE-<topic>.md#<anchor>` (name the section when one answers the moment and the companion stands alone; a set fronted by a router is pointed at through the router, per § Default shape above). From the personal `~/.claude/CLAUDE.md` the path takes the form `~/.claude/.claude-companions/shared/...`: that file loads in every project, and a short path resolves against that project's folder, which may hold its own `.claude-companions/`.
