# Grep Before Writing: Finding Shared Mechanisms

Read when a patch looks local to one skill, since others may already handle the same mechanism; check before deciding it is local-only.

**Core rule:** the question is whether another skill already handles the same concern, so `grep -rn` the mechanism's **nouns** across `skills/`, rather than the rule's own wording, and read each hit to answer it. Mechanics that work in opposite directions on one artifact are the pairing that matters most, and a same-direction search misses it. A rule about where content should land has a counterpart deciding what gets evicted, so a fix to one alone is undone on the other skill's next run.

**Blind spot in vocabulary search:** a term search finds skills that *talk about* a thing, not sibling primitives built on the same underlying command. A reference generalised for one failing command can sit beside another whose whole mechanism is that command, and the first's nouns never surface the second. For each match, ask which *other* primitives the same steps cite; two references named a few lines apart in the skills you patch likely share the assumption you just fixed. A description cannot show that assumption, so verify by running the broken condition against each.

**The creator and the reader never share the rule's words.** They describe the artifact in their own terms, so they surface only from walking every skill's description against it (`SKILL.md` Step 2, roles from the artifact's life).

**Shared mechanism patterns:**
- Several skills all need the same fact at different depths → core rule in `_shared/references/` + pointer from each (hot-path line in each skill, full statement they point at)
- Two skills decide opposite directions → each gets the pointer
- Generic fact with rare exception → the exception can move to a reference if keeping the common path lean matters

If the mechanism truly lives nowhere else, it's local: patch just that skill.
