# Merging a designer into the redesign recipe {#merging}

The recipe (`../../uiux/references/redesign-recipe.md`) is one playbook that `uiux` runs on every design pass (the plugin owner's call, 09/12/2026: one merged recipe, not a file per designer). Merging is editing it so it still reads as one recipe, with each move credited to who showed it.

## Where the merge lands {#where}

Edit only the recipe. `uiux/SKILL.md` already sends every pass to it and has almost no room left, so a designer's name or a new rule there is both unneeded and a breach of its size ceiling; the headless test of 09/12/2026 added "name Mahsa's or Johnathan's block" there, which this line exists to stop.

Check whose copy you are editing first. A **source checkout** is a git repository whose root holds `.claude-plugin/plugin.json` naming `syafiqkit`; when the current folder is one, edit its recipe, even if the skill itself loaded from the cache (the plugin owner's machine installs from a copy of its own checkout). Otherwise the recipe sits in an installed copy (its path contains `plugins/cache/`), and the next `claude plugin update` replaces it, losing an in-place merge without a word. There, write the drafted recipe edits and the catalogue to `learn-designer-<handle>.md` in the current folder (SKILL.md step 8), and offer to open an issue or pull request on `syafiq555/syafiqkit` carrying those written blocks as edits to `skills/uiux/references/redesign-recipe.md`, never the images; the version bump and CHANGELOG are the maintainer's.

## The first merge after Mahsa {#first-merge}

The recipe was written from one designer, so parts of it say "her" and "she". Before adding a second, rename the single-designer sections to hold several, keeping every anchor so `uiux`'s pointers still resolve: § Her look becomes a look section with one sub-block per designer, each holding its own fits, marks, not-for and sizes (the paragraph headed "**Her sizes**" and its table move under hers); § How she shows a redesign becomes how each one shows it; the opening line names both designers. Do this as its own edit before adding any new content, and check that `grep -c '{#' redesign-recipe.md` is no lower afterwards.

## Sorting each recurring move {#sorting}

A move is recurring when it shows in two or more of the designer's redesigns; one post makes an example, not a move. For each:

| It is | Do |
|---|---|
| Already a step or a step's example | Add the new designer's example beside the old ones in that step's row, credited |
| New, and a step owns it | Add it to that step's row, credited, with its own not-when |
| New, and no step owns it | Add a step only if it applies to most screens; otherwise it stays an example-level move inside its blocks |
| A clash with an existing move | Keep both as a scenario choice (below) |

## Scenario choices {#clashes}

A clash is two moves that cannot both apply to one screen: one designer keeps the brand colour and changes only structure, the other recolours; one shrinks the tab bar to icons, the other enlarges labels. Write it where the existing move lives:

```
**Choose by scenario:** <designer A>'s <move> for <screen type> where <job> (<example>);
<designer B>'s <move> for <screen type> where <job> (<example>).
```

Name the screen and job from the posts themselves, not from taste. If the posts don't separate them (both designers used their move on the same kind of screen), say so and offer both as options to the user on that screen, the way § Find your example already handles two disagreeing blocks.

## Lookup rows {#lookup}

Each new block joins § Find your example's table: add it to an existing row whose screen and job match, or add a row. Admin rows get a new block only when its admin reading is real.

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
