# Designing for people who scan

Read this when a brief lists everything a user needs to know, or when a screen is complete and still gets reported as confusing. People do not read interfaces; they scan for the one thing they came for and act.

## How people actually look at a screen

Two eye-tracking patterns matter here. The **F-pattern** (first lines and the left edge) is what people fall back to on a wall of undifferentiated text, and it is the least effective, because everything below the first paragraph is skipped. The **layer-cake** pattern (headings and subheadings, dipping into a chunk only when its heading earns it) is the most effective short of reading everything. Design for the layer-cake: chunk content under headings that say what the chunk contains, front-load the label with the word the user is looking for, and make links and buttons describe their destination rather than "click here" or "more".

## Hierarchy

- One bold figure or action per screen, the thing the user does in the first two seconds. Everything else earns its pixels after that.
- Rare actions go behind a menu; frequent ones stay visible. Completeness on the surface is clutter.
- A column that is all zeros, a relation nobody follows, an explainer sentence above a table: fold, hide or delete rather than style.
- A populated interface needs the same question: figures with nowhere to go answer "what is true", never "what do I do", so give each a way to act. With no honest next step, state its meaning rather than invent a destination.

## Words

For each sentence or label on the screen, ask in turn:

1. **Does anything on screen already say it?** A heading restated in the intro, a helper line repeating its field label, a banner the page's status chip already shows: cut it.
2. **Can structure say it instead?** Three sentences describing a sequence become three numbered steps; "Your payout of RM 120 is due on 5 Dec" becomes a figure under a "Next payout" label. Grouping and order are free to read; sentences are not.
3. **Would the reader act differently without it?** If yes (a deadline, a fee, a limit, who sees it, an action that cannot be undone), it stays, in the reader's words, beside the control it governs.
4. **Is it in the reader's vocabulary?** Internal names (a status code, a setting key, a module name) cost a reader a lookup; the word they would say aloud costs nothing.

Legal, consent, tax and policy wording is the owner's text: restructure where it sits and keep its words as written; ask the owner before shortening it. A short screen can still hold its only consequence line: "This screen shows your payouts" goes, "Held until the e-invoice is validated, and cannot be changed after you submit" stays, beside Submit.

- Buttons: verb plus outcome ("Send invoice", not "Submit").
- Errors: what happened, why, what to do next, with any apology beside those three.
- Empty states: what this is, what appears here once it exists, the action that makes it exist.
- Defaults over choices. A form that pre-fills the common answer asks one question fewer.

Check the result by opening each changed screen's capture and writing one line as a stranger would: what the screen is for and what the main button does. If that line needs a fact the screen no longer carries, put the fact back.

## Icons

- Only home, search and print are close to universal. Every other icon carries a visible label.
- Five-second rule: if it takes more than five seconds to think of an icon for a concept, an icon will not communicate it. Use the word.
- Labels sit beside the icon, visible without hovering.
- An emoji is not an icon: it renders differently on every platform and cannot be themed or sized by token. Structural icons come from one vector family at token sizes.

## Progressive disclosure

Show the common case first and reveal the rest on request. It works only when the split matches how users prioritise, so test the grouping rather than assume it. It can also oversimplify: hiding a capability behind "advanced" makes it invisible to the person who needed it. An accordion or "show more" header has to say what is inside it; "More settings" tells nobody whether to open it.

## Lazy-loading is design

Deferring a component or list buys a faster first paint by hiding discoverability, so what you defer decides what users find. Defer what they hunt for (a heavy picker, a map, page two); keep resident what tells them what the screen is and what to do. The trade lands hardest on phones, where below-the-fold content on a slow connection may never appear. Defer only where weight exists, since splitting small content costs a round trip. Deferred content still needs a loading state and a placeholder at its final size so the layout does not shift.

## Scanning checklist

The sections above are the checklist. Run it on the headings first, since a scanner decides there whether a chunk is worth reading at all.

## Gap-list briefs

"Can't find property, tenant, grouped meaning, ungroup route, relations" reads as items to cover, so each gap gets its own element; each is defensible, and together they bury the one figure the reader came for. Apply hierarchy to the list; a reader in a hurry is the audience, not completeness. Measured 2026-09-05: `references/design-incidents.md` § A gap-list brief produces a crowded page.

## Sources

- Scanning patterns: https://www.nngroup.com/articles/text-scanning-patterns-eyetracking/
- Icon labels and the five-second rule: https://www.nngroup.com/articles/icon-usability/
- Progressive disclosure and its risks: https://www.nngroup.com/articles/progressive-disclosure/ and https://www.interaction-design.org/literature/topics/progressive-disclosure
- No emoji as structural icons, one icon family at token sizes: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/.claude/skills/ui-ux-pro-max/references/pro-rules.md
