# Floating glass navigation

The default idea for an app's menu, phone bar, pop-up menus and floating action bars (Syafiq, 01/01/2027: "trend is using floating one for menus buttons or navigation like apple one"). Read this before designing or changing any of them, in any project. An app whose owner has already picked another look keeps it.

**Goal:** the controls read as one light layer above the work, so the page gets the whole screen and the content stays plain and easy to read.

## Where glass goes

| Layer | Treatment |
| --- | --- |
| Side menu, phone top and bottom bars | Glass, clear of the screen edges by the page's own gutter (10 to 16px) so bars and cards share both edges, large radius |
| Pop-up menus, flyouts, bulk-action and pay bars, a floating button's own list | Glass, same recipe |
| Tables, cards, forms, figures, charts, page grounds | Solid. Apple: "Don't use Liquid Glass in the content layer" |
| The one primary action | Solid brand fill, also when it sits on a glass bar |
| Long text or dense lists in a pop-up (notifications), dialogs, full drawers | Solid: people read there |

Glass shows only where something passes behind it. A menu beside the page, with nothing under it, gets its feel from the float (gap, radius, soft shadow); keep it light rather than adding colour blobs to prove the effect.

## The top of the page

An empty strip across the top costs height on every page. On a laptop, give its contents a home and drop it: the bell sits in the menu's header beside the logo (Notion's Inbox "always stays in this corner"), the account at the menu's foot, and the page opens on its own title, count and actions in one row. A strip stays when it carries search or a switcher people use. On a phone it becomes one floating bar: logo, role or place, bell. When the page name shares that line, keep it as one element that never moves and let the scroll position drive only the glass behind it: a copy that swaps in on a timer shows the name twice after a fast flick to the top (📖 `mobile-first.md#moving-between-pages` for the taps).

## Arrangement

- Keep phone labels visible, unless the owner asks for none (§ A bar without words), and keep the bar always there; a bar that shrinks or hides on scroll costs people their place (Apple: keep the tab bar visible; NN/g criticises the collapsing one).
- Four or five items. A button set apart from the bar (Menu, Search) makes the bar harder to scan (NN/g), so set one apart only when it opens something rather than goes somewhere.
- Two bars that touch or sit side by side (menu and search, tabs and price) become one panel, or strips of the page show between them.
- Inner radii follow the outer one: outer radius minus the padding.

## A bar without words

Labels are the safe default (Apple and NN/g both advise them). When the owner wants icons alone, the goal is that a newcomer still names every button, so the icons earn it before the words go:

- **Test each role's bar from a picture alone.** Draw it with no words and ask two or more fresh readers, who know nothing of the app, what each button opens; swap any icon they misread and draw again. A document with lines was read as "contracts", the same page with a $ as "bills"; one person as "my profile", two people as "tenants". AI readers stand in for people, so say so and watch real use.
- **The name lives elsewhere:** the page opens on its own name, and each icon keeps it as its accessible name.
- **Equal slots, icon at the exact centre** of its slot and of any circle, about 24px. Measure centre against centre in the browser. Whole-pixel padding on the bar, since a fractional one leaves the sliding highlight half a pixel low.
- **A page outside the bar lights the menu button**, or nothing says where the reader is.
- **The app's guide gets a line naming each icon.**

## Recipe

```css
:root {
  --glass: rgba(246, 252, 251, .82);        /* the page ground at 78 to 86% */
  --glass-solid: #fff;
  --glass-edge: rgba(15, 40, 40, .10);
}
.glass {
  background: var(--glass);
  -webkit-backdrop-filter: blur(20px) saturate(1.7);
  backdrop-filter: blur(20px) saturate(1.7);
  border: 1px solid var(--glass-edge);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.9), 0 8px 28px rgba(15,40,40,.12);
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) { .glass { background: var(--glass-solid); } }
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {
  .glass { background: var(--glass-solid); -webkit-backdrop-filter: none; backdrop-filter: none; }
}
```

Dark: the dark surface at about 80%, a light edge at 10 to 14%, no white inner line. Put the values in the project's tokens and the recipe in one shared style, so a page never writes its own blur.

## Traps

| Symptom | Cause and fix |
| --- | --- |
| A flyout inside the glass panel lands in the wrong place or is cut off | `backdrop-filter` makes the element the containing block for fixed children. Paint the glass on a `::before` behind the content, or portal the flyout |
| The glass on a menu opened from a glass panel does not blur | A `backdrop-filter` inside another one sees only its parent. Same fix |
| The current page's tint disappears | A pale brand tint matches the glass. Use the brand at about 13% (light) or 20% (dark), with a deeper label colour |
| Text behind stays sharp in a screenshot | Playwright's bundled headless browser can skip the blur: capture with `channel: 'chrome'` before changing any CSS |
| The last row or the focused field hides under a bar | `padding-bottom` on the page and `scroll-padding` on the scroller, each the bar's height plus its gap (WCAG 2.4.11) |
| The bar is solid on an iPhone while Chrome shows glass | The blur sits inside `@media not all and (prefers-reduced-transparency: reduce)`, a feature Safari does not know, so the block never applies. Turn the blur on without a condition and off in its own rule, as the recipe does. Chrome passes either way: read the computed style in Playwright's WebKit or an iPhone simulator |
| A tap looks ignored on a slow connection | The highlight follows the address, which changes only once the next page has loaded (Next.js). Move it on the tap: `useLinkStatus()` inside the `Link` says the page is on its way and clears itself. Where the icon turns white on a solid highlight, delay that by about 100ms, or it is white on white until the highlight arrives |
| A floating bar prints on every sheet | Hide it under `@media print` |
| "Sticky" scrolls away | An ancestor with `overflow-x: hidden` is the scroller. Use `position: fixed` with a spacer |

## Done when

- Each label on glass, the current one included, measures 4.5:1 with the worst thing behind it: a dark button, a block of ink text and a photo if the app has them, light and dark. Measure pixels from a capture, since computed colours ignore what shows through. On the first build the current label measured 3.0:1 over ink while every other passed.
- Captures exist scrolled as well as at rest, collapsed as well as open, with a flyout open, at 375 and 1280.
- The reduced-transparency and more-contrast versions are solid.
- `lint.mjs`'s `glass` WARN on this layer is a named exemption ("floating layer"); a hit on a card or table is a defect.

## Sources

Opened 01/01/2027. Apple HIG opens as text with `.md` on the address: [Materials](https://developer.apple.com/design/human-interface-guidelines/materials.md) (glass is a layer for "controls and navigation elements", "Use Liquid Glass effects sparingly", the regular kind for sidebars and text), [Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars.md) ("floats above content at the bottom of the screen", include labels), [Sidebars](https://developer.apple.com/design/human-interface-guidelines/sidebars.md) ("can float above content"), [Notion: the sidebar](https://www.notion.com/help/navigate-with-the-sidebar). First built in a property-management web app; no measured study of glass against solid menus was found, so treat the look as taste and the readability checks as the requirement.
