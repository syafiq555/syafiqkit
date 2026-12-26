# Catalogue schema and rubric {#schema}

The schema is the shape of an example block in `../../uiux/references/redesign-examples.md`, so a catalogue row can be pasted into the recipe with light editing. Give each haiku agent this file whole, since it has nothing else to shape its rows by.

## Every post: one type line {#types}

`<post code> · <type> · <one line on what it is>`, where type is one of:

- **redesign**: a real product's screen, before and after (or the after with the faults named).
- **concept**: the designer's own screen for an invented or unnamed product.
- **tool roundup**: plugins, AI tools, resources. No screen design of theirs.
- **tip**: a principle or technique shown on a generic example.
- **personal**: life, career, promotion.

A post showing the designer's own screen before and after is a **concept** (a **redesign** if the product is real), rather than a tip, even when framed as numbered rules on a generic example ("5 table rules"): each rule becomes a bullet in its block, with any sizes or values shown.

Blocks are for redesigns and concepts. A tip that states a principle the designer applies in their redesigns goes in a separate "principles" list with its post link and their exact words.

## A block (redesigns and concepts) {#block}

```
### <Screen type>: <Product> {#ex-<slug>}
[<code>](<post URL>) · "<their job line, quoted>" · wrong: "<their words on what was wrong>".
- Layout, top to bottom: <every region in order, separated by " · ">.
- <One move per bullet, concrete enough to rebuild without opening the post:
   position, size where you can read one, the exact label text on screen.>
- Look: <light or dark, radius, type, density>. Not when: <the screen this move would harm>. Admin reading: <the same idea on an admin screen, or "none" with why>.
```

Copy the link from the post list, since one built from the code can miss (an Instagram carousel is `/p/`, a reel `/reel/`). A number counted off the screen (dots, rows, steps) is trustworthy from a full-size frame, so leave out one you couldn't count there.

What makes a block good, in the order judges dock it:

1. **Rebuildable.** "A cleaner header" cannot be rebuilt; "search shrunk to an icon in a top-right pill" can, so each adjective gives way to the move it stands for.
2. **Their words.** Readers take the job line and the "wrong" line as the designer's own, so both are verbatim from the caption, the transcript, or for a slideshow the text on its slides. Whisper mishears, so check a quote against the frames before using it. If they never say the job, write one and mark it `(inferred)`.
3. **Faithful to who made it.** Where a post shows another tool's draft (an AI generator's first pass, a client's version), the block says so and marks it a weaker source.
4. **Not when, admin reading.** Each move earns the line saying when not to use it; inferred is fine when the case is plain.
5. **The final screen, and their last word.** A video builds in steps, so Layout and Look describe the last frame (pull it at full size), not a middle draft or a style sheet shown on the way. When a caption takes a move back ("Regret the accordions now"), quote it in the block and leave the move unrecommended.

## Per-agent output {#output}

One markdown file per agent: the type line for every post in its batch, then the blocks, then the on-slide text of each slideshow, verbatim, under its post code (the phrase counts read it), then a "could not read" list (post, reason). A post missing from all three lists is a skipped post.

## Phrase counts {#counts}

A count of the designer's recurring phrases ("so you can", "at a glance", "under your thumb") comes from a script, so it can be re-run: it reads the captions, transcripts and the agents' verbatim slide text, lowercased and whitespace collapsed, and gives the number of design posts containing each phrase, with the post codes listed.

## Rubric for the merged recipe {#rubric}

Ten criteria, 0, 1 or 2 each (2 fully, 1 a visible gap, 0 missing or broken). Freeze it before round 1 so rounds compare like with like; a fresh judge scores, and the stop is 18/20 plus one fresh headless run that uses a new designer's example on a real screen.

1. **Coverage**: every redesign and concept post reached is a block with link, layout, moves, job and not-when; what was out of reach (posts past the grid, unreadable slides) is stated with a count.
2. **Rebuildable**: each block can be rebuilt without opening the post.
3. **Faithful**: quotes and phrase counts match the captions and transcripts; another maker's work is labelled.
4. **Merged, not appended**: each recurring move sits in the step that owns it, with the new designer's example beside the old ones; nothing restates a move the recipe already has.
5. **Clashes as choices**: every move that disagrees with an existing one is a scenario choice naming the screen and job each side suits; no existing move was silently replaced.
6. **Picking**: § Find your example routes a screen and job to the new blocks; a reader given a scenario finds them.
7. **Judgement**: every move carries not-when and an admin reading.
8. **Credit and safety**: the designer named in the opening line and `redesign-sources.md`; no image of theirs in the repo; no machine path or private name.
9. **Mechanics**: every anchor and pointer in the recipe resolves; `uiux/SKILL.md` unchanged or still under 5,000 `cl100k_base` tokens.
10. **Release**: CHANGELOG entry tells a colleague what changed and what to run; both manifests match; no em dashes in added lines.
