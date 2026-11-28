# Score loop: picture crash and scroll lag (29/11/2026)

Goal: scrolling a long terminal transcript full of read images and answer pictures neither crashes Claude Code (React error #185, "Maximum update depth exceeded") nor lags.

Stop rule: fresh judge at 18/20 or more, at most 3 rounds (default stated by the session; Syafiq gave none).

## Rubric (frozen, 10 criteria, 0/1/2 each, total 20)

2 = fully meets, 1 = meets with a visible gap, 0 = missing or broken. "Cannot assess" scores 0 and is named.

1. A transcript row (`ToolUse`, `ToolGroup`, `AssistantMessage`) whose pictures are all settled (ready or error) does not read `picturesTick`.
2. A row with a picture still pending redraws when that picture settles: no picture stays on its placeholder forever (read images, local images, video frames, mermaid, `$$` math, a missing file that appears later).
3. A burst of N pictures finishing produces a bounded number of tick updates (coalesced), and a picture that settles inside the coalescing window still gets drawn.
4. Rendering a settled row on scroll does no host round trip (`$.process`, `$.fs`, `$.session`) and no repeated hashing of large base64 per render.
5. No new host API call kinds (compare `claude plugin validate .` calls line before and after), and Desktop behaviour unchanged.
6. `claude plugin test .` passes, and a test covers the new rule (settled rows do not subscribe, or bumps coalesce).
7. Project conventions: no explanatory code comments, timings in `core/constants.js`, atoms declared in `types/index.d.ts` and as a `const` in each reading file.
8. `hooks/CLAUDE.md`'s line on the #185 crash describes the mechanism as now fixed, accurately (the 27/11 line claimed it fixed).
9. Failure paths cannot wedge the coalescer (a thrown sleep or update never leaves it stuck so no further bump ever fires).
10. Other readers of `picturesTick` and the pane's own redraws are unaffected or also bounded.

## Conventions (not defects)

- The crash cannot be reproduced inside `claude plugin test` (the host's React is not in the kit); judge by mechanism from the code.
- Pre-existing behaviour outside the picture path (band, git chips, docs pane) is out of scope.
- The suite run for each round is saved at `/tmp/syafiqkit-suite-rN.txt`; judges read it and do not run the whole suite.

## Settled list

(none yet)

## Rounds

- Round 1: 12/20, fresh judge, ceiling 5/10. Lost: per-render host calls and base64 re-hash (4: 0), CLAUDE.md stale (8: 0), no test (6: 1), missing-file and no-typst rows stay subscribed (2: 1). Reviewer's "duplicate `if (!Image)`" checked: false.
- Round 2: 15/20 (was 12), fresh judge, ceiling 6/10. Moved: 4 (0→2), 8 (0→1). Left: missing file that appears later has no trigger (2), test bound weak and passes on old code (6), CLAUDE.md overclaims (8), stale window (9), pane invalidate per job (10). Per-picture tick buckets skipped: only on-screen rows mount, so waiting rows are few; documented the missing-file trade-off instead.
- Round 3: 19/20 (was 15), fresh judge, ceiling 8/10. Band met; loop stopped. Left (1 point, criterion 6): no direct test that a settled row skips the atom read (the kit hides subscriptions; covered indirectly by the held-sleep test). Headroom not built: per-picture tick buckets, adaptive interval. Code reviewer: no bugs; test now releases the held sleep in `finally`.
