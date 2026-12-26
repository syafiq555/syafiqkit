# Routing Gotchas: When the Target File Isn't Obvious

Read when the obvious file for a patch may be wrong: another session has edits in it, it is a generated copy of a template, or the fix's words point at the wrong skills. Consulted during Step 2 (routing).

## Contested file detection

A file may hold another session's in-flight edits, and patching through it risks silent conflicts or duplicated work. Auto-staging makes unrelated edits look identical to your own diff in git status, so judge by the diff's CONTENT, from `git diff HEAD -- <file>`.

📖 **`../../_shared/references/contested-doc-sections.md`**: detection method and the routing rules once a doc is contested (rewrite only your own Quick Start lines, keep Last Session intact, scoped edits elsewhere).

The session listing cannot tell you who wrote a contested file: the only live local peer is often working elsewhere. Before sending findings "to the author", ask the user or name the file and ask the peer whether it is theirs (📖 `../../_shared/references/cross-session-messaging.md`, the "Discovery is weaker than it looks" warning). Measured 05/11/2026: setup-tracker findings went to a live session in an unrelated project that had never touched the plugin; the writer was offline.

## Agent files are generated copies

An `.claude/agents/` file is usually a generated copy from a template, and the template is the source. A durable fix belongs in the template (`skills/agent-setup/templates/<agent>.template.md`) first, then ported to the copies it should carry forward, or it's lost on the next regeneration.

Check whether the agent file has a corresponding template by searching `agent-setup/templates/` for the agent's name. If both exist, the template is where the durable fix lands, but it is the regeneration source, not automatically the better text, so where the two have already diverged, read the diff before restoring either way: both can be ahead on different axes, and a wholesale copy discards whichever improvement the other side was carrying (`../../_shared/references/editing-skills-checklist.md` § Editing Agent Files). If no template exists (the agent was created by hand), the file itself is the keeper.

## Roles built from the fix's words (14/11/2026)

Why `SKILL.md` Step 2 takes roles from the artifact's life: a producer and a consumer of one artifact describe it in their own terms ("convert a Word file", "read the task doc first"). A "don't split a verbatim copy read by scripts" fix built its roles from grepping "split", "verbatim" and "40 KB", patched five prescribing files and missed `doc-to-md`, which creates such copies, and `read-summary`, the reader an outline exists for, until the user asked "are u sure there are no skills needed left?"

A second instance (07/12/2026): a sources table shipped with no step leading to it. `SKILL.md` Step 2 holds the rule that a new `references/` section needs a skill step that names it.
