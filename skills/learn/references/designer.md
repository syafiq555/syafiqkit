# A designer's redesigns into the uiux recipe {#designer}

The point is `uiux` designing differently next time: each redesign becomes an example block the recipe can match to a screen, and each move they repeat becomes part of the recipe, or a scenario choice where it disagrees. An example block's shape is the schema, so read the recipe (`../../uiux/references/redesign-recipe.md`) § Find your example and one block (`redesign-examples*.md`) before cataloguing. Step numbers below are those of `../SKILL.md`.

## Ground rules for the recipe {#rules}

- **An example is written moves plus a post link**, never their image. The designer is credited by name and handle in the recipe's opening line and in `redesign-sources.md`.
- **Readers take quoted words and counts as the designer's**, so a job line ("so you can compare trains at a glance") comes from their caption or transcript word for word, or is marked as yours, and a count is an exact-phrase count you ran.
- **Edit the recipe only in a source checkout** of the plugin (`<checkout>/skills/uiux/references/redesign-*.md`), even when this skill loaded from the cache, because an update replaces an installed copy and loses the merge without a word (📖 `merging.md` § Where the merge lands). On an installed copy, draft the edits in the scratch folder's `draft.md`.

## Sorting and size (steps 2 to 4) {#sort}

Type each post from its caption (📖 `catalogue-schema.md` § Every post). The full fetch is for:

- posts typed redesign or concept;
- posts whose caption doesn't settle the type ("Part 2", hashtags only);
- posts typed otherwise whose caption describes a before and after of their own screen. A tool promo often does, so grep the captions (10/12/2026: 11 such posts, three of them dashboards). Those count as concepts from here on.

None typed redesign or concept ends the recipe path: report the counts, ask whether the unclear ones are worth fetching, and write nothing to the recipe. Motion reels the user wants for films carry on instead (📖 `notes.md` § Films).

Over 50 to fetch, the question gives the counts per group with two or three captions each and offers all of them, redesigns and concepts only, or the newest N. A run nobody can answer (headless, scheduled) takes redesigns and concepts, newest first, up to 50, and reports the rest as "not fetched".

Fetch images or slides, a 12-frame contact sheet per video and the voiceover transcript. Most of a designer's reasoning is spoken, not captioned, so a video with no transcript is half-read. A slideshow's slides are its transcript, so its music can be left alone.

## Catalogue and check (steps 5 and 6) {#catalogue}

About 12 fetched posts per agent. With 12 or fewer, read the sheets and transcripts yourself and skip the agents (done so for 12 reels, 17/12/2026). Each brief carries 📖 `catalogue-schema.md` and "read-only, write only your one output file". Each agent confirms or corrects the caption-based type from what the post shows.

The check is done when three rows from different agents hold up against their frames and transcripts, the phrase counts come from a script re-run rather than from the rows, and the chain reconciles.

## Merge into the recipe (step 7) {#merge}

📖 `merging.md` for where it lands, how each move sorts, and the scenario-choice format. Each recurring move is already in the recipe (add the example as evidence), new (add it to the step that owns it, or a new step only if no step does), or a clash. A clash keeps both as a scenario choice naming the screen and job each suits, so the recipe grows in range instead of flipping with each new designer (the plugin owner's call, 09/12/2026). Add new examples to § Find your example's table under the screen and job they serve.

**A component tip is checked before it becomes a rule**: one haiku researcher per component (avatars, buttons, forms) looks for each claim at published design systems and usability research, you open every page a rule will cite, and the result goes into `../../uiux/references/component-rules.md` with the source named on that claim alone. On 27/12/2026 four of seven claims about buttons did not hold (errors shown on the button, a label that changes along with its pressed state), and a judge still found three rules credited to a page that says something else. Tips from a feed's older years mostly repeat the skill: 55 carousels from 2022 and 2023 gave a handful of rules.

Which-component-when captions, with post links, go into that designer's `## Which component` section, or into a new one at the end of their examples file headed `## Which component, from <Designer>'s posts {#<name>-components}` (that file then joins the table's "Which pattern" row). In a split run, read the other share's captions here too, for principle tips.

Then `wc -c` the `redesign-*.md` files: one past 40 KB gets `refresh-instructions` before scoring, because a session stops reading near the top of the recipe (09/12/2026: the Ariakit merge took it to 59 KB and the owner had to ask for the refresh).

## Score the merged recipe {#score}

Use `score-loop` against the rubric (📖 `catalogue-schema.md` § Rubric). Stop at 18/20 from a fresh judge plus one fresh headless session that, given a real screen to fix, opens the recipe and uses a new designer's example. Send that session one plain request per new file or new job, through `/syafiqkit:read-summary` as the owner types it, and read which files it opened: on 27/12/2026 the first two runs opened none of the new rules (one never reached `uiux`), until `uiux`'s first step named them. On an installed copy, score the drafted file and skip the headless session: nothing it opens has changed.

## Hand over (step 8) {#handover}

Add to the counts which moves joined the recipe and which became scenario choices. On an installed copy, first write the drafted blocks and the catalogue to `learn-<handle>.md` in the current folder, give its full path, and say plainly that `uiux` will not use them until they are merged upstream (📖 `merging.md` § Where the merge lands). The scratch folder is deleted only after that file is written, and in a split run after the notes share too.

## Worked example {#worked-example}

Mahsa Nasiri (@uidesignmahsa), 08/12/2026, done by hand before this skill existed: 99 of 135 posts reached, 21 redesigns and 1 concept catalogued by 8 haiku agents; her seven recurring moves became the recipe itself. Every gotcha in `fetching.md` dated 08/12 came from that run.
