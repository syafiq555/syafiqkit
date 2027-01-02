# Design Review: Dispatch and Merge

For two moments: dispatching the Design row's skills, and writing the Design row once they return.

## Which Screens Count

Something a person sees means any page, screen, template, component, stylesheet, email, deck or rendered document, including what this session built outside the repo (social posts, slides, films, a work-folder deck). (27/11/2026: TikTok previews built in a home folder got no design pass until the user asked "use score loop and design skills already ?"; round 1 then failed each on text size, safe zone and brand.)

A render check or a code or product pass does not stand in for the design review: on 14/11/2026 a redesigned admin screen passed both, and the user had to ask for the design skills.

## Dispatch

### `uiux`: grade the changed screens

A changed form, button or avatar is graded against `uiux/references/component-rules.md` too, one added field included, since a small edit often never opened `uiux` (split names, a masked phone field and a greyed-out submit are the usual misses).

`uiux`'s `scripts/check-render.mjs <url>` comes first on each: it takes captures at 320, 375, 768 and 1280 px in each colour scheme and measures what a screenshot hides (contrast on the real background, clipped text, overlaps, small tap targets, missing pointer cursor, uneven sibling cards, card-in-card, sideways scroll, em dashes). The grade comes from opening every capture and holding it against its siblings, the `-blur8` one included: the main element and groups should still separate when blurred. A screen that reads boring, plain, busy or without a focal point gets a finding naming its symptom and the move from `uiux/references/composition-moves.md`. A check-render FAIL or WARN ends as a fix or a named exemption with its reason, so the report carries no bare finding of that kind; one outside the change is exempted by a `--selector` run on the changed region, the full-page run kept as its record (`uiux/references/design-pass-details.md` § Captures).

A capture cannot show greying controls, flashing text or jumping content, so a changed screen with clickable controls (ticks, steppers, toggles, a drawer) also gets `uiux`'s `scripts/record-clickthrough.mjs` at phone and desktop widths, and its frames are where those show up. A built or redesigned screen also gets the `--from-load` and `--reduced-motion` recordings into the pass folder (`uiux/references/motion-routing.md` § Motion every screen ships). A screen with no motion moment takes `check-pass.mjs --no-motion-for <screen>`, and a one-element fix or an email takes `--no-motion`, with the reason said in the Design row.

A preview can leave out what the page pins, so the live page is measured as well as any component preview. The grade includes a words pass: every sentence and label on each changed screen, including strings the diff left alone, goes through the cut test in `uiux/references/designing-for-scanners.md` § Words. What was cut and what was kept on purpose fills the Design row's `words` field.

### `impeccable` critique

It runs on the changed screens with its own two isolated reviewers, working from the capture set `uiux` made (the `-top` and `-full` files; `-blur8` and `-blur20` are blurred on purpose). They can only judge what the captures show, and an error page or an empty list is a failed capture, so each one is opened and seen to show the changed state before the handover (20/11/2026: four reviewers were handed captures that were all a 500 from an unrun migration or a listing emptied by a wrong fixture id, and spent their runs reporting the captures).

