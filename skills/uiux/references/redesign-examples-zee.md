# Zee's examples (@zeeuiux) {#examples-zee}

Blocks for redesign-recipe.md, from Zeeshan Ahmed's posts read 27/12/2026. Sportefy is a client's live app; Tessel (invoices), Nibble (calories), the flight tracker and the six landing pages are invented, and all were built with Claude, so a weaker source where another designer disagrees. "Not when" and "Admin reading" are inferred. Images are not stored; each block links to its post. `../app-kit/references/app-screens.md`, `component-rules.md` and `ui-motion`'s motion rules win where a block disagrees.

## Whole apps {#zee-apps}

### Flight tracker, before and after: Zee window seat {#ex-zee-window-seat}
[DhbUZHMgvhZ](https://www.instagram.com/reel/DhbUZHMgvhZ/) · "Visual hierarchy puts the one number you need first" · wrong: "Don't type, make it modern" (a prompt that names a mood gets the stock AI look).
- Before, Claude's first draft: purple gradient header, "Welcome back, Alex! 👋", a card with "✅ On Time", six equal tiles each with a pastel icon square, a gradient "View Flight Details →" button.
- After, top to bottom: back, an "On time" pill with a green dot, share · "London in" over "2h 14m" · the plane seen from behind over the ground it is crossing, a dotted line to a pin marked "LHR" · route card (DXB to LHR, a line filled as far as the plane has flown, both times, then speed, altitude and outside temperature in three columns) · seat and baggage cards.
- Six asks in order, each naming a move: one number first, an 8-point grid (24 side margins, 16 between groups), twelve font sizes cut to four (16, 72, 28, 14), a full-bleed scene, details floated on top, ambient light, which here turns the scene to night ("makes it feel like a window seat").
- The first three asks put things in order and the last three give it a subject: after the third he says "it still feels flat", and what fixes it is the scene the data describes. The same six facts are on both screens; two of them moved to the first line.
- The number is large and its units small and grey ("2h 14m"), so the digits carry it.
- Look: dark in the final (a daylight version appears on the way there), one amber for the flown part of the line, about 28px radius. Not when: there is no true scene to show, or the picture is only mood; it also costs a render for every state. On an app screen float the details on an opaque card, since glass is out there (`app-screens.md` § 13). Admin reading: the live thing drawn at its real position (a delivery on its route, a job on its line) above its facts, not six equal tiles.

### Invoice app: Zee Tessel tiles {#ex-zee-tessel}
[DfkzUymAHiy](https://www.instagram.com/p/DfkzUymAHiy/) · "AI designs fast. These 20 things tell you if it is actually good." · wrong: "Odd numbers like 13 or 22 are why AI screens feel off".
- Home, top to bottom: wordmark tile beside one tile with the date and the screen's name · one full-width tile "Owed to you €10,060.00", with "Two are late. Three are due this month." · two half tiles, "Late €3,140.00" and "Due €6,920.00" · "Needs you today" list with "See all" · tab bar of four icons, the current one a dark pill with its name, and a separate "+" button.
- One idea per tile: "Who owes and how much share one tile. When and what share the next. A new tile means a new idea."
- "Colour means something": indigo is owed, near-black is late, sky is due, "Same meaning on every screen". His own screens slip: sky is also the paid invoice and the "Sent" tile, so list every state first and give done its own mark. Ground, near-white tiles and soft buttons are tints of the one indigo, so no second hue enters.
- Nothing is bold: one weight, and quiet lines turn grey (`#4C4B6C`). Six sizes: 44, 28, 22, 16, 14, 12. Spacing only 4, 8, 12, 16, 24, 32; tiles sit 16 apart and 16 from the edge.
- Two fonts, one job each: Inter Tight for words, JetBrains Mono for amounts and dates, amounts right-aligned.
- Colours: ground `#ECEBFF`, ink `#14132B`, indigo `#3B2BFF`, sky `#7CC8F8`.
- One invoice, top to bottom: dark tile ("Owed by Salt Street Bakery €1,240.00", a "Late 6 days" chip, due and sent dates) · "Next reminder, Thu 12 Nov" beside "Items, 3 lines" · "What happened" list with icons and dates (sent, reminder sent, opened 3 times) · "Send a reminder" filled beside "Mark paid" in a soft tint.
- Review and send: "Ready to send. This is what Norte Studio will get." over the lines, VAT and total, an Email or Link switch, the polite reminder as a toggle, then one full-width "Send invoice".
- Corners from one list, larger parts rounder: chips 12, buttons 16, tiles 24, sheets 32. Tap targets: tabs 48 tall, "+" 64 square.
- After sending, a large sky tile says it is done ("Sent to Norte Studio. Maud has it in her inbox now."), and the tile under it says what happens next ("Polite reminder, Mon 30 Nov, only if it's late").
- Empty: a small picture made of the app's own tiles, "No invoices yet.", one line on what will land here, one "+ New invoice" button.
- Look: light, lilac ground, no gradients. Not when: a colour already means something else in the product (red for an error stays red), or states outnumber three or four, where hues run out and a labelled chip does it. The mono figures are his taste: tabular figures in the text face line up the same way. Admin reading: strong. Money or orders split into two or three states, one colour and one word each, the same on the home tile, the row chip and the record page.

### Sports booking: Zee Sportefy credits {#ex-zee-sportefy}
[Dfh_yh8gAL4](https://www.instagram.com/p/Dfh_yh8gAL4/) · "Book any sport in five steps." · wrong (inferred): a prompt that gives a mood where it should give a brief ("A brief, not a vibe").
- A real client app for company staff in Karachi (the post also shows Tolka, a client's translator app, too briefly to rebuild): the company pays in credits, the person picks. Home, top to bottom: date and "Welcome, Sana M.", bell and photo · one search field, "Where do you want to play?" over "Any activity · Any time" · four round actions (Book, Membership, Create, Join) · company card "5,000 credits, Renews 1 Nov" · nearby venues with distance on the photo · four-tab bar.
- Purple only where you act: "The arrow is the only filled button" on Home (the company card and the person's name are purple too, so it holds for buttons only).
- Venue page: photo with back, save and share on it · name, area, distance · "Pay with company credits" · three facts (Swimming, Indoor, 5.5 ft) · map with "Directions" · pinned foot "300 credits per hour" beside "Choose a time".
- Time picking: a strip of days, then slots in a three-column grid; a taken slot is greyed and struck through ("6:00 AM"), so it reads without colour. The foot keeps the choice in words ("Sun, 11 Oct", then the hour) beside "Continue".
- Review shows the cost against what is left: "This booking 300 credits", "Left this month 4,700 of 5,000" with a bar.
- Inviting colleagues is one six-character code with copy and share beside it.
- Booked: tick, "You're booked", the venue photo, day and place, "Check in at reception 7:00 AM", "Add to calendar", then "Back to home".
- Icons by job: small 3D objects for the sports, plain line icons for actions.
- Look: light grey ground `#F3F2F6`, purple `#5D039D`, one font (34, 22, 18, 16, 12.5), 20pt side margins. Not when: people pay their own money, where the price in ringgit leads. Admin reading: an allowance (leave days, claims, credits) shows this request, what is left and when it renews, before the button.

### Calorie tracker, three looks: Zee Nibble {#ex-zee-nibble}
[DfmXGEgmcd3](https://www.instagram.com/p/DfmXGEgmcd3/), [Dgacj0yAEUz](https://www.instagram.com/p/Dgacj0yAEUz/) · "A calorie tracker that understands South Asian food." · wrong: "They get one nice screen... Then the next screen looks like a different app".
- The home screen in three finished looks that differ in what leads, not only in colour: "Numbers First" (one huge "1,020 kcal" left, a three-part bar, a week chart with today coloured), "Night Fuel" (dark, rings lead), "Fresh" (light green, a week strip and a small ring lead). One is locked and becomes the system.
- Home, the locked look, top to bottom: photo, date and "Hi, Sara", "12 days" streak, bell · "Left to eat today 1,020 kcal", "Goal 2,000", a bar in three colours with protein, carbs and fat under it · "This week 2,920 / 14,000 kcal", "On plan", seven grey bars with today in orange · last meal row · tab bar with a separate orange camera button.
- Logging by photo: the camera names each dish on the picture with how sure it is ("Chicken karahi 96%", "Roti 91%"), and a sheet gives the total, "Fits today", a stepper per dish and "Add something we missed" before "Add to lunch". The guess can be corrected before it is saved.
- The brief is one line, who it is for, and three things that must be true ("Log a meal in under 3 seconds", "Get desi portions right", "Keep people logging past week two").
- Look: light grey ground, near-black pills, orange for the one action, about 24px cards. Not when: the certainty figure is invented; show it only if the system reports it. Admin reading: any scan or import (a receipt, a delivery note) shows what it read, how sure it is, and lets staff fix it before saving.

## Public pages {#zee-pages}

### Landing heroes: Zee three colours and one font {#ex-zee-three-colours}
[DgPxpd2A4lQ](https://www.instagram.com/reel/DgPxpd2A4lQ/) · "Every page I design starts as a wireframe. Then, three colors and one font." · the loud one goes "only where you should look".
- Order on screen: a grey wireframe with the words in place, then main, second and loud colour, then the font swapped last. The layout never moves.
- He gives the shares as 60, 30 and 10; treat them as a feel, since no design system states them. What holds is the last part: the loud colour sits on the call to action and one or two marks, and nowhere else.
- The hero stays plain so the colour can work: a short nav with one filled button at the right, a two or three line headline in very large type, one line under it, the filled button beside a text link, and one large object from the trade (a cup mid-splash, a stack of glass sheets, a smiling patient, the building itself). Small facts sit at the edges, and one or two words of the headline may take the loud colour.
- Six worked sets, each drawn from the trade:

| Trade | Main, second, loud | Font | The loud one marks |
|---|---|---|---|
| Coffee | oxblood `#5A010E`, oat `#F2E6D4`, sun `#F5C542` | Fraunces | the button, the cup, a round stamp |
| Software | midnight `#0A0E17`, frost `#DCE3EE`, mint `#45F0AE` | Geist | "where you click" |
| Dentist | ice `#B8D5E6`, navy `#0F1E3C`, coral `#E8544A` | Newsreader | "where you book" |
| Architect | limestone `#E8E5DE`, graphite `#1B1B1A`, Klein blue `#1F3BFF` | Manrope, thin | "used twice" |
| Conference | cobalt `#2B45E0`, tile white `#F5F3EC`, tram yellow `#FFD23C` | Unbounded | the ticket button, two words, the tram |
| Vet app | butter `#FFEEBD`, night plum `#211634`, violet `#7556FF` | Bricolage Grotesque | the button, one word |

- Look: light or dark by trade; the photo is recoloured to the set (a yellow cup, a red shirt). Not when: a brand has its colours; and check the button label's contrast, since coral, sun and mint need dark text. The sets show the method: copied as they are, they become the next template. Admin reading: none; a public page (`taste` owns it).

### Landing sections in motion: Zee motion pack {#ex-zee-motion-pack}
[DehXP1FgIzI](https://www.instagram.com/p/DehXP1FgIzI/) · "12 animations for every section, hero to checkout." (his cover line) · wrong: a features section that is "a list", reviews in "a boring grid". `taste` and `ui-motion` decide whether any of it moves and how fast; this is a list to pick one from.

| Section | What moves, in place of what | Take it? |
|---|---|---|
| Product tour | a cursor clicks through the real screens by itself, in place of a screen recording | yes, with real screens |
| How it works | a line draws from step to step as they scroll in, in place of three still boxes | yes |
| Results | a line dragged across before and after, in place of two pictures | yes, a true pair only |
| Pricing | the figures roll when Monthly turns to Yearly, in place of a jump | yes |
| Last button | the button turns into its own answer ("You're in! Check your inbox for your login."), in place of a new page | yes |
| Features | tiles of different sizes settle into a grid, each showing its feature working | yes, once, not on every scroll |
| Us and them | rows of ticks and crosses fill in turn | only claims you can prove about a rival |
| Reviews | cards deal themselves from a stack | with a way to stop it and read; real reviews only |
| Hero | the headline arrives word by word | rarely: it delays the first thing people came to read |
| Hero | one word of the headline keeps changing | no: the reader waits for a promise that moves |
| Order notices, live visitor count | they drop in over the page | no: his are sample data, and invented proof misleads |
| Figures | they count up on scroll | no when nobody measured them ("+38%", "12k+ reviews") |

- Look: one orange on white or black. Not when: more than one or two of these share a page. Admin reading: none, since staff see the page every day and motion that explains once becomes a wait.

## Components {#zee-components}

His avatar and button posts were checked against design systems and corrected on the way in, so the rules live in component-rules.md: twelve avatar patterns ([DgNVR5kABk3](https://www.instagram.com/p/DgNVR5kABk3/)) and sixteen button states ([DgGHoylAJgr](https://www.instagram.com/reel/DgGHoylAJgr/)). His order for a whole app is in greenfield-minimum-system.md § A whole app: the order.
