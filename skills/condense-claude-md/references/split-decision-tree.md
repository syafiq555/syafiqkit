# Split Decision Tree

When a split is needed (dense table, distinct topics, or file over budget), use this tree to pick the lever.

## Lever #1: Subdir CLAUDE.md

For sections local to one subdirectory. The subdir file auto-loads additively, and the parent keeps a one-line `📖` pointer carrying the highest-cost fact (`structural-splits.md` #6).

**Decision:** Does this rule apply primarily to one subdirectory?

- Run the seam-test (`structural-splits.md` #6): grep 3-5 core symbols against sibling dirs; usage counts decide.
- If it fails but is **feature-scoped**, route it to that feature's task doc instead.
- If it passes (used heavily in one subdir, lightly elsewhere), create `app/<subdir>/CLAUDE.md` (or `resources/js/CLAUDE.md`, `tests/CLAUDE.md`, etc.) and leave the parent's pointer.

## Lever #2: Companion File

For genuinely cross-cutting sections (no subdir owner, failed seam-test, or high reference frequency).

**Decision:** Is this a rule governing a routine choice, or a symptom-indexed gotcha?

- **Routine choice** (which tool to reach for, what to check before an action): keep inline in the always-loaded file however seldom it is referenced. Behind a pointer it fires only after someone has broken it, and there is no symptom to search under until then, so moving it gains nothing.

- **Symptom-indexed** (implementation detail, gotcha table, how to debug X): move to `.claude-companions/<shared|local>/CLAUDE-<topic>.md`, clustered by reader-search topic, behind a symptom index. Frequency alone does not decide eviction: a reader arrives only while holding a failure to solve.

A row mixing judgment with exact values (IP, command, id) splits within itself: the values go to a companion, the mechanism stays inline. 📖 `prose-vs-value-split.md` for patterns.

**Pointer format:** `📖 See .claude-companions/shared/CLAUDE-<topic>.md#<anchor>` (name the section when one answers the moment and the companion stands alone; a set fronted by a router is pointed at through the router, per § Default shape below). From the personal `~/.claude/CLAUDE.md`, write `~/.claude/.claude-companions/shared/...`: it loads in every project, and a short path resolves against that project's folder, which may hold its own `.claude-companions/`. `shared/` is tracked in git, for a companion supporting a checked-in file; its discovery depends on parent pointers. `local/` is gitignored, for a companion supporting a local-only file (`CLAUDE.local.md`, `.env`-adjacent notes); never commit those, whatever the parent's tracking state.

📖 `structural-splits.md` owns the execution detail this tree does not carry: where `.claude-companions/` goes for the global `~/.claude/CLAUDE.md` or a multi-repo checkout, the `.gitignore` check on a repo's first `local/` write, the machine-specific-path sweep for a move into `shared/`, and the per-category symptom-index requirement. Read it before executing a companion split, not only before choosing one.

**Default shape: an index file, not a pointer block.** A split producing more than one companion gets `CLAUDE-<layer>-gotchas.md` as a thin router: subject rows and their destination files, nothing else. The parent points at the index rather than enumerating siblings. A parent's pointer block is hand-maintained prose that drifts silently when a later session adds a companion without touching it: the new file is correct and unreachable while the parent still reads as complete. An index makes adding a companion a one-line edit in the obvious place, and makes the orphan check meaningful: every companion has exactly one inbound citation, from the index. The layer name cannot organise content, but it can front the set as the router. A file outside the set points at the router rather than `leaf.md#{anchor}`, even when it knows the topic; the extra hop lets leaves move or split without touching their callers. Measured 2026-10-02: a rules file repointed at eight leaf anchors was reverted to the router by the user.

Keep the index a router. Rows say when to read each file, in the reader's own symptom vocabulary (the words they hold on arrival, not the filename restated). A reader who cannot tell from the row whether a file is theirs opens two or three, which costs more than the single dense file the split replaced. Only a constraint every companion is subject to belongs inline in the index, since it belongs to no single file.

## Lever #3: Task Doc

Feature-scoped rules that belong in a task doc, not a CLAUDE.md.

**Decision:** Is this rule specific to a feature in progress or a domain initiative? If yes, route it to `tasks/<domain>/<feature>/current.md` via `update-claude-docs`, not into CLAUDE.md or a companion. Task-scoped rules retire when the feature ships or is shelved; CLAUDE.md rules are perpetual and accumulate.

## Reference: Pointer Requirements

A `📖` pointer is the only thing that makes a companion reachable, so write it to be followed. The companion must exist in git (`ls` it before finishing), and the path must match the file exactly (no trailing `.md`, correct case and nesting): a stale, empty or misnamed target leaves a reader nowhere, and a pointer in the prose is what anchors that file. Give each pointer its context: buried in a 200-line section it reads as "maybe important", while "If you hit X, see…" reads as actionable.
