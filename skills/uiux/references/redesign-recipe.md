# The redesign recipe {#recipe}

Every `uiux` design pass (polish, redesign, new screen, review fix) runs this recipe, admin screens included (only the extras are trimmed). Find your screen's row, open its block, then follow all of § The seven steps. Distilled from nine designers: Mahsa Nasiri (@uidesignmahsa), Ariakit (@ariakitjs), Adrien Ninet (@adrien.ninet), Ale (@ale.uiux), Omar Farook (@buildwithomar), The Glide Studio (@theglidestudio), Kia (@ux.kia), Zee (@zeeuiux) and Sushrut (@glean_ux).

## Find your example {#find}

Match the screen to the job it does, then open that block before step 3: a table name is only a label, and the moves, sizes and "Not when" sit in the block. Blocks are in redesign-examples.md (a block with no designer in its heading is Mahsa's); an Adrien, Ale, Omar, Kia, Zee or Glide name is in redesign-examples-adrien.md, redesign-examples-ale.md, redesign-examples-omar.md, redesign-examples-kia.md, redesign-examples-zee.md or redesign-examples-glide.md (read its header first: plugin timing and wait rules win over its numbers), and a Sushrut name in redesign-examples-sushrut.md or redesign-examples-sushrut-features.md. Headings carry the words after the designer's name, or the product name for Mahsa's.

Phone customer screens start from Mahsa's blocks, desktop and admin screens from Ariakit's where a row names them. Adrien adds sign-up, dashboard and landing pages; Ale, exact component numbers; Glide, phone motion and state fixes for one moment; Kia, whole money, booking and sign-in flows; Zee, whole apps; Sushrut, small card and form fixes. Where designers disagree, § How far to trust them says who gives way; on forms, buttons and avatars component-rules.md wins over every block.

Two or three blocks agreeing on a move make a convention; one is an idea. When blocks disagree, take the one whose job is nearer yours and drop any whose "Not when" describes your screen; if both fit, build both and let the user pick.

| Your screen | Its job | Start from |
|---|---|---|
| App screen that is clean but boring, generic or "AI-made" | look like this product and no other | `../app-kit/references/app-screens.md` § 2 "choose its face", then § Give it its own identity; Omar Atelier isometric cube or dot-matrix orb where there is an agent |
| Public page that is boring, generic or forgettable | look like this product and no other | § Give it its own identity, then Omar Trail & Tail, drawing slider, content-team hero |
| Public landing or product page (`taste` owns these) | make one offer land | Kia Lynk benefit headline, Zee three colours when there is no brand yet, Zee motion pack to pick one section animation, Ale AI slop fixes, Adrien run club, jungle villa, padel racket, car model page, wearable hero, hero styles, feature icons; studio phone fixes for faults on a phone; Omar Trail & Tail, drawing slider, content-team hero. Adrien's order: research, sitemap and style guide before any screen |
| A whole new app, many screens | look like one app, not twenty | greenfield-minimum-system.md § A whole app: the order, then Zee Nibble and Zee Sportefy |
| Agent or chat screen: start button, thinking state, options, tool log, setup by chat | see what it is doing and pick the next step | Omar agent face, Atelier dot-matrix orb, Studio Agent, Tourly; Omar five-tool floating pill for a canvas toolbar |
| Site nav bar | stay out of the way of the page | Omar flush Northwind bar, Omar floating Northwind bar |
| A look named by a style ("brutalist", "Japandi", "retro") | know what they mean | Kia thirty styles |
| An AI first draft that looks like one | direct it, round by round | Kia Seatmate five rounds |
| Shop or marketplace home | browse and compare | Amazon home, Uber Eats home; Kia Tokopedia say it once where promos, badges and discounts repeat; Sushrut friends ordered panel |
| Seat, table or room picker; a checkout that holds stock | see what is free and how long it is yours | Kia Seatmate seat map, Kia Seatmate timer and failed payment; Zee Sportefy credits for days, time slots and the booked page |
| Transfer, payout or payment, sent or failed | know where the money is | Kia transfer status (stages, proof), Glide Pay now (button, receipt), Kia Seatmate timer and failed payment |
| Sign-in; a sign-up that asks too much first | get in, even after a mistake | Kia Lembar three levels |
| Deals, category or search results grid | see why to stay, compare prices | eBay deals, Trainline results; Sushrut flight result card, job card |
| Product, listing or place detail | trust it, then act | Amazon product, Airbnb listing, Google Maps place; Ale 2009 coffee app; Sushrut product, listing, doctor, wine cards, how to use section |
| Money home, wallet, seller balance | read the one figure that matters | Monzo home, Starbucks rewards; Zee Tessel tiles where money splits into owed, late and due; Zee Sportefy credits for an allowance; Adrien finance bento (a concept) where several things need action; Sushrut budget row, transaction rows, stat strip |
| Sign-up or invite dialog | join without leaving the page | Adrien sign-up steps; Ale button rules and hierarchy; Omar Tourly when setup ends in something built for the person; Sushrut spacing on a sign-up card, create account form, uninvited join button |
| Paid sign-up or pricing page | see the offer and price before giving anything | Ale Netflix plans first, Ale Amazon Prime trial first |
| Too many actions on one screen | pick without reading them all | Ale mail reply actions; Sushrut in-flight menu |
| Capture by camera or photo | get the answer before typing | Ale plant care app; Zee Nibble, where the guess is corrected before saving |
| Something moves and feels cheap | make it respond | Ale five motion fixes (`ui-motion` owns motion) |
| Task or request card inside a chat | decide and accept in place | Ale GTA 6 phone (a concept) |
| One component: button, card, toggle, slider, confirm dialog | get its sizes, states and labels right | Ale button rules, Ale card decisions, Ale video and article card, Ale toggle and slider; Omar login and main CTA for a quiet secondary beside one lifted primary; every state a button needs: component-rules.md § Button states; Sushrut reset filters dialog, story repost switch, stat strip, past appointment card; redesign-examples-sushrut.md § Which component |
| People on a screen: avatars, who is online, a team stack | know who, at a glance | component-rules.md § Avatars |
| Which pattern: dialog, delete, paging, list update, loader, notification, progress steps, form fields, first run, side menu, tab bar, show more | choose before building | redesign-examples-ale.md § Which component (read it to the end of the file) |
| Dark theme, charts, spacing or type that looks messy | one scale, readable data | Ale dark mode, Ale dark charts, Ale spacing and type scale |
| Tablet and desktop layout, foldable | use the width, not stretch the phone | Ale phone, tablet and web |
| Booking or search-first home | start the search at once | Booking home, Uber Eats home, Ale BlaBlaCar ride search; Sushrut one-tap repeat ride |
| Inbox, notifications, order or task queue | see what needs you, act on it | Gmail inbox, LinkedIn notifications, WhatsApp chats; Sushrut notification list, courier pick-up list, courier route card |
| Live status or tracking | read it mid-task | Strava live run; Zee window seat (the live thing drawn where it is); Sushrut ETA in the tab title |
| Video, film or episode page | play, save or download at once | Netflix show detail; Sushrut skip scene button |
| Media, course or content home | resume the next thing | Spotify home, Duolingo path, Audible home; Sushrut feed card |
| Profile, channel or account page | find the same features, faster | Facebook profile, YouTube channel; Sushrut doctor profile |
| Pick-one decision with low stakes | choose without a long menu | Food concept (swipe stack); Adrien character picker |
| Desktop app shell: sidebar and open tabs | move between open items without hunting | Ariakit app shell |
| Side menu, docs menu or setup steps | see where you are and go to the next | Ariakit menu styles, Ariakit sidebar gaps |
| Activity or approval history | read who did what, in order | Ariakit activity timeline; Ariakit branch timeline when steps run side by side |
| Picker over a long list (versions, branches, stores) | find one, or make one, without leaving the page | Ariakit branch switcher |
| Slot or booking grid; a settings page with a delete | see what is taken; feel the risk before deleting | Ariakit state patterns (booked stripes, danger zone) |
| A wait: upload, page load, spinner, offline, pull to refresh | know it is working and how long | Glide Upload card, Trips page, Feed loading, Checkout; all of them: redesign-examples-glide.md § Waiting and progress |
| A tap with no answer: save, pay, copy, add, delete | see it worked, or undo it | First press it and watch the request: if nothing happens at all, that is a bug to fix before a look. Glide Book table button, Pay now, Copy link button, Add button, Notes swipe; all of them: redesign-examples-glide.md § Done, failed and undo |
| The place is lost: back, close, search, filters, a jumping page | come back to where you were | Glide Product card to page, Photo close, Search back, Filter chips, Product image; all of them: redesign-examples-glide.md § Keeping the place |
| A form that rejects, hides or forgets | finish it first try | component-rules.md § Form fields (names, phone, required, lists); Kia Lembar checklist as a quick check; Glide Sign-up form, Password field, Card number, Delivery form, Phone sign-up; all of them: redesign-examples-glide.md § Forms and keyboard |
| Gestures and media: drag, pinch, video, gallery | the screen follows the finger | Glide Reorder list, Photo pinch, Video scrub, Photo gallery; all of them: redesign-examples-glide.md § Gestures, touch and media |
| A menu, sheet, popup, prompt or banner | know where it came from and how to close it | Glide Menu origin, Share sheet, Newsletter popup, Notification prompt, Notice banner; all of them: redesign-examples-glide.md § Menus, sheets, prompts and notices |
| A figure, chart or calendar that lands all at once | read the change | Glide Cart total, Monthly chart, Week grid; all of them: redesign-examples-glide.md § Figures, order and when to animate |
| A button, setting row or first run that blocks people | see what to press and why it will not yet | Glide Primary button, Continue button, Booking button, Settings rows, Onboarding, Order screen, Empty search; redesign-examples-glide.md, grep the heading |
| Deciding whether something should move, and how fast | move only what explains | Glide Any animation, Animation, Motion speed; redesign-examples-glide.md, grep the heading |
| Admin table (orders, products, users) | find and act on the rows that need work | § Worked admin example, Ale data table rules, then Gmail inbox and LinkedIn notifications in their admin reading |
| Admin home or dashboard | see what needs you today | Monzo (one deciding figure gets the space, not six equal tiles), LinkedIn ("12 to pack today" under the title), Starbucks (progress toward a target), Adrien bakery home (today in one sentence, an empty state with its button), Adrien invoice dashboard (the title names what is overdue, those rows beside it), Adrien greenhouse monitor when one site is watched; Adrien founder banner only as a caution (a picture banner pushes the work down), Ale dark charts and chart picking for any chart on it; Omar Kestrel invoicing dashboard for order of work and ⌘K, Omar Kestrel three directions when the brand has no look yet; Sushrut total students card |
| Admin record page (an order, a customer) | trust it, then act | Amazon product (the deciding facts as three cards at the top, the one action beside them), Airbnb (trust facts merged into one card), Maps (status as a card, not a table cell), Ariakit activity timeline (its history) |
| Admin create or edit form | finish it without hunting | Booking (every field in one card, one full-width button at its foot), Uber Eats (the field that matters most, first); field types: redesign-examples-ale.md § Which component, form fields; names, phone and required marks: component-rules.md § Form fields |
| Admin settings page | change one thing and see it took | Facebook profile (details folded into one card per group), Gmail (rare items grouped, not scattered); one page header (§ The seven steps, step 7) and immediate feedback after a save (Mahsa's own principle, below the steps table); a delete in its own striped "Danger zone" card (Ariakit state patterns); Ale toggle and slider for the controls; Omar security tabs for a long settings feed |
| Admin app shell or main menu | reach any section without losing your place | Ariakit app shell, then Ariakit menu styles (Edge bar) |
| Admin review or moderation queue | clear it one item at a time | Food concept and Netflix in their admin reading |

## The seven steps {#steps}

A fix with no "so you can" line is decoration. So before the first edit (a plan-only answer too), write into the plan or reply: steps 1 and 2, the example block you opened (heading and what you take from it) and, on a redesign or new screen, the identity move from § Give it its own identity or why this screen takes none. A build is done once checked for the seven misses in § Details a first pass misses: on any screen the stock AI look, an off-centre pill button and a hard-to-spot active item; on desktop or admin also dead menu gaps, a control that moves when what it controls opens, a hover-only close or delete, and a submenu that closes on the way to it.

| Step | On a customer screen | On an admin screen |
|---|---|---|
| 1. **Say what is wrong, in plain words** | Amazon: "a long title that reads like a list of keywords, and the photos hide behind small dots" | "Sellers can't see which orders need packing without opening each one." Name the failed job, since "looks dated" gives nothing to fix. On any screen also name what already works and keep it, so the fix does not lose it |
| 2. **Every fix gets a "so you can ___" job** | "so you can buy in one tap", "so you can compare trains at a glance" | "so you can pack today's orders from one list". The job is the user's: "so the page has a KPI row" serves the screen and is not a job |
| 3. **The subject takes the space** | The map, trailer, photo or balance leads the page. A card grows the photo the choice rests on (Sushrut doctor profile card; not when: a long list) | Usually the table or form itself: full width, with any figures in one slim strip above it (Carbon: tables go in "a page's main content area") |
| 4. **The main action comes to the first screen, beside its subject** | Add to cart on the first screen, Play beside the episode title, live controls "under your thumb". The label says what happens ("Create account", "Book trip"; a confirm offers "Delete account" and "Keep" or "Cancel", not Yes and No: Ale button rules). On a paid sign-up, offer and price come before the email field (Ale Netflix, Amazon Prime; not when: the price depends on an answer you must collect first). After a press or a failure, say what failed by the field, keep what was typed, and offer undo after a delete (Glide); say what is safe (money not taken, seat still held, note on the device) before the way on (Kia failed payment; not when: you do not yet know). After a success, one large tile says it is done and the next says what happens now and when (Zee Tessel: "Sent to Norte Studio", then the reminder's date; not when: a small save, where a quiet "Saved" does it). Before a button that spends an allowance, show this cost and what is left (Zee Sportefy). One action is filled, the rest outlined or grey (Sushrut past booking card, as Omar login; not when: equal choices) | One primary button per page, labelled with its verb (Ale), in the same place on every page (NN/g: create sits "upper-right") and while the page changes (§ Details a first pass misses, row 2; not when: a phone, where the sidebar is a sheet). Row actions sit on the row, or all go under one "⋯" where none is the daily job (Ale data table); bulk actions appear when rows are selected |
| 5. **Smaller things fold into one card or one chip row** | Such as rating, badge and reviews in one card (Airbnb). First say each thing once: one campaign, badge or discount shown three ways keeps one or two (Kia Tokopedia). Drop icons and labels that only repeat the value; identical row icons become the sender's photo or logo (Sushrut; not when: the icon is the only cue); show age ("1h") for recency (not when: a deadline or payment) | Filters become a chip row under the title; export, import and rare settings go in one overflow menu. On a toolbar or message action bar, keep the three most used out and the rest under "More" (Ale mail reply); a table row or media card keeps one action or none and folds the others under "⋯" (Ale data table, media card). Keep hiding to two levels (NN/g) |
| 6. **The deciding number is set big** | "Spent this month £286.40"; run figures "big enough to read mid-run"; its unit small and grey beside it ("2h 14m", Zee window seat). A value is set larger than its label (Sushrut stat strip, budget row; not when: it would wrap) | The one figure that decides the next action (orders to pack today, payouts on hold), in tabular figures. One big figure, not a row of six equal KPIs (scenario line below). Let the title line name what is wrong today, list those rows beside it, each with its action (Adrien invoice dashboard: "7 invoices overdue", "Remind" per row; a weaker source). Keep one accent colour for what needs attention: in a one-series chart grey the history and colour and label the one bar that matters (Adrien invoice dashboard, finance bento; not when: several series that colour must separate) |
| 7. **Lighter chrome, then before and after** | Tab bars become icon-only or a floating pill where the icons are known (scenario line below); end on before and after. | Fewer top navigation tabs (a strip of open records is not navigation and may grow); rare sections merge into one settings hub; one page header per page (Atlassian); the logo sits beside the sidebar toggle as the sidebar's header, so there is one top bar, not two (Ariakit app shell; not when: a phone, where the menu is a sheet with its own header). Change placement gradually on screens staff use daily (NN/g: users fear "loss of productivity, not change itself") |

Mahsa's stated principles for decision screens: show facts progressively, give visual cues of choices and progress ("58 Stars to your next reward"), give immediate feedback, use smart defaults. Under the before and after, write each change as "<what moved>, so you can <job>", and name the one number that changed where there is one ("toggle travel 192 px to 0 px").

The scenario lines follow by step, look choices last.

**At step 3**

**Choose by scenario (a form):** every field in one card with one button at its foot for a form people fill often or must check whole (Booking); Adrien's one question at a time, answered fields staying above, for a first sign-up or invite done once (Adrien sign-up steps); Omar's chat, where an agent asks, pins the answers and ends on a summary to edit, only when the setup produces something for the person (Omar Tourly); bulk or legal entry goes to a form, where it can be checked whole.

**At step 4**

**Choose by scenario (button height):** Ale's 48 for the main action on a touch screen (button rules, spacing); Mahsa's smaller pill of about 40pt for a secondary action inside a card (redesign-examples.md, Mahsa's measured sizes). Neither applies to desktop table rows.

**Choose by scenario (step 4, a button label with feeling):** Omar's label that names the win ("Book my first client") for one marketing call to action where it still says what happens; the plain verb everywhere else; either label stays the same on hover, so the person presses the words they read.

**At step 5**

**Choose by scenario (step 5, a row of tabs or chips that runs off the edge):** Mahsa's fit-the-row for a fixed set you choose, on a phone home where people pick one category (Booking: five round icon buttons in one row); Kia's two full rows when the fixed set is nearer ten and is the main way around (Tokopedia; it costs a row of products); Ariakit's scroll-the-row for a set the user grows, such as open records or saved views, where the count is not yours to cap (app shell, and the scrollable-tabs carousel [DgX5GxIFg6V](https://www.instagram.com/p/DgX5GxIFg6V/): "A fade at the edge says that the row goes on", and "With a fine pointer, a button shows on each side that has more tabs"). Admin usually has the second kind.

**Choose by scenario (step 5, where a destructive action lives):** the recipe's own fold into one menu (step 5) for a dense list of many rows where the delete is rare (§ Worked admin example); Ariakit's always-visible close for a small set the user is managing, such as open tabs, chips or a few cards ("Show destructive actions always"). Either way the delete shows without hover, since one that appears under the pointer gets pressed by mistake and touch has no hover.

**At step 6**

**Choose by scenario (what the accent colour marks):** the primary action and the deciding figure on most screens (step 6, Ale); the live state only on a tool or canvas where an agent runs and no single action leads (Omar canvas toolbar). A neutral main button works only when it is already the one prominent control in its area (Omar agent face).

**Choose by scenario (a colour per state):** one accent for the action and the deciding figure on most screens (step 6); Zee's one colour per state, the same on every screen, where the same two or three states run through the whole product (Tessel: owed, late, due), each with its word beside it. Past three or four states, use labelled chips.

**Choose by scenario (step 6, an admin home's figures):** one big figure where one number decides the next action (the recipe's rule, from Monzo); Adrien's row of equal tiles, each with a line saying what its figure means ("3 bikes out at 7:30"), for an owner's once-a-morning home over several separate areas where none outranks the rest (Adrien bakery home, a weaker source). Where you cannot tell which this screen is, build both and let the user pick.

**At step 7**

**Choose by scenario (step 7, rows):** space between distinct items (Sushrut notification list); thin lines to track across a row (Ale, Ariakit).

**Choose by scenario (step 7, a phone tab bar):** Mahsa's icon-only bar or floating pill where the icons are ones people already know in a product they use often; Ale's tab bar with icons and short labels where it replaces a row of text links (Ale 2009 coffee app).

**Choose by scenario (a site nav):** Omar's flush, square, full-width bar where the bar should read as structure (a studio or technical site); his floating translucent bar where a content page scrolls under it. Both are his, on the same invented site, so show both when unsure.

**Choose by scenario (the look, the active item):** Mahsa's filled pill, or a dot or short bar under the active tab, for two to five peer destinations on a phone; Ariakit's filled row plus a high-contrast bar for a long desktop or admin menu ("Add a high-contrast bar", then "add room on both sides"). Ale's filled icon is a third option on a tab bar, picked "for the clearest active state" (redesign-examples-ale.md § Which component, tab bar).

**The look**

**Choose by scenario (the look, colour):** keep the product's own brand colour and change structure (Mahsa, every redesign of a real product); replace the colour only where there is no brand to keep, such as an AI draft's purple (Adrien's afters: red to lime, purple to peach or amber). Ale keeps the brand too and spends it only on actions ("Blue = actions only"), softening its saturation in a dark theme (Ale dark mode).

**Choose by scenario (the look, dark ground):** true black (the `true-black-flat` style) for media, night or OLED screens designed that way; Ale's dark grey rather than black, in neutral values (`#111`, lighter raised surfaces), for any other dark theme, such as dashboards, forms and money screens (Ale dark mode).

**Choose by scenario (the look, corner radius):** Mahsa's one large radius (16 to 20px cards, full pills) for standalone cards and pills on a phone screen; Ariakit's nested radius wherever a rounded item sits inside a padded rounded container, such as a tab in its panel or a button in its card ("The radius of a tab is the outer radius less the padding and the edge"). Most screens need both: the large radius on the outer card, the nested rule for what sits in it (Ale's card posts agree).

## Give it its own identity {#identity}

The seven steps can leave a screen looking like every other one. On a redesign, a new screen or a "boring / AI-made" complaint, name **one** identity move for this product before building, and say it beside the "so you can" lines. All from Omar's posts unless said, so offer it rendered, as an option.

**On an app screen, `../app-kit/references/app-screens.md` wins:** start from its "One element only this product has" (§ 2, "choose its face"), take no glows, glass cards or illustrated banner from the blocks (glass stays on the floating menu and bars: `floating-glass.md`), and use moves 2, 3 and 5 only. Moves 4 and 6 are for public pages.

1. **Start from the mission, not a moodboard.** One sentence of what the product is for, then three or four words to design against ("Turn little walks into adventures for young families": cute, tactile, kid-sized, handmade).
2. **Swap the default symbol for the trade's own object.** The sparkle or gradient orb becomes something from the work itself: for an architects' agent, a nested drawing cube.
3. **Let that object show state.** Idle, thinking, working, done and "waiting for you" each get their own shape, always with the words beside it (Atelier orb: the dots lock into a cube when it needs an answer).
4. **Put the product's pictures where its words are.** A small picture of the team or the process sits inline in the headline (content-team hero).
5. **One signal colour for the live thing** (canvas toolbar: orange only while the agent works). Where a screen has a primary action, see the accent-colour scenario line under the steps.
6. **A world, placed as surprises.** Characters and scenes in one craft style, a few, tucked behind or beside content, with the content on top (Trail & Tail).

Build the art in the cheapest medium that holds the idea: SVG, CSS or canvas first, then generated images (`../../video/scripts/image.mjs` makes them on Cloudflare's free tier when its two keys are set; an image handed to a client can't be taken back, so check the model's licence before client use (unenforced); his posts use Higgsfield, which is paid). Tune an effect in a throwaway page with sliders (density, speed, glow) before it enters the code ([DerOcHhleYW](https://www.instagram.com/reel/DerOcHhleYW/)).

A product or client that already has an identity keeps it: reuse their mark and invent none. Not when: staff scan the screen all day, or it is a dense table or form (take the trade's own icons and words in place of characters or loops). Every loop stops under `prefers-reduced-motion`, one that runs past 5 seconds beside content needs a pause ([WCAG 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)), and `ui-motion` owns whether it moves at all.

## Examples, one block per screen {#examples}

§ Find your example names each designer's file.

## Details a first pass misses {#first-pass}

The first six are Ariakit's, mostly fixes to Claude's own output, so check `uiux`'s build against them:

| Detail | The fix, in their words | Not when · admin reading | Post |
|---|---|---|---|
| Gaps between menu links are dead | "the gaps between the links belong to the list, not to a link": give each gap to the link below it | Not when: links with no gap or no hover · every admin side menu and dropdown (redesign-examples.md, Ariakit's sidebar gaps) | [DgpxtjKIS_q](https://www.instagram.com/p/DgpxtjKIS_q/) |
| A control moves when the thing it controls opens | "It opens and closes the sidebar from one place, so the pointer never moves"; a scroll button with nothing to scroll "stays under the pointer, disabled, so a fast click does not hit a tab" | Not when: touch-only screens, where nothing hovers · the sidebar toggle, a table's pager, a drawer's close | [DgLBG5PllsW](https://www.instagram.com/p/DgLBG5PllsW/), [DgX5GxIFg6V](https://www.instagram.com/p/DgX5GxIFg6V/) |
| A close or delete shows only on hover | Visible without hover; where it goes instead is the step 5 scenario line in § The seven steps | (in that line) | [DgNkLyhvAyp](https://www.instagram.com/p/DgNkLyhvAyp/) |
| A pill button's text or icon sits off-centre | "Round ends steal space from the text and push the icon off-center" | Not when: square or slightly rounded buttons · any pill in a toolbar or filter row | [DgQdaYhCFeA](https://www.instagram.com/p/DgQdaYhCFeA/) |
| The active menu item is hard to spot | § The seven steps, "Choose by scenario (the look, the active item)" | Not when: a two-item switch, where a filled pill says enough · the admin main menu | [Df5keXnClXV](https://www.instagram.com/p/Df5keXnClXV/) |
| A submenu closes on the way to it | not a close delay ("every submenu feels slow") but "Five points and a 50 ms check" (their code is behind a comment link, so ask the user or take a menu library that already handles it) | Not when: menus that open on click, which hold open anyway · hover menus in an admin top bar | [DgdtYwuCZlV](https://www.instagram.com/p/DgdtYwuCZlV/) |
| The screen has the stock AI look (Adrien's, not Ariakit's) | "stock icons, gradient heroes and empty empty states" are the borrowed parts: (our wording) use icons of the product's real objects or one icon set, a flat surface, and an empty state that says what will appear there and offers the button | Not when: the purple is the product's own brand · every admin list and home (Adrien bakery home; weaker source, an AI skill made the after) | [DgKNiSaAIxV](https://www.instagram.com/reel/DgKNiSaAIxV/), [Df2PVRxgIwD](https://www.instagram.com/reel/Df2PVRxgIwD/) |

## What admin screens add {#admin}

Mahsa's examples are phone apps. Dense back-office screens need five more things:

- **Density is a choice, not a leftover.** Carbon's data table has five row heights, 24 to 64px, from highly dense to easier scanning. Pick by how many rows a user compares at once.
- **Stable placement for muscle memory.** Experts work from memory, so the same action stays in the same place on every screen and within one (§ Details a first pass misses); a redesign that moves it costs them.
- **Bulk work and keyboard paths.** A batch bar "appears at the top of the table" when rows are selected (Carbon); frequent actions get a shortcut (NN/g's "accelerators").
- **Prevent and undo mistakes on bulk actions.** A bulk change hits many records at once, so confirm before it commits, or offer undo after (NN/g: a clearly marked "emergency exit").
- **Status on long waits.** Past 10 seconds a looping spinner fails (NN/g): show progress and what is happening, so people can decide to wait or move on.

What admin trims from Mahsa's look: full-bleed photo heroes, glass buttons over photos, swipe stacks and decorative greetings. **Choose by scenario (a greeting on an admin home):** none on a screen staff scan all day; Adrien's greeting card for a small owner's first screen of the day, where it carries today's facts and the next action ("142 orders today... The first bikes leave at 7:30", "Open the bake list").

It keeps steps 1 to 7, pills for filters and status, one large radius for standalone cards (nested inside them, § The seven steps, scenario lines), and the deciding figure big.

### Worked admin example: a seller's order list {#admin-example}

A test run, 08/12/2026. Before: eight text links, six equal count boxes, a row of filters and six buttons, then a ten-column table with View, Ship and Cancel on every row. By step:

1. Sellers cannot see what needs shipping today without reading every row; the counts compete with the list, and three equal buttons per row put Cancel beside Ship.
2. Open on "To ship", so you can start today's work at once.
3. The list fills the page; the count boxes become status tabs with counts ("To ship 12", "Shipped 1,190"), so you can switch queue without losing the list.
4. One Ship button per row, View and Cancel under "…", so you can ship without hitting Cancel by mistake; Print labels and Bulk ship in a bar that wakes when rows are ticked (bottom-pinned on a phone), so you can ship a batch from one place.
5. Dropdowns and dates behind one Filters button; Import and Export in one menu, top right.
6. "12 to ship" in the accent colour under the title, "oldest placed yesterday at 09:30" in grey beside it, so you can see how late the queue is running.
7. Links become a side list ("Menu" button on a phone); rows under day headers ("Today, 08/12/2026"); quantity above one in a filled box ("4×"), so you can pack the right number.

The moves came from consumer blocks: tabs with counts from LinkedIn, day headers from Gmail, the reason line under the title from eBay, one action per row from Strava.

## Each designer's look: when it fits {#look}

Each designer has a look of their own; take the one whose "Fits" line names your screen, and keep the recipe's steps either way.

How far to trust them, where two disagree: Adrien and Omar (AI-built), Zee (mostly invented, built with Claude) and Sushrut (mostly invented) give way to the others. Ale's numbers are a default rather than proof, since most come from invented screens, as do most of Glide's and Kia's blocks. A block marked a weaker source gives way to one that is not.

### Mahsa Nasiri's look (@uidesignmahsa) {#look-mahsa}

Her look is the `glance-first` style in the app-kit library (`../app-kit/library/app.json`), dealt for the `consumer` and `wallet` kinds. Deal it with `--keep palette`, since she keeps the product's brand colour and changes only structure: `node <skill>/app-kit/scripts/draw.mjs --app --kind consumer --options 3 --keep palette` (`<skill>` is this skill's folder; `../app-kit/references/app-screens.md` §2.3). `consumer` holds three styles, so `glance-first` is always among the options on a light deal; it is light only and `--theme dark` drops it, so for a dark product (media, night use) deal `true-black-flat` and apply the moves by hand. Admin kinds never deal it unasked.

- **Fits:** customer-facing phone screens: shop home, product detail, booking, rewards, profile, media, place pages. About half of her screens are dark, chosen by the product (media and night use dark; shopping, booking and banking light).
- **Its marks:** one large radius (16 to 20px on cards, full pills on chips and buttons), bold sans headings with plain sans body, medium density, the subject as a full-width photo or figure, round glass buttons floating over a photo, a light tab bar.
- **Not for:** dense admin tables and settings (keep the recipe, use the admin form above), and any screen whose photos are weak or missing: a photo-led hero with a poor photo is worse than none. For component numbers, see Ale's.

**Her sizes** (figures, titles, rows, round controls, pills, radii) are in redesign-examples.md § Mahsa's measured sizes. Measured 08/12/2026 on full-resolution frames of the Strava, Monzo and Starbucks redesigns (phone screen 564 to 576px wide, scaled to a 390pt phone; font size taken from cap height at about 0.72 of the em, so read them as plus or minus 2pt).

### Ariakit's look (@ariakitjs) {#look-ariakit}

- **Fits:** desktop web apps and admin tools: the app shell (sidebar, tab strip), side menus, lists, timelines, pickers. Shown mostly dark with a light version beside it.
- **Its marks:** near-black panels a shade apart, no photos; one radius rule for nested corners (below); the active item a filled row plus a high-contrast bar; thin guide lines for structure (a rail beside a menu, a connector down a timeline); motion short and named (52 to 322 ms on screen); padding equal to the eye, measured rather than guessed.
- **Not for:** photo-led customer phone screens (Mahsa's look fits those) and landing pages (Adrien's examples). Its desktop details (hover states, scroll buttons for a mouse) do nothing on touch, so a phone keeps only the fade and the radius rule.
- **Nested corners:** the rule is in § The seven steps, "Choose by scenario (the look, corner radius)" ([DgQKpAKllsN](https://www.instagram.com/p/DgQKpAKllsN/)); "the fix isn't just padding subtraction", since steps run "from tight paddings to roomy ones" ([DgVq7kDSK1N](https://www.instagram.com/p/DgVq7kDSK1N/)). On the app shell the tab, its curve and the panel share one radius, marked 14 ([DgLBG5PllsW](https://www.instagram.com/p/DgLBG5PllsW/)). Not when: nothing rounded sits inside anything rounded (a flat list, square table cells). Admin reading: tabs inside a panel, a button inside a card, a chip inside an input.

### Adrien Ninet's look (@adrien.ninet) {#look-adrien}

- **Fits:** public landing and product pages (`taste` owns those), and a small product's first screen: sign-up dialog, owner's home.
- **Its marks:** one accent colour on a plain ground, near-black or warm off-white; heavy display type on landing pages; large radius and pill buttons; custom art or 3D in place of stock icons and gradients.
- **Not for:** dense tables and long phone app screens (Ariakit, Mahsa and Ale's data table fit those). Most "after" screens were built by AI tools, several of them Adrien's own products, so treat a move seen only there as an idea.

Before building: "a brief, research, references and a real style guide before any code" ([Dfug0UCggP8](https://www.instagram.com/reel/Dfug0UCggP8/)).

### Ale's look (@ale.uiux) {#look-ale}

- **Fits:** getting a component or a messy screen right by number: tables, cards, buttons, charts, dark mode, and paid sign-up pages.
- **Its marks:** an 8, 16, 24 spacing scale; four type sizes and two weights; 48 tall buttons; one accent kept for actions; radius around 12 to 36 with inner corners nested; thin lines instead of grids; ease-out under 300 ms.
- **Not for:** choosing a product's whole look (Mahsa, Ariakit or Adrien fit that). The 2024 concept reels are decoration with no stated job, so they stay off admin screens. A product's own scale and tokens, `../app-kit/references/app-screens.md` and `ui-motion`'s motion rules come before these numbers.

### Omar Farook's look (@buildwithomar) {#look-omar}

- **Fits:** a product that works but has no character: landing pages, agent and chat screens, a single hero control. The marks are in § Give it its own identity.
- **Its marks:** one idea taken from the product's own world, one signal colour, serif display over sans on light pages, motion tied to a state or the scroll.
- **Not for:** dense tables and daily staff screens (Ariakit and Ale's data table fit those), or a client who has a brand world already.

### The Glide Studio (@theglidestudio) {#look-glide}

- Not a look to take: the dark frame and blue touch dot are how the reels present. Take the moves and timings in redesign-examples-glide.md.

### Kia's look (@ux.kia) {#look-kia}

- **Fits:** consumer money, ticket and sign-in screens on a phone.
- **Its marks:** white or cream ground, one brand colour spent on the action, the total pinned beside a full-width button, a state card that never moves.
- **Not for:** dense admin tables (Ariakit and Ale fit those).

### Zee's look (@zeeuiux) {#look-zee}

- **Fits:** a new phone app with no brand yet, and a small business's tiles for money, bookings or an allowance.
- **Its marks:** tiles 16 apart, one idea each; one very large figure with small grey units; hierarchy by size and grey, seldom bold; one hue in tints; corners from a list (12, 16, 24, 32).
- **Not for:** dense tables (Ariakit and Ale fit those), or a product with its own brand. His violet and indigo are his, not a default (`app-screens.md` § 13).

### Sushrut's look (@glean_ux) {#look-sushrut}

- **Fits:** tidying one nearly-right card, row, form or dialog on a phone.
- **Its marks:** light cards, one accent.
- **Not for:** a whole look (Mahsa, Ariakit or Adrien) or dense admin tables.

## Sources {#sources}

redesign-sources.md (counts, dates, admin and NN/g sources): open it to cite a source or count, when a move's origin is questioned, to show a redesign the way a designer does, or to add a designer (run `learn`). Images are not stored; each example links to its post.
