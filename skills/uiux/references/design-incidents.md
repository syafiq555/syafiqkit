# Measured design incidents

The evidence behind rules in `SKILL.md`. Each entry backs its own rule, so the one matching the rule you are applying is the one to read.

## A one-word theme is a direction, not a costume

Measured 2026-09-14: four theme signifiers (hazard stripes, a rotated rubber stamp, rivets, a hatch texture) were rejected outright as "too much industrial". What was accepted inverted the register: off-white ground, the brand's own two colours as the only accent, one typeface with weight carrying hierarchy, the theme surviving as restraint. A brief's "no need to follow the existing palette" removes a constraint; it does not set the theme as the new goal. A page holding several separate things that exist only because of the theme word is the tell.

## A gap-list brief produces a crowded page

Measured 2026-09-05: a header that linked and explained every gap in the brief was rejected as "very crowded, lesser things to focus". The fix was fewer elements: relations folded into a muted line, the zero-count column hidden.

## A control belongs in the same container as what it changes

Measured 2026-09-29: a month-by-month table that re-rendered a statement card above it was first given a picker chip, and the user called that "separated with some hacky way". It was accepted once each month row opened its own statement in place.

## A fabricated logo reads as a finished decision

Placeholders that ship silently: initials in a circle, an emoji, a generic icon-set mark, an invented SVG that merely looks brand-shaped. Where no real mark is available, leave the space empty or set the product name as text, and say the logo is missing; that is a question for whoever owns the brand.

## A reused component carries its audience

A form written for the account holder ("your bank", a decorative preview, reassurance banners, its own lone button) is wrong in a staff modal, even though it compiles, renders and has the right fields. So judge reuse by who reads it and what contains it, since shared fields say nothing about either.

## Research that never reached a case study

Measured 2026-10-16: a storefront-branding run researched only the client's site and socials until the user asked whether real-world case studies had been researched too. Measured 2026-10-07: no source was opened, and the user had to ask whether the research step had run at all.

## Research-only invocations are followed by builders

Measured 2026-10-10: a research-only invocation was followed by two builders. One reused an end-user form in a staff modal, and the screenshots were graded "renders fine" from memory. The user then sent five screenshots of defects.

## Findings handed back with no diff

Syafiq, 15/11/2026, after a run of reports with nothing built: "Why does all other design skills only audit like that ?, is uiux alone enough ?".

## A control the app lacks is researched before it is offered

Measured 2026-10-22: a category-picker proposal cited only the app's own components. The user asked "did u research or not?", and the research then changed the starter list and option order.

## The stale slider reads as a bug

An image slider kept the previous photo until the next one loaded, and users reported it as broken, so show a pending state in its place, at the final size.

## Same-domain research only

Measured 22/11/2026 (a grocery redesign) and 25/11/2026 (a shop's page-system decision briefed as "fashion brands" only), both times the user had to ask for products from other domains. Every product in the brief sold what the user's product sold.

## A new look chosen by tiebreak

Measured 19/11/2026: a tiebreak picked the variant nearest the current look. Three rounds of tokens and atoms followed, and the user saw "little visual change": "not polish". A user who calls a product "not nice" expects a revamp they can see; a direction chosen by rule lands as the old look tidied.

## A pick waits on a thin fixture

Measured 27/11/2026: the pick waited on "if got items ?". Directions were rendered on a test fixture that misleads: the user judges how the page changes between its empty and busy states, so each state needs its own render on a real role's data.

## Options built as HTML hid the real parts

Measured 05/12/2026 on a shop page redesign: three directions were hand-written HTML on the app's own tokens, the user picked one, and a builder rebuilt it on the real components. The HTML showed a voucher ticket the app did not have. The real page reused the app's striped voucher chip, which the detector had flagged on the prototype; it shipped through three judged rounds until the user said it "looks like ai". The real page also had states the prototype never showed (a one-category shop, an empty shop, a search with no hits). Copies of the real page on a local-only route would have shown the real chip and those states before the pick, so no rebuild.

## Every design skill runs when asked for all

08/11/2026: `taste` was left out until the user asked "What about taste skill".

## Offering passes the user already asked for

Headless test, 22/11/2026: the run ended with "say if you want those passes too" after the user had already asked for them.

## Demo data hid the extreme case

05/12/2026, the user on a home seeded with 3 categories: "for any uiux should see extreme case instead of test data too".

## A long note squeezed the column beside it

The same reviewer, on two products, each time from a screenshot of a finished screen:

- 27/11/2026, an empty cart: "text hanging need adjust. ready to checkout can put second line for this case" ("out." sat alone on the last line).
- 24/12/2026, an admin list: "Can add a bit gap here so got some space between column. Text can move second line if long." The fix got "Nice, it's neat".
- 27/12/2026, an import table: "If possible the yellow text, make half of it move to 2nd line, so that unit has more space". The note ran 77 characters while "SURIA-B2" broke in two beside it, at every width from 1120 to 1920.

Each screen had passed the checker, which had no rule for it; `starved-cell`, `long-note` and `hanging-word` came from these three. One row with a longer unit value widened the column and hid the third case, so test a table with only short values in the narrow column too.
