# Avatars, button states and form fields {#component-rules}

Small parts a first build gets half right. Each rule was opened at its source on 27/12/2026; "Zee" marks a designer's pick (@zeeuiux) that no design system states, so treat it as a default you may change. Where an example block shows it another way (a submit greyed until a box is ticked, say), this file wins. `../app-kit/references/app-screens.md` keeps the sizes (§ 7.7 media, § 8 forms, § 8.3 buttons).

## Avatars {#avatars}

The goal is that people recognise who it is with the picture missing, small or in grey.

- **Fallback, in order: photo, initials, a person icon.** A photo that loads slowly falls back too, not only one that fails (Shopify). Two characters at most, and the same person keeps the same colour everywhere.
- **Circle for a person, square for a team or company** where the two appear together (Fluent), and the name still says it.
- **Name beside it in lists and chats, below it for teams and profiles** (Zee); in tables and cards it sits beside the name too (Shopify). When the name is printed beside it, the picture's alt text is empty, since a screen reader would say the name twice; alone, the alt text is the name (Shopify).
- **Status is a shape as well as a colour**: filled green for online, a hollow grey ring for away (Zee), and the word beside it where there is room, because the mark is hard to see at 32px and below (Fluent). The dot is about a quarter of the avatar with a ring in the background colour (Zee).
- **Selected is a ring plus a tick, never the ring's colour alone** (WCAG 1.4.1 for the rule, Zee for the look).
- **One meaning per ring in a product.** Zee uses a coloured ring for something new and an arc for how complete a profile is; Fluent uses a ring for a person active right now. Pick one and keep it.
- **A badge on the edge says what a tap does** (camera to change the photo, plus to follow, pencil to edit), about 30% of the avatar (Zee). The badge alone is too small to press, so the whole avatar is the target.
- **Counts**: a loud colour for what is urgent, a quiet one for the rest; past 99 show "99+" (Zee; a common habit, not a sourced rule).
- **A stack is for when space is short.** Show four faces, then "+N" with the real number (GitHub Primer caps a stack at four, Fluent puts the overflow in the fifth place), overlapped by about a third with a ring in the background colour (Zee). Where all of them fit side by side, show them side by side. Pressing "+N" opens the list of names, on touch as well as hover.
- **A stack people can join** ends in a "+" the size of the avatars (Zee).

Not when: the row is about a thing, not a person (an order, an invoice), where an avatar per row is decoration.

## Button states {#button-states}

Build the states this button's job can reach, and say in the plan which you left out.

| State | What to build |
|---|---|
| Default, hover, pressed | It looks pressable at rest; hover and press change it without moving its neighbours |
| Focus | A visible ring for the keyboard (WCAG 2.4.7); 2px with 3:1 contrast against the unfocused state meets the stricter 2.4.13 too |
| Loading | The press shows at once and a second press is refused; past about a second a spinner joins the label, which stays readable, and the width holds. Stop the second press in code and again on the server, since styling or `aria-disabled` alone stops nothing. The press keeps focus |
| Success | The button may say it ("Paid" with a tick) for a moment; the lasting proof is on the page (a receipt, the new row) |
| Error | The reason goes beside the field, with what was typed kept (GOV.UK). With no field at fault (a declined card, a dead connection), a message by the button says what happened, what is safe and what to press next (redesign-recipe.md § The seven steps, step 4). The button returns to its verb so it can be pressed again; Zee's red "Card declined" on the button itself hides the way forward |
| Disabled | A form's submit stays enabled (Adrian Roselli; GOV.UK and Primer advise against disabled buttons in general), and pressing it early names what is missing (house rule). Where a control truly cannot work (an outage, no permission), keep it readable and say why beside it |
| Toggle, "Follow" to "Following" | Change the word and leave out `aria-pressed`, or keep the word and set `aria-pressed`; doing both makes a screen reader say the opposite (W3C) |
| Opens a menu | `aria-expanded`, and an arrow that turns while it is open |
| Current page | Marked by more than colour, with `aria-current` |
| Dragged | Lifts under the pointer, with a gap or outline where it will land, and a way to move it without dragging |
| Progress | "Uploading 63%" in the button only when the figure is real; a bar with a cancel beside it once it runs past a few seconds |
| Cooldown | "Resend in 0:29", so people see when, with another way in beside it |
| Confirm, hold | For what cannot be undone: a dialog whose buttons name both outcomes ("Delete file", "Keep file") with no default Yes (NN/g). Offer undo instead wherever the act can be undone. A hold-to-confirm needs a keyboard way to do the same thing, and no source shows it is easier |

