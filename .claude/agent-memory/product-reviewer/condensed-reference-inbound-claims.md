---
name: condensed-reference-inbound-claims
description: After a reference file is condensed, check inbound citations by what they claim the file says
metadata:
  type: feedback
---

After a reference file is condensed, check inbound citations by what each one claims the file says, not only that the anchor resolves.

**Why:** `skills/haiku/references/verifying.md` cited `doc-authority.md` for a rule the condense had moved into `read-summary/SKILL.md`, and every anchor check passed.

**How to apply:** grep for the file's name across `skills/`, read each citing sentence, and confirm the cited text is still there.
