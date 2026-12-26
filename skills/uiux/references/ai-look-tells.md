# Tells of a generic AI-built UI

Read this when a design feels competent and forgettable, or when reviewing a screen for "does this look defaulted". Examples, not an exhaustive ban list; the real test is the `## Five questions` section below. A tell that survives it because the audience and job asked for it is not a defect.

Each tell is the statistically safest answer to "make this look designed", which is why a reader spots it at a glance and stops trusting the page.

| Tell | Why it reads as default | Ask instead |
|---|---|---|
| Thick coloured stripe down one edge of a card | The cheapest way to mark a card as "important"; appears on every generated dashboard | What is this card's status, and can the status be a label, an icon or its position? |
| Purple or violet gradients, cyan on dark | The training-data default for "modern tech" | What colour does this product's audience already associate with it? |
| Gradient text on a headline | Emphasis borrowed from decoration | Can weight or size carry the emphasis? |
| Cards inside cards | Nesting to create grouping the layout could create with spacing | Would spacing and one heading group these just as well? |
| Bounce or elastic easing | Motion added "for delight" by reflex | A short deceleration curve; does the motion tell the reader where something went? |
| Small text set uppercase and letter-spaced: a label above every section heading, on tags, on stat captions | Template rhythm, and the template's way of saying "this is a label" | Delete it, or read it in sentence case one step smaller; is anything lost? Keep one only where it adds information |
| Three identical cards: icon, heading, two lines | The default answer to "list the features" | Do these items differ in importance? Show that |
| A hero stat template (big number, small label, supporting line) repeated | Looks like data, says nothing next to it | Which one figure does the reader act on? |
| Glow shadows, radial halos, glass on every surface | Depth used as decoration | One elevated layer, with a reason |
| Browser defaults left in place: focus ring, text selection colour, scrollbars | The parts no mockup shows, so nobody chose them | Theme them from the same tokens as everything else |
| Overused display faces (Inter as the only voice, or the current fashionable serif) | The model's first choice for a brief | Why this face for this audience, in one sentence? |
| Headings at weight 800 or 900 | Loudness standing in for hierarchy | Does 400 to 500 at a larger size rank it just as clearly? |
| One word in the heading picked out in the accent colour or a highlighter band | The second most common generated heading, after the eyebrow | Can the heading stand in one weight, one style, one colour? |
| Raw `#000` or `#fff`, or the framework's stock palette (Tailwind indigo-500) | Nobody chose the colour; the library did | Which token from this product's own ramp goes here? |
| Every element a full pill: search, buttons, cards, badges | One radius applied without regard to size | Radius by size, and an inner corner equal to the outer corner minus the padding |
| Every section gap the same, or under about 120px at 1440 wide on a landing page | Spacing set once and repeated, not composed | Which break between sections is the bigger change of subject? |
| Screens dense with words (well over about 80 words in a 900px-tall view on a landing page) | Every brief item answered instead of one idea per screen | What is the one idea this screen carries? |
| `transition-all` or `hover:scale` on cards and buttons; width, height, top or left animated | Motion added by default, and on properties that jank | A colour or surface step on hover, a small press scale, transform and opacity only |
| Colour, glow and effects spread over the chrome (nav, sidebar, every card) | Richness put where the reader never looks | Keep the chrome quiet; spend richness on one or two content moments |

## Five questions

Five questions test whether something was shaped or defaulted: **Swap** the typeface or layout with a default one, would anyone notice? **Squint**: does hierarchy survive? **Signature**: point to the element carrying this product's character. **Token**: do the variable names belong to this world or any project? **Exclude**: name an audience this direction would be wrong for; a look that suits everyone was chosen by nobody.

## Using the list

In a critique (`critique-mode.md`) a hit is a prompt to ask the right-hand question, not a finding by itself. In a build, check your own diff for the tells before showing it, as for raw colour values, so the reader isn't the first to spot one; the mechanical ones grep: `git diff HEAD -- <frontend paths> | grep -niE '^\+.*(font-(weight: ?)?(800|900|extrabold|black)|uppercase|tracking-(wide|wider|widest)|letter-spacing|transition-all|hover:scale|#(000000|ffffff|000|fff)([0-9a-f]{2})?\b|indigo-500|bg-clip-text|rounded-full)'`, and the two weights below say whether to fix each hit or keep it. Two or three together on one screen is the signal that nothing on it was shaped by the audience.

**Two weights of tell.** Some have no good case on a shipped screen, so fix them: purple-to-blue or cyan-on-dark gradients, gradient text, cards inside cards, raw `#000`/`#fff` outside the tokens. The rest are model defaults; one may stay with a one-line reason the audience or job asked for it. Three or more kept on one product is a house style, which belongs in the design doc, where the next session reads it, rather than in waivers.

Adapted from the anti-pattern lists in impeccable (Apache-2.0, `github.com/pbakaus/impeccable`), taste-skill (MIT, `github.com/Leonxlnx/taste-skill`), Hallmark's gates (MIT, `github.com/Nutlope/hallmark`) and unslop's signs of slop (by Damir Sokolovsky, CC BY 4.0, `github.com/heydamir/unslop`), restated in our own terms and reframed as questions.

## Naming a direction before the fix {#direction}

Cleaning tells off a screen leaves the template look underneath: grey page, Inter, white text, the brand colour on one button. So in a redesign, name the direction in five short lines ahead of any pass:

- **Product**: what it does and for whom, in its own nouns.
- **Character**: two or three words for how it should feel. Pick words that fit this product alone, since clean, modern, sleek, minimal and premium describe every template.
- **World**: where its colours, materials and references come from (the trade, the place, the customer's day).
- **Moments**: the one or two places where the richness goes; everything else stays quiet.
- **Signature**: the one element someone would remember it by.

The test of the five lines is the same as Swap: give them to another product and they should stop fitting. Adapted from unslop (CC BY 4.0, above).

## Stock aesthetic looks {#stock-looks}

Whole-look defaults, one level above the component tells in the table. Choices collapse into one of these when nothing drives them, and each bundles an unexamined assumption:

- **cream/serif/terracotta** (literary)
- **near-black + acid** (high contrast)
- **broadsheet hairline** (airy)
- **SaaS card kit** (rounded, one shadow)
- **template chrome** (tracked labels)
- **AI-native gradient** (glowing)

When you recognise one, ask what your audience, subject and job would choose instead.

## The tension: where distinctiveness goes {#tension}

Matching the app fights being distinctive: unchecked, it inherits templated defaults, and "be distinctive" alone produces a page that matches nothing. Core workflow pages can stand out; sidebars, modals and settings inherit. A brief that pins a direction (brand refresh, new component system) makes consistency win.

Without neighbours to anchor against, check the screen with the stock-look question (`#stock-looks` above), whether it was shaped by its audience, subject and job or defaulted. A screen called boring, plain, flat, busy or default, or one with "no focal point", gets the move for that complaint (read `composition-moves.md` before choosing, and for a vague "meh" diagnose from the blur captures first).

Adapted from `frontend-design` skill (Apache-2.0) and `superdesign` skill (MIT).
