# Verification checklist

Read this when a surface is about to be called done. A screenshot at one width in one state is where most misses hide.

Take the looks in one batched round, confirm fixes in at most one more, then stop. Polishing past that without a named defect costs the reader time. The before capture and the approval render are not rounds. Ask for screenshots after proposals; the first render is a second approval gate.

## Scale by blast radius

For a single-element fix, check the widths where it can break (usually phone and the desktop it sits in). For a page redesign, check 375px, 768px, 1280px, plus the short heights named under Widths wherever a stage is pinned or sized to the screen, with hover, focus, disabled, loading, contrast, motion and layout-shift. For builders sharing a round: § Parallel builders and specs.

## Widths

Look at 375px (phone), 768px (tablet) and 1280px (desktop) at minimum. At each: no horizontal overflow, no unexpected truncation, images scale without stretching, navigation reflows (bottom tabs on the phone), touch targets stay at 44px, and long-form text stays within about 65 to 75 characters a line. On the phone, also look in landscape and at the largest system text size; both reflow layouts that portrait at default size never shows.

**Judge a layout sized to the screen by height as well as width.** A pinned scroll scene, a sticky stage or a `100svh` hero holds fixed content in a box that shrinks with the viewport, and `overflow: hidden` clips the excess silently: a tall test phone (Pixel 7, 839px) passes while a 667px iPhone loses the top of the price and buries the link under a fixed bar. Look at 375×667 and 320×568 on the phone and 1366×650 on a laptop, and have a spec assert the key element sits below the header and the action is hit-testable. Measured 2026-10-20: a cinematic hero passed every width check and clipped its price at 375×667.

A cut-off edge at the viewport is a boundary, not a layout bug.

## Interaction states

Every interactive element shows, visibly and distinctly:

- **Hover** (pointer devices, as an extra signal beside another affordance, since touch has no hover)
- **Focus**: reachable by keyboard, with a visible ring; the tab order follows the reading order
- **Active / selected**: which tab, row or item is current
- **Cause and effect**: click every control that changes other content. The change lands in view, in the same container, and the thing you clicked doesn't move out from under the pointer.
- **Pressed**: colour, opacity or elevation changes; the element's bounds stay put, so nothing around it jitters
- **Disabled**: and, where possible, why
- **Loading**: pending is distinguishable from broken; clear stale content while new data loads, so nobody reads old data as new

## Forms

- Validation fires on leaving a field, not on every keystroke, and the message sits by the field it belongs to.
- A failed submit keeps the inline errors and, where there is more than one, adds a summary at the top that receives focus and links to each field.
- Password and code fields accept paste and password managers; a check that only a human can pass has a non-cognitive alternative.
- Anything done by dragging can also be done with a button or the keyboard.

**Where money, stock or a booking is at stake**, capture the failed, waiting and timed-out states and read each as the person who pays: does it say whether the money moved, what is still held and until when, and what to press next. "We are checking" is right when the system does not know. Press the button twice and confirm the server took one (blocks: `redesign-examples-kia.md`, failed payment and transfer status).

## Colour and contrast

- Body text against its background reaches 4.5:1; large text and UI boundaries reach 3:1 (WCAG AA).
- Error, success and selection each carry an icon, a label or a shape as well as colour, since a hue alone is lost on someone who can't tell it apart.
- A hue means one thing. Red is not both "error" and "attention".
- If the app has a dark mode, check every state above there too.

## Motion

- Every built, redesigned or polished screen ships its motion moments or a line saying why not, and a builder's brief names them (📖 `motion-routing.md` § Motion every screen ships).
- Animate `transform` and `opacity`, since animating layout properties (width, height, top) forces reflow and stutters on phones. The two exceptions are `ui-motion`'s: `clip-path`, and `height` on an accordion, which has no transform equivalent.
- Durations come from shared tokens chosen by distance and complexity: a small state change lands around 150 to 200ms, a full-panel move longer. One duration copied onto every transition is the defect, not a value outside that range. A page-load sequence is one orchestrated moment, not an effect on every element.
- Every animation respects `prefers-reduced-motion`. Anything that rotates or advances on its own (a carousel, a ticker, a countdown) has a visible pause control and stops on focus, on hover and under reduced motion.

