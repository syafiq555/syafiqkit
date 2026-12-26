# Routing Scope and Seam Test

## Scope hierarchy

**Where the project has a `docs/ARCHITECTURE-ESSENTIALS.md`, one class of rule outranks the ladder below: the kind that can be violated in a single line, silently.** Sessions read that file *whole* before any change, whereas they scan CLAUDE.md for the matching section, so a rule you would only find by already suspecting it fires too late. So that test routes the rule, ahead of its subject: a constraint whose violation compiles, passes tests, and is wrong in production belongs in essentials, while the fuller reference explaining the surrounding area stays in the CLAUDE.md the ladder picks. Essentials carries the rule and points at CLAUDE.md for the detail. ⚠️ Admission is a real cost: the file's value is that it stays short enough to read entire, so a rule that merely makes code nicer stays out, and each addition is a moment to ask whether an existing line has stopped earning its place.

What's left goes to the **most specific** CLAUDE.md that covers it. This ladder is the same hierarchy documented in `${CLAUDE_SKILL_DIR}/references/structure.md` §1 (read it if a routing call is unclear):

1. Personal, per-machine context (a team-wide fact here would be invisible to the team) → `./CLAUDE.local.md` (project root)
2. Same domain as modified files → that domain's CLAUDE.md
3. **Subdir-level** — when a rule only matters inside one subdirectory
4. Layer-level — when a rule applies across multiple subdirectories in one layer
5. Project root `CLAUDE.md`
6. Global `~/.claude/CLAUDE.md`

## The Seam Test

A subdir `CLAUDE.md` auto-loads *additively* on top of its parents, so routing a rule down a level scopes it rather than hiding it. So the subdir file wins when the rule is needed in that subdir and useless elsewhere, which the test below settles, and creating a subdir `CLAUDE.md` that doesn't exist yet is fine.

A rule belongs at subdir level when the concepts it uses are heavily concentrated in that one directory and appear rarely (or not at all) in siblings. The test reads: **"Do the core terms from this rule appear frequently in THIS subdirectory and infrequently across its siblings?"**

If yes, it owns the rule. If no, the rule stays at the layer level: terminology, shared utilities and contracts used across sibling directories are cross-cutting, and pushing one into a single subdir means the sibling dirs never load it. A task-doc index (`tasks/<domain>/CLAUDE.md`) fails this test by design, since its words live in the folders it routes to; it stays at the domain level. Each folder's row carries a boundary that listing folders does not give, so every folder keeps exactly one row of its own: deleting a row, folding it into prose or moving it to a companion loses that boundary. The rows are exempt from the derivability gate too (SKILL.md `{#routing-gates}`). The test decides; which tool you use to count the terms is your choice. See `${CLAUDE_SKILL_DIR}/references/structure.md` §1 for more detail on this concept.

## Auto-loading file vs. companion

A companion is demand-loaded and indexed by symptom, so its reader already has a failure in hand and a phrase to search; the auto-loading file reaches every session, ahead of the action. So **when the rule needs to arrive** decides the route, ahead of what it's about. A rule that governs a routine choice (which tool to reach for, how to shape a command) has to be in the auto-loading file or it never fires, because nobody consults a symptom index before doing something that hasn't broken yet.

The companion earns rules whose trigger is a specific observed failure the reader can name. Picking it because its topic matched the rule's subject is the misroute: subject matter is how the fact got filed, never how the reader will come looking for it.
