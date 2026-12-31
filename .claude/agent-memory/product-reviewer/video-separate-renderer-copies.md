---
name: video-separate-renderer-copies
description: a change to the video skill's main render.mjs does not reach phone-proof or cards films
metadata:
  type: project
---

`skills/video/templates/phone-proof/render.mjs` and `skills/video/templates/cards/render.mjs` are their own renderers, so a change to `skills/video/scripts/render.mjs` does not reach those films.

**How to apply:** when reviewing a renderer change, check what the two template copies do and whether the CHANGELOG says which films the change covers.