## Layout stability

- Deferred content lands in a placeholder of its final size; nothing jumps when it arrives.
- Fonts load without a visible reflow (size-adjusted fallback or `font-display: swap` with matched metrics).
- Stacking uses a small named scale (say 10, 20, 30, 50 for raised, sticky, overlay, modal), so a new element never needs `z-index: 9999` to win.

## Craft states by name

Eight details a vague ask ("make it pop", "polish") never names, so a build misses them unless checked by name. Each lives in a token or shared component; a fix patched onto one page is the defect. Read when building or judging any screen, and name them in a builder's brief, since a builder works from what its brief names.

- **Visual hierarchy**: one thing reads first. At most 3 type sizes, at most 2 elements large enough to dominate, at most 3 contrast steps, and more than colour carries the difference; the order still reads in the blurred capture. Lives in the type and colour tokens.
- **Proximity**: the gap between groups is clearly larger than the gap inside one; a label or heading sits nearer its own content than the next block, and an action sits by what it acts on. No source fixes a ratio, so the spacing scale decides; re-check groups at 375px. Lives in the spacing tokens and a layout component's gap options.
- **Optical alignment**: centred by eye, not bounding box. Nudge an icon a few percent (or ±1px) toward its visually heavy side (a play triangle, an icon beside text); `text-box: trim-both cap alphabetic` trims a label to cap height in buttons and headings, not body text, and older browsers ignore it. Lives in the icon or button component, which stores the offset.
- **Tabular numbers**: `font-variant-numeric: tabular-nums` on prices, totals, counters, timers and table columns, with the column right-aligned, since equal-width digits still leave `8.75` shorter than `104.20`. A font without the `tnum` feature ignores it, so check the font. Lives in the money or number component, or a table text token.
- **Skeleton loader**: belongs on containers (cards, lists, tables); menus, toasts and modals go without. Nothing under 1 s; a skeleton or spinner under 10 s; a progress bar beyond. It matches the loaded layout's structure and size (draw both and compare), animates by `transform` only, stops under reduced motion, and tells screen readers it is loading. A load that can hang says so after a few seconds and offers a way on. Lives in a shared skeleton component.
- **Empty state**: replaces the whole component (no table headers around an empty table). It says why it is empty, tells first use, no results and error apart, and offers one primary action to the fix, in a plain tone. Hold "No records" until the data has finished loading, since before that nobody knows there are none. Lives in a shared empty-state component.
- **Optimistic UI**: suits only a simple, reversible action that nearly always succeeds within about 2 s (like, toggle, wishlist, add to cart). On failure revert the changed fields, leaving the rest, and show the error by the control; disable actions on a line still pending; wait 200 to 300 ms after a typed quantity before sending. A payment shown as done before the server agrees can't be unseen by whoever read it, so money, payment, stock and anything irreversible wait for the server (unenforced; no source covers these; it is this skill's line). Lives in the framework's helper (React `useOptimistic` inside an Action, TanStack Query `onMutate` with rollback, Inertia's `optimistic`), which handles the rollback that hand-rolled state would have to repeat.
- **Progressive disclosure**: what users often need sits on the first display, the rest behind a control labelled with what it reveals. At most 2 levels; a wizard suits only steps that need no going back and forth.

A screen diff with a list or figure and no empty state, loading shape or `tabular-nums` has missed a craft state.

## Captures a static shot misses

