# Ale's examples (@ale.uiux) {#examples-ale}

Blocks for redesign-recipe.md, from Ale's posts read 11/12/2026. The real-product redesigns are unofficial concepts, and the rule posts are shown on invented screens: Ale's numbers are working defaults, not measurements from a live product. Images are not stored; each block links to its post. Where `../app-kit/references/app-screens.md` or the `emil-*` motion rules disagree with a block, they win.

## Redesigns of real products {#ale-redesigns}

### Search home: Ale BlaBlaCar ride search {#ex-ale-blablacar}
[DgqPMpLpMRj](https://www.instagram.com/p/DgqPMpLpMRj/) · "This is the home screen and it has one job. Find a ride." · wrong (the green promo card): "Green, generic and it pushes everything down."
- Layout, top to bottom: greeting · two-way "Carpool / Bus" toggle · one search card (FROM and TO route, date and return, passengers with a "Stays" chip, Search) · "Recent searches", two rows · tab bar.
- Two big mode circles become one full-width pill toggle, the new mode keeping its "NEW" badge.
- The two identical route fields get small "FROM" and "TO" labels and a line joining a dot to a pin; the swap button stays beside them.
- A "Show stays" checkbox under the button becomes a chip inside the card's passenger row.
- The promo card is replaced by "Recent searches" ("Amsterdam → Berlin", "Today · 1 passenger"), one tap to search again.
- Blue only on actions ("Blue = actions only"); card radius 16 to 24, a 32 gap before the next section.
- Look: light, bold greeting, airy. Not when: three or more modes with long names (a two-way pill stops fitting), or a first visit with no history to list. Admin reading: a two-view switch above a list, and recent records shown under an empty search.

### Sign-up landing: Ale Netflix plans first {#ex-ale-netflix}
[DgdXNbPpLK2](https://www.instagram.com/p/DgdXNbPpLK2/) · job (inferred): pick a plan and start · wrong: "It asks for your email before you see a single plan."
- Layout, top to bottom: header · headline · "Starts at EUR 7.99. Cancel anytime." · "Pick a plan now. You'll add your email on the next step." · "Get started" · three plan cards · trending row · one compact "More Reasons to Join" row.
- The three plans sit right under the hero, the middle one tagged "Most popular", so you can compare prices before giving anything.
- The email field leaves the page for the next step.
- Four large reason cards become one swipeable row of small tiles.
- The FAQ answers people need (price, "Cancel anytime") are written on the page itself, and the cards get softer, rounder corners.
- The gradient behind the headline darkens (55% to 82%) so it reads over posters; the brand red is the only accent.
- Type: H1 31/900, H2 20/800, body 15/400.
- Look: dark, one accent, one primary button. Not when: the price depends on something you must ask first (country, size, usage). Admin reading: none; a public page.

### Sign-up page: Ale Amazon Prime trial first {#ex-ale-prime}
[DgdCtAcph81](https://www.instagram.com/p/DgdCtAcph81/) · job (inferred): start the free trial · wrong: "The best offer, a free 30-day trial, sits at the very bottom of the page."
- Layout, top to bottom: header and search · hero with a "30 days free" badge · "Try Prime free for 30 days" · "Start your free trial" · "Then $14.99/month (plus tax). Cancel anytime." · two plan cards · a quiet discount row · 3 by 3 benefit grid · sticky bar.
- The headline is the offer, not "Join Prime"; the price sits directly under the button.
- Plans hidden behind a link become two cards, "Save 22%" on the annual one.
- Nine paragraphs of benefits become a grid of icon tiles with short names.
- Two eligibility links become one grey row with a chevron.
- A sticky bar keeps "$0 today" and the button on screen.
- Radius 12 to 20, 24 gaps; type H1 31/800, H2 18/800, body 14/500; the brand yellow is the one accent.
- Look: light cards under a dark header. Not when: there is no trial to lead with. Admin reading: a long form's sticky footer carrying the total and the one save button.

## Rule posts on invented screens {#ale-rules}

### Data table: Ale data table rules {#ex-ale-data-table}
[Dgx2yHWpc6Z](https://www.instagram.com/p/Dgx2yHWpc6Z/) · "same data, but one table is hard to read" · wrong: "Don't just add more borders".
- Layout, top to bottom: title and count with search and Export at the right · header row · rows with avatar, name and email, order, date, amount, status, "⋯".
- "Drop the grid: keep only a thin line between rows."
- "Right-align the numbers and use one format" (one date format too: "8 Dec 2026", "€2,400.00").
- "Status gets a pill: a colour, a dot and one word."
- Three icon buttons on every row become one "⋯" menu (Edit, Duplicate, Delete in red).
- Header: small, grey, no dark fill. Ale shows it uppercase at 15px; keep 12px sentence case (app-screens.md).
- Look: white card, no stripes. Not when: one row action is the daily job (keep that one visible, the recipe's worked admin example) or a spreadsheet-like grid people edit cell by cell. Admin reading: this is the admin screen.

### Dashboard charts: Ale dark charts and chart picking {#ex-ale-charts}
[DgcE2jLJTFw](https://www.instagram.com/p/DgcE2jLJTFw/), [DgSvgQUpALJ](https://www.instagram.com/p/DgSvgQUpALJ/) · job (inferred): read which line is which at once · wrong: neon colours, heavy grid, "A legend nobody can match".
- Layout, top to bottom: title and period · chart · each line labelled at its right end.
- On dark, lighten and soften data colours (#FF1744 to #FB7185, #00E676 to #5EEAD4).
- Horizontal grid lines at about 7% white, no vertical ones.
- "label each line directly at its end" instead of a legend.
- Pick: line for a trend, grouped bars to compare categories, donut for parts of a whole ("5 slices max"), stacked area for how parts add up, a KPI card with a sparkline for "the number first and the trend second", heatmap for day by hour.
- Look: dark, quiet grid. Not when: lines end too close to label (keep a legend in line order). Admin reading: every dashboard chart.

### Dark mode: Ale dark mode from a light design {#ex-ale-dark}
[Dgayat5pgPa](https://www.instagram.com/p/Dgayat5pgPa/) · "don't just invert it" · wrong: "glowing shadows, pure black and neon colours".
- Layout: the same screen twice, light and dark, "all from colour tokens".
- Ground a dark grey, not black: use neutral #111, raised surfaces #222 to #2a2a2a, no shadows (app-screens.md § 9.3: no slate). Ale's own blue-tinted values are #121417, #1C1F24 and #262A31.
- Titles off-white, other text a clearly quieter grey (Ale: #E6E8EB and #A0A6AE); at least 4.5:1 for body text.
- Brand colour saturation down (76% to 45%).
- Look: dark grey ground, lighter cards, off-white titles, a muted brand colour.
- Not when: the product's dark theme is true black by design (media, OLED), or the brand colour is fixed by contract. Admin reading: the same tokens.

### Spacing and type: Ale spacing and type scale {#ex-ale-spacing-type}
[Dgig3Y7J2PI](https://www.instagram.com/p/Dgig3Y7J2PI/), [DgrhpdCpN7m](https://www.instagram.com/p/DgrhpdCpN7m/) · "Same content, same colours, only the spacing changed." · wrong: "Making everything bold isn't hierarchy."
- Layout, booking screen: back and title · doctor card · date strip · time grid · reason select · price row · filled book button · outlined message button. Article screen: header · image · kicker · title · byline · lead and body · "Key points" · two buttons.
- Space on one scale (8, 16, 24): 8 inside a group, 24 between groups; everything starts on one left line; a card has equal padding on all sides.
- Buttons 48 tall with 8 between them.
- Four sizes (14, 16, 20, 28), two weights (400 reading, 700 titles), line height 1.5 body and 1.2 headings (use 1.2; the reel's panel reads 1.6), grey details still at 4.5:1, paragraphs left-aligned.
- Look: light phone screens, white cards, one brand colour on the selected date and the button.
- Not when: the product already has its own scale (use that one), or a dense admin table where 48 and 24 cost rows. Admin reading: the same scale with the smaller steps.

### Responsive layout: Ale phone, tablet and web {#ex-ale-responsive}
[DgiPAW0BL4o](https://www.instagram.com/p/DgiPAW0BL4o/), [Df9tq6YpFFS](https://www.instagram.com/p/Df9tq6YpFFS/) · "When it opens, show more, not bigger." · wrong: "Don't just stretch the phone."
- Layout: phone 4 columns, 16 margins, one thing at a time, navigation at the bottom · tablet 8 columns, list and detail side by side, side rail · web 12 columns, full sidebar, a max width on text.
- "don't set breakpoints by device": drag the window and break where the content breaks.
- A foldable shows the glanceable fact closed and list plus detail open (466 × 678 and 951 × 669 frames).
- Look: one product across three widths, plain cards.
- Not when: a screen that does not split usefully (a short form, checkout). Admin reading: list and record side by side from tablet width.

### Motion: Ale five motion fixes {#ex-ale-motion}
[Dgw94UMBJPl](https://www.instagram.com/p/Dgw94UMBJPl/) · "same app, same pixels, but one feels cheap" · wrong: linear, all at once, no press feedback.
- Layout: one to-do list, cheap and premium side by side.
- Ease-out in place of linear; under 300 ms (Ale: 200 to 300), and faster or none for anything done many times a day.
- List items stagger about 40 ms apart.
- A pressed button scales to 0.96 and springs back.
- A menu opens from the button tapped, not from the screen centre.
- Look: a plain light app list; the change is in movement only.
- Not when: keyboard-driven or very frequent actions, which want no motion (the `emil-*` skills own motion). Admin reading: press feedback and menu origin; skip the stagger on tables.

### Buttons: Ale button rules and hierarchy {#ex-ale-buttons}
[Df8GpU_JRPy](https://www.instagram.com/p/Df8GpU_JRPy/), [DgMoCGnp12H](https://www.instagram.com/p/DgMoCGnp12H/), [DgZgBT9pGqw](https://www.instagram.com/p/DgZgBT9pGqw/) · "if every button shouts, nobody knows where to click" · wrong: "SUBMIT", "LOG IN", "SKIP" all filled alike.
- Layout, top to bottom: title · fields · one filled "Create account" · outlined "Log in" · text links for the rest.
- The label says what happens: "Create account" not "Submit", "Book trip" not "OK".
- A confirm dialog titled "Delete account?" says what is lost, then a red filled "Delete account" beside a quiet "Keep" or "Cancel", stacked or side by side, labelled with the action in place of "Yes" and "No".
- 48 tall, 32 at each side, label at 4.5:1.
- States drawn for each: hover, pressed, loading (locked), disabled, done ("Booked ✓").
- Look: dark card, light-blue filled primary with a soft glow.
- Not when: log in is what most visitors came for (make that the filled one). Admin reading: one filled Save per form; desktop rows keep the verb labels but not the 48 height.

### Fewer choices: Ale mail reply actions {#ex-ale-hicks}
[DgAxu8ahaI-](https://www.instagram.com/p/DgAxu8ahaI-/) · "every button you add slows your users down" · wrong: a 3 by 4 grid of twelve actions under a message.
- Layout, top to bottom: sender and subject · booking card · bar of Reply, Delete, Archive, "⋯".
- Cut to the three used most; group the rest in a "More actions" sheet; on the reply screen make "Send" the one bright choice, "Save draft" and "Schedule" quiet.
- Look: dark phone screen, monospaced step labels.
- Not when: people compare many options at once (a seat map, a price table). Admin reading: a bulk-action bar with three actions and "More".

### Product card: Ale card decisions {#ex-ale-card}
[Df748l-pyjM](https://www.instagram.com/p/Df748l-pyjM/), [DgHedlfpcUY](https://www.instagram.com/p/DgHedlfpcUY/) · "Make any card look expensive" · wrong: cramped, two or three equal buttons.
- Layout, top to bottom: inset image with a save icon · title · one meta line · price · one full-width button.
- 24 padding every side, 16 between parts, 8-point grid.
- The button is 48 tall.
- One loud thing: the price heaviest (24 to 28), title 18 bold, meta 14.
- Inner radius = outer radius less the padding.
- Card radius 32 over an 8 image (or 36 over 12). A 1px edge at white 10%; Ale adds a soft shadow (y 8, blur 24), app-screens.md wants a border or a shadow, not both. Hover lifts 4px in 200 ms.
- Save becomes an icon on the image; one primary action.
- Look: dark card on near-black, or white. Not when: two actions are equally the job. Admin reading: record cards keep one action; drop the lift and the 24 padding in dense lists.

### Media card: Ale video and article card {#ex-ale-media-card}
[DgYNq4VJkTj](https://www.instagram.com/p/DgYNq4VJkTj/) · "for video, podcast and article cards" · wrong (inferred): a three-line title over four labelled buttons.
- Layout, top to bottom: 16:9 image with play and a duration chip · title clamped to two lines · one meta line with "⋯".
- The meta line is avatar, author, age and views.
- Lock the image ratio; put a dark scrim behind the chip (their label: contrast 1.4:1 to 7.6:1).
- Like, Share, Save and Download go under "⋯".
- Look: white card on near-black, bold title, small grey meta.
- Not when: no image or the title is the whole content. Admin reading: a content list with thumbnail, clamped title, row menu.

### Settings controls: Ale toggle and slider {#ex-ale-controls}
[DgPYCbEuxYp](https://www.instagram.com/p/DgPYCbEuxYp/), [DgSJjTwB9yx](https://www.instagram.com/p/DgSJjTwB9yx/) · job (inferred): change a setting and see that it took · wrong: a label reading "Turn off notifications".
- Layout: toggle row (icon, label, switch, toast "Notifications on · saved") · price slider with value bubble, typed field and end labels.
- A toggle saves at once, names the setting positively, shows a check in the knob so state is not colour alone, the whole row is the tap target, and the knob slides in about 200 ms with ease-out.
- A slider shows its value while dragging, snaps to steps, labels both ends, takes typed input, and has a thumb of at least 44.
- Look: white rows and cards, blue for the on state and the filled track.
- Not when: the change needs confirming (use a button), or only a few named values exist (segmented control). Admin reading: permission lists and range filters.

### Scan-first flow: Ale plant care app {#ex-ale-scan-flow}
[Dfz9Om9mWg4](https://www.instagram.com/p/Dfz9Om9mWg4/) · "start with the camera, not a form" · wrong (inferred): asking for the plant's name first.
- Layout, screen by screen: camera with "Point at a leaf" · match with confidence ("96% match") and other matches · care tiles with pot size · today's checklist and a push.
- The app answers first and shows how sure it is; one setting (pot size) changes the schedule.
- Look: dark app, light-blue accent, plant photos.
- Not when: the thing cannot be recognised from a photo. Admin reading: upload, matched record with confidence, correct if wrong.

### Product page: Ale 2009 coffee app {#ex-ale-coffee}
[Df7gQJcsfBi](https://www.instagram.com/p/Df7gQJcsfBi/) · job (inferred): pick a size and add it · wrong: "This app is stuck in 2009."
- Layout, top to bottom: back, name, heart · image · name and price on one row · description · size segmented control · quantity stepper · "Add to cart · $4.50" · tab bar.
- The shouting promo banner goes; radio buttons become a segmented control; "Qty [1] OK" becomes a stepper.
- Three equal buttons become one that carries the price.
- A row of text links becomes a tab bar.
- Look: dark navy, one light-blue accent, a large rounded image tile, airy.
- Not when: a second buy path is a real route (express checkout). Admin reading: variants as a segmented control, one primary action on a record.

### Landing page: Ale AI slop fixes {#ex-ale-landing-slop}
[DgstLLuphih](https://www.instagram.com/p/DgstLLuphih/) · job (inferred): start sending invoices · wrong: "purple gradient, sparkles, a headline that says nothing".
- Layout, top to bottom: nav · who it is for · "Get paid in 2 days, not 30." · "Send your first invoice" and "See pricing" · "No card needed" · a real product card (invoice with its status timeline) · a number and a named quote.
- One brand colour, one soft shadow, no glow.
- The product itself replaces three emoji feature cards.
- Look: warm off-white ground, dark green accent, left-aligned hero in heavy black type.
- Not when: there is no real figure or quote yet (leave the proof out). Admin reading: an empty state shows a sample record, not icon cards.

### Game phone concept: Ale GTA 6 phone {#ex-ale-gta-phone}
[DgIw6tRpYWk](https://www.instagram.com/p/DgIw6tRpYWk/) · "What if the GTA 6 phone was designed like a real app?" · wrong: none stated.
- Layout, screen by screen: lock (date, large time, three notification rows) · messages (chat, a mission card, input) · map (place pill, dimmed streets, one route, bottom card) · bank (balance, sparkline, card, transactions).
- A task arrives as a chat message with a card under it: title, distance and crew, two stats, one "Accept mission" button that turns to "Accepted ✓".
- The map dims everything but the one route; the bottom card carries the time and "Go".
- One accent gradient (coral to orange) across all four screens; "information only when you need it".
- Look: dark apps under a sunset lock screen, large card corners. Not when: several colours must carry status. Admin reading: a request card with its two deciding figures and one accept button.

## 2024 concept reels, visual only {#ale-concepts}

Music-only reels with no stated job or fault, so use them as an idea for a look only, not a convention; admin screens take none of them. Not when: anyone must compare, search or read long text.

| Look or move | Posts |
|---|---|
| Fanned or curved poster and product carousel, one item in front | [DCFSrS0NvH5](https://www.instagram.com/p/DCFSrS0NvH5/), [C_vTIFeC9HP](https://www.instagram.com/p/C_vTIFeC9HP/), [DAElN3ZCme5](https://www.instagram.com/p/DAElN3ZCme5/), [DChpb4itxtV](https://www.instagram.com/p/DChpb4itxtV/), [C-XeGkaCqg-](https://www.instagram.com/p/C-XeGkaCqg-/), [C-Il2jzi2tI](https://www.instagram.com/p/C-Il2jzi2tI/), [C_q2hmwCWJ0](https://www.instagram.com/p/C_q2hmwCWJ0/) |
| One large object per screen over a dark or flat colour, a short facts row | [C__TtXSi-PJ](https://www.instagram.com/p/C__TtXSi-PJ/), [C-TX_nJinJI](https://www.instagram.com/p/C-TX_nJinJI/), [C7UKwaGirsn](https://www.instagram.com/p/C7UKwaGirsn/), [C7NDr-7iTT-](https://www.instagram.com/p/C7NDr-7iTT-/), [C-Qj6XKiAk_](https://www.instagram.com/p/C-Qj6XKiAk_/), [C7_0OpaCy7n](https://www.instagram.com/p/C7_0OpaCy7n/), [C7_0IvQCv4V](https://www.instagram.com/p/C7_0IvQCv4V/), [C6ysvPHCw02](https://www.instagram.com/p/C6ysvPHCw02/), [C6roVjJCZuj](https://www.instagram.com/p/C6roVjJCZuj/) |
| Full-bleed photo hero with frosted cards or a pill search | [DCPhyewNkor](https://www.instagram.com/p/DCPhyewNkor/), [DAWgTCwCZYn](https://www.instagram.com/p/DAWgTCwCZYn/), [C_86LFfiFMh](https://www.instagram.com/p/C_86LFfiFMh/), [C_S0WjWieJk](https://www.instagram.com/p/C_S0WjWieJk/), [DAJnUa3CqDC](https://www.instagram.com/p/DAJnUa3CqDC/) |
| Light marketing page, soft cards, one dark pill | [DCSXZl2trAx](https://www.instagram.com/p/DCSXZl2trAx/), [DAbO4jgCQty](https://www.instagram.com/p/DAbO4jgCQty/), [DAl5YKZCri8](https://www.instagram.com/p/DAl5YKZCri8/), [DAgsO4ZiJC0](https://www.instagram.com/p/DAgsO4ZiJC0/), [C-aPmJtCKOL](https://www.instagram.com/p/C-aPmJtCKOL/), [C6cConICn6k](https://www.instagram.com/p/C6cConICn6k/), [C61tGlQCtFE](https://www.instagram.com/p/C61tGlQCtFE/) |
| Phone app home: food, travel, medical, hiking | [C7_z88mCY1B](https://www.instagram.com/p/C7_z88mCY1B/), [C7_z1F0CT7A](https://www.instagram.com/p/C7_z1F0CT7A/), [C6KKcVPieXy](https://www.instagram.com/p/C6KKcVPieXy/), [C6o3jnLit3a](https://www.instagram.com/p/C6o3jnLit3a/), [C_lU2NYiFK_](https://www.instagram.com/p/C_lU2NYiFK_/), [DBgK4dNNIJf](https://www.instagram.com/p/DBgK4dNNIJf/) |

## Which component, from Ale's pattern reels {#ale-components}

Ale's one-pattern-per-post reels, read from the caption alone. The reels name the patterns without showing a failed case, so this is a shortlist to choose from. Admin reading: the same choice on a desktop screen; a phone-only pattern (bottom sheet, swipe, pull) has none.

| Choosing | Ale's pick, by situation | Not when | Post |
|---|---|---|---|
| Opening a dialog | fade and scale for a calm confirm; bottom sheet for phone actions; top banner when you must not block; grow from the button to keep context; 0.2 to 0.5 s (Ale says up to 0.6) | a flip or spring on anything done many times a day | [DgZ7gWltPDc](https://www.instagram.com/p/DgZ7gWltPDc/) |
| Removing an item | swipe in mail lists; undo snackbar "when deleting can't be confirmed first"; reflow on removing a filter chip; "Always animate the gap closing" | undo for something that cannot be restored (confirm instead) | [DgXdjzSJmE4](https://www.instagram.com/p/DgXdjzSJmE4/) |
| Paging | dots for short carousels; "2 / 4" for photos; load more to keep control; infinite scroll for feeds; page numbers to jump far in search results | infinite scroll where people must reach the footer or return to a row | [DgCphZFJUtN](https://www.instagram.com/p/DgCphZFJUtN/) |
| Updating a list | "new posts" pill so readers keep their place; load more; a refresh button on dashboards | live inserts under a row someone is about to click | [DfwavjimeIa](https://www.instagram.com/p/DfwavjimeIa/) |
| Waiting | spinner for short waits; bar or ring when the length is known; skeleton when "the layout is known and the data is slow", matching the real layout | a skeleton for a layout you cannot predict | [DfvAY82DSvD](https://www.instagram.com/p/DfvAY82DSvD/), [DgNDf5ApFcu](https://www.instagram.com/p/DgNDf5ApFcu/) |
| Telling the user | toast with undo for confirmations; inline alert for form errors; badge for counts; "save dialogs for decisions that really matter" | a toast for an error they must act on | [DfuRU7Zko1C](https://www.instagram.com/p/DfuRU7Zko1C/) |
| Showing progress | stepper for forms; vertical timeline for order tracking; checklist for setup; "step counter for one question at a time" | steps on a one-screen task | [DfxmF2ZDJV8](https://www.instagram.com/p/DfxmF2ZDJV8/) |
| Form fields | show/hide and a strength meter on passwords; inline validation; one box per code digit; stepper for quantities; mask for dates | a stepper for large numbers | [Df1dQxqFVNQ](https://www.instagram.com/p/Df1dQxqFVNQ/) |
| First run | coach mark for one key action; checklist for progress; ask why before a permission prompt; empty state with one button; wizard asking one question per step | a tour that must be finished before work starts | [Dfz2-VJG1Ut](https://www.instagram.com/p/Dfz2-VJG1Ut/) |
| Side menu | icon rail to keep sections in reach; two-level for tools with many pages; overlay drawer for simple phone apps; search-first for long menus | a rail of icons nobody recognises | [Df5TYQDoAQ3](https://www.instagram.com/p/Df5TYQDoAQ3/), [Df-W1XtJGLA](https://www.instagram.com/p/Df-W1XtJGLA/) |
| Tab bar | filled icon for the clearest active state; "More" sheet instead of a sixth tab; centre button for the main action | hiding the bar on scroll outside reading apps | [Df2P476DtVf](https://www.instagram.com/p/Df2P476DtVf/), [DgDSuZwJb94](https://www.instagram.com/p/DgDSuZwJb94/) |
| Showing more in place | tooltip for a short hint; dropdown to pick one; stepped accordion for Shipping, Payment, Review | a tooltip holding anything required, since touch has no hover | [Dfy_vnOHNHH](https://www.instagram.com/p/Dfy_vnOHNHH/), [DgLUGlUORly](https://www.instagram.com/p/DgLUGlUORly/) |
