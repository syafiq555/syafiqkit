# Quick Start Section — Detailed Rules

It sits immediately after the `# Title` and before `## Overview`, and each update rewrites it in place so it never accumulates. On a contested doc the other session's lines stay theirs and the rewrite covers yours (`../../_shared/references/contested-doc-sections.md`). The heading carries `{#quick-start}`, which readers and the domain index jump to.

## Six Questions to Answer

The section answers these 6 questions in ≤15 non-blank lines total, whatever those lines weigh: a 15-line Quick Start of paragraph-long lines is a second body, and readers who stop here pay for all of it. Detail goes to the section that owns it, with a pointer. The Minimal and Full templates in `templates.md` are the same six answers at two sizes, not two shapes. `python3 -I ../scripts/doc_contract.py <current.md or tasks/<domain>>` (path from this folder) checks it: it counts Quick Start lines outside code fences, warns past about 4 KB, and checks both anchors, the `Domain: ...; not here:` line and, for a domain, one index row per folder.

| # | Question | Format |
|---|----------|--------|
| 1 | What's the immediate next action? | Numbered list (ordered, first item = first thing to do) |
| 2 | What exact commands/files are involved? | Code blocks or inline code |
| 3 | What's the current state? | Bullet points — committed vs uncommitted, local vs prod, DB state |
| 4 | What gotchas will trip me up? | The 1-3 critical ones (e.g., "use --queue, not sync") |
| 5 | What does "success" look like? | One sentence with concrete numbers/expected output |
| 6 | What's blocked, on whom, and what would unblock it? | One line per blocker; "nothing blocked" when true, rather than the line left out |

## Litmus Test

The section is sufficient when a Sonnet agent that has read nothing else, asked "what do I do first?", gives the correct action and command.

## Environment Resources

A named environment resource (a fixture id, a seeded account, a test record, a queue name) decays with nothing in the doc changing: a reseed makes it resolve to nothing while the section still reads as authoritative. So each one is queried, those this session didn't touch included. For a resource that is gone, the doc says what changed and what the environment holds now, since a reader's real question is which fixtures are reachable at all.
