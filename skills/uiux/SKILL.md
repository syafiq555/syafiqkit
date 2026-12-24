---
name: uiux
description: >
  Improve, polish or redesign an app screen, critique it, research other apps. Use whenever a screen looks off, ugly, cluttered or confusing and should be better, even if they never say "design". Phrases: "improve the design", "this page not nice", "make it nicer", "use design skills". Landing pages go to taste; a designer's brief to design-handoff.
---

# Apply Design Judgement

**Step 0, before any tool call: write one line of text, `Goal: for [who uses the screen], so they [feel or do]: [what changes]`, then start.** Next, if others have a say, search recorded calls and write `Calls: [what they held]` (📖 `../_shared/references/recorded-calls.md`). A vague ask gets three rough directions to pick from (pictures for new work) before building (📖 `../_shared/references/design-intake.md`); check the result against it.

Five failures recur: inconsistent UI (surface-by-surface, unaware of what the app already has); generic UI (stock defaults unchecked); shallow UI (happy path only); desktop-first UI (one width designed, not all); crowded UI (every brief item answered instead of the one a reader came for).

## Look at the Picture

An image referenced by position ("this one", "the second") needs its target surface named first, or the pointer attaches to whatever you last worked on (📖 `../design-handoff/references/handoff-incident-patterns.md`).

Read a screenshot as a rendered interface even when asked about an API or a bug: answer that, note any overflow, collision or contrast defect and offer the fix and apply it once they say yes, since the ask was elsewhere. A complaint about the screen itself is a design pass (§ A design pass ends in a better screen, shown).

## First decide which job this is

**A landing page, marketing site or portfolio is `taste`'s job whatever the verb, even when the user named this skill: invoke `taste`, and hand over mid-task when a page job turns into a look change.** Stays here: a critique with no edits, research, and a named small fix. A page critique takes 📖 `references/marketing-pages.md`; business tools inherit the app's language. **A shop's storefront home (rails, deals, grids) is a shop screen and stays here**: 📖 `references/design-pass-details.md` § Shop storefront home; its browse pages take the scroll-up header rule (`references/mobile-first.md` § Navigation).

**A request for every design skill ("use all", "use the design skills", "the UI/UX" meaning those skills, or a task-doc item or brief that names `uiux`, `impeccable` and `taste` for the pass) brings `uiux`, `impeccable` and `taste` in together from the first call, on any page type**: `taste` takes its review path, not a full run (§ A design pass ends in a better screen, step 2), and every finding is fixed in the same pass (📖 `references/design-incidents.md` § Every design skill runs when asked for all).

