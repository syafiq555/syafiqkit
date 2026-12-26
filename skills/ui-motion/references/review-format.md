# Review Format: Wrong Format Example

The rule and the required table format stay in [polish.md](polish.md). This is the counter-example, shown so a reviewer recognises the output to avoid.

Wrong format, which scatters each change across lines and leaves out why:

```
Before: transition: all 300ms
After: transition: transform 200ms var(--ease-out)
────────────────────────────
Before: scale(0)
After: scale(0.95)
```
