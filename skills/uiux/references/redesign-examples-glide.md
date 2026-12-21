# Redesign examples: The Glide Studio (@theglidestudio) {#glide-examples}

Phone screens where something moves wrong or says nothing, most with three numbered fixes, from The Glide Studio's reels and carousels. All 60 are invented demo screens (concepts), picked as one per problem from 299 posts listed (of 329 on the profile); 60 fetched, 0 failed. The "Not when" and "Admin" lines are inferred. A timing is what their frame shows: where it differs from `emil-animate`'s values or `emil-remove-animations`' frequency rule, those win: so does the rule of no loading graphic under 1 s over their 0.1 s bar or skeleton, and the app's own toast default over their seconds unless its toasts vanish unread. `verification-checklist.md`'s wait rule (spinner or skeleton under 10 s, a progress bar beyond) wins over their percent card and their "a spinner is not a loading state". Find a block with `grep -n -A8 '^### Glide Upload' redesign-examples-glide.md`.

## Waiting and progress {#gl-wait}

### Glide Upload card: eleven seconds, no sign {#ex-gl-upload-wait}
[Dgzhn58J4ug](https://www.instagram.com/reel/Dgzhn58J4ug/) · "Eleven seconds with no sign feels like a frozen app."
- Start a bar at 0.1 s under the file row, "Started at 0.1 s".
- Show "3.4 of 4.8 MB" left and "4 s left" right.
- Hold a tick for 1 s at the end: "Uploaded 4.8 MB".
- Not when: a press that ends in a blink. Admin: the same bar on a bulk import.

### Glide Trips page: two seconds of blank {#ex-gl-trips-blank}
[DgxFFCnNcY1](https://www.instagram.com/reel/DgxFFCnNcY1/) · "Two seconds of blank screen feels like the app is broken."
- Draw the layout first in 0.1 s: header, grey title and rows.
- Fill section by section: header, title, then rows.
- Load the big image last: grey at 1.1 s, shown by 1.6 s.
- Not when: a screen whose first view is the photo. Admin: grey rows on a back-office table.

### Glide Page load: a spinner says nothing {#ex-gl-spinner}
[DgHwUTPscuc](https://www.instagram.com/reel/DgHwUTPscuc/) · "A spinner is not a loading state."
- Replace the ring with the page's shape: grey nav, title, image and text blocks.
- Fill in place: the title, the photo, then the paragraph and button.
- Move a small blue dot down the left edge as blocks fill.
- Not when: a button press on a page already shown. Admin: the same grey shape on a dashboard.

### Glide Upload progress bar: runs fast, then stalls {#ex-gl-progress-lying}
[Df2ckCqhMxp](https://www.instagram.com/reel/Df2ckCqhMxp/) · "This progress bar is lying to you."
- Name the steps: three segments, Upload, Check, Done, "Step 1 of 3".
- Fill each segment as its step ends.
- Same 2.3 s total; at 0.6 s it reads 35%, where one bar reads 99%.
- Not when: one quick request with no real steps. Admin: a bulk import, one segment per stage.

### Glide Feed loading: broken or just slow {#ex-gl-loading-broken}
[Df87DEBh5Tj](https://www.instagram.com/reel/Df87DEBh5Tj/) · "Loading, or broken? Nobody knows."
- Show the page's shape at once: grey header, tabs and blocks.
- Show progress: a "Loading stories" card on the feed, 5% rising to 99%.
- After five seconds, say what is happening: "Still loading your feed."
- Not when: a wait too short to read a card. Admin: the same percent card on a long report.

### Glide Checkout: six seconds of spinner {#ex-gl-checkout-spinner-wait}
[Dg1-SU3pGV4](https://www.instagram.com/reel/Dg1-SU3pGV4/) · "Six seconds. One button. Still spinning."
- Answer in 0.1 s: the button reads "Paying..." right after the press.
- Show steps: "Card checked" 0.4 s, "Payment approved" 0.8 s, "Receipt ready" 1.2 s.
- End on a tick: steps fade, and the button turns blue with "Paid".
- Not when: a failed payment, where a tick shows success early. Admin: a bulk import's step checklist.

### Glide Today feed: silent when signal drops {#ex-gl-offline-silent}
[Dgcukwvhg2u](https://www.instagram.com/reel/Dgcukwvhg2u/) · "The signal dropped and the app said nothing."
- Say it plainly: a "You are offline" pill over the feed.
- Keep what you have: loaded cards stay under the pill.
- Return by itself: "Light after rain" enters at the top when signal returns.
- Not when: a payment or form page, where stale content misleads. Admin: the same pill over an admin report.

### Glide Feed pull: refresh gives no sign {#ex-gl-feed-pull-silent}
[DgDE8_5hBOe](https://www.instagram.com/reel/DgDE8_5hBOe/) · "You pulled. Did anything happen?"
- Spinner at the top of the list as soon as the pull starts.
- Label beside the title: "UPDATED JUST NOW" once the refresh lands.
- New items slide in at the top with a "NEW" tag.
- Not when: a list with no server data to fetch. Admin: a table's refresh shows a spinner, then "Updated just now".

## Done, failed and undo {#gl-done}

### Glide Book table button: no sign it worked {#ex-gl-done-state}
[Dgt_kVoAJqn](https://www.instagram.com/p/Dgt_kVoAJqn/) (carousel) · "How should a screen say done?"
- Draw a tick in the pressed button.
- Turn the button into the result: "Booked", "Thu 10 Dec · 19:30 · Table for 2".
- Add one line under the greyed button: "Booked for Thu 10 Dec at 19:30."
- Not when: a save that can still fail after the tap. Admin: the same line under a Save button.

### Glide Pay now: unsure it worked {#ex-gl-payment-doubt}
[DgkdTpbu-AU](https://www.instagram.com/reel/DgkdTpbu-AU/) · "You pay, and the screen goes quiet."
- Say it is processing: the button reads "Processing...".
- Confirm in one clear tick: a blue tick in a ring, "Payment confirmed" under it.
- Show the proof: a receipt with card ending 4242, order and paid time.
- Not when: a payment still pending review. Admin: the same receipt when an admin marks an invoice paid.

### Glide Copy link button: no answer after tap {#ex-gl-copy-answer}
[DgAt_BZovp6](https://www.instagram.com/reel/DgAt_BZovp6/) · "You tapped copy. Did it work?"
- The button changes in place: "Copy link" becomes a check and "Copied".
- A small black "Link copied" message appears under the card.
- It leaves by itself: a thin line under it runs out.
- Not when: a copy that can fail, where "Copied" is false. Admin: the same Copied state on an API key copy button.

### Glide Add button: where did it go {#ex-gl-add-travel}
[DgpGKYfs2cZ](https://www.instagram.com/reel/DgpGKYfs2cZ/) · "You tapped Add. Where did it go?"
- Let it travel: the item leaves its tile and arcs to the bag icon.
- Tick the count: the bag badge goes from 2 to 3 in blue.
- Keep the page still: the tapped tile stays, marked "STILL HERE".
- Not when: a filtered list where the item leaves the view on add. Admin: the same count tick on an order's lines.

### Glide Error message: says nothing useful {#ex-gl-error-message}
[Dg1t8cLAPWp](https://www.instagram.com/p/Dg1t8cLAPWp/) (carousel) · "Something went wrong."
- Say what failed, in plain words, in a bar: "Your message was not sent."
- Point at the field: "This email needs an ending, like .com." under Email.
- Give the next step as one button that does the fix, "Use sam@gmail.com".
- Keep their work: the typed message stays, marked "STILL HERE".
- Not when: no step the user can take, like an outage. Admin: the same bar and kept draft on a refused save.

### Glide Save toast: gone before it is read {#ex-gl-toast-read-time}
[DgQGz80BiTQ](https://www.instagram.com/reel/DgQGz80BiTQ/) · "Gone already?"
- A one-word "Saved" holds 1.6 s, an eight-word line 4.0 s, not the 0.2 s wrong version (the closing frame holds "Saved" 2.0 s).
- A longer toast gets its read time plus a beat ("READ TIME", "+ A BEAT").
- Say where it went: "Find it in Notes."
- Not when: an error toast that needs a fix; keep it until dismissed. Admin: a bulk-export toast keeps the same word-based stay.

### Glide Notes swipe: delete with no way back {#ex-gl-notes-swipe-undo}
[DgCWHUKhXst](https://www.instagram.com/reel/DgCWHUKhXst/) · "One swipe. Gone for good. People slip."
- Swipe left reveals Delete, and the row leaves on release.
- A dark "Note deleted" toast with a blue "Undo" button.
- Only big deletes ask: a folder dialog says "Every note inside goes too."
- Not when: a row that already swipes for another action. Admin: a bulk delete asks to confirm with the record count.

### Glide Inbox swipe: archived row lost {#ex-gl-swipe-archive-undo}
[DgnSTMzpQLu](https://www.instagram.com/reel/DgnSTMzpQLu/) · "Swipe left, row lost. One tap should bring it back."
- Slide the row out to reveal ARCHIVE, then close the gap in the list.
- Show a dark bar reading "Archived" with an Undo button.
- Undo puts the row back in its slot (Mum returns third, with its 8:50 time).
- Not when: an action that cannot be reversed; keep a confirm there. Admin: same archive bar on list rows.

### Glide Row delete: the list snaps and jumps {#ex-gl-row-delete-snap}
[DgPWL12I4eM](https://www.instagram.com/reel/DgPWL12I4eM/) · "You delete one row, and the whole list snaps."
- Fade the deleted row out, leaving a gap.
- Slide the rows below up into the gap instead of teleporting them.
- Offer undo in a bar reading "Task deleted" with "Undo".
- Not when: a bulk delete of many rows, where a slide per row runs too long. Admin: a deleted table row fades, rows slide up, an Undo bar appears.

### Glide Settings toggle: flips with no explanation {#ex-gl-toggle-flip-unexplained}
[DgKdO_GB2m5](https://www.instagram.com/reel/DgKdO_GB2m5/) · "Your toggle flips. Nothing explains why."
- Slide the thumb first, with a dashed guide showing its path.
- Then colour follows: the track fills blue and "Off" fades.
- Then the word: "On" appears once the track is blue.
- Inferred: a toggle people flip often moves in one step, not three.
- Not when: a long list of toggles, where three steps stack up. Admin: one step per toggle, the word changing with the colour.

### Glide Continue button: greyed out, no reason {#ex-gl-disabled-button-reason}
[DgVhWv5BRD5](https://www.instagram.com/reel/DgVhWv5BRD5/) · "This button is greyed out. Why?"
- Say what is missing under it: "Agree to the terms to continue."
- Outline the empty terms checkbox in blue.
- Turn the button solid blue once the box is ticked.
- Not when: a button busy saving, where a spinner belongs. Admin: a staff form's Save names the empty required field.

### Glide Primary button: looks flat, not pressable {#ex-gl-button-pressable}
[DgdPLijNzCj](https://www.instagram.com/reel/DgdPLijNzCj/) · "What makes a button look pressable?"
- Solid blue fill with a white label, not a dark outline.
- A darker lower edge, so it reads as a raised key.
- A light circle marks the touch, so the press reads back.
- Not when: a disabled state, which stays flat and grey. Admin: a Save button on admin forms uses the same blue and edge.

## Keeping the place: back, search, filters {#gl-place}

### Glide Product card to page: a hard cut loses place {#ex-gl-card-to-page}
[DfwhC1riuuO](https://www.instagram.com/reel/DfwhC1riuuO/) · "You tap a card. Where did the page go?"
- The tapped card's image becomes the page hero, moving up from its grid tile.
- Back runs that move in reverse, landing on the tapped card.
- The menu grows from its "=" button and dims the page behind.
- Not when: a page opened from a push or deep link, with no card. Admin: a table row opens its panel from that row.

### Glide Photo close: the gallery forgets its place {#ex-gl-photo-close-place}
[DgzyHF1BWeN](https://www.instagram.com/reel/DgzyHF1BWeN/) · "You close a photo and the gallery forgets where you were."
- Open: the photo grows from its grid thumbnail to full screen.
- Close: it shrinks back into that thumbnail.
- The grid keeps its month and scroll place, tagged "KEPT".
- Not when: a photo opened from a share link. Admin: a record closes back to its row, scroll kept.

### Glide Menu to product: a fade hides the join {#ex-gl-fade-hides-join}
[DgQXBqUCmSB](https://www.instagram.com/reel/DgQXBqUCmSB/) · "A fade is not a transition. It only hides the join."
- Let the Flat white icon travel from its Menu row to the top of the product page.
- Replace the cross-fade with the travel, since the cross-fade leaves the "muddy middle" where both pages half show.
- Compare FADE and TRAVEL side by side; keep TRAVEL.
- Not when: no shared object, such as sign-in to home. Admin: a tile's icon moves into its report header.

### Glide Search back: the query is wiped {#ex-gl-search-back-wipes}
[Dg2nIGWxbZS](https://www.instagram.com/reel/Dg2nIGWxbZS/) · "One tap back wipes the whole search."
- Back from results returns to Search with "blue shoes" still in the field and a check mark.
- Results return at the same scroll place, "Road Racer" still outlined.
- Keep the "7 RESULTS" count visible under the field.
- Not when: a search the user cleared on purpose. Admin: an admin search keeps its query and filters.

### Glide Back gate: one swipe quits the app {#ex-gl-back-quits-app}
[DgnKPYWM7FB](https://www.instagram.com/reel/DgnKPYWM7FB/) · "One swipe back and the whole app is gone."
- Back goes one step: Day 2, then Lisbon, then Trips, shown as the breadcrumb at the top.
- Ask before leaving: at the top level, "Leave Wander?" with "Later".
- Keep the place: QUIT lands on the icon grid, KEPT reopens the Lisbon list.
- Not when: the first screen or sign-in. Admin: back on a nested admin page goes up one level.

### Glide Filter chips: a new filter erases the old {#ex-gl-filter-erases-first}
[Dgc-ytUBPGx](https://www.instagram.com/reel/Dgc-ytUBPGx/) · "Your next filter should not erase your first."
- Keep earlier choices: Black stays selected when Size M is added.
- Show what is active: an "ACTIVE" chip row with "Clear all".
- Remove one: the "x" on Size M drops only that chip; results widen to 8.
- Not when: a single-choice control, like sort order. Admin: a report's filter chips.

### Glide Empty search: no next step {#ex-gl-search-dead-end}
[DgCwWeUAzjN](https://www.instagram.com/reel/DgCwWeUAzjN/) · "You searched. It says nothing."
- Say what was searched: 'No results for "hedphones"'.
- Offer a next step: "TRY INSTEAD" chips: headphones, earbuds, wireless headphones.
- Show something anyway: "POPULAR RIGHT NOW" cards for Headphones, Earbuds, Speaker.
- Not when: a server error, where suggested terms mislead. Admin: an empty search shows nearby filters and recent items.

### Glide Header on scroll up: the menu hides {#ex-gl-header-hides-scroll}
[Dg2GgtUh2II](https://www.instagram.com/reel/Dg2GgtUh2II/) · "You scroll up. The menu's gone."
- Scrolling up brings the header back at once, tagged "SCROLLING UP".
- Same speed in and out: "OUT 0.3 S" and "IN 0.3 S".
- At the top of the page the header stays pinned, tagged "PINNED AT THE TOP".
- Not when: a full-screen photo or video. Admin: a long table's sticky header and filters return on scroll up.

### Glide Bottom tab bar: it jumps under the thumb {#ex-gl-tab-bar-jumps}
[Dg0KnMBh3Yg](https://www.instagram.com/reel/Dg0KnMBh3Yg/) · "You tap Home. Where did the tab go?"
- The bar stays fixed at the bottom while the list scrolls, marked "FIXED".
- The blue marker slides between tabs, not jumps.
- Tapping the current tab again ("TAP AGAIN") scrolls to top.
- Not when: a checkout with its own bottom button. Admin: a side nav stays fixed; its marker slides between sections.

### Glide Product image: the page jumps on load {#ex-gl-image-page-jump}
[DgFDp4wq-0E](https://www.instagram.com/reel/DgFDp4wq-0E/) · "Nothing held a place for the picture."
- Draw the empty box first: a grey placeholder the picture's size.
- Let the image fade into that box so rows below stay still.
- Compare the frames "Text jumped" and "Text stayed" for the same load.
- Not when: a thumbnail inside a fixed-height row, where nothing shifts. Admin: product photos in order-line tables.

## Forms and keyboard {#gl-forms}

### Glide Sign-up form: errors shout at once {#ex-gl-form-shouting}
[DgR7IG5Roij](https://www.instagram.com/reel/DgR7IG5Roij/) · "You hit send. Why is the whole form shouting at you?"
- Say it by the field: a red line under each empty field, not a "7 errors" banner.
- Wait until they finish: check each field on leave, then focus the next.
- Keep what they typed: "Your answers are kept" above the form.
- Not when: a one-field form. Admin: the same by-the-field checks on an admin user form.

### Glide Sign-up error: shouts without the fix {#ex-gl-error-shouts}
[DgLGNkxTaXJ](https://www.instagram.com/reel/DgLGNkxTaXJ/) · "Why does this form shout at me?"
- Replace the flashing red "ERROR!" and red borders with a neutral "Invalid input." line.
- Put that line under the failing field, above the button, not in a banner.
- Swap it for "Add an @ sign." tagged FIX; the old line is struck through, tagged FAULT.
- Not when: the user is still typing. Admin: same placement on admin forms.

### Glide Date field: question vanishes once typed {#ex-gl-date-label-vanishes}
[Dg0SwONBTbC](https://www.instagram.com/reel/Dg0SwONBTbC/) · "You typed and forgot what the field wanted."
- Float "Launch date" above the value "03/04/2027" so it stays put.
- Light the active field: blue outline and blue label on that field only.
- Put "DAY / MONTH / YEAR" under the field as a hint, not a placeholder that vanishes.
- Not when: a lone search box. Admin: same labels and hints on admin date inputs.

### Glide Password field: rejected, reason hidden {#ex-gl-password-rules}
[DgxuMXBPJL7](https://www.instagram.com/reel/DgxuMXBPJL7/) · "Your password was rejected, and nobody said why."
- Show the rules under the field before submit: 8 characters, one number, one capital letter, each with a 0/8 counter.
- Tick each rule as it passes (blue check, counter at 5/8).
- After a rejection keep the typed text; the wrong version empties it.
- Not when: a login form. Admin: same rules on password-set forms.

### Glide Phone sign-up: page zooms on tap {#ex-gl-phone-page-zooms}
[Dgw0mjPNBQB](https://www.instagram.com/reel/Dgw0mjPNBQB/) · "You tap one field. The whole page zooms."
- Set field text to 16 px so the phone stops zooming (ZOOM 145% or 160% becomes 100%).
- Keep the layout still while typing; no field or label moves.
- Keep "Create account" above the keyboard, in view while the keys are up.
- Not when: a page with no text input. Admin: none.

### Glide Birth-year picker: takes thirty-two flicks {#ex-gl-birth-year-flicks}
[DgklgPaB24q](https://www.instagram.com/reel/DgklgPaB24q/) · "Picking your birth year should take a second. It takes thirty-two flicks."
- Open on a likely year (1994), not the 2020 the wrong version showed.
- Add decade chips ('50s to '20s); '90s jumps the wheel to 1990.
- Add a text box: typing 1994 moves the wheel (3 flicks become 0).
- Not when: two or three options. Admin: same typed year on admin date fields.

### Glide Card number: says invalid, not why {#ex-gl-card-number-invalid}
[DgZhRi3hcAe](https://www.instagram.com/reel/DgZhRi3hcAe/) · "You type your card. It says invalid."
- Space digits as typed, in groups of four: 4921 0736 5518 2049.
- Accept pasted spaces, so a pasted spaced number stays as typed.
- Say what is wrong: "One digit is missing" with a dashed box, not "Invalid card number".
- Not when: a field where spaces are not allowed. Admin: same grouping on admin card fields.

### Glide Delivery address: label gone once typed {#ex-gl-address-label-gone}
[DgVAoC7yF_K](https://www.instagram.com/reel/DgVAoC7yF_K/) · "You start typing and the label disappears."
- Float "Street address" above the value once typing starts, so "12 H" keeps its label.
- Keep a hint: "e.g. 10115" under Postcode while it is empty.
- Mark the active field: blue outline and label on the focused field only.
- Not when: a single search box. Admin: same labels on admin address forms.

### Glide Checkout billing: address asked again {#ex-gl-checkout-asks-twice}
[DgFkugeIk5U](https://www.instagram.com/reel/DgFkugeIk5U/) · "You typed your address. Then it asked again."
- Remember what was typed: billing opens on "24 Harbour Lane", SAME AS SHIPPING ticked.
- Edit in place: tapping the address opens an outlined field to add "Flat 2".
- Show the steps: "STEP 2 OF 3" with a dot per step.
- Not when: billing differs from shipping. Admin: same prefill on repeat-address forms.

### Glide Delivery form: keyboard hides the field {#ex-gl-keyboard-hides-field}
[DgH4gKrulk9](https://www.instagram.com/reel/DgH4gKrulk9/) · "You can't see what you're typing."
- Lift the field: the form moves so the focused City field sits above the keyboard, outlined.
- Scroll the next field into view as focus moves down.
- Put the Continue button above the keys, between form and keyboard.
- Not when: a screen with no typed input. Admin: none, a laptop keyboard does not cover the page.

### Glide Order screen: bigger text gets ignored {#ex-gl-text-size-ignored}
[Dgfs5OfvYt0](https://www.instagram.com/reel/Dgfs5OfvYt0/) · "You made the text bigger. The app ignored you."
- Follow the Text Size slider (160%); rows grow with it.
- Let text wrap: the oat-milk line and the button label take two lines.
- Keep buttons easy to hit: minus and plus grow into taller boxes.
- Not when: a fixed-size icon-only control. Admin: the same Text Size slider in back-office settings.

## Gestures, touch and media {#gl-touch}

### Glide Video tap: a tap does nothing {#ex-gl-video-tap-pause}
[DgmxycTO6Xo](https://www.instagram.com/reel/DgmxycTO6Xo/) · "A video that you can't pause feels like a trap."
- A tap on the picture pauses, and a tap again plays.
- A pause icon in a ring flashes over the centre of the frame.
- A "PAUSED" pill sits top left, and the next video opens paused.
- Not when: a timed lesson that must keep running. Admin: an upload review preview uses the same tap and pill.

### Glide Video scrub: the bar ignores the thumb {#ex-gl-video-scrub-follow}
[DgaqmwIzlfF](https://www.instagram.com/reel/DgaqmwIzlfF/) · "You drag the bar and the video ignores you."
- The picture follows the thumb live while dragging.
- A time bubble such as "1:50" rides above the thumb.
- Seek as the thumb moves, so the time is right on release: the wrong version said "IT LANDS AT 1:31 · LATE".
- Not when: a live stream that cannot be seeked. Admin: an admin video review scrubs live the same way.

### Glide Photo gallery: no sign of where it ends {#ex-gl-gallery-end-signs}
[Dgk98Mtqt-g](https://www.instagram.com/reel/Dgk98Mtqt-g/) · "You swipe a gallery and have no idea where it ends."
- Show position: dots under the photo, current one blue (6 of 10 in the frames).
- Let the next photo peek at the right edge.
- Show the end: the last dot is lit and nothing peeks past it, a soft stop.
- Not when: one or two photos that all fit on screen. Admin: none.

### Glide Reorder list: unclear where the card lands {#ex-gl-drag-gap-first}
[DghoPklzSUx](https://www.instagram.com/reel/DghoPklzSUx/) · "You drag a card. Where will it land?"
- Open a gap first: rows below slide down to leave a dashed slot.
- Lift the card and let it follow the finger, with a shadow and slight tilt.
- Settle the card into the slot; the rows close up as a normal list.
- Not when: a list that cannot be reordered. Admin: same gap-first drag on admin reorder lists.

### Glide Photo pinch: zoom starts in wrong place {#ex-gl-pinch-zoom-drift}
[DgnCBc5o6fo](https://www.instagram.com/reel/DgnCBc5o6fo/) · "You pinch a photo and something is off."
- Glue the touched point: the spot under the fingers stays fixed, DRIFT 0 px (wrong version: 215 px).
- Keep it glued through the whole pinch, not just the start.
- Settle softly when the fingers lift; the zoom eases to rest.
- Not when: a fixed zoom level with no pinch. Admin: none.

### Glide Settings rows: taps land on the wrong row {#ex-gl-settings-wrong-row}
[DgMpUHRye6v](https://www.instagram.com/reel/DgMpUHRye6v/) · "Tapped the wrong thing again?"
- Make the whole row the target, not the small box at the right edge.
- Leave a gap between rows, one white card per row.
- On press, the row turns solid blue, then its box ticks.
- Not when: a dense table with many rows on one screen. Admin: back-office permission lists, same full-row target.

### Glide Booking button: sits out of thumb reach {#ex-gl-thumb-reach-cta}
[Df365uvyUNp](https://www.instagram.com/reel/Df365uvyUNp/) · "Your most important button is out of reach."
- Move "Book a seat ->" from the top bar to a bottom bar above the home indicator.
- Mark the easy zone: the button sits inside it, tagged "EASY ZONE".
- After the press it reads "Booked ✓" in the same bottom spot.
- Not when: a reading screen (article, receipt). Admin: none, desktop has no thumb zone.

## Menus, sheets, prompts and notices {#gl-overlays}

### Glide Menu origin: it opens from nowhere {#ex-gl-menu-from-nowhere}
[DgfcdFoPrIA](https://www.instagram.com/reel/DgfcdFoPrIA/) · "Why does this menu open from the corner?"
- Grow the menu from the "+" button, its corner on the button.
- The "+" becomes an "×" in the same corner, and closing shrinks back into it.
- Items stack: New album, Add photos, Make a collage, Share a link.
- Not when: a keyboard shortcut opens it, with no button. Admin: a row's "..." menu grows from that row.

### Glide Share sheet: no clear origin {#ex-gl-share-sheet-origin}
[Df_xU5bBezm](https://www.instagram.com/reel/Df_xU5bBezm/) · "A sheet appeared. From where?"
- Rise the sheet from the Share button that opened it.
- Dim the library behind the sheet while it is open.
- Leave the same way: it drops back into that button.
- Not when: a sheet from a system menu with no button to rise from. Admin: a bulk-actions sheet rises from the table's Actions button.

### Glide Newsletter popup: no clear exit {#ex-gl-popup-close-exits}
[DgAgJPJhj-K](https://www.instagram.com/reel/DgAgJPJhj-K/) · "How do you close this?"
- A visible X at the card's top right, not a faint cross.
- A tap outside closes it, and "No thanks" sits under Subscribe.
- A swipe down or the back gesture closes it too.
- Not when: a required consent step. Admin: a settings dialog keeps its X and puts "Cancel" beside the primary button.

### Glide Notification prompt: asks before any reason {#ex-gl-notify-ask-later}
[DgDlMjfhNhc](https://www.instagram.com/reel/DgDlMjfhNhc/) · "Allow notifications? You just arrived."
- Hold the system "Allow" prompt until after an order, not at launch.
- After "Order placed", show "Know when your order ships." first.
- A bottom card asks softly, with "Not now" beside "Turn on".
- Not when: an alerts-first app, like a two-factor code app. Admin: an approver's first pending item, not login.

### Glide Notice banner: arrives, then vanishes {#ex-gl-notice-settles}
[DguP6xIhvft](https://www.instagram.com/reel/DguP6xIhvft/) · "You got a ping. Where is it?"
- Slide the banner in from the top, then let it settle so the list moves up.
- Keep an "Unread" pill at the top and a dot on the messages tab until opened.
- The arrived item stays in the list, not gone.
- Not when: a call or alarm that must interrupt at once. Admin: a new-order alert keeps its pill until staff open the order.

### Glide Onboarding: seven screens before the app {#ex-gl-seven-intro-screens}
[DgFMZxMptyE](https://www.instagram.com/reel/DgFMZxMptyE/) · "Seven screens before the app."
- Teach inside the app: a "Tap + to add a task." bubble on the + button.
- One tip at a time: "Swipe left to finish.", then "Hold a task to move it.", each when reached.
- Let them skip: "Skip tips" and "Got it" on the tip card.
- Not when: a consent step that must finish first. Admin: the same bubble on add-record buttons.

## Figures, order and when to animate {#gl-figures}

### Glide Cart total: the number jumps unexplained {#ex-gl-cart-total-jumps}
[DgnamDvAi4n](https://www.instagram.com/reel/DgnamDvAi4n/) · "Watch this number. It jumps."
- Count through in-between values at a steady pace, not one jump ("NO IN-BETWEEN" marks the jump).
- Keep unchanged digits still; only the changing digit moves.
- Beside the total, a blue pill shows direction: "↑ +64" or "↓ -12".
- Not when: a value that changes many times a second. Admin: an order total steps to its new value once, with the direction shown, on an edit only.

### Glide Monthly chart: every line lands at once {#ex-gl-chart-lands-at-once}
[Df60OCBOfnE](https://www.instagram.com/reel/Df60OCBOfnE/) · "Nobody is going to read your chart. Not when it lands all at once."
- Draw "How it was" first, in grey, from a dot at its start.
- Then draw the blue "What changed" line from the same start, tabbed "02".
- Mark one point: a black "Here it turned" pill and dashed drop line at JUL.
- Not when: a reader must compare all six lines at once. Admin: monthly KPI reports.

### Glide Week grid: events arrive out of order {#ex-gl-week-grid-order}
[DgmZVXMB7cR](https://www.instagram.com/reel/DgmZVXMB7cR/) · "An empty week. Watch it fill up."
- Draw the empty grid first, with a dot under today's name (THU).
- Each event is a block as tall as its length, labelled "3 H" or "30 MIN".
- Fill the columns Monday first, left to right.
- Not when: a locale that starts the week on another day. Admin: a staff roster uses the same day columns and blocks.

### Glide Any animation: moves before four checks pass {#ex-gl-four-checks}
[Dg4Sv-8gFzE](https://www.instagram.com/p/Dg4Sv-8gFzE/) (carousel) · "Four checks before anything moves."
- Eye and thumb: a "Seen first" callout, then an arrow to "Thumb next".
- Tap: a "Tap" callout leads to "Run started" and a "Reply" callout.
- Time: the move is over at 0.7 s on a 0 to 1 s scale; animate only when all four are yes.
- Not when: a loading state, where the motion is the feedback. Admin: run the four checks on a row detail panel; daily rows usually fail them and stay still.

### Glide Animation: moves that only decorate {#ex-gl-explain-or-decorate}
[DgfTka2DgjP](https://www.instagram.com/p/DgfTka2DgjP/) (carousel) · "Is your animation explaining, or decorating?"
- Keep a count-up that shows growth (sign-ups 120 to 2,480).
- Keep a panel that slides out of the button you pressed (Filters).
- Keep ordered steps at 0 ms, 60 ms, 120 ms; cut the spinning logo and wobbling icons.
- Not when: a spinner, which shows work is running. Admin: sign-up counters keep the count-up.

### Glide Motion speed: wrong pace for each job {#ex-gl-three-speeds}
[DgYFn8eDvfe](https://www.instagram.com/p/DgYFn8eDvfe/) (carousel) · "Three speeds. Three jobs."
- Press: about a tenth of a second, Send to a ticked Sent.
- Reveal: under a second, a "Shared folders" card rises above its Open button.
- Page change: a glide that settles, as Settings slides to Alerts.
- Where these speeds and `emil-animate` differ, `emil-animate` wins.
- Not when: a keyboard-driven action, where motion adds wait. Admin: press answers on buttons only; filters used all day open with no glide, a rare modal may reveal.
