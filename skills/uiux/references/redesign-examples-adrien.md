# Adrien Ninet's redesign examples {#examples-adrien}

All of Adrien Ninet's (@adrien.ninet) blocks, app screens first, then public landing and product pages (`taste` owns those), routed from the redesign recipe's § Find your example (`redesign-recipe.md`). Open one by its heading words (`grep -n -A12 'bakery home' redesign-examples-adrien.md`). Same block shape as `redesign-examples.md`. "Weaker source" marks a screen an AI tool or skill built.

### Sign-up dialog: Adrien's sign-up steps {#ex-adrien-signup}
[DfHzGaFgsAL](https://www.instagram.com/reel/DfHzGaFgsAL/) · "spent way too long making a sign up component look this good" · job (inferred): sign up without leaving the page.
- Layout, top to bottom: dialog over a blurred page · title "Sign up to keep exploring" with "×" at its right · three overlapped avatars and "8,000+ builders already joined" · Google and Apple buttons side by side · divider "or with your email" · a small mascot square with a speech bubble · the fields · full-width pill button · "Already a member? Log in".
- One question at a time: the bubble asks or confirms ("Hi! What's your name?", "That looks right."), and an answered field stays above the next one (name stays while email is typed; a verified email gets a tick). While the password is typed the mascot closes its eyes: "I'm not looking."
- Then six code boxes under "Check your inbox." with "Enter the code sent to <address> · Change" below them, so a typo is fixed without starting over; then "Choose a password (8+ characters)" with a newsletter checkbox, already ticked, that says how often ("One email a week, unsubscribe anytime"). The button reads "Continue", then "Create my free account".
- Look: dark dialog, one orange-red accent on the button and the focused field, large radius, pill buttons. Not when: a form people fill daily or must see whole, and where consent must be opted into, leave the checkbox unticked in place of copying the pre-ticked one. Admin reading: inviting a staff member one question at a time, the bubble saying why each is asked.

### Dashboard home: Adrien's bakery home {#ex-adrien-bakery}
[DgKNiSaAIxV](https://www.instagram.com/reel/DgKNiSaAIxV/), [DgpbxWsTcAl](https://www.instagram.com/reel/DgpbxWsTcAl/) · "It finds a real detail about how your product is used" · wrong: "stock icons, gradient heroes and empty empty states." Weaker source: the after was made by Adrien's own `limora-unslop` Claude skill with AI-drawn art; the before is a purple AI draft.
- Layout, top to bottom: sidebar with counts beside Orders, Bake list, Deliveries · date and time line, search at right · greeting card "Good morning, Léa." with one sentence ("142 orders today, 18 more than last Wednesday. The first bikes leave at 7:30."), "Open the bake list" and "See all orders", art at right · "Today at a glance" with six equal tiles · "Bake list" table (time, item and oven, count, status pill; Morning and Afternoon switch) beside an empty-state card and a "Next out the door" list.
- Each tile: an icon of the real object (croissant, oven, delivery bike), name, figure, one line that says what it means ("3 bikes out at 7:30", "flour, reorder Friday").
- Empty state: "No special orders for tomorrow", what would appear there ("Birthday cakes, wedding boxes and big office orders show up here."), and an "Add a special order" button.
- Gone from the before: violet gradient hero, "Get Started" and "Learn More", emoji tiles, "Upgrade to Pro" card.
- Look: light warm off-white, one peach panel, rounded cards, dark sans, medium density. Not when: staff scan the screen all day (drop the greeting card), or there is no budget for one consistent icon set. Admin reading: this is an admin screen: the sentence of today's facts, the meaning line under each figure and the empty state all carry over without the art.

### Dashboard home: Adrien's invoice dashboard {#ex-adrien-invoices}
[Df2PVRxgIwD](https://www.instagram.com/reel/Df2PVRxgIwD/) · job (inferred): see what is owed and whom to chase first · wrong: "a dashboard full of AI slop, purple gradient included." Weaker source: the after was made by a third-party unslop skill (not Adrien's own `limora-unslop`).
- Layout, top to bottom: sidebar (search, six links, plan counts, the user at the foot) · the month as the title ("November 2026") with the problem under it ("7 invoices overdue, $1,254 outstanding") · a small card with "Chase first", "Best day" and "This week" tabs ("Start with Fernway Stack...", naming the largest overdue invoice and its date) · three figure cards (paid this month, overdue, customers), each with a line under the figure · a seven-day revenue chart: an amber area line with a dot on its peak, headed by the figure and its change ("$35,805", "+120.7% vs the 7 days before"), with "Last 7 days / Previous 7" · right column: recurring revenue by plan, then "Overdue invoices" with "View all", as flat rows (red dot, name, number, due date, amount, a "Remind" button on every row).
- The greeting is gone; the title line says what is wrong today. The first figure card carries a small paper "PAID" receipt slip.
- Only the first plan's bar is amber, the rest grey. A second view colours only the latest bar and labels it ("$31,286", "Latest period highlighted").
- Look: near-black, thin borders, one amber accent, dense. Not when: several series need colour to be told apart. Admin reading: this is an admin screen: title the problem, list the overdue rows beside the figures, and say which to do first.

### Money home: Adrien's finance bento {#ex-adrien-bento}
[DgfUs5bAjlm](https://www.instagram.com/reel/DgfUs5bAjlm/) · "a finance app for freelancers, with one accent color and the exact cards I wanted" · wrong: the first run "just copies the original example". Weaker source: a tall animated concept rendered by a third-party bento skill on Adrien's prompt, not a working screen at any width.
- Layout, top to bottom: wordmark, a "Synced" dot and an avatar · income figure over a monthly bar chart beside an "Available" card filled with the accent, a "Next payout" countdown under it · an invoice card with a "PAID" stamp, one with "Send invoice" that turns into a "Sending 66%" progress button, a "Late reminders" toggle, an EUR / USD rate · a clients list with a bar per client beside a "Tax set aside" ring · monthly spend, a "Tracking" timer with its "Billable" figure, a monthly goal and an activity list.
- In the chart one bar is lime and carries its value; the rest are grey.
- The prompt names the cards and one colour ("Dark mode, one accent colour #C6FF3D."), so the grid is chosen by what the person does, not by a template.
- Look: dark, one lime accent, rounded cards, dense figures. Not when: you need proof the grid holds at desktop or phone width (never shown), or one figure decides everything (a bento gives it no more room). Admin reading: a small business home where each card is one thing to act on, with the filled accent card reserved for one of them.

### Pick a person: Adrien's character picker {#ex-adrien-picker}
[Dd6-WZKo1lk](https://www.instagram.com/reel/Dd6-WZKo1lk/) · job (inferred): see one character large, step to the next. Weaker source: AI-generated characters and an AI-built page.
- Layout: small wordmark and a dark pill at the top corners · the role as a huge pale word ("DEVELOPER") behind · the chosen character large in front with its name under it · smaller faded characters either side · round arrows at both ends.
- Look: pale blue ground, colour only in the figures. Not when: people must compare many at once. Admin reading: none; a staff list is compared, not browsed one by one.

### Dashboard home: Adrien's greenhouse monitor {#ex-adrien-greenhouse}
[DdRpko1odfy](https://www.instagram.com/reel/DdRpko1odfy/) · "I built a 3D dashboard" · job (inferred): see the one site and its readings together. Weaker source: designed by an AI model from a generated brief.
- Layout: a centred pill of three tabs ("Overview", "Analytics", "Monitoring") · a 3D model of the site fills about the left two thirds, its name ("Greenhouse A1") and facts at bottom-left · a narrow right column of cards: "Growth Metrics" as two dial figures, "Site Power" with a two-way switch and a dot chart.
- Look: near-white, little colour but the model and the dials. Not when: the user watches many sites, or there is nothing true to draw. Admin reading: the layout without the 3D: the one thing being watched takes the space (a floor plan, a map), readings in one side column.

### Dashboard home: Adrien's founder banner {#ex-adrien-founder}
[DY-Xh6zoeVL](https://www.instagram.com/reel/DY-Xh6zoeVL/) · "dashboards that don't look AI-generated" · Weaker source: a copied component block adapted by an AI coding tool, with an AI banner image.
- Layout: sidebar · wide image banner with "Welcome back, Adrien" · a row of four figures · an area chart beside a donut.
- The advice that carries: "Describe what the dashboard is for so Claude adapts the template instead of replicating it."
- Look: white, one violet. Not when: the first screen is a work list (the banner pushes it down). Admin reading: none for the banner, which says nothing the seller acts on.

### Landing page: Adrien's run club {#ex-adrien-run-club}
[Dfug0UCggP8](https://www.instagram.com/reel/Dfug0UCggP8/), [DgIO1t_ga9k](https://www.instagram.com/reel/DgIO1t_ga9k/), [DgAltLEgmM4](https://www.instagram.com/reel/DgAltLEgmM4/) · "From AI slop website to premium site" · wrong: "The headline was generic, the hierarchy was messy and every element was fighting for attention." Weaker source: built by AI tools from Adrien's brief, research and style guide.
- Before: logo and links with a red pill, "RUN WITH PEOPLE." in black and red, two buttons, three stats, a drawn route line, a red ticker, then "WEEKLY RUNS" cards.
- After: one lime full-bleed hero, "RUN TOGETHER. ALWAYS FREE." in heavy black caps, drawn runners at the edges, one short line and one dark button; "This week's runs" cards below. Ticker, stats and second button gone. The nav keeps its links and a lime pill.
- Further down: "Free is free. The Club is extra." over a row of perk pictures, then "Free and Club, side by side", a comparison with the price (€15) in a card at its right, so the free offer and the paid one are never mixed.
- Preparation shown: a rival's strengths and weaknesses in two lists, a sitemap, a component kit, then the build. "The prompt was never the problem - the preparation was."
- Look: lime, black, 3D-style figures. Not when: members' own photos are the draw. Admin reading: none for the hero; draw the sitemap before styling.

### Landing page: Adrien's jungle villa {#ex-adrien-villa}
[DP6XpfEib7b](https://www.instagram.com/reel/DP6XpfEib7b/) · "Calm, immersive, and premium." · concept, AI-generated visuals.
- Layout: wordmark left, four text links right · full-width photo with "Jungle Villa" large in white at bottom-left · a light card at bottom-right with "70+", "Visitors reconnected with nature" and a row of avatars.
- Look: photo-led, one figure card. Not when: the photo is weak. Admin reading: none, since an admin screen has nothing to sell.

### Landing page: Adrien's padel racket {#ex-adrien-racket}
[DOa1elCiNqd](https://www.instagram.com/reel/DOa1elCiNqd/) · "we built a full luxury website like a real product launch" · concept, with a 3D artist.
- Layout: a floating glass pill nav centred at the top with the monogram in its middle, the current section lit lime · hero: one racket under "THE COURT REDEFINED" in thin caps · "ICONIC CRAFTSMANSHIP", product one side and one sentence the other · "SIGNATURE COLORWAYS" with three rackets.
- Look: grey-blue gradient, thin caps. Not when: buyers compare specifications. Admin reading: none, since an admin screen has nothing to sell.

### Landing page: Adrien's car model page {#ex-adrien-car}
[DVBp5vCiINp](https://www.instagram.com/reel/DVBp5vCiINp/) · "I just built a Porsche website concept from scratch" · concept.
- Layout: wordmark top centre · "911 CARRERA" huge across, the moving car over its lower edge · bottom-left the full model name over a short paragraph · bottom-right "CHANGE MODEL" and "CONFIGURE" outlined, "BUY NOW" filled.
- Look: near-white, one blue. Not when: there is no hero video or photo of that class. Admin reading: none, since an admin screen has nothing to sell.

### Landing page: Adrien's wearable hero {#ex-adrien-wearable}
[DRg5m8NCREl](https://www.instagram.com/reel/DRg5m8NCREl/) · "turn a single product shot into a premium, animated web experience" · concept, AI imagery.
- Layout: one full-bleed product shot with the wordmark over its top-left · a black "Menu" pill top-right · four small section names at the right edge · two lines of copy and a black "Pre-order" pill bottom-left.
- Look: light grey studio. Not when: several products must show. Admin reading: none, since an admin screen has nothing to sell.

### Landing page: Adrien's studio phone fixes {#ex-adrien-phone-fixes}
[DfefsrKgICQ](https://www.instagram.com/reel/DfefsrKgICQ/) · wrong: "Buttons stayed highlighted after a tap, the page zoomed in when I typed, and the carousel felt stiff." Weaker source: fixed by Emil Kowalski's mobile-native skill; the faults are named, not shown fixed.
- Layout (desktop): wordmark, four links and a red "Book a call" pill · a small caps line, a two-line serif headline "We shape brands that hold their form.", a short paragraph, a red "View our work" pill and an outlined "Start a project".
- `ui-motion`'s mobile-web branch owns the fixes for the three faults.
- Look: near-black, cream serif headline, one red italic word and red pills. Not when: desktop only. Admin reading: the input zoom hits any admin form opened on a phone.

### Landing page: Adrien's hero styles {#ex-adrien-hero-styles}
[Ddj-GrYovo0](https://www.instagram.com/reel/Ddj-GrYovo0/) · "7 AI styles that turn a plain hero layout into a finished design" · weaker source: art by Adrien's own AI product.
- Parts kept across the seven: logo mark and "Contact us" pill at the corners · two-line white headline, one sub line, a white button · three figures and a logo strip at the foot.
- The art and headline wording change, and some styles (Retro Cinema, Old Masters) move the headline and button to the lower half. Look: full-bleed art, white type. Not when: the hero must show the real product. Admin reading: none, since an admin screen has nothing to sell.

### Landing page: Adrien's feature icons {#ex-adrien-icons}
[DLryJpSIz1z](https://www.instagram.com/reel/DLryJpSIz1z/) · "We turned a generic website into a premium brand using AI." · wrong: "their old design felt generic". AI-generated 3D icons.
- Before: three cards, each a small yellow square with a line icon at top-left. After: a large 3D icon (house, coins, shield) in a pale tile centred at each card's top; text unchanged.
- Look: cream, white cards. Not when: a dense page, where 3D art adds weight and little meaning. Admin reading: none; keep one flat icon set.
