---
name: uiux
description: >
  Improve, polish or redesign an app screen, critique it, research other apps. Use whenever a screen looks off, ugly, cluttered or confusing and should be better, even if they never say "design". Phrases: "improve the design", "this page not nice", "make it nicer", "use design skills". Landing pages go to taste; a designer's brief to design-handoff.
---

# Apply Design Judgement

**Step 0, before any tool call: write one line of text, `Goal: for [who uses the screen], so they [feel or do]: [what changes]`, then start.** A vague ask then gets three rough directions to pick from (pictures for new work) before the real build (📖 `../_shared/references/design-intake.md`); the finished screen is checked against that line.

Five failures recur: inconsistent UI (surface-by-surface, unaware of what the app already has); generic UI (stock defaults unchecked); shallow UI (happy path only); desktop-first UI (one width designed, not all); crowded UI (every brief item answered instead of the one a reader came for). None shows in a diff.

## Look at the Picture

An image referenced by position ("this one", "the second") needs its target surface named before work starts, or the pointer attaches to whatever you last worked on (📖 `../design-handoff/references/handoff-incident-patterns.md`).

Read a screenshot as a rendered interface even when asked about an API or a bug: answer that, note any overflow, collision or contrast defect and offer the fix, never fixing it silently. A complaint about the screen itself is a design pass (§ A design pass ends in a better screen, shown).

## First decide which job this is

**A landing page, marketing site or portfolio is `taste`'s job whatever the verb, even when the user named this skill: invoke `taste`, and hand over mid-task when a page job turns into a look change.** Stays here: a critique with no edits, research, and a named small fix. A page critique takes 📖 `references/marketing-pages.md`; business tools inherit the app's language. **A shop's storefront home (rails, deals, grids) is a shop screen and stays here**: 📖 `references/design-pass-details.md` § Shop storefront home; its browse pages take the scroll-up header rule (`references/mobile-first.md` § Navigation).

**A request for every design skill ("use all", "use the design skills", "the UI/UX" meaning those skills) runs `uiux`, `impeccable` and `taste` together, whatever the page type**: `taste` takes its review path, not a full run (§ A design pass ends in a better screen, step 2), and every finding is fixed in the same pass (📖 `references/design-incidents.md` § Every design skill runs when asked for all).

**A go-live check is measured, not designed**: 📖 `references/go-live-check.md` before running any check of a site about to launch or just launched.

**Whatever moves or responds to touch belongs to Emil Kowalski's skills, even inside a polish or redesign that never says "animate"**: transitions, drawers, toasts and cases nobody calls motion (full list in 📖 `references/motion-routing.md` § Cases nobody calls motion). Invoke the Emil skill that motion-routing.md names for the task, with the task as its argument (bare, most only greet).

**When a design already exists:** A prototype, Figma file, Claude Design project or annotated screenshots means a port: reproduce what is there, and reserve judgement for what the platform forces. 📖 `references/porting-existing-designs.md` before reading or asking about the design and before briefing any builder.

