# The redesign recipe {#recipe}

Every design pass in `uiux` (polish, redesign, new screen, review fix) runs this recipe, on customer screens and on admin screens alike: admin users are people doing a job too, so the thinking is the same and only the extras are trimmed. It is distilled from two designers: Mahsa Nasiri's (@uidesignmahsa, mavelo.io) 22 phone app redesigns catalogued on 08/12/2026 (how often she says each step is counted under the table below), and Ariakit's (@ariakitjs, ariakit.org, a React component library) 8 desktop app shell and component designs catalogued on 09/12/2026, checked against admin design systems and NN/g research (§ Sources). Their images are not stored here: each example links to its post, so open it to see the before and after. A block with no designer in its heading is Mahsa's. To add another designer's feed to this recipe, run `learn-designer`.

## Find your example {#find}

Match the screen you are designing to the job it does, then open that block in § Examples. Two or three blocks that agree on a move make it a convention; one is an idea. When two blocks disagree, take the one whose job is nearer yours, then drop any whose "Not when" describes your screen; if both still fit, build both and let the user pick from the pair.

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

Write steps 1 and 2 into the plan or reply before the first edit; a fix with no "so you can" line is decoration. Before calling a build done, check it against the six rows of § Ariakit's look, "Details a first pass misses" (dead gaps, moving controls, hover-only deletes): they are the misses a first draft makes.

| Step | On a customer screen | On an admin screen |
|---|---|---|
| 1. **Say what is wrong, in plain words** | Amazon: "a long title that reads like a list of keywords, and the photos hide behind small dots" | "Sellers can't see which orders need packing without opening each one." Name the failed job, never "looks dated" |
| 2. **Every fix gets a "so you can ___" job** | "so you can buy in one tap", "so you can compare trains at a glance" | "so you can pack today's orders from one list". The job is the user's, never the screen's ("so the page has a KPI row" is not a job) |
| 3. **The subject takes the space** | The map, trailer, photo or balance leads the page (Strava: "so the map gets all that room") | The subject is usually the table or the form itself: full width, with any figures in one slim strip above it (Carbon: tables go in "a page's main content area") |
| 4. **The main action comes to the first screen, beside its subject** | Add to cart and Buy now on the first screen; Play beside the episode title; lock, pause and finish "under your thumb" | One primary button per page, in the same place on every page (NN/g: the create action "is in the same location (the upper-right corner)"), and in the same place while the page changes (§ Ariakit's look, "Details a first pass misses", row 2; not when: a phone, where the sidebar is a sheet). Row actions sit on the row; bulk actions appear when rows are selected |
| 5. **Smaller things fold into one card or one chip row** | Gmail's promotions as one stacked card; Facebook's details as three badges; Airbnb's rating, badge and reviews in one card | Filters become a chip row under the title; export, import and rare settings go in one overflow menu. Never more than two levels of hiding (NN/g: beyond 2 levels "typically have low usability") |
| 6. **The deciding number is set big** | "142 Stars", "Spent this month £286.40", distance, pace and time "big enough to read mid-run" | The one figure that decides the next action (orders to pack today, payouts on hold), in tabular figures. One big figure, not a row of six equal KPIs |
| 7. **Lighter chrome, then before and after** | Tab bars become icon-only or a floating pill; every post ends on before and after | Fewer top tabs (navigation tabs; a strip of open records is not navigation and may grow); rare sections merge into one settings hub; one page header per page (Atlassian: "Use one page header per page"); the product logo sits beside the sidebar toggle and becomes the sidebar's header, so the shell has one top bar, not two (Ariakit app shell; not when: a phone, where the menu is a sheet with its own header). Change placement gradually on screens staff use daily (NN/g: users fear "loss of productivity, not change itself") |

**Choose by scenario (step 5, a row of tabs or chips that runs off the edge):** Mahsa's fit-the-row for a fixed set you choose, on a phone home where people pick one category (Booking: the tabs that ran off the edge became five round icon buttons that fit one row); Ariakit's scroll-the-row for a set the user grows, such as open records or saved views, where the count is not yours to cap (app shell and scrollable tabs: "A fade at the edge says that the row goes on", and "a button shows on each side that has more tabs" for mouse users). Admin usually has the second kind.

**Choose by scenario (step 5, where a destructive action lives):** Mahsa's fold into one menu for a dense list of many rows where the delete is rare (the worked admin example puts View and Cancel under a "…" so Ship stands alone); Ariakit's always-visible close for a small set the user is managing, such as open tabs, chips or a few cards ("Show destructive actions always", since a close that appears on hover "shows under your pointer, and you close a tab by mistake"). Either way, never a delete that appears on hover alone.

**Choose by scenario (the look, corner radius):** Mahsa's one large radius (16 to 20px cards, full pills) for standalone cards and pills on a phone screen; Ariakit's nested radius wherever a rounded item sits inside a padded rounded container, such as a tab in its panel or a button in its card ("The radius of a tab is the outer radius less the padding and the edge"). Most screens need both: the large radius on the outer card, the nested rule for what sits in it.

**Choose by scenario (the look, the active item):** Mahsa's filled pill, or a dot or short bar under the active tab, for two to five peer destinations on a phone (Amazon's category pills, YouTube's dot, Netflix's red bar); Ariakit's filled row plus a high-contrast bar for a long desktop or admin menu ("Add a high-contrast bar", then "add room on both sides").

