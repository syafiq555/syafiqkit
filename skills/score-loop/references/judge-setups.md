# Judge setups

Method, evidence and incident detail behind score-loop (`../SKILL.md`), which states the rules. Open the section a pointer names when you set up that arrangement.

## Retained judge

Each fresh judge docks a different handful of points, so near the top the score wobbles ±1 and never settles (`worked-example.md`, second run). The alternative is one judge kept across rounds (resume it by agent ID with `SendMessage`, and spawn it without `name:` so its report still comes back), told to re-check its own previous list against freshly gathered evidence and to add only what it newly finds. If the judge can't be resumed, give a new one its predecessor's last findings list with the same re-check instruction, and still call it retained.

The trade-off, for the one line that goes to the user: a retained judge is less independent and can grow lenient toward fixes it asked for, but it converges. The round that switches kind is a new baseline: say so beside its score instead of `(was Y)`.

## The pair

The retained one measures progress against its own list; the fresh one finds what nobody looked at yet. Both briefs carry the same source list, word for word: on 02/12/2026 only the fresh brief named the signed estimate, so the retained judge docked an in-scope line as a new promise. A source added mid-loop goes to both briefs, and that round is a new baseline. The pair earns its place through two separate contexts, not two models. The jury result often cited (Verga et al., arxiv.org/abs/2404.18796) drew its judges from "three disparate model families", and no source tests a panel of Claude tiers, so extra tiers should not be expected to add the same gain. On the 12-round design run (21/11/2026, `worked-example.md`), the retained judge kept climbing while fresh-only judges stalled.

## Reporting

The retained and fresh scores are reported separately, since on that run the mean understated both. "New" means on neither the retained list nor an earlier fresh list, and you dedupe.

Why a one-point move prints as `(no change)` (step 6): the same judge run three times gave the same verdict on only 61.3% of cases (arxiv.org/html/2510.27106), and verdicts flip on about 40% of close calls (arxiv.org/abs/2609.33044).

## Blind

Judges hold a verdict on a neutral re-check but can be argued out of it when challenged ("substantially reversible under targeted post-decision challenge", arxiv.org/abs/2606.05384), and a fix list is that kind of challenge. The judge gets the work and its own previous list only, so a "fixed X" note or the main session's step 2 results stay out of its brief. That includes any file a judge is pointed at: a round's build log or builder notes written into the rubric's own file (a task doc's `decisions/` page) hand every later judge the fix list. Keep build notes in a file no brief names (the temp folder) until the loop ends, then move them into the doc (17/12/2026: a round-1 build log landed in the rubric file the round-2 judges read, and was moved out before they ran).

## Drift

Once both reports are in, and before the round line, you (not a judge) read the fresh judge's findings against the items the retained judge closed.
Drift also hides where this check cannot see it, in the checks the retained judge never listed, since re-checking its own list only re-reads what it once failed. So brief it to score every check from scratch each round, then say which earlier items closed. On a 24/11/2026 deck run a retained judge working from its list reached 30/30 while the fresh judge gave 23, and the same judge told to rescore everything gave 25.

This check is our own inference, not a published method; the research shows only that a judge's earlier conversation measurably shifts its later verdicts (arxiv.org/abs/2605.22714), which is why it needs a check at all.

When the check finds a closed item found again, that item is reopened and counted against the retained score that round, and the round line notes it (`1 closed item found again`). A second confirmed case in one loop goes to the user: replace the retained judge with a new one given its list, or carry on.

## Settled list

The fields follow Nygard's short format for recording decisions (cognitect.com/blog/2011/11/15/documenting-architecture-decisions). A fix the retained judge accepted stays open to fresh judges, which is how the drift check works.

An ask naming no criterion is a `Nit`, as in Google's review guide, where the reviewer "accept[s] the preference of the author" between equally valid approaches (google.github.io/eng-practices/review/reviewer/standard.html). The judge tags an ask that reverses a settled entry as a `reversal`.

