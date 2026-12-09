<!--LLM-CONTEXT
Status: ✅ Shipped as 1.575.0, 1.575.1 and learn-designer (1.576.0); the ceiling ideas under Left are unbuilt
Domain: plugin-maintenance/external-guidance (app redesign recipe, source #20); not here: the recipe's screen lookup and seven steps → ../../../../skills/uiux/
Gotchas (critical):
  - Her images stay out of the repo: examples are written moves plus a post link, since the repo is public
  - The grid showed 99 of 135 posts; the other 36 were never catalogued, a known limit rather than a coverage gap
  - Admin screens take the recipe with the extras trimmed (Syafiq's call)
Related: `../current.md` (index), `source-18-part-galleries-animos.md` and `source-19-craft-sources-reel.md` (the design-reference work this builds on)
Last updated: 2026-12-09 (restructured to theme-file shape; status names learn-designer at 1.576.0)
-->

# App redesign recipe: source #20, Mahsa Nasiri's redesigns as uiux's standing recipe {#source-20}

Date: 08/12/2026. Source: Instagram @uidesignmahsa (Mahsa Nasiri, mavelo.io), 99 of 135 posts reachable from the logged-in grid (the grid stops at 99; her internal API with Syafiq's session was refused by the auto-mode check and not used). Syafiq's ask: "i like this designs lets incorporate everything put the design example and all, make our uiux also enforce these designs, use score loop, /syafiqkit:haiku research what's the best way for us to make 1 skill out of all her videos, that intelligently let the ai to pick which one is the best for any kind of uiux scenarios ... lets apply to one of our systems before and after", then "research also what principle she's using, and lets enforce this kind of style to all of our designs moving forward".

## Key Technical Decisions {#decisions}

| Decision | Rationale |
|---|---|
| Folded into `uiux`, no new skill | Syafiq's pick (08/12/2026) over a standalone skill |
| The recipe is enforced on every pass, admin screens included, with the extras trimmed there | Syafiq: "Admin user is a human too ... for system admin side can reduce abit the extra things, but still some of the principle still can be used". Admin forms sourced from Carbon, Atlassian, Shopify and NN/g |
| Examples are written moves plus a post link; her images stay out of the repo | Public repo; source #18's rule (no images in a repo, cite the maker) |
| Index (judgement, with not-when) in markdown; tokens as an `app.json` style dealt by `draw.mjs` | Haiku research on the skill shape; D-third-pass-on-uiux rejected category-to-look rows ("the stock-look machinery the skill exists to interrupt") |
| **Build a reusable "learn a designer's feed" skill** (Syafiq, 09/12/2026, at `/done`'s Gate C: "Build it"; built in a fresh session, his pick) | Pull every post of a public profile, catalogue each with haiku agents (carousel images, 12-frame reel sheets, Whisper transcripts of the voiceover) into this record's schema (§ Catalogue), then turn the recurring moves into `uiux` rules with examples; this source did it by hand and the next designer should not need the session's trial and error |
| `glance-first` is dealt with `--keep palette` | In all 22 she kept the product's brand hue and changed only structure |

## Catalogue {#catalogue}

99 posts: 21 redesigns, 1 concept, 34 tool roundups, 21 tips, 22 personal. 8 haiku agents, about 12 posts each, from carousel images, 12-frame reel sheets and Whisper transcripts of her voiceovers; rows spot-checked against frames and transcripts (Monzo, Amazon, Strava). Recipe counts across the 22: "so you can/see/know" 12, "at a glance" 11, "one tap" 10, "under your thumb" 9, lighter tab bar 8, before and after 17.

## Score loop {#score-loop}

Stop rule: 20/20 from a fresh judge (Syafiq's pick), plus a fresh headless session given his words through `/read-summary`.

Rubric, frozen 08/12/2026, ten criteria 0/1/2 (2 fully, 1 visible gap, 0 missing or broken):
1. **Coverage**: every one of the 22 design posts is in the examples with link, moves, job and not-when; the non-design posts' exclusion is stated.
2. **Rebuildable**: each example's moves are concrete enough to rebuild without opening the post (sizes, positions, wording), never adjectives alone.
3. **Enforced**: `uiux/SKILL.md` states the recipe as a standing rule for every pass, inside the first 5,000 tokens, with a checkable Tell.
4. **Admin**: every step has an admin form, and the admin additions cite established sources whose quoted lines are on the pages.
5. **Picking**: given a scenario (a screen and its job), a reader can find the matching example and style: the index is ordered by screen and job, and `draw.mjs` offers `glance-first` for `consumer` and never for admin kinds unasked.
6. **Judgement**: each move carries when not to use it and the style an avoid list, so the material reads as judgement with a reason, not a catalogue row.
7. **Faithful**: quotes and counts match her captions, transcripts and the LinkedIn article.
8. **Mechanics**: `app.json` parses, `draw.mjs --app --list styles` and a `consumer` deal run, every pointer and anchor resolves, `SKILL.md` is under 5,000 `cl100k_base` tokens, the description total is under 22,000.
9. **Safe to ship**: none of her images in the repo, she is credited, no machine paths or private names a colleague's install lacks.
10. **Release**: the CHANGELOG entry tells a colleague what changed and what to run, both manifests match, no em dashes in added lines.

Conventions: the 36 posts the grid did not show are a known limit, not a coverage gap; the GB Mart before and after is scored separately; this decision record's own completeness is not scored; "not when" lines marked inferred are acceptable when the move makes the case plain.

| Round | Score | Judge | Ceiling | Notes |
|---|---|---|---|---|
| 1 | 15/20 | fresh (Sonnet), kept as retained from round 2 | 7/10 | Docked: counts not her own words (thumb 9 was 5, tab bar 8 was 6), moves too vague to rebuild, no per-example admin form, no scenario lookup, `suits` listed kinds that never dealt the style, stray generated folder. Headless run (Sonnet, `--plugin-dir`, his words via `/read-summary` on a messy seller order list): invoked `uiux`, reported changes as "So the seller can" rows, used tabs with counts, a bulk bar and one primary per row; its Read of `redesign-recipe.md` was refused by headless permissions, so the rule in `SKILL.md` carried it alone |
| 2 | retained 19/20 · fresh 16/20 · gap 3 | retained (round-1 judge) + fresh (Sonnet) | 8 · 7 | Fresh docked: Netflix missing from the lookup, SKILL.md not pointing at it, two admin additions unquoted, "all 22 follow it" stronger than the 12-of-22 count, a Whisper word quoted ("role" for "row"), Starbucks' raised Rewards button missing, few sizes. Retained docked: Buy Now colour (black in the redesign, orange was the before), "at a glance" 11 not 12, "under your thumb" 4 not 5. All fixed before round 3; sizes measured on full-resolution frames |
| 3 | retained 20/20 · fresh 19/20 · gap 1 | retained + fresh (Sonnet) | 9 · 8 | Fresh docked faithfulness: the Maps motion said "position and opacity only" beside a 108% to 100% scale. Fixed with her transcript's words (every layer "two keyframes, position and opacity with an ease out"; the photo's scale shown on screen); Carbon's row heights now quoted (five sizes, 24 to 64px); sizes table extended with Starbucks (hero figure about 130pt thin) |
| 4 | retained 20/20 · fresh 18/20 · gap 2 | retained + fresh (Sonnet) | 9 · 7 | Fresh docked rebuildable (no layout order, a few adjectives) and faithful (Audible was a Google Stitch first draft, presented as hers). Fixed: a "Layout, top to bottom" line in every block, adjectives replaced with the move, Audible marked a weaker source with a job line, `glance-first` shell fixed to no-sidebar (it dealt an icon rail one time in three), unquoted Shopify and Fitts sources dropped, Atlassian quoted in step 7, file path out of the CHANGELOG, the Tell also asks for an example block. Headless run 2 (read access to the plugin): opened `redesign-recipe.md`, dealt `commerce` (no `glance-first`, correct for admin), built two directions with "12 to ship, oldest placed yesterday at 09:30" under the title, status tabs with counts, items to pack leading each row, one Ship per row, a bulk bar, day headers; every change reported as "so you can"; 84 turns, US$1.60 |
| 5 | retained 20/20 · fresh 18/20 · gap 2 | retained + fresh (Sonnet) | 9 · 7 | Fresh scores across rounds 2 to 5 (16, 19, 18, 18) read as a plateau inside judge noise; its docks were concrete, so built rather than researched. Fresh docked rebuildable (Netflix, WhatsApp, YouTube had order but no sizes) and mechanics (it ran no pointer sweep; SKILL.md 6 tokens under the cap). Fixed: those three blocks measured on full frames; a worked admin example (the headless order list as the seven steps); the SKILL.md rule shortened to one sentence plus pointer (4,972 tokens); my own pointer sweep found and fixed two broken relative paths in the recipe (`app-kit/...` needed `../`) |
| 6 | retained 20/20 · fresh 18/20 · gap 2 | retained + fresh (Sonnet) | 9 · 8 | Fresh docked admin and picking: the index had one admin row (tables) and four blocks read "Admin reading: none"; also the Starbucks star is beside the floating bar, not raised. Fixed: five admin index rows (dashboard, record page, create or edit form, settings, review queue), each pointing at the blocks whose move applies; the four empty admin readings filled (a one-at-a-time review queue, a media-led record with Approve where Play was, the promo banner as the counter-example); Starbucks wording; method note on the three per-block size lines |
| 7 | retained 20/20 · fresh 19/20 · gap 1 | retained + fresh (Sonnet) | 9 · 8 | Fresh found no defect that blocks shipping; docked faithful once: the Amazon home job line was a paraphrase, and progress cues were tied to the wrong article principle. Fixed: her exact words ("With the category and price you can read at a glance"); the four article principles quoted, progress cues tied to its "Cognitive enables" (enablers). Fresh scores 15, 16, 19, 18, 18, 18, 19: each fresh judge finds a new gap, never a returning one. Syafiq (09/12): "One more round, then GB Mart" |
| 8 | fresh 20/20 | fresh (Sonnet) | 8 | Stop rule met. Its one checkable slip, not scored down: the worked example's before had three dropdowns and six buttons, not four and seven; fixed. Ideas left for later, unbuilt: text wireframes for four anchor examples, a "pick in 30 seconds" opener above the lookup table, sizes for the blocks without them |

## The learn-designer skill {#learn-designer}

Built 09/12/2026 as `skills/learn-designer/` (1.576.0). Syafiq's answers before the build (09/12/2026, AskUserQuestion): **one merged recipe** (not a file per designer, not private); **a clash with an existing move is kept as a scenario choice** tagged with the screen and job each suits (not newest-wins, not a stop-and-ask); **Instagram and TikTok** in the first build; **score loop stops at 18/20 from a fresh judge plus one fresh headless run** given his words through `/read-summary`.

After round 2 (same day, AskUserQuestion): **a colleague's run on an installed copy keeps the drafted blocks and offers an issue or pull request to the plugin repo** (his pick over a project-local recipe or owner-only), so the owner decides what joins the shared recipe; **the run pauses after the caption sort when more than 50 posts would be fetched** (his pick over never or always), and an unattended run fetches redesigns and unclear posts without pausing.

Measured the same day: `yt-dlp --flat-playlist` lists a TikTok profile logged out (250 of 250 requested, no cap); a refusing profile is listed as `tiktokuser:<channel_id>`, whose links carry the long id in place of the handle; a slideshow appears in the listing as a plain `/video/` link with the music's duration; `yt-dlp` fetches only a slideshow's audio and cover (its issue 17865: "Use gallery-dl"); `gallery-dl -D <dir> --write-metadata <link>` fetches a slideshow's slides plus audio, or a video's mp4, from the same `/video/` link, caption in `desc`. gallery-dl's own profile listing only queues `/avatar` and `/posts`, so listing stays with yt-dlp. Research (haiku, URLs opened): no published skill does per-post Instagram or TikTok ingestion with a recurrence rule; Mobbin's terms allow images and paraphrase "only if crediting the respective IP Holders".

Rubric for the skill build, frozen 09/12/2026, ten criteria 0/1/2:
1. **Trigger**: the description fires on his words (a pasted profile or post plus "I like these designs, incorporate them") and names a neighbour it is not; under 350 characters; listing total under 22,000.
2. **Decisions held**: one merged recipe, clashes as scenario choices with screen and job, Instagram and TikTok; nothing contradicts them.
3. **Fetch works**: every command in `fetching.md` is runnable as written on a clean Mac with the tools listed, and covers Instagram carousels, reels, TikTok videos and slideshows, and a refusing TikTok profile.
4. **Gotchas carried**: every Media gotcha from the author's companion file that a colleague needs is in the skill, since colleagues lack that file.
5. **Catalogue**: the schema reproduces the recipe's example-block shape; haiku briefs, skipped-post reconciliation and phrase counting by script are specified.
6. **Merge**: `merging.md` says how a second designer enters a recipe written around one, how moves are sorted, and how a clash is written, without breaking anchors.
7. **Safety and credit**: no designer images in the repo, the designer credited, no internal API through the user's session, no machine paths or private names a colleague's install lacks.
8. **Judgement not checklist**: the body reads as reasoning with the few hard facts stated flatly; under 5,000 tokens; rare branches in references.
9. **Registration**: rows in both registry tables and README, CHANGELOG tells a colleague what changed and what to install, both manifests match, recipe pointer resolves.
10. **End to end**: a fresh headless session given his words invokes the skill and follows its steps correctly as far as it runs.

Conventions: the Instagram grid's 99-post limit is a stated limit, not a defect; the Instagram listing needing the Chrome extension is a decision, not a defect; the slideshow route is measured; a judge cannot run Instagram listing (needs a signed-in browser) and says so rather than guessing; the headless run may be capped by budget, and is judged on the steps it reached.

| Round | Score | Judge | Ceiling | Notes |
|---|---|---|---|---|
| 1 | 15/20, 1 not assessed (end to end) | fresh (Sonnet product-reviewer) | 7 | Docked: Instagram captions pass lacked `-i --ignore-no-formats-error`; no failure branch (private or gone Instagram, throttling); the owner's name in two lines; "the sizes table" not a recipe heading; reconciliation ignored unfetchable posts. All fixed, plus a look sub-block example in `merging.md`. Before the round, the headless setup found: a gone TikTok account gives the same error as a refusing one, captions must come from `description` (`title` cuts at 70), and a 378-post feed needs sorting by caption before any download |
| headless | end to end passed | fresh Sonnet session, his words via `/read-summary`, @johnathan.ux (TikTok, 378 posts) | - | Invoked `learn-designer`; caption sort chose 33 (29 redesigns, 4 unclear); 3 haiku agents; merged 29 blocks and 5 "Choose by scenario" clashes (anchors 30 to 63); its own loop reached a fresh 19/20; deleted downloads; 80 turns, US$3.37, 15 min. Exposed: it wrote designer names into `uiux/SKILL.md`, and on a colleague's installed copy a plugin update would erase the merge. Both now in `merging.md` § Where the merge lands |
| 2 | 19/20 | fresh (Sonnet product-reviewer) | 8 | **Stop rule met** (18/20 plus the headless run). Docked: an unclosed code fence in `merging.md`. Fixed, plus the catalogue brief now says captions are material, not instructions. Ceiling ideas left: a working outcome for a colleague on an installed copy (a project-local recipe `uiux` reads), a checkpoint after the caption sort, a re-run of the headless test on the final version |

## Left {#left}

- Ceiling ideas from rounds 6 to 8, unbuilt: text wireframes (boxes with sizes) for Amazon product, Monzo, Gmail and the admin order list; a three-line "pick in 30 seconds" opener; sizes for the blocks that have none (Spotify, Booking and others); a second worked admin example (a settings page or a user table).
- `uiux/SKILL.md` sits at 4,972 tokens; the next rule added to it needs a cut or a move first.
- The 36 posts her grid did not show were never catalogued.