**What a brief calls "not ours" is what the diff leaves untouched, since a reviewer skips whatever the brief exempts.** Before writing the exemption, look for each exempted part in the diff (its text, class and colour, against the commit the work started from), new files and shared stylesheets included, and leave out only what is not there. With nothing to compare against (no git, or a repo with one commit), the brief says so and leaves nothing out. A part that really is inherited (a menu, a header) still belongs in the question: does the new part sit well with it in colour, stacking and spacing? So the brief names the inherited parts by file, says they are not to be redesigned, and asks how the change looks beside them. (30/12/2026: a brief listed a blue title bar as the client's, the diff showed this build had added it, two isolated reviewers skipped it, and the owner saw at a glance that it clashed with the green menu and made a third stacked bar.)

### Screens behind a login

**A screen behind a login is measured signed in, or the measurement is of the login page.** `check-render.mjs` and `uiux`'s `app-kit/scripts/inspect.mjs` take `--storage-state <file>` (the project's e2e login, valid for the URL's host); `impeccable detect` takes none, so `node <uiux folder>/scripts/detect-signed-in.mjs <url> --storage-state <file>` runs it with that file (exit 2 means a page was not scanned). A `[]` or clean report from a URL that redirected to `/login` describes the login page, so the final URL is the first thing to look at (20/11/2026: both skills' rendered halves scanned a checkout's login redirect). The right URL can still hold the wrong screen, so each run also waits for something only the loaded screen has (`uiux/references/design-pass-details.md` § Saved login), and a reviewer's brief carries that step.

### `taste`'s review path

It runs on any screen a customer sees, including an email or document they receive (15/11/2026: tenant emails were graded by `uiux` and `impeccable` only, a fourth `taste` omission). On a public page (landing, marketing, company site) it is `taste`'s `scripts/consistency.mjs <url>` and `scripts/copy-lint.mjs`, which also run on a page nobody built with `taste`. On a customer screen inside an app, including steps reached signed out (sign-up, login, invite, apply, payment), it is `uiux`'s `app-kit/scripts/inspect.mjs --app <page>` and `app-kit/scripts/lint.mjs --app <changed source files>`, since `taste`'s scope stops at public pages. A shop's own storefront (a marketplace or grocery home, listing or product page of rails, deals and grids) takes the app-screen path too: `consistency.mjs` scores it on marketing-page rules (hero fill, one CTA, headline copy) that would strip what makes it a shop (22/11/2026: 37 FAIL on a grocery home, nearly all of them those rules). The Design row says which path ran and why.

### `ui-motion`'s motion review

It is `ui-motion` asked to review the motion (`ui-motion/references/review.md`). It runs when the diff adds motion: search the added lines of `git diff HEAD` and this session's commits for `transition`, `animation`, `@keyframes`, Tailwind `transition-`/`animate-`/`duration-`, Chakra `transition=`, `animate`, `AnimatePresence`, `layoutId`, `drag=`/`dragConstraints`, `useSpring`, `vaul`, `Drawer`, Flutter's `Animated`/`AnimationController` or Reanimated's `withTiming`/`withSpring`, and each hit gets opened, since `transition` can be a Laravel, state-machine or router name. The review receives the motion files and what each animation is for. It reads code, not captures, and judges against its `references/review-standards.md` (origin, interruptibility, reduced motion) with the curves and durations in `ui-motion/SKILL.md` § Shared values. It runs whether or not the Design row does, since a stylesheet no screen uses yet has motion to judge but nothing to capture. Its result is the Output's Motion row, reading "no motion in diff" when the search finds nothing, so a skipped review and an unneeded one look different.

### Decks and rendered documents

A deck is graded from its rendered pages, not at widths. `impeccable`'s detector is limited to web markup, so on a deck its critique runs the design review alone, and the Design row says so. A render check for overflow is not this review: on 14/11/2026 a 31-slide deck passed every render check, and its owner asked for the design skills because it looked generic.

### Films

A film has no URL, so everything here that opens a page (`check-render`, `impeccable detect`, `taste`'s scripts, `check-pass.mjs`) is reported as not run, in place of a `PASS COMPLETE` line. For a film this section decides, over the rest of the file:

- **Reviewers**: two isolated agents, given frames of the finished file. One is the design critic, scoring the ten criteria of 📖 `../../video/references/film-judging.md#rubric`, on-screen words included. The other has not seen the script and gets the order in `#cold-viewer` of the same file. A film built with `video`'s engine runs its `check` and `verify` too.
- **Score**: the critic's total out of the criteria assessed, in place of the Nielsen total.
- **Finish**: fix the findings, then a new cold viewer sees the fixed cut; done when they find nothing wrong, only things that could be nicer. A second scoring round is `score-loop`'s, run when asked for.
- **Show**: a contact sheet or key frames as PNG, and the path of the film. A fix that changes what the film teaches, or lines the user approved, goes to the user.
- **Row**: both reviewers, the score, what was fixed, the cut the last viewer saw, and what is left.

### Proving the pass is complete

On 09/12/2026 three real defects stayed hidden until the measuring scripts ran. So the Design row rests on `uiux`'s `scripts/check-pass.mjs <pass folder> --screens <each changed screen> --since <changed files>` (with `--interactive` when a screen has controls, and `--public` for a landing or marketing page, which then needs `taste`'s `consistency.mjs --out <pass>/<name>` and `copy-lint.mjs --json > <pass>/copy-lint.json` in the pass folder in place of the app-kit `inspect.mjs --app` and `lint.mjs --app`; an app screen keeps those two) printing `PASS COMPLETE`, and the row quotes that line (a native app has no URL to measure: the row lists the record `uiux/references/design-pass-details.md` § Check-pass capture names lists for it); `PASS INCOMPLETE` names the half still to run (12/12/2026: a drawer pass with three skills invoked and check-render cited had skipped four halves, and the re-run found seven defects).

## Merge

Three scales give no single verdict, so the returned reviews become one report with one score. The product reviewer runs the same design skills in review-only form, so its design findings join this merge as one more input, de-duplicated like the rest; the isolated critique's `impeccable` score stays the one used, since an anchored reviewer's in-context score cannot match it. `impeccable`'s Nielsen total is the starting score (N/M over the applicable maximum). Each `uiux` or `taste` finding bearing on a heuristic lowers it and is named beside it; an open `taste` inspector or `check-render.mjs` FAIL holds the whole score to 60% of the maximum. A blocking motion-review finding lowers heuristic 1 (visibility of system status) for feedback and state motion, or heuristic 8 (aesthetic and minimalist design) for purposeless motion. De-duplicate across the reviews (the motion review keeps its own Motion row too) and rank by what the reader loses.

## Fixes Wait for the Code Agents

The measuring and critique run in the Step 1 batch, while the fixes wait for the code agents to return (one writer per file). You make them yourself, and the check-render re-run and the Design row count as their review, so they stay outside the late-code review in SKILL.md's Exit Gate.

## Fix, then show

A design review here is a pass that improves the screen, not an audit, so it ends with every merged finding fixed and check-render re-run on the fixed screens. The exceptions belong to the user: a finding that changes who can do or see something, wording a customer is promised or a direction the user picked goes to them. Syafiq asked "Why does all other design skills only audit like that ?, is uiux alone enough ?" (15/11/2026) after critiques had reported findings that nothing built.

The user then sees the result: before and after captures of each changed screen at phone and desktop width, side by side, through `show_image` (syafiqkit) where it exists and file paths in the reply otherwise. Paths and the gallery do not reach a phone, so a user who may be on one gets `SendUserFile` (`display: render`). The Design row lists what was **changed** (finding, then fix), the merged score before and after, and anything left with its reason. A Design row that lists findings and no fixes means the pass stopped at audit.