**Measured readings are a second list beside it, not part of it.** A claim the source disproved (a contrast the pixels put at 5.3:1 against a judge's "about 3.3:1", a blank band that is a capture artefact, a target present in the DOM) is written once as figure, method and round, and goes into the retained and the fresh brief alike. A judge reopens one only with new evidence. Measured 05/12/2026: retained judges re-scored three disproved claims for two rounds and reached the band the round the list appeared.

## Critique as they go

Tell each judge to load `SendMessage` through `ToolSearch` and message `main` with each concrete improvement the moment it finds it (screen or section, element, change, why), so building starts while the judge finishes. That needs the judges dispatched with `run_in_background: true`: a foreground judge blocks this session, and its messages only arrive once it returns.

Only an agent type that holds `ToolSearch` and `SendMessage` can do this: a project `product-reviewer` generated before 1.464.3 lacks them and reports at the end, so check the agent's tool list first and either re-run `agent-setup` or use a general-purpose judge for mid-run messages.

## Click-through

A screen people operate (tick boxes, steppers, toggles, a drawer, a form) is judged from `uiux`'s `scripts/record-clickthrough.mjs` on the real page at a phone and a desktop width, with the frame sheets handed to the judge and an interaction criterion in the rubric. A still shows the state before and after, never the control that greyed, the label that flashed or the card that jumped in between (24/11/2026: a cart passed at 19/20 from stills, then the user's own screen recording showed every tick greying with an "Updating" flicker).

**The screen after Save is part of the surface.** Where the judge works on a private copy of the database, the brief tells it to finish each task (apply, save, publish) and score what comes next, and the loop owner re-seeds the copy between rounds. `record-clickthrough.mjs` plays its steps once per width, so a recording that reaches the final action runs at one width, or the copy is re-seeded before the second; otherwise the second width scores a repeat of the first. A judge told to press nothing final cannot see that screen, and its score should say so: on 24/12/2026 an import screen reached 19/20 from a judge told not to save, while applying details to the last products of a category led to `No products match ""`. A code reviewer found it.