**Prove a pinned or sticky part by scrolling and measuring, rather than by a capture or a detector.** Every static check reads a page whose sticky parts never pinned as clean, because at rest a broken sticky and a working one draw the same picture. Scroll a set distance into the section (less than the element's travel: section height minus element height) and assert its `getBoundingClientRect().top` still sits just under the header, in a spec that stays with the page. The usual cause is a sticky grid or flex item without `align-self: start`: stretched to the row's height, it has no room to slide. Measured 11/12/2026: `check-render`, `taste`'s consistency check and `impeccable detect` all passed a page whose FAQ index and dealt pinned-chapters journey never pinned; a 12-line scroll spec caught both.

Screenshots of a settled page miss clipping and sequence. Open a dropdown or picker inside a scrolling modal, step through each stage of a multi-step modal, and check the colour mode the user actually runs (not only the default). A reused or secondary surface is where defects cluster, so grade those shots too. Open the last edit as well: in 39% of measured UI sessions nobody looked at the last edit at all.

## Grading a builder's set

Grade each of the builder's screenshots against its siblings on the same page (does it read as one of them, for this reader?), not against "does it render", and the items inside one group against each other: tiles, cards or rows of one kind share width, height and alignment, and a mismatch usually means an atom built for another shape (short option chips) was reused for long choices. When the user calls a screen unpolished, check its structure before its copy: a component in the wrong context needs replacing, and string patches waste a round. `done` runs this grade as its Design row at wrap-up, alongside `impeccable` `critique`, for any diff that changes something a person sees.

## Flows and recordings

Verify a flow with a Playwright spec (`setup-playwright`) rather than a browser-clicking agent: a spec reruns in seconds and keeps guarding the regression. Screenshots verify static state (spacing, alignment, readability, contrast); E2E recordings catch what assertions miss (markup rendering as text, copy the product never delivers).

## Parallel builders and specs

Run builders on screens whose files don't overlap in parallel, and have each re-run the specs for the files it touched; a spec already green on an untouched surface waits for the final pass ("is there a need ... to keep running full test again and again ?", 18/11/2026).

## Nothing removed

**"Nothing removed" is said once every row, label and control of the old screen has been ticked off against its source**, because an owner reads one missing item as a feature taken away, and a screenshot or a count of visible buttons misses the usual ones: rows inside folded groups, rows a script builds or reorders, controls shown only in some states. Feed both sides the same data, or the pair compares two records and not two designs (29/12/2026: the claim was wrong twice, the second time with 15 rows missing from closed groups and the allergy shown differently on each side).

## Reproduction limits

Reproduce only what you can fully read. Where the real page won't fit (too many files, an unlocated component, an unresolved branch), the gap fills from the design system as a plausible page that looks faithful and isn't; "likely" or "presumably" about a layout is the tell. Name the unreadable part and what it leaves unverified.

## Sources

- State and colour checks: https://github.com/jezweb/claude-skills/blob/main/plugins/frontend/skills/design-review/SKILL.md
- Motion rules: https://github.com/github/awesome-copilot/blob/main/skills/premium-frontend-ui/SKILL.md (the 150–200ms figure; treated as typical, not a cutoff)
- Responsive widths: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/.claude/skills/ui-ux-pro-max/SKILL.md
- Duration not a universal cutoff (#8), z-index scale (#15), validation on blur (#56), line length (#73), focusable error summary (#109): https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/.claude/skills/ui-ux-pro-max/data/ux-guidelines.csv
- Pressed state without layout shift, landscape and largest text size, auto-rotating content controls: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/.claude/skills/ui-ux-pro-max/references/pro-rules.md
- Craft states (opened 08/12/2026): hierarchy, proximity, skeletons, empty states and progressive disclosure from https://www.nngroup.com/articles/visual-hierarchy-ux-definition/, /gestalt-proximity/, /skeleton-screens/, /empty-state-interface-design/ and /progressive-disclosure/; containers-only skeletons and empty-state types from https://carbondesignsystem.com/patterns/loading-pattern/ and /empty-states-pattern/; ±1px optical nudges and tabular numerals from https://vercel.com/design/guidelines; `tabular-nums` and `text-box` from MDN; optimistic UI conditions from https://www.smashingmagazine.com/2016/11/true-lies-of-optimistic-user-interfaces/; the typed-quantity wait from https://baymard.com/blog/auto-update-users-quantity-changes; the origin, Amish Gadhia's "Stop telling AI to make it pop" (Instagram, 29/11/2026)
- Contrast ratios: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
- Accessible authentication and dragging alternatives (WCAG 2.2 AA): https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html and https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html