Not when: a plain link that goes somewhere. It is a link, not a button, and takes none of this.

## Form fields {#form-fields}

- **One "Full name" field, long enough for a long name, and never a required surname.** W3C names Malaysia: many people there have a given name only, and a required family name fills with "." just to get past it. "Isa bin Osman" is one name, and Chinese names put the family name first. Ask for parts only when a document needs them, and ask "What should we call you?" when you need a greeting. Spaces, hyphens, apostrophes and one-letter names all pass, and so do "@" and "/" (as in A/L and A/P; house rule for Malaysian names).
- **Leave the title out** (Mr, Encik, Puan) unless the service needs it (GOV.UK).
- **One phone field**, wide enough for a country code, that takes spaces, dashes and brackets as typed. Clean it when saving, not under the person's fingers (GOV.UK advises against input masks).
- **Width hints at the answer** when the length is known: a postcode box is postcode-sized (GOV.UK). A name or an address has no known length, so it stays wide.
- **Say which fields are required.** Mark every required one: NN/g advises against a line at the top saying all are, since people skip it. The word "optional" on the others is a help, not a replacement. Better, drop the optional ones.
- **A list by its length**: about five options or fewer are radio buttons, so all show at once; past about ten, a field people type into to filter (Baymard, which calls the numbers a guide).
- **Nothing is chosen for them on a question**: a preset answer gets sent by people who never read it (GOV.UK), and consent, money and legal answers must be the person's own act. A setting may start on its usual value. Zee's "preselect what 80% pick" fits settings only.

Not when: a sign-in, a search box or a filter bar, which need no required marks, or a legal form whose field order and wording are fixed by the body that issues it.

## Sources {#component-sources}

Opened 27/12/2026: [Shopify avatar](https://shopify.dev/docs/api/app-home/latest/web-components/media-and-visuals/avatar) · [Fluent avatar](https://fluent2.microsoft.design/components/web/react/core/avatar/usage) and [avatar group](https://fluent2.microsoft.design/components/web/react/core/avatargroup/usage) · [Primer avatar stack](https://primer.style/product/components/avatar-stack/) and [button](https://primer.style/components/button/react/overview) · [WCAG use of color](https://www.w3.org/WAI/WCAG21/Understanding/use-of-color.html) · [W3C button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/button/) · [W3C personal names](https://www.w3.org/International/questions/qa-personal-names) · GOV.UK [button](https://design-system.service.gov.uk/components/button/), [error message](https://design-system.service.gov.uk/components/error-message/), [select](https://design-system.service.gov.uk/components/select/), [radios](https://design-system.service.gov.uk/components/radios/), [names](https://design-system.service.gov.uk/patterns/names/), [phone numbers](https://design-system.service.gov.uk/patterns/phone-numbers/), [text input](https://design-system.service.gov.uk/components/text-input/) · NN/g [required fields](https://www.nngroup.com/articles/required-fields/), [confirmation dialogs](https://www.nngroup.com/articles/confirmation-dialog/) · [Baymard drop-downs](https://baymard.com/research-articles/drop-down-usability) · [Roselli on disabled controls](https://adrianroselli.com/2024/02/dont-disable-form-controls.html). Zee's posts: [avatars](https://www.instagram.com/p/DgNVR5kABk3/), [button states](https://www.instagram.com/reel/DgGHoylAJgr/).