**A terminal screen (a TUI, a CLI's output, a Claude Code mod) is a design pass here with different instruments**: 📖 `references/terminal-screens.md` before the first capture or plan. The browser scripts don't run; screens are captured at the reader's width (a phone over SSH or Mosh is about 46 columns). A capture shows no pictures, and over Mosh they do not arrive (`references/terminal-screens.md` § What a capture cannot show), so the reader's own device is the last check.

**A go-live check is measured, not designed**: 📖 `references/go-live-check.md` before running any check of a site about to launch or just launched.

**Motion and touch response belong to Emil Kowalski's skills, even inside a polish or redesign nobody calls animation**: transitions, drawers, toasts and more (📖 `references/motion-routing.md` § Cases nobody calls motion). The Emil skill that file names takes the task as its argument.

**When a design already exists:** A prototype, Figma file, Claude Design project or annotated screenshots means a port: reproduce what is there, and reserve judgement for what the platform forces. 📖 `references/porting-existing-designs.md` before reading or asking about the design and before briefing any builder.

**When reading an existing app's language:** run `node scripts/probe-design-system.mjs <repo root>` first; the brief names the atoms this surface must reuse (📖 `references/design-pass-details.md` § Reading an app's language, for a repo with no token lint). Before writing a treatment, grep for its mechanism: several hits elsewhere mean the app already decided; one in your own file means you invented a pattern. Breaking a convention means saying which and why; a verdict beyond the visual layer is a finding with a blast radius, not a polish (📖 `references/design-language-health.md` § Working inside an app's language).

Design the branch that renders on the active route, not the file that names it: components hold several layouts behind flags (📖 `references/reading-live-branches.md`).

**An email (reminder, receipt, order update) is a design pass here, but the look deal does not fit it**: 📖 `references/email-templates.md` before the first option.

**When starting from nothing** (no app language to read): name what you're designing FOR (audience, subject, job, asked in that order), then the smallest system that keeps the second screen consistent with the first (📖 `references/greenfield-minimum-system.md`).

**Whichever job it is, write a one-line design read before any code:** audience, subject, job, and how bold or restrained this surface should be. Ask when the read genuinely forks; otherwise state it and proceed; approval gates still apply. A critique writes none.

## Scope and Blast Radius

Scope by blast radius, not phrasing. **A change to a shared atom (card, dialog, button, a radius or spacing token) is scoped by its callers, not by the one screen reported**: "why is this card weird" that ends in a new variant used on ten pages is a module-wide pass, so its research and rendered options come before the plan's approval (a plan that migrates many callers while no research agent has reported skipped it). Single-element fixes build directly; section polishes propose inline and code. A control the app lacks is researched before its options reach the user, even unprompted, because options citing only the app's own components show research skipped; a nav, hero, call to action or dashboard opens its part's gallery first and notes the move in the plan; a weak single craft opens its source (📖 `references/case-study-research.md` § Galleries by the part you are designing, § Sources by craft; `references/design-incidents.md` § A control the app lacks is researched before it is offered). Page redesigns and module-wide passes survey first (language, audience, subject, job), capture the before-state (§ Verify by Looking); building starts on approval.

**A new look (palette, type, layout language) is dealt by a script, because a direction nobody confirmed is the template's, and shown as two or three real screens beside today's, each its own direction (hero, layout and composition), since one layout in three fonts or palettes is one option: the user picks, because a score or "closest to current" picks for them** (📖 `references/design-pass-details.md` § New look: the deal). A plan naming the winner before the user has seen any rendered, or options differing only in type or colour, skips that pick. In an app with components the options are copies of the real page and are never shipped (prototype CSS for a page whose app already has the components rebuilds what exists); the pick replaces the real page, and the copies and unused variants are deleted (same §). Before a new flow or direction goes for approval, both reviewers run first (📖 `references/direction-approval.md`).

**Where stakes are highest, prefer a rendering tool to a text mockup**; a text mockup shows layout order and hierarchy only (📖 `references/design-pass-details.md` § Rendering tools over text mockups).

## When the user asks for research, or how real products solve it

"Research" in a UI request triggers this section even about the user's own screen. The dispatch comes before the proposal; measuring the app runs alongside it, not in its place. A proposal citing "best practice" with no URL you opened means the research didn't happen. 📖 `references/research-dispatch.md` before dispatching research.

**Research includes real-world case studies: live products, named, where the same situation occurs, each with a URL you or an agent fetched** (📖 `references/research-dispatch.md` § Case studies beside the subject). Research whose every URL is the subject's own has no case studies.

**Research also reaches outside the user's own domain on any question, with at least two renowned-UX products beside the domain's best** (📖 `references/case-study-research.md` § Renowned-UX library). A brief whose every product sells or does what the user's product does has not reached outside.

**A report mostly "not stated" earns one re-brief at a different source kind before relaying** (📖 `references/research-dispatch.md` § A report mostly "not stated").

**A UI builder's brief and its return each get a fresh invocation of this skill.** (📖 `references/research-dispatch.md` § Research is the first half). A UI verdict that follows research and cites no re-invocation skipped it.

A design principle the user supplied (a screenshot, a reel) is a source to read, not research to replace (📖 `references/case-study-research.md`).

## A design pass ends in a better screen, shown

**Unless the ask is a critique ("what's wrong", "audit", "review it" with no edits), the deliverable is changed screens, not findings.** "Polish", "improve the UI/UX" or a screenshot with a complaint mean fix, re-measure, show. A finding goes back as a question when it changes who can do or see something, wording a customer is promised, or a direction the user has not picked (📖 `references/design-incidents.md` § Findings handed back with no diff). A reply that lists findings while the diff holds no frontend file has handed back what it should have fixed.

A redesign, a revamp, a "not nice" or "looks AI-made" goes to the look deal first (§ Scope and Blast Radius), each direction named in five lines (product, character, world, moments, signature) (📖 `references/ai-look-tells.md` § Naming a direction; public pages: `references/case-study-research.md` § Page inspiration galleries).

**After the probe (step 1; with nothing to probe, before the first deal or edit), the user sees three sets of five lines, each a different direction, beside today's screen, and picks, mixes or corrects before anything is dealt or edited**: a direction nobody confirmed is the template's, so a redesign edit or deal that ran before the user saw the three sets was premature. Character and world then steer the deal; a dealt look that contradicts them is redealt. A polish, critique or one-element fix goes ahead without them, and a run nobody can answer (headless, `/goal`, scheduled) states them in its report and proceeds. Steps 3 to 6 then run on the chosen direction, not on today's look. Each direction is offered with its rubric score and top finding, rendered beside its busy state and on a real role's data (📖 `references/direction-approval.md` § Scoring and rendering each direction). Directions offered with no `impeccable detect` run on them are unchecked (commands: `references/direction-approval.md`).

**The redesign recipe runs on every pass, customer and admin screens alike; 📖 `references/redesign-recipe.md` § Find your example and your screen's block comes first, before any plan, a plan-only answer too**: each fix gets a "so you can ___" job, and the subject, its one action and the deciding figure lead. Admin drops photo heroes and glass. A reported change with no "so you can" line or example block skipped the recipe.

**Screens built, redesigned or polished ship motion graphics, phone and desktop, asked for or not.** Before step 3, 📖 `references/motion-routing.md` § Motion every screen ships names the moments; step 6 shows them or says "motion unverified". A one-element fix or critique only reports a missing one.

The pass, in order. Paths relative to `${CLAUDE_SKILL_DIR}`; siblings sit beside it, so resolve `../impeccable` and `../taste` from there, not from the project. Without Node 22+ and a Chromium browser (📖 `references/design-pass-details.md` § Finding the page (step 0), which browsers count), say so in the reply, read screenshots instead and label the pass unmeasured.

0. **Find the page.** Measuring needs a URL a browser can open, started if it isn't running, and a saved login for a signed-in screen (📖 `references/design-pass-details.md` § Finding the page (step 0), § Saved login). With no openable page, write "check-render: not run: <reason>", so the skip shows; a native app (Flutter, SwiftUI) still gets real-screen captures from a test (same §, native app).
1. **Probe** an existing app with `scripts/probe-design-system.mjs` (§ When reading an existing app's language), even when you have already read its token file. Capture the before state with `scripts/check-render.mjs --out <dir>`. Every measuring tool in this pass writes into one pass folder, since step 6 checks that folder; its verdicts count only runs newer than `--since`, so the before run is kept and simply not graded. A screen inside a shared app shell (header, footer, bottom nav) is measured with `--selector` on its own container from here on, or the shell's FAILs block the pass (📖 `references/design-pass-details.md` § Pass folder (step 1) for its layout).
2. **Find**: your own read against `references/ai-look-tells.md` (its diff grep runs again before step 4), plus the other design skills' detectors on the before page (`references/design-pass-details.md` § Detector commands (step 2)). When the user said "design skills" (or "use all"), `impeccable`'s critique runs in this pass too, since the user already asked and an offer afterwards leaves it undone (📖 `references/design-incidents.md` § Offering passes the user already asked for).
3. **Fix** everything that needs no question, reusing the atoms the probe listed; a tell fixed in a prototype is fixed in the atom the build reuses, and a component's phone and desktop forms share one look (📖 `references/design-incidents.md` § Options built as HTML hid the real parts).
4. **Measure** with `node scripts/check-render.mjs <url>` on every changed screen after the last edit, with the flags its screen needs (📖 `references/design-pass-details.md` § Captures (step 4)). Each FAIL and WARN is fixed or named as an exemption with its reason. A screen people operate also gets a clickthrough at a phone and a desktop width, and shared headers and navs run laptop widths (📖 `references/design-pass-details.md` § Laptop widths and clickthrough). Re-run the step 2 detectors on the built page at both widths. A screen is not done while check-render has not run since the last edit to it, or while a detector flagged a direction and none has run on the built page.
5. **Look**: open (`Read`) the after captures yourself at phone and desktop width, plus the `-blur8` capture (📖 `references/design-pass-details.md` § Look (step 5): the contact sheet and the blur test). The script cannot judge hierarchy, crowding or readability (📖 `references/verification-checklist.md` § Captures a static shot misses). Captures not opened are not shown.
6. **Show**, once `node scripts/check-pass.mjs <pass folder> --screens <each changed screen> --since <changed files>` (plus `--interactive` for a screen people operate; `--public` for a marketing page; `--no-motion` once the reason is said) prints `PASS COMPLETE` (names, a native app's record: `references/design-pass-details.md` § Check-pass capture names): a measuring half that did not run fails here. Then show four pictures, before and after at 375 and at 1280, and say what changed (`references/design-pass-details.md` § Showing on a phone: how each surface receives them). **Where the user follows from a phone (Remote Control, the mobile app), send the pictures with `SendUserFile` (`display: render`), since a path reaches a phone as a "Load Image" link**.

## Mobile-first is the default, not a viewport check

Design at 375px first and let columns arrive with width. Read 📖 `references/mobile-first.md` (checklist, WCAG target sizes) before choosing a header or nav.

## The Tension

**Spend distinctiveness where the surface's actual *job* calls for it; keep everything else consistent.** What inherits and what a pinned brief changes: 📖 `references/ai-look-tells.md` § The tension: where distinctiveness goes. **A screen called boring, plain, flat, busy or default, or with "no focal point", gets the move for that complaint** (📖 `references/composition-moves.md`, read before choosing; a vague "meh" is diagnosed from the blur captures first).

A one-word theme names a direction, not a costume: spend it on one element and keep everything around it quiet (📖 `references/design-incidents.md` § A one-word theme is a direction, not a costume).

Five questions test shaped against defaulted: 📖 `references/ai-look-tells.md` § Five questions.

Use the real logo, or set the name as text and say the logo is missing: a placeholder mark ships silently and the brand's owner is never asked (📖 `references/design-incidents.md` § A fabricated logo reads as a finished decision).

## Verify by Looking

**On a redesign, capture the before state**, both states side by side. Single-element fixes need no baseline; section polishes usually do; page redesigns need one (step 6 shows both).

Reproduce what you can fully read, and name the rest as unverified (📖 `references/verification-checklist.md` § Reproduction limits). Before trusting a capture, read 📖 `references/verification-traps.md`.

**A builder's screenshots are a set to grade, not a sample.** Grading the set means opening every one, on a fresh invocation of this skill (📖 `references/verification-checklist.md` § Grading a builder's set). A verdict citing fewer screenshots than the builder produced graded a sample.

Ask for screenshots after proposals (the first render is a second approval gate); scale widths and states to the blast radius (📖 `references/verification-checklist.md` § Scale by blast radius; § Flows and recordings).

## The States Beyond the Happy Path

Shallow UI breaks silently in loading, zero-row, one-row, error, disabled and text-overflow states. Build for those, and check every screen (and every builder's brief) against the eight craft states by name: hierarchy, proximity, optical alignment, tabular numbers, skeleton, empty state, optimistic UI, progressive disclosure (📖 `references/verification-checklist.md` § Craft states by name). A screen with figures, charts or a table takes its rules from 📖 `app-kit/references/app-screens.md` § 5. KPIs, § 6. Charts and § 7. Tables and lists.

**Seed data hides the extremes users reach, so renders cover them**: the longest text each form allows (read its validation limit), 20+ items, one, none, a section switched off, and every size or layout option staff can pick. Directions and graded rounds show them beside the busy state, and a judge's brief names them (📖 `references/design-incidents.md` § Demo data hid the extreme case). Captures that all use the demo data, with none showing a form's longest text or a list of 20, hide them.

**Loading** shows a pending state at the final size, since stale content reads as broken. **Empty states invite action; errors explain the way forward, not just name the absence.** **Lazy-loading is design**: what you defer decides what users find. **A figure needs a way to act**; with no honest next step, state its meaning rather than invent a destination (📖 `references/designing-for-scanners.md` §§ Words, Lazy-loading is design, Hierarchy; `references/design-incidents.md` § The stale slider reads as a bug).

## Design for people who scan

One bold action per screen, rare actions in a menu, and only home, search and print work unlabelled. People cannot find things in a menu: 📖 `../score-loop/references/findability.md` before drawing a new one or moving a page. 📖 `references/designing-for-scanners.md` § Scanning checklist, for the rest and the progressive-disclosure traps.

**Passes edit wording as hard as the layout.** A first-time reader gets the fewest words they need to act correctly: what the screen already says is cut, and structure carries the rest. The fact that changes what the reader does (a deadline, a fee, who will see it, what is irreversible) stays, since cutting a consequence's only mention leaves the reader without it. 📖 `references/designing-for-scanners.md` § Words. A design diff that changed classes and no strings left the wording unedited.

**A gap-list brief produces a crowded page:** rank the list, or its elements bury the one figure the reader came for (📖 `references/designing-for-scanners.md` § Gap-list briefs).

**A control belongs in the same container as what it changes**: open the detail inside the thing clicked, or put selector and detail in one card; a chevron on a distant control labels the gap without closing it (📖 `references/design-incidents.md`).

## When asked to review a screen

"Critique", "audit" or "what's wrong with this": score it, rank what the reader loses, hand findings back before touching anything (📖 `references/critique-mode.md`: two isolated reviews).