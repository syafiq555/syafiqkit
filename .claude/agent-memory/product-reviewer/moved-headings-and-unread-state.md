---
name: moved-headings-and-unread-state
description: Two checks for skill edits - a moved section can drop a step from sibling runs, and newly saved state needs a later step that reads it
metadata:
  type: feedback
---

Changing a `###` section's level or position in a skill can silently drop a step from other run modes that say "the gathering applies". When a fix saves new state, check that some later step reads it, and that a state the skill cannot observe (a hand-pasted draft, an unsure send) is confirmed before it is carried forward.

**Why:** both slipped past a refresh and its first fix round on `/weekly-report` (26/12/2026).

**How to apply:** after a restructure or a save-format change, walk every run mode the skill names, not only the main one.
