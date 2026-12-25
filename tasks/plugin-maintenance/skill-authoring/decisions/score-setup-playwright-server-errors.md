<!--LLM-CONTEXT
Status: Done: stop rule met in round 2 (16/20); the open limit is stated in the snippet's notes, not fixed
Domain: plugin-maintenance / skill-authoring (score loop on the setup-playwright server-error fixture); not here: the fixture snippet itself → skills/setup-playwright/references/fixture-snippets.md
Gotchas (critical): the pattern also flags clean page text starting "Parse error:" or mentioning SQLSTATE, and misses .inc and eval'd-code warnings; a body lost on immediate navigation passes
Related: `../current.md` (index), sibling theme files `skill-listing-budget.md`, `score-findability-test.md`
Last updated: 2026-12-25 (LLM-CONTEXT header added)
-->

# Score loop: setup-playwright server-error fixture {#score-server-errors}

Brief (22/12/2026): a plain-PHP suite showed the fixture snippet missed errors printed inside a 200, popups and calls still in flight, and specs posting to integration handlers could be aimed at a shared server. Stop rule (the user's): 16 of 20 (80%), at most 4 rounds.

## Rubric (frozen; 2 fully met, 1 visible gap, 0 missing or broken) {#rubric}

1. A warning, notice or SQL error printed inside a 200 fails the test.
2. A fatal error with a long stack trace fails the test.
3. A popup or second tab is covered.
4. A call still in flight when the test ends is waited for, with a time limit.
5. No false failures: 4xx, redirects, aborted calls, event streams, downloads, a clean page that says "Warning:".
6. Nothing lost from before: fast fail on a 5xx navigation, the attachment, throwing on an already failed test, helper-made contexts.
7. The skill says, where the reader acts, that specs posting to real integration handlers refuse any BASE_URL but the local run, host and port.
8. The snippet type-checks and behaves as described in a real run.
9. No project names; the PHP pattern is labelled as the part to swap for another stack.
10. Short: each added line earns its place and nothing is said twice.

## Conventions {#conventions}

Not a defect: error patterns for other stacks are absent; websocket frames are not inspected; anything outside the added or changed lines.

## Rounds {#rounds}
- Round 1: 14/20 (fresh judge, ceiling 5/10): false failures on script redirects, slow requests and clean "Notice:" text; unreadable bodies reported.
- Round 2: 16/20 (new fresh judge, ceiling 7/10), stop rule met. Open: a body lost on immediate navigation passes (stated as a limit in the snippet's notes); the pattern flags page text starting "Parse error:" or mentioning SQLSTATE, and misses .inc and eval'd-code warnings. After scoring: type predicate fix and the limit sentence.
