---
name: refresh-release-claims
description: On a condense or unhobble release, check the changelog's size claim per skill
metadata:
  type: feedback
---

For a condense or unhobble release, compare token counts per skill against the changelog's "shorter" claim: an unhobble pass often grows a small file.

**Why:** 1.611.0 said the refreshed skills were shorter; one grew by about 90 tokens.

**How to apply:** run `skills/ship/scripts/skill-limits.py` on each changed SKILL.md, old and new.

Also check what the entry says `/agent-setup` will do for existing agents: its verify step ignores reworded prose, so a behaviour change inside a reword has to be named (26/12/2026, 1.617.1). The unloaded-agent fallback is written twice, in `agent-setup`'s rationale reference and `done`'s dispatch reference.
