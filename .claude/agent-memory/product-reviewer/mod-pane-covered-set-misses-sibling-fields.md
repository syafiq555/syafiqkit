---
name: mod-pane-covered-set-misses-sibling-fields
description: Docs-pane "exclude docs other sections list" dedup built from doc.path + doc.references misses doc.decisions; test used a fixture without decisions
metadata:
  type: feedback
---

When a mod pane section says "everything not listed elsewhere" (Other docs, 06/12/2026), check the dedup set against EVERY field a sibling group uses to own files (`references` for skills, `decisions` for task docs), not just `path`. The test fixture had only `current.md`, so it passed.

**Why:** measured on ~/herd/autorentic: 174 of ~318 Other docs rows were decisions/*.md already shown under TASK DOCS.
**How to apply:** for mod discovery changes, grep what fields `core/format.js` `childDocs`-style helpers read (`doc.references || doc.decisions`) and compare with the exclusion set; count real md files on the owner's biggest repo (`find -maxdepth 5`) instead of trusting a 1-file fixture. Also check `clip(source, 32)` style truncations against the issue's own example path.
