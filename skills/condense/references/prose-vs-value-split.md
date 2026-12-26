# Prose-vs-Value Split: Within-Row Content-Type Lever

A split (`claude-md.md` `#split-decision`) moves whole rows out by frequency. This lever instead splits a single high-frequency row or paragraph by content type, when it has a low-reasoning tail.

## When this applies

A row holds both:
- A judgement call ("should I do X, and why"), answered by reasoning: stays inline, read every time.
- A literal value (an exact IP, command, ID or credential), answered only by lookup: goes to a companion.

## Not a mandate

One lever among several (the choosing-a-lever table in `structural-splits.md`). Most rows have no separable value and stay as a table row or a compressed sentence.

## The technique

The split is done when:

1. The row reads as prose stating the judgement or principle, ending in a `📖 <companion-path> {#anchor}` pointer.
2. The exact value(s) sit in the companion under that anchor, verbatim, unrounded, unparaphrased, as a table row or short list.
3. The companion entry is self-sufficient, so someone opening it with no memory of the prose can act on it.

## The failure mode this guards against

Converting a value-bearing row to prose leaks information silently: a value is usually a short trailing clause, and the sentence reads complete without it. Two ways:

- The value softens into a vague gesture ("can fail in confusing ways") instead of going to the companion verbatim (the error code, command or consequence).
- A short cross-reference, precedent example or exact command gets cut as connective tissue.

Because the loss is silent, finish with `../../_shared/references/two-tier-condense.md` § Verify: every value the original row carried is findable, verbatim, at the pointer target.
