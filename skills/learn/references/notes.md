# A feed into the knowledge store {#notes}

A later session should use the store without being told to: `~/.claude/knowledge/INDEX.md` plus one note per post under `sources/<creator>/`. A session opens the index only when the work at hand matches a subject (📖 `../../_shared/references/knowledge-notes.md`), so a note earns its place by naming the decision it helps (`use_when`), and a feed with nothing decision-grade ends the run with that finding. Step numbers below are those of `../SKILL.md`.

## Sorting and size (steps 1 to 4) {#sort}

- A missing tool costs depth, not the run: carry on captions-only (`media_access: caption`), naming it and its install command.
- An id under `~/.claude/knowledge/sources/<creator>/`, as a note's name or in a note's `covers:` line, is filed, so report it as already filed.
- Captions are enough to type the rest: engagement bait is `not-knowledge` and stays unfiled, and a feed of nothing else ends the run.
- A single post link is a feed of one.
- Over 50, the choices are all, newest N or captions only. For one topic from a big feed, offer newest N kept by caption too: reading 52 captions took about 8 minutes on 12/12/2026 and picked out the 18 relevant posts. Captions carry most figures; the video adds spoken and on-screen detail.

## Films (an editor's or studio's reels) {#films}

- Keep every reel whatever its caption says, since the technique is in the frames and captions are sales copy. A captions-only run has nothing to file from, so it ends by saying so, and the size question offers only all or newest N.
- See each film yourself before briefing agents: a whole-film sheet at `fps=2` to pick the transitions, then `fps=10` over 3 s windows, cropped to the picture. For a handful, write the notes yourself.
- A reel may be the poster's own work or a filmed screen playing a client's film (a player's menu bar and an unrelated editor behind it say so), and the craft credit goes to whoever made it, so work out which.

**Motion reels the user also wants for films ("for motion clip").** Finding motion reels rather than screen redesigns does not end the job. The user still hears that the recipe gets nothing, and gets the reels' techniques filed as notes (`video` reads them). On a source checkout they also choose what gets built: open a few of the most instructive reels as contact sheets and ask through `AskUserQuestion` which moves to build, naming each by what the viewer sees. What they pick is built into `video`, and their footage and assets stay out of the repo.

## Catalogue and check (steps 5 and 6) {#catalogue}

A feed that reposts one format (the same grid of camera moves under each new sponsor) is filed as one note per distinct technique, not per post, since near-copies crowd the index and a search returns five of the same. Name each note after its best post, list the other posts it stands for in a `covers: [codes]` frontmatter line so a later run skips them, tell the user how many posts became how many notes (the check below lists the rest as having none, which is then expected), and write a handful like that yourself (31/12/2026: 40 reels, 9 notes).

Otherwise it is about 11 posts per agent. The finish line is one new file per post, `<scratch>/notes/<post code>.md`, shaped by 📖 `note-schema.md`, minus the filing fields and the `Checked by agent` section filing adds. One principle and one example keep a note from becoming a table of figures; a news figure (a price, a count) with no principle stays unfiled. The brief also says "Write tool, new files only" and to take proper nouns' spelling from the caption, since Whisper misspells them.

Before filing, check the shape with `python3 -I <skill base directory>/scripts/check-notes.py <scratch>/notes <scratch>/chosen.txt`: every frontmatter field, the three required headings, `Example` as one line ending in its claim tag with the `as_of` date, `Check later` at most one line, no long dashes, and which posts got no note (in a split run, the recipe's posts show there too).

Give an agent that returns no file or a malformed one one more run. A script can't see meaning, so open three notes against their input files too (when re-shaping filed notes, against the old note's wording: a rewrite can reframe a claim or flip a direction while every figure survives).

## Verify the claims, as leads (step 7) {#verify}

Each `Check later` line but `- none` gets a verdict (`CONFIRMED`, `DIFFERS`, `NOT_FOUND`, `UNVERIFIABLE_OPINION`) and the URL read, from one haiku batch, about 30 claims per agent. A `DIFFERS` can itself be the mistake, so spot-check at least two yourself before trusting any: on 09/12/2026 both were wrong (one compared a different fact, one a 2024 page with a 2026 figure).

When the user wants a skill changed from the feed, an agent's summary is not enough to write from: on 24/12/2026 one turned a study's finding round, and it reached a skill before a judge caught it. So open the page yourself for every claim that will enter the skill, whatever its verdict, and keep the sentence it rests on in view while writing.

## File it {#file}

On a first run create `~/.claude/knowledge/` and its `INDEX.md` header, and give a new feed its subject on the header's `Subjects:` line (📖 `note-schema.md` § Index). Overwriting would lose what an existing note records, so leave every existing note as it is (unenforced) and copy to `sources/<creator>/` as new files, adding `source_kind` (📖 `note-schema.md`), `verification`, `status: active` and the verdict list as the `Checked by agent` section. Stored verdicts say "agent, snippet level" and leave a note at creator's claim.

A hand edit to the index is lost, so run `python3 -I <skill base directory>/scripts/build-index.py`. A later recheck re-fetches the post, so the scratch folder can go.

Hand over also how many claims came back per verdict, and one example of a question the store now answers.

## Why a plain index and no embeddings {#index-choice}

Under a few hundred notes, one `grep` over a one-line-per-note index finds the notes and costs nothing to keep current, since it is rebuilt from the frontmatter after every filing. Past about 500 notes, or when questions stop sharing words with titles, revisit.
