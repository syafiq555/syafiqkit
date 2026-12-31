# Merging a designer into the redesign recipe {#merging}

The recipe (`../../uiux/references/redesign-recipe.md`) is one playbook that `uiux` runs on every design pass (the plugin owner's call, 09/12/2026: one merged recipe, not a file per designer). Merging is editing it so it still reads as one recipe, with each move credited to who showed it.

## Where the merge lands {#where}

The merge belongs in the recipe set (§ Adding a designer):

- a designer who already has a `redesign-examples-<name>.md` stays in it;
- others go in `redesign-examples.md`, or in a new file of their own when they would take it past 40 KB.

`uiux/SKILL.md` already sends every pass to the recipe set and has almost no room left, so a designer's name or a new rule there adds nothing and breaches its size ceiling (the headless test of 09/12/2026 added "name Mahsa's or Johnathan's block" there, which is why this is written down).

Which copy you are editing decides whether the merge survives:

- A **source checkout** is a git repository whose root holds `.claude-plugin/plugin.json` naming `syafiqkit`. When the current folder is one, edit its recipe, even if the skill itself loaded from the cache (the plugin owner's machine installs from a copy of its own checkout).
- An **installed copy** is the other case: its path contains `plugins/cache/`. The next `claude plugin update` replaces the recipe there, losing an in-place merge without a word. Instead:
  - write the drafted recipe edits and the catalogue to `learn-<handle>.md` in the current folder (`designer.md` § Hand over);
  - offer to open an issue or pull request on `syafiq555/syafiqkit` carrying those written blocks as edits to the `skills/uiux/references/redesign-*.md` files, never the images, which the public repo would publish;
  - the version bump and CHANGELOG are the maintainer's.

`taste` takes public-page requests from `uiux`, so a new recipe section about public pages stays invisible to it until `taste/SKILL.md` step 1 names it, as it does § Give it its own identity (11/12/2026: a fresh headless run missed the section until it did).

## Sorting each recurring move {#sorting}

A move is recurring when it shows in two or more of the designer's redesigns; one post makes an example, not a move. For each:

| It is | Do |
|---|---|
| Already a step or a step's example | Add the new designer's example beside the old ones in that step's row, credited |
| New, and a step owns it | Add it to that step's row, credited, with its own not-when |
| New, and no step owns it | Add a step only if it applies to most screens; otherwise it stays an example-level move inside its blocks |
| A clash with an existing move | Keep both as a scenario choice (below) |

**Put what a reader needs early,** because a headless `uiux` run on 09/12/2026 read only the recipe's first 70 lines (the lookup table and the steps) and never reached the blocks or the look sections, yet acted on what those lines said. A move meant to change behaviour therefore belongs in a step row or a scenario line, and a check meant to run in the sentence above the steps table. The blocks and look sections hold the detail a reader opens on purpose.

## Scenario choices {#clashes}

Check a new move against more than the recipe: `../../uiux/app-kit/references/app-screens.md` (tables, cards, dark colours) and `../../ui-motion/SKILL.md` § Shared values (durations) bind a screen too, so a new move that disagrees with them loses, and its block says so.

A clash is two moves that cannot both apply to one screen, for example:

- one designer keeps the brand colour and changes only structure, the other recolours;
- one shrinks the tab bar to icons, the other enlarges labels.

Write it where the existing move lives, as a line under the step it concerns:

```
**Choose by scenario:** <designer A>'s <move> for <screen type> where <job> (<example>);
<designer B>'s <move> for <screen type> where <job> (<example>).
```

Take the screen and job from the posts themselves, so the choice rests on what the designers did rather than on your taste. If the posts don't separate them (both designers used their move on the same kind of screen), say so and offer both as options to the user on that screen, the way § Find your example already handles two disagreeing blocks.

## Adding a designer to a shared recipe {#first-merge}

The set is these files in `../../uiux/references/`:

- `redesign-recipe.md`: the steps, the lookup table, one look sub-block per designer.
- `redesign-examples.md`: Mahsa's and Ariakit's blocks.
- `redesign-examples-adrien.md`: Adrien's blocks.
- `redesign-examples-ale.md`: Ale's blocks and component picks.
- `redesign-examples-omar.md`: Omar's identity, app and bar blocks.
- `redesign-examples-glide.md`: The Glide Studio's phone motion and state blocks.
- `redesign-examples-kia.md`: Kia's marketplace, landing, checkout, transfer and sign-in blocks, and the thirty named styles.
- `redesign-examples-zee.md`: Zee's whole apps, three-colour landing pages and motion list.
- `redesign-examples-sushrut.md` and `redesign-examples-sushrut-features.md`: Sushrut's card, list and form blocks, and feature ideas on real apps.
- `component-rules.md`: avatars, button states and form fields, each rule checked at its source, with a designer's pick that no source states marked by name; a designer's component tips go here the same way.
- `redesign-sources.md`: post counts, phrase counts, how each designer shows a redesign, source links.

A block whose heading names no designer is Mahsa's.

A new designer adds:

- a look sub-block in the recipe;
- a showing paragraph and a sources bullet in the sources file;
- their name in every block heading.

The merge has kept every block anchor when `grep -c '{#' redesign-*.md` is no lower afterwards.

These places name the designers by hand, so each stays stale until it names the new one:

- the recipe's opening line;
- § Each designer's look, its line on how far to trust each one;
- § Find your example's opening paragraph (which designer phone and desktop screens start from, and which examples file an "<Designer>" name opens);
- the recipe's § Examples line, and this section's file list when a designer gets their own examples file;
- every per-designer paragraph of the sources file (Designers, words counted, showing, other posts, read dates, link bullet);
- each look sub-block's "Not for" line (it names which designer fits instead);
- the "To deal Mahsa's look" paragraph, if the new look becomes a dealt style;
- when the new designer adds a first-pass detail: § Details a first pass misses, plus the build check above the seven steps (its count of misses included).

## Lookup rows {#lookup}

Each new block joins § Find your example's table: add it to an existing row whose screen and job match, or add a row. An admin row is for blocks whose admin reading is real. Name it in the table as `<Designer> <words from its heading>` ("Ariakit sidebar gaps" for "Side menu fix: Ariakit's sidebar gaps"), so a grep for those words opens the block.

## Look and tokens {#look}

A designer with a distinct look (radius, type, density, colour habit) gets a look sub-block: fits, marks, not-for, and measured sizes if you measured them on full-resolution frames. Its shape, with an invented designer:

```
### Jo Example's look (@joexample) {#look-joexample}
- **Fits:** dense finance and admin phone screens where people compare rows.
- **Its marks:** 8px radius, condensed sans for figures, one accent colour, hairline dividers instead of cards.
- **Not for:** photo-led consumer screens (Mahsa's look fits those; the clash is written as a "Choose by scenario" line under the step it concerns, § Scenario choices).
- **Sizes** (if measured): one table as under Mahsa's, each row naming its posts.
```

Adding them as a dealt style in `uiux`'s app-kit library is a separate decision for the user, taken apart from this merge.
