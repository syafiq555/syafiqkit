# Hours with no usable clock {#no-clock-hours}

For finished work whose commits and transcripts show no time. 📖 `../SKILL.md` § Pace holds the measured pace this starts from.

With no usable clock and no transcript, the person's measured pace (§ Pace) comes first, because it describes how that person really builds. The table is the last resort, for someone with no history, since it was written for hand-written work:

| Type | Base Hours | Notes |
|------|------------|-------|
| `feat` | 1.5 - 4.0 | +1h new service/model, +0.5h UI |
| `fix` | 0.25 - 1.5 | Quick ~15min, complex ~1.5h |
| `refactor` | 1.0 - 2.5 | Scope-dependent |
| `perf` | 1.0 - 2.0 | Requires profiling |
| `chore` | 0.25 - 0.5 | Config, deps |
| `docs`/`style` | 0.25 | Left out unless the client wants it |

**Complexity modifiers**: +0.5h (migrations, complex UI, multiple services), +1h (external API)

The table estimates by scope (files touched, features delivered), not by elapsed time. That holds for hand-written work, where the two correlate. Agent-assisted work breaks the correlation, and labelling the entry "agent-assisted, ~50% reduction" does not rescue a scope figure: halving a number that was never hours gives a smaller falsehood. One day drafted at 19.75h from scope alone settled at 9.00h against the clock (📖 `references/incidents.md#incident-2026-08-27`).
