# The redesign recipe {#recipe}

Every design pass in `uiux` (polish, redesign, new screen, review fix) runs this recipe, on customer screens and on admin screens alike: admin users are people doing a job too, so the thinking is the same and only the extras are trimmed. It is distilled from two designers: Mahsa Nasiri's (@uidesignmahsa, mavelo.io) 22 phone app redesigns catalogued on 08/12/2026 (how often she says each step is counted under the table below), and Ariakit's (@ariakitjs, ariakit.org, a React component library) 8 desktop app shell and component designs catalogued on 09/12/2026, checked against admin design systems and NN/g research (§ Sources). Images are not stored here; each example links to its post. A block with no designer in its heading is Mahsa's. To add another designer's feed to this recipe, run `learn-designer`.

## Find your example {#find}

Match the screen you are designing to the job it does, then open that block in redesign-examples.md before step 3: a name in the table is only a label, and the moves, sizes and "Not when" sit in the block (`grep -n -A12 '^### .*Notes concept' redesign-examples.md` opens Ariakit's app shell; the block headings carry the names the table uses). Phone customer screens start from Mahsa's blocks, desktop and admin screens from Ariakit's where a row names them. Two or three blocks that agree on a move make it a convention; one is an idea. When two blocks disagree, take the one whose job is nearer yours, then drop any whose "Not when" describes your screen; if both still fit, build both and let the user pick from the pair.

| Your screen | Its job | Start from |
|---|---|---|
| Shop or marketplace home | browse and compare | Amazon home, Uber Eats home |
| Deals, category or search results grid | see why to stay, compare prices | eBay deals, Trainline results |
| Product, listing or place detail | trust it, then act | Amazon product, Airbnb listing, Google Maps place |
| Money home, wallet, seller balance | read the one figure that matters | Monzo home, Starbucks rewards |
| Booking or search-first home | start the search at once | Booking home, Uber Eats home |
| Inbox, notifications, order or task queue | see what needs you, act on it | Gmail inbox, LinkedIn notifications, WhatsApp chats |
| Live status or tracking | read it mid-task | Strava live run |
| Video, film or episode page | play, save or download at once | Netflix show detail |
| Media, course or content home | resume the next thing | Spotify home, Duolingo path, Audible home |
| Profile, channel or account page | find the same features, faster | Facebook profile, YouTube channel |
| Pick-one decision with low stakes | choose without a long menu | Food concept (swipe stack) |
| Desktop app shell: sidebar and open tabs | move between open items without hunting | Ariakit app shell |
| Side menu, docs menu or setup steps | see where you are and go to the next | Ariakit menu styles, Ariakit sidebar gaps |
| Activity or approval history | read who did what, in order | Ariakit activity timeline; Ariakit branch timeline when steps run side by side |
| Picker over a long list (versions, branches, stores) | find one, or make one, without leaving the page | Ariakit branch switcher |
| Slot or booking grid; a settings page with a delete | see what is taken; feel the risk before deleting | Ariakit state patterns (booked stripes, danger zone) |
| Admin table (orders, products, users) | find and act on the rows that need work | § Worked admin example, then Gmail inbox and LinkedIn notifications in their admin reading |
| Admin home or dashboard | see what needs you today | Monzo (one deciding figure gets the space, not six equal tiles), LinkedIn ("12 to pack today" under the title), Starbucks (progress toward a target) |
| Admin record page (an order, a customer) | trust it, then act | Amazon product (the deciding facts as three cards at the top, the one action beside them), Airbnb (trust facts merged into one card), Maps (status as a card, not a table cell), Ariakit activity timeline (its history) |
| Admin create or edit form | finish it without hunting | Booking (every field in one card, one full-width button at its foot), Uber Eats (the field that matters most, first) |
| Admin settings page | change one thing and see it took | Facebook profile (details folded into one card per group), Gmail (rare items grouped, not scattered); one page header (§ The seven steps, step 7) and immediate feedback after a save (Mahsa's own principle, § The seven steps); a delete in its own striped "Danger zone" card (Ariakit state patterns) |
| Admin app shell or main menu | reach any section without losing your place | Ariakit app shell, then Ariakit menu styles (Edge bar) |
| Admin review or moderation queue | clear it one item at a time | Food concept and Netflix in their admin reading |

To deal Mahsa's look for a customer screen, run `node <skill>/app-kit/scripts/draw.mjs --app --kind consumer --options 3` (`<skill>` is this skill's folder; `../app-kit/references/app-screens.md` §2.3): the `consumer` kind holds three styles, so `glance-first` is always among the options on a light deal. `glance-first` is light only, so `--theme dark` drops it: a dark product (media, night use) deals `true-black-flat` and applies the recipe's moves by hand. Admin kinds never deal it unasked.

## The seven steps {#steps}

Write steps 1 and 2 into the plan or reply before the first edit; a fix with no "so you can" line is decoration. Before calling a build done, check it for the six misses a first draft makes (§ Ariakit's look, "Details a first pass misses", for the fix and post behind each): on any screen, a pill button's text or icon sitting off-centre and an active menu item that is hard to spot; on a desktop or admin screen also dead gaps between menu links, a control that moves when the thing it controls opens, a close or delete shown only on hover, and a submenu that closes on the way to it.

| Step | On a customer screen | On an admin screen |
|---|---|---|
| 1. **Say what is wrong, in plain words** | Amazon: "a long title that reads like a list of keywords, and the photos hide behind small dots" | "Sellers can't see which orders need packing without opening each one." Name the failed job, never "looks dated" |
| 2. **Every fix gets a "so you can ___" job** | "so you can buy in one tap", "so you can compare trains at a glance" | "so you can pack today's orders from one list". The job is the user's, never the screen's ("so the page has a KPI row" is not a job) |
| 3. **The subject takes the space** | The map, trailer, photo or balance leads the page (Strava: "so the map gets all that room") | The subject is usually the table or the form itself: full width, with any figures in one slim strip above it (Carbon: tables go in "a page's main content area") |
| 4. **The main action comes to the first screen, beside its subject** | Add to cart and Buy now on the first screen; Play beside the episode title; lock, pause and finish "under your thumb" | One primary button per page, in the same place on every page (NN/g: the create action "is in the same location (the upper-right corner)"), and in the same place while the page changes (§ Ariakit's look, "Details a first pass misses", row 2; not when: a phone, where the sidebar is a sheet). Row actions sit on the row; bulk actions appear when rows are selected |
| 5. **Smaller things fold into one card or one chip row** | Gmail's promotions as one stacked card; Facebook's details as three badges; Airbnb's rating, badge and reviews in one card | Filters become a chip row under the title; export, import and rare settings go in one overflow menu. Never more than two levels of hiding (NN/g: beyond 2 levels "typically have low usability") |
| 6. **The deciding number is set big** | "142 Stars", "Spent this month £286.40", distance, pace and time "big enough to read mid-run" | The one figure that decides the next action (orders to pack today, payouts on hold), in tabular figures. One big figure, not a row of six equal KPIs |
| 7. **Lighter chrome, then before and after** | Tab bars become icon-only or a floating pill; every post ends on before and after | Fewer top tabs (navigation tabs; a strip of open records is not navigation and may grow); rare sections merge into one settings hub; one page header per page (Atlassian: "Use one page header per page"); the product logo sits beside the sidebar toggle and becomes the sidebar's header, so the shell has one top bar, not two (Ariakit app shell; not when: a phone, where the menu is a sheet with its own header). Change placement gradually on screens staff use daily (NN/g: users fear "loss of productivity, not change itself") |

**Choose by scenario (step 5, a row of tabs or chips that runs off the edge):** Mahsa's fit-the-row for a fixed set you choose, on a phone home where people pick one category (Booking: the tabs that ran off the edge became five round icon buttons that fit one row); Ariakit's scroll-the-row for a set the user grows, such as open records or saved views, where the count is not yours to cap (app shell, and the scrollable-tabs carousel [DgX5GxIFg6V](https://www.instagram.com/p/DgX5GxIFg6V/): "A fade at the edge says that the row goes on", and "With a fine pointer, a button shows on each side that has more tabs"). Admin usually has the second kind.

**Choose by scenario (step 5, where a destructive action lives):** the recipe's own fold into one menu (step 5) for a dense list of many rows where the delete is rare (the worked admin example, a test run rather than a designer's post, puts View and Cancel under a "…" so Ship stands alone); Ariakit's always-visible close for a small set the user is managing, such as open tabs, chips or a few cards ("Show destructive actions always", since a close that appears on hover "shows under your pointer, and you close a tab by mistake"). Either way, never a delete that appears on hover alone.

**Choose by scenario (the look, corner radius):** Mahsa's one large radius (16 to 20px cards, full pills) for standalone cards and pills on a phone screen; Ariakit's nested radius wherever a rounded item sits inside a padded rounded container, such as a tab in its panel or a button in its card ("The radius of a tab is the outer radius less the padding and the edge"). Most screens need both: the large radius on the outer card, the nested rule for what sits in it.

**Choose by scenario (the look, the active item):** Mahsa's filled pill, or a dot or short bar under the active tab, for two to five peer destinations on a phone (Amazon's category pills, YouTube's dot, Netflix's red bar); Ariakit's filled row plus a high-contrast bar for a long desktop or admin menu ("Add a high-contrast bar", then "add room on both sides").

How often Mahsa says it in words, counted 08/12/2026 as exact phrases (lowercased, whitespace collapsed) in her captions and Whisper transcripts of her voiceovers across the 22: "so you can", "so you see" or "so you know" in 12 (Df493DUj37t, DfxPer4DPgD, Dfz0Uf6jzMS, DfuqqaYHKZA, Df7ioiymTD6, DfsF38iEhsc, DgNkOpiA2_S, DgTCYnjtH5T, Df2ZFefFYsD, DgIamzDlQie, Df-Hcc1iV2b, DgAsOqNglVj), "at a glance" in 11, "under your thumb" in 4, "tab bar" in 6, "before and after" in 17. The rest show a step on screen without naming it, so the steps are her pattern, not a rule she states for every post. Her stated principles (LinkedIn, 24/04/2023, four for decision-making screens): "Present facts progressively to prevent overwhelming consumers" (progressive transparency); give "visual cues" that help people keep track of "their selections and progress toward their objectives" (the article's "Cognitive enables", meaning enablers); "Provide users with immediate feedback"; and use smart defaults. Her progress cues ("58 Stars to your next reward", "45 of 60 XP, 15 XP to go", "3 of 5 stays") are the second of these on screen.

## What admin screens add {#admin}

Mahsa's examples are phone apps. Dense back-office screens need five more things, all from the sources below:

- **Density is a choice, not a leftover.** Carbon's data table comes in five row heights, 24 to 64px: the smallest "for highly dense layouts where maximizing information within limited space is a priority", the largest to "support easier scanning". Pick by how many rows a user compares at once.
- **Stable placement for muscle memory.** Experts work from memory, so the same action stays in the same place on every screen; a redesign that moves it costs them. The same holds inside one screen (§ Ariakit's look, "Details a first pass misses": a control that moves when the thing it controls opens).
- **Bulk work and keyboard paths.** A batch bar "appears at the top of the table" when rows are selected (Carbon); frequent actions get a shortcut (NN/g's "accelerators").
- **Prevent and undo mistakes on bulk actions.** NN/g: "Users often perform actions by mistake" and need "a clearly marked 'emergency exit'". Confirm before a bulk change commits, or offer undo after.
- **Status on long waits.** NN/g: when waits exceed 10 seconds, "generic loop animations fail to support users". Show progress and what is happening, so people can decide to wait or move on.

What admin trims from Mahsa's look: full-bleed photo heroes, glass buttons over photos, swipe stacks and decorative greetings. What it keeps: steps 1 to 7, pills for filters and status, one large radius for standalone cards (nested radius inside them, § The seven steps, scenario lines), the deciding figure big.

### Worked admin example: a seller's order list {#admin-example}

From a test run of this recipe on 08/12/2026: a seller order list that sellers open every day to ship orders. Before: a blue bar with eight text links, six equal count boxes, a row of three dropdowns, two date fields and six buttons, then a ten-column table with View, Ship and Cancel on every row.

1. **What is wrong:** sellers cannot see which orders need shipping today without reading every row; the counts compete with the list; three equal buttons per row put Cancel beside Ship.
2. **Fix, so you can:** open on the "To ship" orders, so you can start today's work at once.
3. **The subject takes the space:** the order list fills the page; the six boxes become one row of status tabs with counts ("To ship 12", "Pending 37", "Shipped 1,190"), so you can switch queue without losing the list.
4. **The one action beside its subject:** one Ship button on each row, View and Cancel under a "…" menu, so you can ship without hitting Cancel by mistake; Print labels and Bulk ship in one bar that wakes when rows are ticked (pinned to the bottom on a phone), so you can ship a batch from one place.
5. **Fold the rest:** the dropdowns and dates behind one Filters button; Import and Export in one menu at the top right.
6. **The deciding figure big:** "12 to ship" in the accent colour under the title, with "oldest placed yesterday at 09:30" in grey beside it, so you can see how late the queue is running.
7. **Lighter chrome:** eight links become a side list (a "Menu" button on a phone); rows grouped under day headers ("Today, 08/12/2026"); each item shows its quantity in a filled box when more than one ("4×"), so you can pack the right number.

Every move came from an example above: tabs with counts from LinkedIn, day headers from Gmail, the reason line under the title from eBay, the one action per row from Strava's "under your thumb".

## Each designer's look: when it fits {#look}

Each designer has a look of their own; take the one whose "Fits" line names your screen, and keep the recipe's steps either way.

### Mahsa Nasiri's look (@uidesignmahsa) {#look-mahsa}

Her look is in the app-kit library as the `glance-first` style (`../app-kit/library/app.json`), dealt for the `consumer` and `wallet` kinds. Deal it with `--keep palette`: in every redesign she kept the product's own brand colour (Netflix red, WhatsApp green, Booking yellow, Monzo coral) and changed only the structure.

- **Fits:** customer-facing phone screens: shop home, product detail, booking, rewards, profile, media, place pages. About half of her screens are dark, chosen by the product (media and night use dark; shopping, booking and banking light).
- **Its marks:** one large radius (16 to 20px on cards, full pills on chips and buttons), bold sans headings with plain sans body, medium density, the subject as a full-width photo or figure, round glass buttons floating over a photo, a light tab bar.
- **Not for:** dense admin tables and settings (keep the recipe, use the admin form above), and any screen whose photos are weak or missing: a photo-led hero with a poor photo is worse than none.

**Her sizes**, measured 08/12/2026 on full-resolution frames of three redesigns, Strava, Monzo and Starbucks (phone screen 564 to 576px wide, scaled to a 390pt phone; font size taken from cap height at about 0.72 of the em, so read them as plus or minus 2pt; each row names the posts it rests on):

| Element | Size on a 390pt phone | Seen in |
|---|---|---|
| Deciding figure, one of several | about 36pt bold, tabular, unit in small grey beside it ("11.06 km") | Strava stats |
| Deciding figure, alone as the hero | about 130pt in a thin weight, its noun on the next line at about 29pt light ("142", "Stars ready to redeem") | Starbucks |
| Its label | about 14pt grey, above the figure | Strava "Distance", "Pace", "Time" |
| Section title | about 22pt semibold, no divider above | Monzo "Pots", "Recent activity" |
| Second figure | about 20pt semibold | Monzo joint account "£1,042.16" |
| Row title, row meta | about 17pt regular, 14pt grey under it | Monzo "Extra plan, Today, 09:42" |
| Primary round control | about 76pt circle, filled ink | Strava pause |
| Secondary round controls | about 54pt circles, white with a soft shadow, label under | Strava lock and stop, Monzo quick actions |
| Separate tab button | about 64pt white circle set beside a floating tab bar | Starbucks Rewards star |
| Pill button inside a card | about 40pt tall, full card width | Starbucks Redeem |
| Tile and chip radius | about 16 to 20pt; product cards about 21pt; bottom sheet top corners about 24pt | Monzo pots, Strava gear chips, Starbucks reward cards |

### Ariakit's look (@ariakitjs) {#look-ariakit}

- **Fits:** desktop web apps and admin tools: the app shell (sidebar, tab strip), side menus, lists, timelines, pickers. Shown mostly dark with a light version beside it.
- **Its marks:** near-black panels a shade apart, no photos; one radius rule for nested corners (below); the active item a filled row plus a high-contrast bar; thin guide lines for structure (a rail beside a menu, a connector down a timeline); motion short and named (52 to 322 ms on screen); padding equal to the eye, measured rather than guessed.
- **Not for:** photo-led customer phone screens (Mahsa's look fits those). Its desktop details (hover states, scroll buttons for a mouse) do nothing on touch, so a phone keeps only the fade and the radius rule.
- **Nested corners:** the rule is in § The seven steps, "Choose by scenario (the look, corner radius)" ([DgQKpAKllsN](https://www.instagram.com/p/DgQKpAKllsN/)); "the fix isn't just padding subtraction", with steps "from tight paddings to roomy ones" ([DgVq7kDSK1N](https://www.instagram.com/p/DgVq7kDSK1N/)). On the app shell the tab, its curve and the panel share one radius, marked 14 ([DgLBG5PllsW](https://www.instagram.com/p/DgLBG5PllsW/)). Radius comes up in 8 of their 47 posts. Not when: nothing rounded sits inside anything rounded (a flat list, square table cells). Admin reading: tabs inside a panel, a button inside a card, a chip inside an input.

**Details a first pass misses.** Six details, drawn from seven posts; five of their posts are a series on fixing Claude's own output ("Claude gets this sidebar wrong unless you teach it"), so they double as a check on `uiux`'s own build:

| Detail | The fix, in their words | Not when · admin reading | Post |
|---|---|---|---|
| Gaps between menu links are dead | "the gaps between the links belong to the list, not to a link": give each gap to the link below it | Not when: links with no gap or no hover · every admin side menu and dropdown (redesign-examples.md, Ariakit's sidebar gaps) | [DgpxtjKIS_q](https://www.instagram.com/p/DgpxtjKIS_q/) |
| A control moves when the thing it controls opens | "It opens and closes the sidebar from one place, so the pointer never moves"; a scroll button with nothing to scroll "stays under the pointer, disabled, so a fast click does not hit a tab" | Not when: touch-only screens, where nothing hovers · the sidebar toggle, a table's pager, a drawer's close | [DgLBG5PllsW](https://www.instagram.com/p/DgLBG5PllsW/), [DgX5GxIFg6V](https://www.instagram.com/p/DgX5GxIFg6V/) |
| A close or delete shows only on hover | Never hover-only; where it goes instead is the step 5 scenario line in § The seven steps | (in that line) | [DgNkLyhvAyp](https://www.instagram.com/p/DgNkLyhvAyp/) |
| A pill button's text or icon sits off-centre | "Round ends steal space from the text and push the icon off-center" | Not when: square or slightly rounded buttons · any pill in a toolbar or filter row | [DgQdaYhCFeA](https://www.instagram.com/p/DgQdaYhCFeA/) |
| The active menu item is hard to spot | § The seven steps, "Choose by scenario (the look, the active item)" | Not when: a two-item switch, where a filled pill says enough · the admin main menu | [Df5keXnClXV](https://www.instagram.com/p/Df5keXnClXV/) |
| A submenu closes on the way to it | not a close delay ("every submenu feels slow") but "Five points and a 50 ms check" (their code is behind a comment link, so ask the user or take a menu library that already handles it) | Not when: menus that open on click, which hold open anyway · hover menus in an admin top bar | [DgdtYwuCZlV](https://www.instagram.com/p/DgdtYwuCZlV/) |

The words they repeat, counted 09/12/2026 by script over all 47 captions plus the transcripts and slide text of the 12 posts fetched: "pointer" in 6 posts, "radius" in 8, "scroll" in 6, "hover" in 5, "Claude" in 5; Mahsa's "so you can" and "at a glance" in none. Their job is the hand on the mouse more than the eye on the screen.

## Examples, one block per screen {#examples}

Blocks live in `redesign-examples.md` beside this file; open the one a § Find your example row names before step 3.

## How each designer shows a redesign {#showing}

**Mahsa:** each post opens on the current screen and names its faults, fixes it section by section with one short reason each, and ends on before and after side by side. `uiux`'s step 6 (four pictures, before and after at 375 and 1280) is the same shape: write each change as "<what moved>, so you can <job>" under the pictures.

Her other 77 posts (34 tool roundups, 21 tips, 22 personal) carry no screen design of hers, so they are not examples here.

**Ariakit:** each post takes one component or shell and names its details one per slide ("01 / 05 The button stays put"), each a short title and two plain sentences on what the detail does for the person using it. Faults are drawn, not described: a red measure where the draft is off ("192 px" the toggle travels, "12" against "8" padding), green where the fix lands ("0 px", "11.2" on every side), and motion replayed at "0.1x speed" beside its real timing ("147 ms"). A run of posts fixes Claude's own first pass ("Claude gets this sidebar wrong unless you teach it"), which makes their details a checklist for `uiux`'s own output (§ Ariakit's look, "Details a first pass misses"). For `uiux`'s step 6, add the measure: under the before and after, name the one number that changed ("toggle travel 192 px to 0 px").

Ariakit's other 39 posts: 4 opened and found to be tips, and 35 typed from their captions alone (33 tips, 2 promotion) and not opened. Among those 35 are component reels (tabs in detail, checkbox and checkbox-card recipes, a text field, breadcrumbs, tooltips) that may show more of their own screens; a later run can fetch them. The tips whose details reappear in the designs above are folded into § Ariakit's look.

## Sources {#sources}

Read 08/12/2026 (Mahsa) and 09/12/2026 (Ariakit); quotes are on the pages.

- Ariakit's posts: https://www.instagram.com/ariakitjs/ (47 of 47 reached; typed by caption as 1 redesign, 2 concepts, 6 unclear, 3 borderline, 33 tips, 2 promotion; the 12 that were not plain tips or promotion fetched in full, 0 failed, giving the 8 design posts above and 4 tips). Most of their reels are music with the words on screen, so the slide and frame text is their voice.
- Mahsa's posts: https://www.instagram.com/uidesignmahsa/ (99 of 135 reachable from the grid; the 22 design posts above). Her principles article: https://www.linkedin.com/pulse/ux-design-strategy-initial-steps-mahsa-nasiri
- Carbon: one primary action, https://carbondesignsystem.com/patterns/common-actions/ ("a single primary button with all others being secondary"); tables, toolbar, batch bar, row heights, https://carbondesignsystem.com/components/data-table/usage/
- Atlassian: one page header per page, https://atlassian.design/components/page-header/usage
- NN/g: heuristics for complex applications (stable placement, accelerators, long waits, error prevention), https://www.nngroup.com/articles/usability-heuristics-complex-applications/ ; progressive disclosure, https://www.nngroup.com/articles/progressive-disclosure/ ; complex application design, https://www.nngroup.com/articles/complex-application-design/ ; complex-app users, https://www.nngroup.com/articles/complex-apps-users/