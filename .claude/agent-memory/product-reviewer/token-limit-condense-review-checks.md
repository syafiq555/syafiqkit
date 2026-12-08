---
name: token-limit-condense-review-checks
description: How to review a commit that moves SKILL.md detail into references to get under the 5,000-token limit
metadata:
  type: feedback
---

For a condense-under-token-limit commit, run three mechanical checks before reading prose: (1) extract every `references/X.md#anchor` from each SKILL.md and grep `{#anchor}` in the target (`§ Heading` pointers need a heading grep); (2) count tokens with plain `python3` + tiktoken `cl100k_base` (NOT `python3 -I`, which drops user site-packages and fails); (3) re-count the working tree, since a peer session may have uncommitted follow-up fixes that push a skill back over 5,000.

**Why:** 1.567.0 review found all anchors resolved and HEAD counts 4979/4830/4919/4992, but a peer's in-flight edit to read-summary measured 4999-5002.

**How to apply:** the real misses are semantic, not broken pointers: a "what is open" read whose trigger clause ("older docs keep open items in decisions/") went with the detail, and silent-failure symptoms ("an old engine ignores a newer key without an error") moved out of the step that tells the reader to port the key. Grep the diff's removed lines for such symptom clauses. See [[unhobble-drops-standing-rule-pointer]].
