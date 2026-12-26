# Designing for people who scan

Read this when a brief lists everything a user needs to know, or when a screen is complete and still gets reported as confusing. People do not read interfaces; they scan for the one thing they came for and act.

## How people actually look at a screen

The **F-pattern** (first lines and the left edge) is what people fall back to on a wall of undifferentiated text, and it is the least effective, because everything below the first paragraph is skipped. The **layer-cake** pattern (headings and subheadings, dipping into a chunk only when its heading earns it) is the most effective short of reading everything. Design for the layer-cake: chunk content under headings that say what the chunk contains, front-load the label with the word the user is looking for, and make links and buttons describe their destination rather than "click here" or "more".

## Hierarchy

A screen is ranked when one bold figure or action, the thing the user does in the first two seconds, leads and everything else earns its pixels after it. Completeness on the surface is clutter: rare actions go behind a menu while frequent ones stay visible, and a column that is all zeros, a relation nobody follows or an explainer sentence above a table is better folded, hidden or deleted than styled.

A populated interface needs the same question. A figure with nowhere to go answers "what is true" and leaves "what do I do" open, so give it a way to act, or, with no honest next step, state its meaning, since an invented destination misleads.

## Words

For each sentence or label on the screen, ask in turn:

1. **Does anything on screen already say it?** A heading restated in the intro, a helper line repeating its field label, a banner the page's status chip already shows: cut it.
2. **Can structure say it instead?** Three sentences describing a sequence become three numbered steps; "Your payout of RM 120 is due on 5 Dec" becomes a figure under a "Next payout" label. Grouping and order are free to read; sentences are not.
3. **Would the reader act differently without it?** If yes (a deadline, a fee, a limit, who sees it, an action that cannot be undone), it stays, in the reader's words, beside the control it governs.
4. **Is it in the reader's vocabulary?** Internal names (a status code, a setting key, a module name) cost a reader a lookup; the word they would say aloud costs nothing.

Legal, consent, tax and policy wording is the owner's text and binds people once it ships, so restructure where it sits, keep its words as written, and ask the owner before shortening it. A short screen can still hold its only consequence line: "This screen shows your payouts" goes, "Held until the e-invoice is validated, and cannot be changed after you submit" stays, beside Submit.

- Buttons: verb plus outcome ("Send invoice", not "Submit").
- Errors: what happened, why, what to do next, with any apology beside those three.
- Empty states: what this is, what appears here once it exists, the action that makes it exist.
- Defaults over choices. A form that pre-fills the common answer asks one question fewer.

The words are done when a stranger could say, from each changed screen's capture alone, what the screen is for and what the main button does. Open the capture and write that line as they would; where it needs a fact the screen no longer carries, the cut went too far, so put the fact back.

## Icons

- Only home, search and print are close to universal, so any other icon needs a visible label to be read.
- Five-second rule: if it takes more than five seconds to think of an icon for a concept, an icon will not communicate it, and the word will.
- Labels sit beside the icon, visible without hovering, since touch has no hover.
- An emoji is not an icon: it renders differently on every platform and cannot be themed or sized by token. Structural icons come from one vector family at token sizes.

## Progressive disclosure

Show the common case first and reveal the rest on request. It works only when the split matches how users prioritise, so test the grouping rather than assume it. It can also oversimplify: hiding a capability behind "advanced" makes it invisible to the person who needed it. An accordion or "show more" header has to say what is inside it; "More settings" tells nobody whether to open it.

## Lazy-loading is design

Deferring a component or list buys a faster first paint by hiding discoverability, so what you defer decides what users find. Defer what they hunt for (a heavy picker, a map, page two); keep resident what tells them what the screen is and what to do. The trade lands hardest on phones, where below-the-fold content on a slow connection may never appear. Deferring pays where there is weight; splitting small content costs a round trip for nothing. Deferred content still needs a loading state and a placeholder at its final size so the layout does not shift.

## Scanning checklist

The sections above are the checklist. Run it on the headings first, since a scanner decides there whether a chunk is worth reading at all.

## Gap-list briefs

"Can't find property, tenant, grouped meaning, ungroup route, relations" reads as items to cover, so each gap gets its own element; each is defensible, and together they bury the one figure the reader came for. The audience is a reader in a hurry, not a completeness check, so run the hierarchy above over the list itself. Measured 2026-09-05: `references/design-incidents.md` § A gap-list brief produces a crowded page.

## Sources

- Scanning patterns: https://www.nngroup.com/articles/text-scanning-patterns-eyetracking/
- Icon labels and the five-second rule: https://www.nngroup.com/articles/icon-usability/
- Progressive disclosure and its risks: https://www.nngroup.com/articles/progressive-disclosure/ and https://www.interaction-design.org/literature/topics/progressive-disclosure
- No emoji as structural icons, one icon family at token sizes: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/.claude/skills/ui-ux-pro-max/references/pro-rules.md
