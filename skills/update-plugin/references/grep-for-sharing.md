# Grep Before Writing: Finding Shared Mechanisms

Read when a patch looks local to one skill, since others may already handle the same mechanism; check before deciding it is local-only.

**Core rule:** `grep -rn` the mechanism's **nouns** across `skills/`, rather than the rule's own wording. Read each hit to understand whether it handles the same concern. Mechanics that work in opposite directions on one artifact are the pairing that matters most, and a same-direction search misses it. A rule about where content should land has a counterpart deciding what gets evicted, so fixing one while leaving the other intact is undone on that skill's next run.

**Blind spot in vocabulary search:** a term search finds skills that *talk about* a thing, not sibling primitives built on the same underlying command. A reference generalised for one failing command can sit beside another whose whole mechanism is that command, and the first's nouns never surface the second. For each match, ask which *other* primitives the same steps cite; two references named a few lines apart in the skills you patch likely share the assumption you just fixed. Verify by running the broken condition against each, in place of reading descriptions alone.

**The creator and the reader never share the rule's words.** A grep for the fix's vocabulary returns the skills that already prescribe the behaviour being fixed. A producer and a consumer of one artifact describe it in their own terms ("convert a Word file", "read the task doc first"), so they surface only from walking every skill's description against the artifact (SKILL.md Step 2, roles from the artifact's life).

**Shared mechanism patterns:**
- Several skills all need the same fact at different depths → core rule in `_shared/references/` + pointer from each (hot-path line in each skill, full statement they point at)
- Two skills decide opposite directions → each gets the pointer; the eviction example in the core rule says why fixing one is not enough
- Generic fact with rare exception → the exception can move to a reference if keeping the common path lean matters

If the mechanism truly lives nowhere else, it's local: patch just that skill.
