# Mobile-first checks

Read this before declaring a surface done. A layout that only works with a pointer, a wide screen and two hands has not been designed for most of its users.

## Touch and reach

- **Touch targets** are 44 to 48px square with at least 8px between neighbours. 44px is the recommended target; WCAG 2.2's AA floor is 24px and its AAA criterion is 44px, so 44 is a design choice, not the legal minimum. A 24px icon inside a 48px hit area is fine; a 24px icon *as* the hit area is not. Grow the element's own box, not a pseudo-element: `check-render` measures the box and flags an `::after` hit area even though it takes taps, so a control whose look is fixed (a switch track) gets padding or transparent borders with `background-clip: padding-box`.
- **Thumb zones.** Most touches use one thumb, so primary actions sit in the bottom third where it rests, secondary ones in the middle, and destructive ones out of easy reach, so a stray tap aimed at a primary one doesn't land on them. A sticky bottom action bar keeps the primary action reachable on a long page.
- **Safe areas.** A bottom bar that sits under the gesture area gets swiped away instead of tapped, so pad above the home indicator and around notches.

## Navigation

- The bar floats as frosted glass by default, clear of the edges (`floating-glass.md`: recipe, traps, contrast check).
- Three to five primary destinations go in a bottom tab bar, where the product stays visible (a hamburger hides it). More than five means the information architecture needs a decision.
- Icons carry a visible text label (tooltips do not exist on a phone; `designing-for-scanners.md` § Icons).
- Hover-only affordances do not exist on a phone either. Anything revealed on hover needs a visible state or a tap path.
- **One sheet at a time.** A choice opened from inside a bottom sheet becomes a step in the same sheet, with a back arrow: Apple HIG, eBay Playbook and NN/g all advise against stacking, and the stack shows two handles, two close buttons and a cut-off list.
- **A stepped sheet keeps one height on a phone.** Size it to the screen (`dvh`), not to its content, so a short step doesn't shrink the sheet and read as a different one (23/11/2026, "a bit weird ux"). Check it by opening a long step and a short one and comparing the panel's box.
- **A drag handle promises a swipe.** Users try to drag it, so a sheet that shows one either closes on a swipe down (`ui-motion`) or loses the handle.
- **A shop's long browse pages (product, listing) whose top bar holds menu, search and cart hide the header on scroll down and bring it back on the first scroll up**, a middle path between a fixed header and one scrolled away for good. The rule is for browse pages; a short marketing page keeps its header fixed (`taste`, `references/motion.md`). Rental or booking listings take the rule by inference; the test was a product shop. Evidence (Sources below): Proof3's 19-day A/B/n test on Joseph Joseph, published by the vendor Mida, sitewide, desktop and tablet only. Against a permanently sticky header: revenue per user +15.55%, purchase conversion +6.27%, add to basket +2.88%; a header that scrolled away for good did worse than sticky (add to basket -15.10%, purchase conversion -1.86%). One vendor case study, no published sample size or significance, no phone test: phone use is inference, backed only by NN/g calling this "partially persistent" header common on mobile. NN/g: trigger the return on a few pixels of upward scroll and let it finish sliding in (300 to 400 ms); not every scroll up wants it (a shopper rereading a spec), so keep it unobtrusive. Craft judgement, not from either source: move it with `transform: translateY`, keep it shown near the top and while focus is inside it (a focused control should stay visible), and swap the slide for an instant change under `prefers-reduced-motion`.

### Moving between pages {#moving-between-pages}

The goal is a menu that feels like a phone app's tabs: every tap is answered, however fast they come. **Single taps hide the fault, so the check is about 12 taps, 120 to 180ms apart, on a production build with the processor slowed 4x**, each page visited once first. It passes when each tapped tab lights within about 100ms, no frame runs much past 100ms, and the last tap's page is the one that stays. (01/01/2027: single taps measured 85ms and looked done; the owner tapped fast and the live tab lit up to 1.6 s late.)

- **The lit tab is its own state, set on the tap**, ahead of the page. Derived from the address or the finished page, it waits for both.
- **The next tap drops the page still being built.** Otherwise every page passed through is built in full and the taps queue. In React that is `startTransition` around the navigation, for a page whose code is already here; a page still downloading shows its loading shape instead, which a transition would hold back.
- **Code for the bar's pages is fetched once the current page settles**, and any other page's when its link is pressed. Fetch code ahead, not data, and nothing on data saver.
- **A page seen before is simply there**: no entrance animation, at the scroll position it was left. Tapping the open tab goes to its top.
- **Nothing above the page draws a placeholder for a banner most people never get**, since its removal pulls the whole page up.

## Layout and CSS

- Write `min-width` media queries: the phone layout is the base, wider screens add columns. `max-width` queries produce a desktop layout that degrades.
- Body text is at least 16px on mobile: iOS zooms into form fields below that.
- Full-height layouts use `dvh`, not `100vh`: the mobile browser's own chrome eats part of `100vh`, so a bottom bar sized to it sits under the address bar.
- Forms: one column, the right keyboard per field (`inputmode`, `type`), autofill attributes, the submit action reachable without scrolling back.
- Tables: decide the phone shape (cards, a priority column set, horizontal scroll with a pinned first column) rather than letting a desktop table overflow.

## Performance

- Aim for a first usable render within about two seconds on a slow mobile connection.
- What you defer (a picker, a map, page two) decides what users find, so read `designing-for-scanners.md` § Lazy-loading is design before deferring anything: it covers what to defer and the placeholder at its real size.

## Sources

- Thumb zones, one-handed use: https://www.smashingmagazine.com/2019/08/bottom-navigation-pattern-mobile-web-pages/ and https://parachutedesign.ca/blog/thumb-zone-ux/
- Tabs: https://reactnavigation.org/docs/bottom-tab-navigator/ (no animation between tabs by default; a repeat press scrolls to the top) and https://react.dev/reference/react/startTransition (a second tab click need not wait for the first render). No public source was found for how WhatsApp does it
- Target size criteria: https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html (24px AA) and https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html (44px AAA)
- Mobile-first checklist shape: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/.claude/skills/ui-ux-pro-max/SKILL.md
- Shop header that hides on scroll down and returns on scroll up: https://www.mida.so/case-studies-joseph-joseph-scroll-up-header (the test) and https://www.nngroup.com/articles/sticky-headers/ (partially persistent headers)
- `dvh` over `100vh` (#20): https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/.claude/skills/ui-ux-pro-max/data/ux-guidelines.csv