How often Mahsa says it in words, counted 08/12/2026 as exact phrases (lowercased, whitespace collapsed) in her captions and Whisper transcripts of her voiceovers across the 22: "so you can", "so you see" or "so you know" in 12 (Df493DUj37t, DfxPer4DPgD, Dfz0Uf6jzMS, DfuqqaYHKZA, Df7ioiymTD6, DfsF38iEhsc, DgNkOpiA2_S, DgTCYnjtH5T, Df2ZFefFYsD, DgIamzDlQie, Df-Hcc1iV2b, DgAsOqNglVj), "at a glance" in 11, "under your thumb" in 4, "tab bar" in 6, "before and after" in 17. The rest show a step on screen without naming it, so the steps are her pattern, not a rule she states for every post. Her stated principles (LinkedIn, 24/04/2023, four for decision-making screens): "Present facts progressively to prevent overwhelming consumers" (progressive transparency); give "visual cues" that help people keep track of "their selections and progress toward their objectives" (the article's "Cognitive enables", meaning enablers); "Provide users with immediate feedback"; and use smart defaults. Her progress cues ("58 Stars to your next reward", "45 of 60 XP, 15 XP to go", "3 of 5 stays") are the second of these on screen.

## What admin screens add {#admin}

Mahsa's examples are phone apps. Dense back-office screens need five more things, all from the sources below:

- **Density is a choice, not a leftover.** Carbon's data table comes in five row heights, 24 to 64px: the smallest "for highly dense layouts where maximizing information within limited space is a priority", the largest to "support easier scanning". Pick by how many rows a user compares at once.
- **Stable placement for muscle memory.** Experts work from memory, so the same action stays in the same place on every screen; a redesign that moves it costs them. The same holds inside one screen (§ Ariakit's look, "Details a first pass misses", row 2).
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

**Details a first pass misses.** Five of their posts are a series on fixing Claude's own output ("Claude gets this sidebar wrong unless you teach it"), so check `uiux`'s own build against these before calling a screen done:

| Detail | The fix, in their words | Not when · admin reading | Post |
|---|---|---|---|
| Gaps between menu links are dead | "the gaps between the links belong to the list, not to a link": give each gap to the link below it | Not when: links with no gap or no hover · every admin side menu and dropdown (§ Examples, Ariakit's sidebar gaps) | [DgpxtjKIS_q](https://www.instagram.com/p/DgpxtjKIS_q/) |
| A control moves when the thing it controls opens | "It opens and closes the sidebar from one place, so the pointer never moves"; a scroll button with nothing to scroll "stays under the pointer, disabled, so a fast click does not hit a tab" | Not when: touch-only screens, where nothing hovers · the sidebar toggle, a table's pager, a drawer's close | [DgLBG5PllsW](https://www.instagram.com/p/DgLBG5PllsW/), [DgX5GxIFg6V](https://www.instagram.com/p/DgX5GxIFg6V/) |
| A close or delete shows only on hover | Never hover-only; where it goes instead is the step 5 scenario line in § The seven steps | (in that line) | [DgNkLyhvAyp](https://www.instagram.com/p/DgNkLyhvAyp/) |
| A pill button's text or icon sits off-centre | "Round ends steal space from the text and push the icon off-center" | Not when: square or slightly rounded buttons · any pill in a toolbar or filter row | [DgQdaYhCFeA](https://www.instagram.com/p/DgQdaYhCFeA/) |
| The active menu item is hard to spot | § The seven steps, "Choose by scenario (the look, the active item)" | Not when: a two-item switch, where a filled pill says enough · the admin main menu | [Df5keXnClXV](https://www.instagram.com/p/Df5keXnClXV/) |
| A submenu closes on the way to it | not a close delay ("every submenu feels slow") but "Five points and a 50 ms check" (their code is behind a comment link, so ask the user or take a menu library that already handles it) | Not when: menus that open on click, which hold open anyway · hover menus in an admin top bar | [DgdtYwuCZlV](https://www.instagram.com/p/DgdtYwuCZlV/) |

The words they repeat, counted 09/12/2026 by script over all 47 captions plus the transcripts and slide text of the 12 posts fetched: "pointer" in 6 posts, "radius" in 8, "scroll" in 6, "hover" in 5, "Claude" in 5; Mahsa's "so you can" and "at a glance" in none. Their job is the hand on the mouse more than the eye on the screen.

## Examples, one block per screen {#examples}

Each block: the post, the designer's job line (their words, where they say it), what was wrong, the moves (concrete enough to rebuild), the look, not-when, the admin reading. Not-when is mostly inferred: neither designer often says it.

### Shop home: Amazon {#ex-amazon-home}
[DfxPer4DPgD](https://www.instagram.com/p/DfxPer4DPgD/) · "With the category and price you can read at a glance" · wrong: in the premium row, product names were cut off.
- Layout, top to bottom: full-width search · category pill row · premium block (one big card left, two stacked right) · inspiration pill row · trending wide cards · tab bar with a dark round AI button at its right end.
- Search stretched across the full width, camera and mic icons at its right end.
- Category pills under the search, the active one filled dark navy ("Best Sellers", "New Releases", "Movers").
- Premium block: one large product card on the left, two stacked cards on the right; each shows the full name and the deal price beside it, the old price struck through.
- "Get inspired" as a swipeable row of text pills; "Trending" as wider cards with a small tag above the name.
- Look: light, warm off-white ground, 20px cards, pill chips. Not when: a shop with only a few products. Admin reading: a product catalogue page leads with full-width search and category chips with counts.

### Deals grid: eBay {#ex-ebay-deals}
[Dfz0Uf6jzMS](https://www.instagram.com/p/Dfz0Uf6jzMS/) · "The title now tells you why to stay" · wrong: the title said only "Featured deals".
- Layout, top to bottom: title with grey reason line · two-column card grid · tab bar with a round search button at its right end.
- Two-line title: "Featured deals" in dark display type, grey second line "Up to 82% off today".
- Two-column grid of white rounded cards: photo, name, then price and discount on one line ("$1,249.99 4% off").
- Red "Almost gone" pill at the photo's bottom-left; white heart in a circle at its top-right.
- Look: light, 16px cards. Not when: there is no real discount to lead with. Admin reading: a list title gets a grey reason line ("12 low on stock").

### Product detail: Amazon {#ex-amazon-product}
[DgTCYnjtH5T](https://www.instagram.com/p/DgTCYnjtH5T/) · "so you can buy in one tap" · wrong: "a long title that reads like a list of keywords, and the photos hide behind small dots"; price, delivery and buttons buried below.
- Layout, top to bottom: search · full-width photo (thumbnails left, save and share right) · rating, short name, grey second line · three delivery cards and the address line · price, stock, stepper · Add to Cart and Buy Now in one row · icon tab bar.
- Main photo leads at full width; small vertical thumbnails on its left ("+3", a "3D" badge) replace the dots; save and share stacked at its right edge.
- Short name ("HydroJug Traveler 40 oz") with a grey second line, the rating ("4.4 stars (10,325)") above it.
- Delivery as three quick cards ("Free delivery Mon, July 14", "Fastest Fri, July 11", "Free returns 30 days") plus "Delivering to … Update".
- Price, stock and quantity stepper, then yellow Add to Cart and a black Buy Now side by side in one row, all on the first screen (the before had them stacked, yellow and orange, two screens down); tab bar icons only.
- Look: light, 12px cards, pill buttons. Not when: buyers compare spec words that a short title hides. Admin reading: an order detail page puts the deciding facts (paid, ship by, courier) in three cards at the top and its one action beside them.

### Food home: Uber Eats {#ex-ubereats}
[Df-Hcc1iV2b](https://www.instagram.com/p/Df-Hcc1iV2b/) · "so you can start an order right away".
- Layout, top to bottom: service tabs on a food-photo header · "Delivering to" and search · five round category icons · one filter pill row · featured photo cards · icon tab bar with a big green round search button at the thumb side.
- "Delivering to" address and the search field stacked at the top; a filter icon at the search's right end.
- Five round category icons with one-word captions under the search; one row of outlined pills (Uber One, Pickup, Offers, Under 30 min) under them.
- "Featured" cards: full-width photo, red "Buy 1, get 1" badge top-left, then name, rating, reviews and delivery time in the footer.
- A large green round search button at the thumb side of the bottom bar.
- Look: light, 16px cards. Not when: an app with no address, or a list-first home. Admin reading: one row of quick filter pills ("Under 30 min" becomes "Ship today").

### Food discovery: Mahsa's concept {#ex-food-concept}
[DgqNi46uNe9](https://www.instagram.com/p/DgqNi46uNe9/) · "One big photo because we eat with our eyes first."
- Layout, top to bottom: time-of-day title and "Order in" pill · one card stack filling the middle · "Keep swiping" hint · bottom bar (card and list toggle left, avatar right).
- Title follows the time of day, large and white at top-left ("Tonight", "Breakfast"); "Order in" dropdown pill at top-right.
- One big dish photo per card, its name under it, three tag pills ("Street food", "Zesty", "Quick"); the next card peeks behind; "Keep swiping" hint.
- Swipe right opens "It's a match": the dish, "Order from, 2 nearby" rows (name, minutes, rating, price at right) and one white pill "Order for $14" pinned at the bottom.
- Look: dark red gradient ground, 20px cards. Not when: people already know what they want, since the stack hides search. Admin reading: a review or moderation queue shown one item at a time (photo, three facts, Approve and Reject as the only actions), so you can clear it without opening each row; never for a queue people must compare across.

### Bank home: Monzo {#ex-monzo}
[DgYKZ6ouMRu](https://www.instagram.com/p/DgYKZ6ouMRu/) · "so your main balance gets the space" · wrong: "Two big stacked cards took over the whole top", "Buttons were spread all over the screen".
- Layout, top to bottom: avatar left, search, gift and plus right · balance card (spent figure, card number, four round actions inside it) · joint account strip · Pots tiles · Recent activity list · floating pill tab bar.
- One gradient card: "Spent this month" with "£286.40" set large, the masked card number under it, an eye icon to hide it.
- The joint account as its own dark strip under the card (two initials, name, amount, chevron).
- Four round white quick actions under the card (Add money, Move, Pay, Rewards); search shrunk to an icon in a top-right pill.
- Pots as two side-by-side tiles; recent activity on white with "See all"; a floating pill tab bar.
- Look: light, 20px radius, bold figures. Not when: people compare several accounts at once. Admin reading: a seller home gives one deciding figure the space ("RM 4,210 to be paid out Friday"), without the gradient.

### Rewards: Starbucks {#ex-starbucks}
[Df7ioiymTD6](https://www.instagram.com/p/Df7ioiymTD6/) · "so you see what you can redeem the moment you open it" · wrong: a plain list with a small "0 ready to redeem" line and no progress.
- Layout, top to bottom: Earn and Redeem segmented pill · "You have", the figure, its noun · progress bar with the next-reward line · "Rewards menu" title · reward card row · floating tab bar with the star button beside it.
- "You have", then "142" at display size, then "Stars ready to redeem", over a blurred dark-green photo; an Earn / Redeem segmented pill above.
- A thin yellow progress bar under it with "58 Stars to your next reward".
- Rewards as a card row: tinted product photo, "New" badge, star cost top-right, a full-width yellow Redeem pill each.
- The floating tab bar (Home, Scan, Order, Gift) gets a separate white round star button for Rewards, set beside the bar at its right.
- Look: dark green, 16px cards, pills. Not when: the balance is not what people come for. Admin reading: a progress line toward a target ("8 of 10 orders packed").

### Travel home: Booking.com {#ex-booking}
[DfsF38iEhsc](https://www.instagram.com/p/DfsF38iEhsc/) · "so you can search at a glance" · wrong: a heavy solid blue header, category tabs running off the edge, a yellow search outline fighting a blue button.
- Layout, top to bottom: logo and greeting over a blurred trip photo · five round category icons · search card with its button · "For your next trip" card and the loyalty card · icon tab bar.
- The blue bar replaced by a soft blurred trip photo with "Good evening, Alex where to next?" under the logo.
- Five categories as round icon buttons that fit one row, labels under.
- Search as one white card: Destination on top, Dates and Guests side by side, a full-width yellow "Search stays" button.
- "For your next trip" card and a "10% off stays" card with "Genius level 1, 3 of 5 stays"; tab bar icons only.
- Look: light, 16px card, pill button. Not when: the home is a feed, not a search. Admin reading: a search-first admin page puts all its search fields in one card with one button.

### Results list: Trainline {#ex-trainline}
[DfuqqaYHKZA](https://www.instagram.com/p/DfuqqaYHKZA/) · "so you can compare trains at a glance" · wrong: the route squeezed into a small pill, train and coach as plain text, times small.
- Layout, top to bottom: navy header with the route as headline, date and passenger chips · train and coach switch · "Earlier trains" row · journey cards · greyed unbookable cards last.
- The route is the headline ("Paris to Frankfurt Flughafen"), large and white on a navy header; date and passengers as chips under it.
- Train and coach as a segmented switch, the selected one a white pill with price and duration ("$67.70, 6 h 54 min").
- Journey cards with times big on one line ("06:22 to 11:13"), duration and changes under; "Arrives first" tag; unbookable trains greyed with the reason.
- "Earlier trains" collapsed into one row.
- Look: light, 16px cards. Not when: long multi-leg trips, where every stop must fit. Admin reading: the deciding fact is the row's headline (ship-by time), the reason a row can't be acted on shows in grey on the row.

### Listing detail: Airbnb {#ex-airbnb}
[DgAsOqNglVj](https://www.instagram.com/p/DgAsOqNglVj/) · "so trust is clear before you scroll".
- Layout, top to bottom: photo with thumbnails, title and chips over it · merged rating card · host row card · the rest of the listing · sticky "Check availability" pill.
- Full-bleed room photo with a row of small room thumbnails and "+15" over its lower edge.
- Title over the photo, a grey second line, bed and bath counts in dark translucent chips.
- One merged card: rating 4.93, "Guest favorite" badge and 184 reviews, split by thin dividers; the host as its own row card.
- A sticky full-width white pill "Check availability" with "Add dates for prices".
- Look: dark, 20px card, pill chips. Not when: few photos, or a comparison list. Admin reading: the facts that make a record trustworthy (verified, rating, history) merge into one card.

### Place detail: Google Maps {#ex-maps}
[Df2ZFefFYsD](https://www.instagram.com/p/Df2ZFefFYsD/) · "Always under your thumb." Motion version: [Df6iTzHMCFj](https://www.instagram.com/p/Df6iTzHMCFj/) ("That small delay is what makes it feel smooth").
- Layout, top to bottom: photo with the name over it · rating card and opening-hours card side by side · pill tabs · ticket row · icon row (Directory, Save, Share, Website) · pinned Directions button.
- Full-bleed photo with the name large over it; rating ("4.7", "14,868 reviews") and "Open, Closes 10 pm" as two side-by-side cards.
- Tabs as bigger pills; the ticket row shows "Free" in green before the tap; a full-width blue Directions button pinned at the bottom.
- Motion: the old top bar fades up and away while the photo comes in, scaling from 108% to 100% as it fades (shown on screen in the video); then title, chips, rating cards and actions enter one after another, each "a beat after the last", every layer with "two keyframes, position and opacity with an ease out"; the tabs and ticket slide up and the Directions button lands last. She withholds exact timings.
- Look: dark, 16px cards and pills. Not when: photos are weak or missing. Admin reading: status ("Open", "Paid") as a card beside the key figure, not a word in a table cell.

### Live activity: Strava {#ex-strava}
[DgK_ZqPvRjU](https://www.instagram.com/p/DgK_ZqPvRjU/) · "so the map gets all that room".
- Layout, top to bottom: back chevron and live pill over the map · map (about the top 40%) · bottom sheet: the three figures, "Your gear" and its chips · lock, pause, stop.
- The map fills the screen; runners ahead and behind as small dark pills ("0.4 km ahead").
- Name and run title shrunk into one white pill at the top ("Live on … loop" with an orange live dot).
- A white bottom sheet with one row of three large figures (Distance 11.06, Pace 6:12, Time 1:08), small grey labels above, "big enough to read mid-run".
- Gear as two chips with live heart rate; lock, pause and stop at the bottom, "right under your thumb".
- Look: light, 24px sheet corners, heavy numerals. Not when: reviewing a finished run, where splits matter more than the map. Admin reading: a live dashboard gives its three figures one row at large size.

### Show detail: Netflix {#ex-netflix}
[DgF12P_I37e](https://www.instagram.com/p/DgF12P_I37e/) · "Play, download, and my list are all under your thumb" · wrong: "The trailer is a small box up top and everything else is a long list".
- Layout, top to bottom: close left, share right · full-screen trailer with title and tags over its edge · Play, download and My List in one row · episode row · details sheet that slides up over the trailer.
- The trailer plays full screen, title and tags over its bottom edge; a white "Play S7 Episode 1" pill with download and My List in one row under it.
- Swiping up slides a dark details card over the still-playing, blurred trailer.
- Episodes as a horizontal row: 16:9 thumbnail, title, runtime, download icon.
- Sizes (measured as in § Mahsa Nasiri's look): title about 34pt; tag chips about 22pt tall; Play pill about 52pt tall and about 60% of the width, its two round companions about 52pt; description card radius about 20pt; tabs (Episodes, More Like This, Trailers & More) about 17pt with a short red bar under the active one; episode thumbnail about 110 by 62pt.
- Look: dark, 12px cards, pill buttons. Not when: the title has no trailer. Admin reading: a record whose media is the subject (a product listing under review, an uploaded document) leads with that media, its one action as a pill right under it (Approve where Netflix has Play) and the two next-most-used actions as round icon buttons beside it.

### Media home: Spotify {#ex-spotify}
[DgDRCBuj1mz](https://www.instagram.com/p/DgDRCBuj1mz/) · "so the next thing to play is obvious at a glance".
- Layout, top to bottom: filter chips · greeting · favourites cover row · next-episode card · "Start listening" card · floating tab bar with the white "+" circle.
- Filter chips (All, Music, Podcasts, Audiobooks) over the greeting "Good evening / Pick up where you left off".
- Favourites as big square covers in one swipeable row, a label under each.
- "The next episode awaits" card: art on the left, title, a green Play pill beside the title.
- "Start listening" songs grouped inside one card with a single title, rows within it, instead of separate full-width rows; the tab bar floats, Create as a white "+" circle.
- Look: dark, 6px covers, round Play. Not when: a library people browse rather than resume. Admin reading: a "pick up where you left off" card for the half-finished task (a draft product, an unfinished payout setup).

### Audiobook home: Audible {#ex-audible}
[DgVwolauV5z](https://www.instagram.com/p/DgVwolauV5z/) · a weaker source: she "redesigned the @audible home screen with Google Stitch, then finished it in @figma", treating the result "as a first draft", so weigh it below the hand-made blocks · job (inferred): start listening from the first screen · wrong (inferred from the before): a feature tour pushed the catalogue below the fold.
- Layout, top to bottom: trial slider and its terms line · trending cover row · genre rows · a cover row · rewards card with mini player · tab bar.
- An orange "Slide to claim" pill with an arrow knob and one line of trial terms under it.
- "Hear what's trending" as a row of large square covers with title and author.
- A rewards card with a mini player and an orange "Get" button above the tab bar; genres as rows with round thumbnails.
- Look: dark, square covers, orange pills. Not when: the offer should not outrank search. Admin reading: the counter-example: an upgrade or promo banner on an admin screen pushes the work down, so in admin it goes in a dismissible line under the title, never above the list.

### Channel page: YouTube {#ex-youtube}
[DgnoyiRhau5](https://www.instagram.com/p/DgnoyiRhau5/) · "The channel leads the page instead of hiding behind a thin banner."
- Layout, top to bottom: channel photo with name and Subscribed over it · text tabs · Latest grid · featured-series cards · playlist row · podcast card · floating menu bar.
- A full-bleed channel photo with the name and a Subscribed pill over it; tabs as plain text with no underline bar, a small dot under the active one.
- Latest as a grid mixing uploads, playlists and the podcast; big featured-series cards; the podcast as its own card with a listen button.
- Sizes (measured as in § Mahsa Nasiri's look): section titles ("Playlists", "Channels you may like") about 18pt semibold with a chevron at the right; playlist thumbnails about 170 by 95pt, radius about 13pt, item count in a dark chip on the corner; podcast card about 73pt tall with a square listen button at its right; suggested-channel cards about 200 by 240pt on a blur of the channel's colour, a 40pt Subscribe pill at the foot; a floating bottom bar about 260 by 58pt with a dot under the active icon.
- Look: dark, 12px cards. Not when: a brand with nothing to feature. Admin reading: an account page leads with who it is (name, status, plan) at size, not a thin header.

### Inbox: Gmail {#ex-gmail}
[DgNkOpiA2_S](https://www.instagram.com/p/DgNkOpiA2_S/) · "so you see more emails on one screen" · wrong: "Promotions sit between your real emails", every row looks the same, and the tab bar takes a whole strip at the bottom.
- Layout, top to bottom: search pill and avatar · stacked promotions card · "This evening" rows · "Afternoon" rows · floating three-icon pill with the compose button.
- Search as a soft glass pill with the account avatar beside it.
- Promotions pulled out into one stacked card at the top ("4 new").
- Time headers ("This evening", "Afternoon") instead of filters; each sender a coloured initial with a tiny type badge (photo, order, security); photo attachments as a thumbnail with a count; delivery dates as a tiny calendar tile ("Tue 14").
- The tab bar becomes a small floating pill with three icons and a red compose button.
- Look: light, dense, 20px cards. Not when: keyboard power users triage dense lists. Admin reading: an order queue folds automated or low-value rows into one stacked card, groups the rest by time ("Ship today", "Tomorrow"), and marks each row's type with a small badge.

### Chat list: WhatsApp {#ex-whatsapp}
[DglD81uq89N](https://www.instagram.com/p/DglD81uq89N/) · "It's a cleaner, calmer design."
- Layout, top to bottom: hero photo with corner glass buttons, title and unread line · glass search · filter pills · the unread chat as a card · plain chat rows · floating tab bar.
- Round glass buttons in the top corners over a full-width photo; a large "Chats" title with "1 unread from" under it.
- One glass search bar; filter pills on a tinted fill with no border (All filled green, "Unread 1", Favorites, Groups, "+").
- The unread chat lifted into a rounded card with a green dot; other chats stay plain rows; a floating tab bar.
- Sizes (measured as in § Mahsa Nasiri's look): the photo fills about the top 45% of the screen; "Chats" about 40pt in a light weight, its "1 unread from …" line about 22pt light; glass corner buttons about 44pt; search bar about 50pt tall; filter pills about 40pt tall; avatars about 50pt; the unread card's radius about 20pt.
- Look: dark, 20px cards, full pills. Not when: a dense inbox that must scan many rows. Admin reading: the one row that needs attention is lifted into a card above the plain rows.

### Notifications: LinkedIn {#ex-linkedin}
[Df493DUj37t](https://www.instagram.com/p/Df493DUj37t/) · "so you know how to glance if anything needs you".
- Layout, top to bottom: title and "7 new this morning" · filter chips with counts · two summary tiles · new items · "Earlier today" header with its "5 missed" pill · older items · tab bar with the dark "+" circle at its right end.
- "Notifications" with "7 new this morning" under it; filter chips carry counts ("All 7", then Jobs, My posts, Mentions).
- Two summary tiles side by side under the header; older items under "Earlier today" with a "5 missed" pill.
- One-line feedback with an inline Undo.
- Look: light, 16px cards, pill chips. Not when: a short feed, where counts and groups add chrome for nothing. Admin reading: the most direct one: a status line under the title ("12 to pack today") and counts on every filter chip.

### Profile: Facebook {#ex-facebook}
[DgdVkhwKISs](https://www.instagram.com/p/DgdVkhwKISs/) · "Same features, just easier to find." · wrong: name, photo, posts and city scattered round the page.
- Layout, top to bottom: centred photo, name and counts with two buttons · badge row · About card · friends strip · pinned tabs · composer card · posts.
- Photo, name and "128 Friends 5 Posts 42 Photos" in one centred block, two buttons under it.
- Details folded into three small badges in one row (location, birthday, relationship); a short About card.
- Friends as a strip of five round avatars with "See all"; tabs pinned while scrolling; like, comment and share as pill buttons on a tinted fill with no border.
- Look: dark, 20px cards, pill buttons. Not when: the bio or stats are what people come for. Admin reading: a customer record's details fold into a badge row under the name.

### Learning path: Duolingo {#ex-duolingo}
[DgIamzDlQie](https://www.instagram.com/p/DgIamzDlQie/) · "so you see where you are and what comes next".
- Layout, top to bottom: streak, gems and energy row · unit card with Guidebook pill · lesson icon row · daily ring with the streak days · roleplay card with its Start button · tab bar.
- Streak, gems and energy in one row at the top.
- A bigger unit card ("Order food and drink") with a Guidebook pill in its top-right corner.
- All lessons as one row of round icon buttons with labels (Chest, Video, Listening, Game, Roleplay).
- A daily ring "45 of 60 XP, Daily goal, 15 XP to go"; a roleplay card with a big green "Start +40 XP" button.
- Look: light, 20px cards. Not when: lessons are not one ordered path. Admin reading: a setup checklist as one row of steps with a progress ring.

### Desktop app shell: Ariakit's Notes concept {#ex-ariakit-app-shell}
[DgLBG5PllsW](https://www.instagram.com/p/DgLBG5PllsW/) (five details, one per slide) and [DgAudA9CJwl](https://www.instagram.com/p/DgAudA9CJwl/) (the toggle in motion) · "5 details of an app shell #UI that you only notice when they're missing" · job (inferred): move between open items without losing the sidebar or the tab strip · wrong: "Stop making your sidebar toggle jump around" (drawn as a red "192 px" arrow: the toggle travelling from the bar's left to the tab strip's end).
- Layout, top to bottom: one top bar (square sidebar toggle at the far left, the orange Notes logo and name beside it, then the tab strip: "Trip" raised and selected with "×", "Ideas" with "×", a ">" scroll button, "+") · left sidebar ("All notes" filled as selected, Travel, Home, Archive) · the content panel.
- The toggle sits on a layer above the sidebar and the tabs and never moves: "0 px" under the pointer whether the sidebar is open or shut.
- The logo sits beside the toggle on the same layer; "When the sidebar opens, the logo is the header of the sidebar", so there is no second header.
- The selected tab is raised into the panel: "The tab, its curve, and the panel have one radius" (14 marked on all three); as the tab nears the panel's corner "the curves shrink until the two edges join".
- "When the tabs do not fit, the row scrolls. A scroll button shows on each side that has more tabs." A new tab scrolls into view; "When the selected tab closes, the tab before it takes the selection."
- Look: dark, 14 radius, no borders, the active tab and row a shade lighter. Not when: a one-document app with no tabs, or a phone, where the sidebar becomes a sheet. Admin reading: the most direct one: an admin app keeps the toggle top-left on every page, its logo as the sidebar header, and open records as tabs ("Order #1042") with the same scroll buttons and "+".

### Side menu and steps: Ariakit's nine menu styles {#ex-ariakit-menus}
[DgGo9CTiYUJ](https://www.instagram.com/p/DgGo9CTiYUJ/) · "9 types of navigation #UI I’m working on for Ariakit Recipes. Which one do you prefer?" · job (inferred): see where you are and go to the next item.
- Layout: nine menus, each under its own name, shown dark one after another. Pick by what the menu holds:
- Edge bar (Home, Inbox, Reports, Team, Billing, Settings with icons): the active row filled, a thin white bar on its left edge. For an app's main menu.
- Rail guide and Smooth guide: a thin vertical rail beside nested items (Overview, Components with Button, Dialog, Modal indented; Theming); a tick on the rail marks the active item, and in Smooth guide it slides there in 200 ms. For docs or nested settings.
- Numbered and Ring markers: grey number discs ("1 Create the project", "2 Add the database" with sub-steps "Choose a provider", "Run the setup"); Ring markers put a ring round the current number ("3 Workspace"). For a setup wizard.
- Checked: done items get a blue check, the section in progress shows its number and opens ("2 State": Adding state, Derived state checked; Effects current; Refs empty). For a setup checklist.
- Dotted: Research, Design, Prototype, Build, Test, Launch, a small dot per stage on a thin line; the active stage a filled row, the guide moving in 107 ms. For the stages of one thing.
- Disclosure: "Guides" open with a down chevron (Install active, a bar on its left; Deploy), "Reference" shut with a right chevron. For a long menu where most groups stay closed.
- Table of contents: Overview, Examples (Basic tabs, Vertical tabs), Styling (Active tab, Tab panels, Accessibility) on a guide line with a dot at each sub-item, a miniature of the page beside it; the marker moves in 232 ms. For a long page read top to bottom.
- Look: dark, rows a shade lighter when active, no borders. Not when: a flat menu of more than about seven items with no groups (inferred); a phone, where the rail's hover states do nothing. Admin reading: Edge bar for the main menu, Rail guide for nested settings, Numbered or Checked for onboarding, Dotted for the stages of one order.

### Side menu fix: Ariakit's sidebar gaps {#ex-ariakit-sidebar-gaps}
[DgpxtjKIS_q](https://www.instagram.com/p/DgpxtjKIS_q/) · a fix of Claude's draft, so the before is another maker's · "Now the hover never drops, and a click in a gap opens the link below it" · job (inferred): hover and click never fall into a dead gap · wrong: "the gaps between the links belong to the list, not to a link", "So the hover blinks as you move, and a click here does nothing".
- Layout, top to bottom: a "Sidebar" list of five full-width links: Home, Inbox (badge "3"), Reports, Team, Settings, a 0.25rem gap between them.
- Each link but the first gets an invisible strip over the gap above it (`li + li > a::before`, absolute, `bottom: 100%`, height the gap), so the gap belongs to the link below; a click there shows "Opens Reports".
- Look: dark, with the designer's hit-area view on. Not when: links with no hover state and no gap. Admin reading: every admin side menu and dropdown list built on a grid with a gap; the fix carries over unchanged.

### Activity timeline: Ariakit's fix of a Claude draft {#ex-ariakit-timeline}
[DfvCqx0CtHO](https://www.instagram.com/p/DfvCqx0CtHO/) · "Fixing a Claude-generated UI with obsessive attention to detail." (music only, so the before is Claude's and the faults are read from the red marks) · job (inferred): read who did what, in order.
- Layout, top to bottom: a thin grey connector line down the left · "marisol pushed 2 commits" (5 days ago) · "marisol requested a review from tobias" · "marisol added the label" with a green "feature" pill · "tobias commented" with a chevron, opening into a card holding the comment · "tobias approved these changes" with a blue check (Today).
- Each row: the icon in a grey disc on the line, the actor bold and the verb regular on one line, the relative time grey underneath.
- The comment row's padding was uneven in the draft (red "12" at the left, "8" above); the fix makes the icon's left and top space equal (green "11.2" on both) and gives the chevron "15.2" to the right edge.
- The comment opens in 300 ms on an ease-out curve; light, dark and purple themes switch from one slider.
- Look: light by default, grey icon discs, one coloured pill per row at most. Not when: every event needs an exact time, or a long history that needs day headers (take Gmail's). Admin reading: an order, invoice or approval history on a record page, the note expanding in place.

### Branch timeline: Ariakit's concept {#ex-ariakit-branch-timeline}
[DfsA0sYAFK5](https://www.instagram.com/p/DfsA0sYAFK5/) · "Design details." · job (inferred): see which steps run beside the main path and where they rejoin it.
- Layout, top to bottom: one long list of steps on a blue line down the left · a side branch curves off a main step, its rows indented in its own colour (green "dark-theme", purple "search") · it rejoins at a main row named `Merge "dark-theme"` · "Run the checks" with Lint and Test as blue check circles, Build as a part-drawn ring (running) · "Release the packages" as numbered discs ("1 Write the changelog", "2 Publish to npm", "3 Post the notes").
- Sub-notes take a grey dash, not a dot ("Guide colors", "Nested branches").
- Spacing marked in red on screen ("14.6px", "12px", "10.4px", "2.1:1"); what each measures is not said.
- Look: dark with a faint dot grid, no cards, coloured lines, white labels. Not when: steps that never run side by side, or a phone, where the indents crowd the labels. Admin reading: an onboarding or approval flow where two checks run at once: the main path is the line, the parallel checks a branch, and a "Merge" row where both must finish.

### Picker: Ariakit's branch switcher {#ex-ariakit-branch-switcher}
[C55EHhsiOII](https://www.instagram.com/p/C55EHhsiOII/) · "Work in progress" · job (inferred): pick a branch, or make one from the current one, without leaving the page. Its labels follow a code host's branch picker; the build is Ariakit's.
- Layout, top to bottom: trigger pill (branch glyph, "main", chevron) · popover about twice its width: title "Switch branches/tags" with "×" · search "Find or create a branch..." with the cursor in it on open · "Branches" and "Tags" tabs · the list, the current one with a check ("✓ main").
- Typing filters and highlights the first match ("gh" to "gh-pages") so Enter picks it; the last row names what it would make and from where: "Create branch gh from main".
- Look: light, white pill, blue focus ring and blue highlighted match, small radius. Not when: a handful of options (a plain select), or comparing two side by side. Admin reading: a store, menu or price-list picker: search first, and the create row names its source ("Create draft Spring from Live").

### State patterns: Ariakit's four screens {#ex-ariakit-patterns}
[DgtFC80CZwu](https://www.instagram.com/p/DgtFC80CZwu/) · "A background pattern can fix it, but only when it follows the layout." · job (inferred): read a state from the background before reading a word ("Now booked looks booked") · wrong: "Your UI looks cheap."
- Booking grid ("Thursday, May 14", six slot cards, 9:00 AM to 11:30 AM): unavailable cards keep their outline and word "Unavailable" and gain diagonal stripes, size 8 at 16% opacity in the text colour, "Now booked looks booked".
- Danger zone ("Project settings", then a bordered "Danger zone" card: "Deleting a project can't be undone." and a red "Delete project" button at its right): red stripes, size 12 at 28% in the danger colour, that fade in toward the button, "Now it looks dangerous".
- Landing hero ("Launch faster", "Start for free" filled, "Book a demo" outlined): a 16 grid at 10% "snap it to your layout, and fade the outside", the clear centre following the pointer.
- Gradient hero ("Plan your next launch"): dots with a hole cut round the headline, "Now the headline has room".
- Look: dark, one blue accent, patterns only in the text colour or a state colour. Not when (inferred): a pattern behind a data table, or stripes on a grid that is mostly taken (the stripes then are the grid). Admin reading: real for the first two: a roster or room grid stripes the taken cells, and every destructive setting sits in its own striped Danger zone card; the two heroes are landing-page moves (`taste`'s ground).

## How each designer shows a redesign {#showing}

**Mahsa:** each post opens on the current screen and names its faults, fixes it section by section with one short reason each, and ends on before and after side by side. `uiux`'s step 6 (four pictures, before and after at 375 and 1280) is the same shape: write each change as "<what moved>, so you can <job>" under the pictures.

Her other 77 posts (34 tool roundups, 21 tips, 22 personal) carry no screen design of hers, so they are not examples here.

**Ariakit:** each post takes one component or shell and names its details one per slide ("01 / 05 The button stays put"), each a short title and two plain sentences on what the detail does for the person using it. Faults are drawn, not described: a red measure where the draft is off ("192 px" the toggle travels, "12" against "8" padding), green where the fix lands ("0 px", "11.2" on every side), and motion replayed at "0.1x speed" beside its real timing ("147 ms"). A run of posts fixes Claude's own first pass ("Claude gets this sidebar wrong unless you teach it"), which makes their list of details a checklist for `uiux`'s own output (§ Ariakit's look, "Details a first pass misses"). For `uiux`'s step 6, add the measure: under the before and after, name the one number that changed ("toggle travel 192 px to 0 px").

Ariakit's other 39 posts: 4 opened and found to be tips, and 35 typed from their captions alone (33 tips, 2 promotion) and not opened. Among those 35 are component reels (tabs in detail, checkbox and checkbox-card recipes, a text field, breadcrumbs, tooltips) that may show more of their own screens; a later run can fetch them. The tips whose details reappear in the designs above are folded into § Ariakit's look.

## Sources {#sources}

Read 08/12/2026 (Mahsa) and 09/12/2026 (Ariakit); quotes are on the pages.

- Ariakit's posts: https://www.instagram.com/ariakitjs/ (47 of 47 reached; typed by caption as 1 redesign, 2 concepts, 6 unclear, 3 borderline, 33 tips, 2 promotion; the 12 that were not plain tips or promotion fetched in full, 0 failed, giving the 8 design posts above and 4 tips). Most of their reels are music with the words on screen, so the slide and frame text is their voice.
- Mahsa's posts: https://www.instagram.com/uidesignmahsa/ (99 of 135 reachable from the grid; the 22 design posts above). Her principles article: https://www.linkedin.com/pulse/ux-design-strategy-initial-steps-mahsa-nasiri
- Carbon: one primary action, https://carbondesignsystem.com/patterns/common-actions/ ("a single primary button with all others being secondary"); tables, toolbar, batch bar, row heights, https://carbondesignsystem.com/components/data-table/usage/
- Atlassian: one page header per page, https://atlassian.design/components/page-header/usage
- NN/g: heuristics for complex applications (stable placement, accelerators, long waits, error prevention), https://www.nngroup.com/articles/usability-heuristics-complex-applications/ ; progressive disclosure, https://www.nngroup.com/articles/progressive-disclosure/ ; complex application design, https://www.nngroup.com/articles/complex-application-design/ ; complex-app users, https://www.nngroup.com/articles/complex-apps-users/