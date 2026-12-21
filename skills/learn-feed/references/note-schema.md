# Note schema and index {#note-schema}

## One note per post {#note}

```
---
id: <post code>
title: <plain words, 8 or fewer, no dashes>
source_url: <post link>
creator: "@handle (display name)"
published_at: YYYY-MM-DD
media_access: caption+transcript | caption | caption+frames (add +transcript when the speech was used)
type: unit-economics-model | company-analysis | market-data | policy-macro | how-money-flows | not-knowledge
topics: [3 to 6 lowercase nouns a reader would search]
use_when: a task about <the situation the principle applies to, not the sector>
as_of: YYYY-MM-DD the example's figure describes (period end when stated)
source_kind: creator-claims | reader-observation (a film technique note)
verification: <who checked, how deep, date>; not primary-source verified
status: active | superseded | needs-recheck
---
## Principle      1 to 2 sentences, transferable beyond this post's sector: what to look at, not what happened; a `unit-economics-model` note adds one sentence naming the calculation's shape in words (what multiplies what, what is taken off, what the break-even divides), no figures
## Example        exactly ONE worked example as ONE sentence, no bullets (bullets drift back into a table of figures): the situation, the figure that shows the idea, what it shows, ending "(creator's claim, as of <as_of>)"; "(modelled)" on an illustrative figure; only figures the post states, never a computed one
## Takeaway      optional: only a sentence the Principle does not already say
## Check later   at most 1 line: the claim the Example's figure rests on, or for a modelled Example a real-world input to it (begin "input to the modelled example: "); `- none (no claim checked behind the example)` otherwise
## Checked by agent   added at filing: the one verdict line for the Check later claim (verdict, claim, note, URL); absent when Check later is `- none`, and never kept for a claim the note no longer states
```

File a post when a principle stands behind its figure; one whose point is only a news figure (a price, a count) is left out.

A note on a film's technique takes `type: motion-technique` (`motion-clip` searches for it). It is the reader's own observation, not something the creator said: its `Example` ends "(seen in frames, as of <as_of>)" and `as_of` is the post's date.

The types fit a business-explainer feed. Another kind of feed (recipes, fitness, code tips) keeps the same fields and takes its own `type` list; `use_when` is the field that matters, since it is what a later reader matches a question against.

## Index {#index}

`INDEX.md` is a header, then `## Notes` and one line per note, newest `as_of` first: `as_of | creator/id | status | type | title | use_when | [topics]`. Rebuild the lines with `python3 -I <skill base directory>/scripts/build-index.py` (it keeps the header and rewrites everything under `## Notes`), never by hand.

The `Subjects:` line decides what the store covers and is what a session reads to decide whether to open it (`read-summary` § Reading Order greps it for any how-to, choose, price or design question), so a feed on a new subject needs only its entry here and no skill edit. On a first run create `~/.claude/knowledge/INDEX.md` with this header:

```
# Knowledge index

Private store (third-party material: commit only to a private repo, never a public one).

Subjects: <comma-separated subjects the filed notes cover>

## How a session uses this
1. Gate by subject: use the store only when the question's subject is on the Subjects line; never for how a project's own code, deploys or screens work now, or where it stands.
2. `grep -iw` the question's nouns against this file (never read it whole); open at most 5 notes, the ones matching the most nouns, newest first on ties.
3. Figures are the creator's claims: quote "per <creator>, as of <date>". A decision re-checks the primary source first. The `Checked` list is an agent's snippet-level lead, not proof.
4. A note whose `as_of` is over 90 days old is a lead; over 12 months, say so (not a `-technique` note, which records what was seen in a film). A figure found wrong at its primary source sets that note's `status: needs-recheck`, then rerun the build script so the index line shows it.

Line format: `as_of | creator/id | status | type | title | use_when | [topics]`; the note is `sources/<creator>/<id>.md`. Rebuilt by `learn-feed`'s `scripts/build-index.py`, never by hand.

## Notes
```

`status` flips by hand today (`needs-recheck` when a figure fails its primary-source check, `superseded` when a newer note replaces it); nothing else changes it, and the build script must be rerun after each flip because the index line is what retrieval reads. A script that finds files without `use_when` or `as_of` reports them on stderr; fix those notes and rerun.
