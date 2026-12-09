# Merging a designer into the redesign recipe {#merging}

The recipe (`../../uiux/references/redesign-recipe.md`) is one playbook that `uiux` runs on every design pass (the plugin owner's call, 09/12/2026: one merged recipe, not a file per designer). Merging is editing it so it still reads as one recipe, with each move credited to who showed it.

## Where the merge lands {#where}

Edit only the recipe and its examples file (`redesign-examples.md` beside it, where new blocks go). `uiux/SKILL.md` already sends every pass to it and has almost no room left, so a designer's name or a new rule there is both unneeded and a breach of its size ceiling; the headless test of 09/12/2026 added "name Mahsa's or Johnathan's block" there, which this line exists to stop.

Check whose copy you are editing first. A **source checkout** is a git repository whose root holds `.claude-plugin/plugin.json` naming `syafiqkit`; when the current folder is one, edit its recipe, even if the skill itself loaded from the cache (the plugin owner's machine installs from a copy of its own checkout). Otherwise the recipe sits in an installed copy (its path contains `plugins/cache/`), and the next `claude plugin update` replaces it, losing an in-place merge without a word. There, write the drafted recipe edits and the catalogue to `learn-designer-<handle>.md` in the current folder (SKILL.md step 8), and offer to open an issue or pull request on `syafiq555/syafiqkit` carrying those written blocks as edits to `skills/uiux/references/redesign-recipe.md` and `redesign-examples.md`, never the images; the version bump and CHANGELOG are the maintainer's.

## Adding a designer to a shared recipe {#first-merge}

Done on 09/12/2026 when Ariakit joined: § Each designer's look holds one sub-block per designer (`{#look-mahsa}`, `{#look-ariakit}`), § How each designer shows a redesign one paragraph each, and a block whose heading names no designer is Mahsa's. A third designer adds a look sub-block and a showing paragraph in the same shape and names their designer in every block heading; check that `grep -c '{#' redesign-recipe.md redesign-examples.md` is no lower afterwards. Places that name the designers by hand and must be updated too: the opening line (names and post counts), § Find your example's opening paragraph (which designer phone and desktop screens start from), § Sources, each look sub-block's "Not for" line (it names which designer fits instead), the "To deal Mahsa's look" paragraph if the new look becomes a dealt style, the "other N posts" line under § How each designer shows a redesign, and the build check under § The seven steps if the new designer adds a first-pass detail (it joins Ariakit's "Details a first pass misses" table, moving that table out to its own section under § Each designer's look once two designers feed it).

## Sorting each recurring move {#sorting}

A move is recurring when it shows in two or more of the designer's redesigns; one post makes an example, not a move. For each:

| It is | Do |
|---|---|
| Already a step or a step's example | Add the new designer's example beside the old ones in that step's row, credited |
| New, and a step owns it | Add it to that step's row, credited, with its own not-when |
| New, and no step owns it | Add a step only if it applies to most screens; otherwise it stays an example-level move inside its blocks |
| A clash with an existing move | Keep both as a scenario choice (below) |

**Put what a reader needs early.** A headless `uiux` run on 09/12/2026 read only the recipe's first 70 lines (the lookup table and the steps) and never reached the blocks or the look sections, yet acted on what those lines said. So a new designer's move that must change behaviour goes into a step row or a scenario line, and a check that must run goes into the sentence above the steps table; the blocks and look sections hold the detail a reader opens on purpose.

## Scenario choices {#clashes}

A clash is two moves that cannot both apply to one screen: one designer keeps the brand colour and changes only structure, the other recolours; one shrinks the tab bar to icons, the other enlarges labels. Write it where the existing move lives:

```
**Choose by scenario:** <designer A>'s <move> for <screen type> where <job> (<example>);
<designer B>'s <move> for <screen type> where <job> (<example>).
```

Name the screen and job from the posts themselves, not from taste. If the posts don't separate them (both designers used their move on the same kind of screen), say so and offer both as options to the user on that screen, the way § Find your example already handles two disagreeing blocks.

## Lookup rows {#lookup}

Each new block joins § Find your example's table: add it to an existing row whose screen and job match, or add a row. Admin rows get a new block only when its admin reading is real. Name it in the table as `<Designer> <words from its heading>` ("Ariakit sidebar gaps" for "Side menu fix: Ariakit's sidebar gaps"), so a grep for those words opens the block.

## Look and tokens {#look}

A designer with a distinct look (radius, type, density, colour habit) gets a look sub-block: fits, marks, not-for, and measured sizes if you measured them on full-resolution frames. Its shape, with an invented designer:

```
### Jo Example's look (@joexample) {#look-joexample}
- **Fits:** dense finance and admin phone screens where people compare rows.
- **Its marks:** 8px radius, condensed sans for figures, one accent colour, hairline dividers instead of cards.
- **Not for:** photo-led consumer screens (Mahsa's look fits those; the clash is written as a "Choose by scenario" line under the step it concerns).
- **Sizes** (if measured): one table as under Mahsa's, each row naming its posts.
```

Adding them as a dealt style in `uiux`'s app-kit library is a separate decision for the user, not part of this merge.