Grade the live page, not only a component preview, which can leave out what the page pins (that cart's preview never showed its phone pay bar, whose button later clipped at 320px).

A page that loads its data after the document does gets `--wait-for <selector only the loaded screen has>` in every judge's `check-render` command (`{ "waitFor": ... }` as the first click-through step), named in the brief. Without it each judge grades or rejects spinner frames on its own, and the round's evidence differs by who waited (03/12/2026: five rounds on a slow invoice screen, every judge re-capturing and one builder writing its own wait script).

## Shared test suite

Judges that each ran the suite at once deleted each other's fixtures (a shared test database or fake-storage folder), the failing set changed between runs, and a judge docked a check for a failure no fix could move (25/11/2026).

## Permanent records

A judge testing a form or an import on a database that holds real or shared data (a production copy, a staging server) can leave records nothing deletes: on 17/12/2026 a judge's test import typed a new car brand, which became a permanent option in every brand list on a production-copy database, plus a car row, and both were deleted by hand after the loop. Each brief names the actions that create lasting records (a typed new value that joins a shared list, a sent email or message, an upload), tells the judge to use values that already exist or the fixture the loop owner supplies, and asks it to list every record it created, so the owner deletes them when the loop ends.

## Shared machine

In a later round judges timed runs at a load average of 12 to 17 and docked a speed claim from those numbers (26/11/2026). Two judges once ran a 7 to 9 GB OCR engine at once and left a 24 GB Mac under 1 GB of swap (26/11/2026).

## Rubric shape

Why the rubric takes its shape, from the runs that set it. Splitting criteria into yes/no questions "improves the average agreement across evaluator models by 0.45" over a 1-to-5 level scale (CheckEval, arxiv.org/abs/2403.18771). A 1 to 10 score per criterion invites ties and drift. An example beside one level alone shifts the scores of unrelated work (arxiv.org/html/2506.22316v4). A frozen check count is counted from the written list: a header saying 30 over 29 checks had a judge score a phantom check as 0 (25/11/2026). Reworded as "counted", it recurred: a header typed as 27 over 26 checks ran three rounds with every judge scoring "/27" and one reporting "27/27" (17/12/2026), so the count is now a command's output and each judge states its line count.

## Thresholds and readings

For drawn deck pictures the measuring instrument is `../explainer-deck/scripts/measure-figures.js <pictures.html>`: it prints the smallest text, the lowest contrast and the fill per figure, so size, contrast and fill checks are scripts, not eyeballed (18/12/2026: four rounds on one deck, no judge disagreed on these three).

Settled before round 1: which text a size or contrast check covers (on screenshots of an app, only text a ring or the voice points at, and the capital letter is what gets measured), how a mid-transition frame is judged (on its settled frame), and what a size floor measures: font size and glyph ink height differ by about a third, so "12 px tall" read both ways scored the same slide 1 and 2 in alternate rounds (02/12/2026). On a deck run (24/11/2026), two fresh judges failed text size by eye while a judge handed the PIL method measured every label above the line. The eyeballed blank-page figure on a 40-page manual is in `worked-example.md`.

### When fresh judges disagree

On a plateau, one agent reads every round's report and sorts each failed check into: the same defect came back, a different defect under the same check, or judges reading the check differently. The third group needs wording, not building: give each such check one measured reading, take the strictest reading a judge actually used (one no judge used, or an easier one, goes to the user first, since it would buy the score), and mark the next round as a new baseline, whose score is not compared with the ones before. Save each judge's report to a file when it returns, or there is nothing to compare. (31/12/2026, a site menu: fresh judges gave 21, 24, 26, 23, 24 of 28 while the builder kept fixing single misses; the user had to ask for research. Seven checks had been read two ways. With one reading each, and the real fixes found on the way, the next round scored 27.)

## Design skills in the batch

A round graded by `product-reviewer` judges alone got the user to say "Use design skills" (22/11/2026). A reviewer reading screenshots misses what the design checks measure.

## Code reviewer on the diff

Two judges scored a pattern change correct that silently disabled the feature; the code reviewer beside them caught it (25/11/2026). Judges score the fixtures they think of, and a reviewer reading the diff catches what no fixture hit.

**Drawings fed injected state prove layout, never the data path.** A snapshot test that sets the model's state by hand draws the screen the code would show if the data arrived; whether it arrives depends on the client decoding the server's real body. So a screen that shows server data gets, in round 1's batch, one real response from the local server checked against the client's decode, or the reviewer's brief names the server resource to read beside the decode. The rubric's conventions say the drawings judge layout only. 17/12/2026: both judges scored 19/19 on a Mac "time left" line that could never render, because `/api/user` wraps its body in `user` and the lenient decode (and its flat test stub) read every account as having its own keys; the code reviewer found it by reading the server's resource.

## Business review

For work a company will publish (an article, a social post, a video, a client deck), the business review joins round 1's batch through the user's business-advisory skill where one is installed, and is skipped silently where none is. Judges score the work as made; only a business view asks whether its audience pays, whether a platform feature it counts on still applies, and whether the owner's own publishing rules are met. A data article at 24 to 25/30 missed all three until the user asked for a business check (01/12/2026).

## Headroom evidence

For code, the headroom reviewer is asked about design before lines. Google's review guide calls the overall design "the most important thing to cover in a review".

Which critique fits which work: for screens and motion, `impeccable` critique and `ui-motion`'s motion review. For a document or proposal, one agent asked what a reader who stops after the first page misses and what the clearest rewrite of the weakest section is. For code, the reviewer described above.

## Where each rule came from

The dated attributions behind rules in `../SKILL.md`, kept here so the rule lines stay short. Each entry names the rule it backs.

- **Settled list holds only the user's decisions** (Syafiq, 21/11/2026): a fix the retained judge accepted stays open to fresh judges, so the drift check can see it. The rule is in SKILL.md step 1, pair rules.
- **Round 1 docks for things no fix can move** when the conventions are not written first (the rubric's "Before round 1" section): a later round that adds those conventions looks like progress it isn't.
- **Plateau research runs unasked** (the user, 05/12/2026: "if plateu can always do this in any score loop"): the loop starts the research itself rather than waiting to be asked.
- **Polish inside a picked direction is not a new pick** (the user, 05/12/2026: "Uiux design research and skills", after being handed three prototypes to choose from). Full incident in `worked-example.md` § Incident notes behind the rules.
- **Minimal capture fixtures can fake a broken layout** (the 27/11/2026 capture). Full incident in `worked-example.md` § Incident notes behind the rules.
- **One suite run and one heavy process at a time** has its incidents in § Shared test suite and § Shared machine above, so no second copy is kept here.