**When reading an existing app's language:** run `node scripts/probe-design-system.mjs <repo root>` first; the brief names the atoms this surface must reuse (📖 `references/design-pass-details.md` § Reading an app's language, for a repo with no token lint). Before writing a treatment, grep for its mechanism: several hits elsewhere mean the app already decided; one in your own file means you invented a pattern. Breaking a convention means saying which and why; a verdict beyond the visual layer is a finding with a blast radius, never a polish (📖 `references/design-language-health.md` § Working inside an app's language).

Design the branch that renders on the active route, not the file that names it: components hold several layouts behind flags (📖 `references/reading-live-branches.md`).

**An email (reminder, receipt, order update) is a design pass here, but the look deal does not fit it**: 📖 `references/email-templates.md` before the first option.

**When starting from nothing:** there is no app language to read, so name what you're designing FOR (audience, subject, job, asked in that order), then decide the smallest system that keeps the second screen consistent with the first (📖 `references/greenfield-minimum-system.md`).

**Whichever job it is, write a one-line design read before any code:** audience, subject, job, and how bold or restrained this surface should be. Ask only if the read genuinely forks; otherwise state it and proceed, never past an approval gate. A critique writes none.

## Scope and Blast Radius

Scope by blast radius, not phrasing.

Single-element fixes build directly; section polishes propose inline and code. A control the app lacks is researched before its options reach the user, even unprompted; a nav, hero, call to action or dashboard opens its part's gallery first and notes the move in the plan; a weak single craft opens its § Sources by craft (📖 `references/case-study-research.md` § Galleries by the part you are designing; `references/design-incidents.md`). **Tell: every option you are about to offer cites only the app's own components.** Page redesigns and module-wide passes survey first (language, audience, subject, job), capture the before-state (§ Verify by Looking), then wait for approval.

**A new look (palette, type, layout language) is dealt by a script, never chosen from memory, and shown as two or three real screens beside today's, each its own direction (hero, layout and composition), never one layout in three fonts or palettes: a score, a tiebreak or "closest to current" never picks it** (📖 `references/design-pass-details.md` § New look: the deal). **Tell: your plan names the winning direction before the user has seen any of them rendered, or your options differ only in type or colour.** In an app with components the options are copies of the real page built from those components, never shipped, and standalone HTML is only for an app with none yet; the pick replaces the real page, and the copies and unused variants are deleted (📖 `references/design-pass-details.md` § New look: the deal). **Tell: you are writing prototype CSS for a page whose app already has the components.** Before a new flow or direction goes for approval, run both reviewers first (📖 `references/direction-approval.md`).

**Where stakes are highest, prefer a rendering tool to a text mockup**; a text mockup shows layout order and hierarchy only (📖 `references/design-pass-details.md` § Rendering tools over text mockups).

## A design pass ends in a better screen, shown

**Unless the ask is a critique ("what's wrong", "audit", "review it" with no edits), the deliverable is changed screens, not findings.** "Use the design skills", "polish", "improve the UI/UX" or a screenshot with a complaint all mean: find what is wrong, fix it in the same pass, re-measure, and show the result. Only a finding that changes who can do or see something, wording a customer is promised, or a direction the user has not picked goes back as a question (📖 `references/design-incidents.md` § Findings handed back with no diff, 15/11/2026). **Tell: your reply lists findings and the diff has no frontend file.**

A redesign, a revamp, a "not nice" or "looks AI-made" goes to the deal rule first (§ Scope and Blast Radius), each direction named in five lines (product, character, world, moments, signature) (📖 `references/ai-look-tells.md` § Naming a direction; public pages: `references/case-study-research.md` § Page inspiration galleries).

**After the probe (step 1; with nothing to probe, before the first deal or edit), show three sets of five lines, each a different direction, beside today's screen, and stop for the user's pick, mix or correction before anything is dealt or edited**: a direction nobody confirmed is the template's. Character and world then steer the deal; a dealt look that contradicts them is redealt. A polish, critique or one-element fix never stops for them, and a run nobody can answer (headless, `/goal`, scheduled) states them in its report and proceeds. **Tell: your first redesign edit or deal ran and the user never saw the three sets.** Steps 3 to 6 then run on the chosen direction, never on today's look. Each direction is scored against the critique rubric before it is offered, its score and top finding shown with it (📖 `references/direction-approval.md`), and rendered beside its busy state and on a real role's data (`references/design-incidents.md` § A pick waits on a thin fixture). **Tell: you are offering directions and no `impeccable detect` ran on them (commands: `references/direction-approval.md`).**

**Every pass runs the redesign recipe, customer and admin screens alike** (📖 `references/redesign-recipe.md`, from § Find your example): name what is wrong, give each fix a "so you can ___" job, and let the subject, its one action and the deciding figure lead while the rest folds away. Admin drops photo heroes and glass. **Tell: a change you report has no "so you can" line or example block.**

**Motion graphics are part of the UX of every screen this skill builds, redesigns, improves or polishes, phone and desktop, asked for or not.** Before step 3, read 📖 `references/motion-routing.md` § Motion every screen ships and name this screen's moments; step 6 shows them playing, or says "motion unverified" and why, before the pass counts as complete. A named single-element fix keeps its size and reports a missing moment in a line; a critique reports it as a finding. **Tell: your screen diff has no motion and your reply gives no reason.**

The pass, in order. Paths are relative to `${CLAUDE_SKILL_DIR}`; sibling skills sit beside it (`../impeccable`, `../taste`), never resolved against the project. Without Node 22+ and Chrome, Edge or Playwright's Chromium (`CHROME_PATH` overrides), say so in the reply, read screenshots instead and label the pass unmeasured.

0. **Find the page.** Measuring needs a URL a browser can open, started if it isn't running, and a saved login for a signed-in screen (📖 `references/design-pass-details.md` § Finding the page (step 0), § Saved login). With no openable page, write "check-render: not run: <reason>", never skip silently; a native app (Flutter) still gets real-screen captures from a widget test (same §, native app).
1. **Probe** an existing app with `scripts/probe-design-system.mjs` (§ When reading an existing app's language), even when you have already read its token file. Capture the before state with `scripts/check-render.mjs --out <dir>`. Every measuring tool in this pass writes into one pass folder, the layout `scripts/check-pass.mjs --help` prints (the probe's `--json`, each script's `--out`, `lint.txt`, and each `impeccable` reviewer's report saved as `critique-a.md` and `critique-b.md`), since step 6 checks that folder.
2. **Find**: your own read against `references/ai-look-tells.md` (its diff grep runs again before step 4), plus the other design skills' detectors on the before page (`references/design-pass-details.md` § Detector commands (step 2)). When the user said "design skills" (or "use all"), `impeccable`'s critique runs in this pass too, never offered afterwards (📖 `references/design-incidents.md` § Offering passes the user already asked for).
3. **Fix** everything that needs no question, reusing the atoms the probe listed; a tell fixed in a prototype is fixed in the atom the build reuses, and a component's phone and desktop forms share one look (📖 `references/design-incidents.md` § Options built as HTML hid the real parts).
4. **Measure** with `node scripts/check-render.mjs <url>` on every changed screen after the last edit, with the flags its screen needs (📖 `references/design-pass-details.md` § Captures (step 4); a missing data-wait grades the spinner). Fix every FAIL and WARN, or name it as an exemption with its reason. A screen people operate (ticks, steppers, toggles, drawers, search, dropdowns) also gets a clickthrough at a phone and a desktop width, read frame by frame, and shared headers and navs run laptop widths (📖 `references/design-pass-details.md` § Laptop widths and clickthrough). Re-run the step 2 detectors on the built page at both widths. **Tell: you are about to call a screen done and check-render has not run since your last edit to it, or a detector flagged a direction and none has run on the built page.**
5. **Look**: open (`Read`) the after captures yourself at phone and desktop width (several screens or directions at once: `scripts/contact-sheet.mjs` lays their captures side by side in one image), plus the `-blur8` capture (the main element and the groups should still separate when blurred, NN/g's squint test). The script cannot judge hierarchy, crowding or readability (📖 `references/verification-checklist.md` § Captures a static shot misses, for why the last edit is opened too). **Tell: you are about to show captures you have not opened.**
6. **Show**, once `node scripts/check-pass.mjs <pass folder> --screens <each changed screen> --since <changed files>` (plus `--interactive` for a screen people operate; `--no-motion` only with the reason said) prints `PASS COMPLETE` (a native app: the record step 0's reference lists): invoking the three skills reads as the pass while their measuring halves go unrun, and a missing one fails here, not when the user asks (12/12/2026: a drawer pass skipped the clickthrough, both critique reviewers and taste's checks; the re-run found seven defects). Then show four pictures, before and after at 375 and at 1280 (check-render's `w375-…-top` and `w1280-…-top` captures), and say what changed (📖 `references/design-pass-details.md` § Showing on a phone (step 6): how each surface receives them). **Where the user follows from a phone or another device (Remote Control, the mobile app), send the pictures with `SendUserFile` (`display: render`), never as paths** (`references/design-pass-details.md` § Showing on a phone).

## Mobile-first is the default, not a viewport check

Design at 375px first and let columns arrive with width. Read 📖 `references/mobile-first.md` (checklist, WCAG target sizes) before choosing a header or nav, not only before calling a screen done.

## The Tension

**Spend distinctiveness where the surface's actual *job* calls for it; keep everything else consistent.** What inherits, what a pinned brief changes and the boring-screen moves are in 📖 `references/ai-look-tells.md` § The tension: where distinctiveness goes. **A screen called boring, plain, flat, busy or default, or with "no focal point", gets the move for that complaint** (📖 `references/composition-moves.md`, read before choosing; a vague "meh" is diagnosed from the blur captures first).

A one-word theme names a direction, not a costume: spend it on one element and keep everything around it quiet (📖 `references/design-incidents.md` § A one-word theme is a direction, not a costume).

Five questions test shaped against defaulted: 📖 `references/ai-look-tells.md` § Five questions.

Never draw a stand-in logo: use the real one, or set the name as text and say the logo is missing (📖 `references/design-incidents.md` § A fabricated logo reads as a finished decision).

## Verify by Looking

**On a redesign, capture the before state**, both states side by side. Single-element fixes need no baseline; section polishes usually do; page redesigns always do.

`scripts/check-render.mjs` (step 4) captures 320 to 1280 px in each colour scheme (📖 `references/design-pass-details.md` § Captures (step 4)).

Reproduce only what you can fully read, and name what stays unverified (📖 `references/verification-checklist.md` § Reproduction limits). Before trusting a capture, read 📖 `references/verification-traps.md`.

**A builder's screenshots are a set to grade, not a sample.** Open every one, and grade them on a fresh invocation of this skill (📖 `references/verification-checklist.md` § Grading a builder's set: the rules and the wrap-up grade `done` runs). **Tell: your verdict cites fewer screenshots than the builder produced.**

Ask for screenshots after proposals (the first render is a second approval gate), and scale widths and states to the blast radius (📖 `references/verification-checklist.md` § Flows and recordings; § Scale by blast radius).

## The States Beyond the Happy Path

Shallow UI breaks silently in loading, zero-row, one-row, error, disabled and text-overflow states. Build for those, and check every screen (and every builder's brief) against the eight craft states by name: hierarchy, proximity, optical alignment, tabular numbers, skeleton, empty state, optimistic UI, progressive disclosure (📖 `references/verification-checklist.md` § Craft states by name). A screen with figures, charts or a table takes its rules from 📖 `app-kit/references/app-screens.md` § 5. KPIs, § 6. Charts and § 7. Tables and lists.

**Render the extremes users will reach, not the seed data**: the longest text each form allows (read its validation limit), 20+ items, one, none, a section switched off, and every size or layout option staff can pick. Directions and graded rounds show them beside the busy state, and a judge's brief names them (📖 `references/design-incidents.md` § Demo data hid the extreme case). **Tell: every capture you are about to show or judge uses the demo data, and none shows a form's longest text or a list of 20.**

**Loading**: stale content reads as broken; show a pending state at the final size (📖 `references/design-incidents.md` § The stale slider reads as a bug).

**Empty states invite action; errors explain the way forward**, not just name the absence (📖 `references/designing-for-scanners.md` § Words).

**Lazy-loading is design**: what you defer decides what users find (📖 `references/designing-for-scanners.md` § Lazy-loading is design).

**A figure needs a way to act**; with no honest next step, state its meaning rather than invent a destination (📖 `references/designing-for-scanners.md` § Hierarchy).

## Design for people who scan

People look for one thing and act, so design for scanning: one bold action per screen, rare actions in a menu, and only home, search and print work unlabelled. 📖 `references/designing-for-scanners.md` § Scanning checklist, for the rest and the progressive-disclosure traps.

**Wording is half the design, and every pass edits it as hard as the layout.** Use the fewest words a first-time reader needs to act correctly: cut what the screen already says, and let structure carry the rest. Never cut the fact that changes what the reader does: a deadline, a fee, who will see it, what cannot be undone. 📖 `references/designing-for-scanners.md` § Words. **Tell: your design diff changed classes and no strings, or a sentence you cut held the only mention of a consequence.**

**A gap-list brief produces a crowded page:** rank the list, or its elements bury the one figure the reader came for (📖 `references/designing-for-scanners.md` § Gap-list briefs).

**A control belongs in the same container as what it changes**: open the detail inside the thing clicked, or put selector and detail in one card; a chevron on a distant control labels the gap without closing it (📖 `references/design-incidents.md`).

## When the user asks for research, or how real products solve it

"Research" in a UI request triggers this section even about the user's own screen. Run the dispatch before proposing; measuring the app runs alongside it, never instead. A proposal citing "best practice" with no URL you opened means the research didn't happen.

📖 `references/research-dispatch.md` before dispatching research: the reasons behind each rule below.

**Every research run includes real-world case studies: live products, named, where the same situation occurs, each with a URL you or an agent fetched** (📖 `references/design-incidents.md` § Research that never reached a case study). **Tell: every URL in your research is the subject's own.**

**Every research run also reaches outside the user's own domain, whatever the question, with at least two renowned-UX products beside the domain's best** (📖 `references/case-study-research.md` § Renowned-UX library: the named list and how to filter it; `references/design-incidents.md` § Same-domain research only). **Tell: every product in your brief sells or does what the user's product does.**

**A report mostly "not stated": re-brief once at a different source kind before relaying** (📖 `references/case-study-research.md` § What comes back, and what to check; § Reporting).

**Re-invoke this skill before briefing UI builders, and again when they return, before calling the screens done.** (📖 `references/design-incidents.md` § Research-only invocations are followed by builders.) **Tell: you invoked this skill for research, and your next UI verdict cites no re-invocation.**

A design principle the user supplied (a screenshot, a reel) is a source to read, not research to replace (📖 `references/case-study-research.md`).

## When asked to review a screen

"Critique", "audit" or "what's wrong with this" is judging, not fixing: score it, rank what the reader loses, hand findings back before touching anything (📖 `references/critique-mode.md`: two isolated reviews, 0-4 scoring).