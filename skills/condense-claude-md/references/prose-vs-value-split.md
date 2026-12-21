# Prose-vs-Value Split: Within-Row Content-Type Lever

An alternative to Restructuring #7's whole-row move. #7 moves entire rows by frequency (low-frequency rows out, high-frequency rows stay). This lever splits a single row or paragraph by content type, when the row is high-frequency as a whole but has a low-reasoning tail.

## When this applies

A row has two parts of different shape:
- A judgement call ("should I do X, and why"), answerable by reasoning.
- A literal value (an exact IP, command, ID or credential), answerable only by lookup.

Test: if the correct answer is "it depends, reason about it", the content is judgement; if it is "this specific string", it is a value. One row can hold both. The reasoning stays inline (read every time); the value goes to a companion (looked up, not reasoned about).

## Not a mandate

One lever among several (the choosing-a-lever table in `structural-splits.md`), not a default. Most rows have no separable value and stay as a table row or a compressed sentence. Use it only when a row visibly mixes "reason about this" with "look this up."

## The technique

1. Rewrite the row as prose stating the judgement or principle, ending in a `📖 <companion-path> {#anchor}` pointer.
2. Move the exact value(s), verbatim, unrounded, unparaphrased, to the companion under that anchor, as a table row or short list.
3. Make the companion entry self-sufficient: someone opening only the companion, with no memory of the prose, must be able to act on it.

This differs from a plain compress pass, which shortens wording. This lever changes the row's form (table to prose) while relocating what the table carried, so the content survives the move.

## The failure mode this guards against

Converting a value-bearing row to prose leaks information silently: a value is usually a short trailing clause, and the sentence reads complete without it. Two ways this happens:

- The value softens into a vague gesture ("can fail in confusing ways") instead of going to the companion verbatim (the error code, command or consequence).
- A cross-reference, a precedent example or an exact command gets cut as connective tissue in the same pass. It looks like padding because it is short, but it was load-bearing.

After the split, verify per `../../_shared/references/two-tier-condense.md` item 7 that every value the original row carried is findable, verbatim, at the pointer target.
