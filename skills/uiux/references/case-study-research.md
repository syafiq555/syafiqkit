# Researching how real products solve a UI pattern

Used for case studies, benchmarks or "how do other apps do this". The research runs through `syafiqkit:haiku`; this file is the brief and what to expect back.

## The brief

The brief works when it opens on the situation in a sentence (what repeats, what qualifies for two places, what the reader hunts for) and names the products and components where that exact situation occurs (an item both pinned and in a normal list, a group label repeated per row), since a category of products returns look-alikes that may never meet the case. A non-terminal product is a fair source for a terminal surface when the pattern doesn't depend on the medium.

Give each source kind its own haiku, so the two don't fetch the same pages:

1. **Live products where the situation occurs (the leg no run drops)**: their own pages read as a visitor, plus release notes, changelogs and help pages that say what happens (moves out of the list, shows in both). The products that count are the ones the user's market actually uses. Research about the subject (the client's own brand, the user's own app) answers a different question and leaves this leg empty. For a mobile pattern or a motion, 60fps.design (§ Galleries and component sources) joins the leg, captured, since a text fetch misses the motion.
2. **Component libraries and research bodies**: a component's demos, markup and props (`defaultExpanded`, a group-header slot) show collapse defaults and where a row flag sits; Baymard, Nielsen Norman Group and W3C/WCAG give numbers. For a single control (button, toggle, loader) or a ready block, uiverse.io and Watermelon UI (§ Galleries and component sources) join too. Ask the agent for what it saw and the URL, leaving the code where it is.

**For a look or a page layout, capture the live-products leg rather than fetching it.** Browser-built shops, marketplaces and admin tools return only a title to an agent's text fetch, so every layout cell (cards per row, add-button shape, section variety) comes back "could not retrieve". Those cells come from pictures, so capture with `../scripts/capture-references.mjs` yourself (`--product` opens a product page from a home URL) and fill them from every shot, opened; the agents keep the help pages, changelogs and design write-ups. 22/11/2026: two of three agents returned no layout facts until the pages were captured. Once two sites have walled the capture (a captcha, "Access Denied", a 404 on a real page, a shop page that only loads signed in, as Shopee's and Lazada's do), more fetching is wasted, and the way in is the user's own view from their signed-in browser or through `claude-in-chrome`. `read_page` returns words, and `too_thin` on JavaScript pages (05/12/2026: seven shop pages walled).

**Take every research run's references past the user's own category from the first round**, since a list where every product sells what the user's product sells has stayed in the category (rule and tell: SKILL.md § When the user asks for research, or how real products solve it). Same-category products show the baseline the current screen already matches; the move worth making usually comes from the category's best direct-to-consumer brands, from products renowned for their UX, and from other categories with the same page job (a product page: food brands such as Brightland, Fishwife, Fly By Jing; Everlane, Apple, Our Place for option cards and service rows under the buy button). 22/11/2026: the research stayed in grocery shops until the user asked "go beyond" and then "find from other category too"; the page used four borrowed patterns.

So the answers compare, give both legs the same cells, derived from the situation. For a line-item row they were: (a) how an optional secondary field is revealed, (b) how a per-row binary flag is chosen (toggle, chip, menu), (c) where the destructive action sits, (d) how repeated rows stay distinguishable, (e) stated tap-target sizes. For a grouped list they would be: does an item repeat across sections or sit once with a flag, header versus per-row scope, inline flag versus warning section, collapse default. The agents see neither the screen nor the chat, so give them the pattern's real shape (which fields, what is on which line today) and what the user finds wrong with it.

Evidence rules go in the prompt, per `haiku`'s research guidance: a fetched URL per claim, `COULD NOT RETRIEVE` lines, training-data claims labelled, which URLs came from a search versus guessed, and no quotes that were not read on the page. Each leg's brief also ends with `haiku`'s three research lines (its "For research" paragraph), copied as written with N at 12, since a "find every strong example" leg has no natural end.

## What comes back, and what to check

Measured 2026-10-03 on a mobile line-item row (name, amount, note, per-row tax tag, remove):

- **Product docs describe how to use a feature, almost never how the row is laid out.** Six products returned functional steps and no layout. What survived verification was hard numbers (WCAG 2.2 target size: 24 by 24 CSS px at AA, 44 by 44 at AAA, on `target-size-minimum.html` and `target-size-enhanced.html`; NN/g: 1 cm by 1 cm, `articles/touch-target-size/`) and one named interaction (Stripe's invoice editor puts tax rate, coupon and supply date behind a per-item "Item options" control).
- **A guessed URL's 404 was reported as "paywalled" or "does not exist".** Four research-body pages the agent called 404 or gated (NN/g, W3C, Material, Baymard) all returned 200 at the correct path. So before repeating a negative, retest the reported failure with a browser User-Agent and look up the real path from the site's own navigation.
- **Client-rendered pages (Material, Apple HIG) return only a title to a plain fetch.** That makes the page unverifiable, not empty, so report it that way.
- **A claim attributed to a real page may not be on it.** A "stacked rows on mobile" claim was not on the forum post it cited, and a swipe-to-delete claim sat behind a 403. A resolving URL grades the page, not the claim, so open the page and find the sentence.
- **A quote from a real page may be about a different subject.** An article on form-level Cancel and Back buttons was offered as guidance for per-row delete, so check what a passage is about before it supports a recommendation.
- **A vendor's docs can be empty to every agent while its source sits on disk.** Measured 2026-10-16 on a WordPress theme: its documentation pages render client-side and returned marketing stubs, so the "how the theme's settings reach the store" leg came back unverified. The installed theme's own source answered it in two greps (which palette slot drives links, which setting buttons fall back to, which checkout classes its CSS covers). When the thing being styled is installed locally, its source is a source kind of its own, with file and line as the citation a reader can check.
- **A report that is mostly "not stated" is a bad brief, not a finding.** Measured 2026-10-10 on a grouped document list: round one (named products and design systems) returned 15 of 18 product cells empty; terminal tools and component pages did the same, because help pages describe use and the component pages that carry the answer were not named. Only release notes and component props gave verifiable lines. The first source kind was the wrong place to look, so re-brief once at a different one before relaying.

## Reporting

The report is finished when it opens with the case studies (one row per live product, the same cells across rows, a URL on each, and the products that could not be read named as such), keeps subject research (the client's brand, the user's own app) in its own section after them, and lets the user tell evidence from judgement. Hard numbers and named patterns carry a URL. The layout recommendation is yours, built on those and on any design source the user supplied (a reel's principles, a screenshot, a Figma frame), and labelled that way, so they know which part is open to argument. Thin research is itself a finding, and "best practice" filler would hide it, so report it as thin.

## Renowned-UX library

Start from `../app-kit/library/ux-patterns.json`: renowned-UX pages captured at 390 and 1280 px, each tagged by `mechanisms` (scroll-story, sticky-stage, product-reveal, variant-picker, buy-column, brand-story, founder-note, collection-grid, pricing-compare, feature-tour, onboarding, social-proof) with `steal` moves. Filtering it by the mechanism your screen needs gives the shortlist; capture those fresh, since pages change, and append what the run verifies so the next one starts further on.

Products renowned for their UX in other domains, the list for the "outside your domain" leg (at least two per run, beside the domain's best): Apple, Aesop, Airbnb, Stripe, Linear, Our Place.

## Galleries and component sources

Free sources worth a look before designing a control or a motion from nothing (checked 29/11/2026):

| Source | What it holds | Use it for |
|---|---|---|
| 60fps.design | Interactions from top iOS apps, recorded and broken down frame by frame (Apps, Motion, Snippets) | How a real app moves or lays out a mobile pattern: a sheet, a card stack, an onboarding step. A case study for the live-products leg. Each interaction is an `.mp4`, so a text fetch gets names, not motion: capture it with `../scripts/capture-references.mjs` or download the clip. A shot page (`/shots/<slug>`) carries its `.mp4` as the first video in its HTML, fetchable with a browser user agent; `ffmpeg -vf fps=4` gives one frame per 250 ms to open and read. Strongest for shopping moves (a one-row buy bar, a caption-size deal timer); filter sheets, form errors and skeleton grids were absent (checked 29/11/2026) |
| Launch films and their covers (YouTube) | Official product films from Linear, Notion, Raycast, Arc and the like | How strong teams set text, devices and pacing in a film, or compose a cover. A text fetch of a YouTube page fails or returns nothing about the frames (02/12/2026: three research agents came back "not stated"), so find ids with `yt-dlp --flat-playlist --print "%(id)s\|%(title)s\|%(channel)s" "ytsearch2:<query>"` (keep the official channel), download a small copy (`yt-dlp -S "res:480,ext:mp4" -o <name>.mp4 <url>`) and open one contact sheet per film (`ffmpeg -vf "fps=<30/duration>,scale=320:-1,tile=6x5"`). Covers come straight from `https://i.ytimg.com/vi/<id>/maxresdefault.jpg` (`hqdefault.jpg` when that is under 5 KB) |
| uiverse.io | Community HTML/CSS and Tailwind elements: buttons, loaders, toggles, checkboxes, cards (MIT, `github.com/uiverse-io/galaxy`) | One element's look or micro-interaction. Blocks plain fetches (403), so capture it or read the GitHub repo. It has no timer, carousel, tab or real stepper, and few files honour reduced motion, so it serves one control (a checkbox with focus and disabled states, a shimmer), not a pattern |
| ui.watermelon.sh | Free open-source React and Tailwind components and blocks, installed with `npx shadcn@latest add https://registry.watermelon.sh/r/<name>.json` | A shadcn project needing a ready block (an accordion, a gallery). Installing writes raw classes into the repo, so it counts as pasted code until the rule below has run on it. The full list is `https://registry.watermelon.sh/r/registry.json` (about half are `-base` twins); its motion pieces use `motion/react` springs over hard-coded hex greys, so in a token-governed app they give the idea, not the component. Licence: `WatermelonCorp/watermelon-platform` |

Take them as sources of ideas: a pasted snippet carries raw colours, sizes and timings, so rebuild it through the project's own tokens and atoms (a new named variant where an atom lacks it), and send its motion through the Emil skills' values.

More component and interaction sources (checked 03/12/2026), same rule:

- **21st.dev MCP** (`github.com/21st-dev/magic-mcp`, free key at 21st.dev/mcp): search and fetch from a large React and Tailwind component library. It supplies components, not taste; its generation tools are paid.
- **uiarc.dev**: a shadcn-installable React library with a free tier (Pro is paid). Useful for motion details on common controls: a sliding tab indicator, toasts that stack and fan out on hover.
- **bencho.dev**: interactive blocks tagged by interaction (Press, Drag, Hover, Loading, Type, Swipe, Select). Browse by the interaction you need.
- **Hairline** (`github.com/lucasmarkes/hairline`, MIT): line-art figures that react to the pointer. A figure that carries meaning when hovered is an alternative to decorative illustration, which reads as generated.

Paid kits and asset stores (Grainient, HorizonX, uberdesigner) state no method worth lifting, so they are not research sources.

## Galleries by the part you are designing {#by-part}

A general mood board returns the same ten references; a gallery built for one part returns the precedent for that part. So name the part (the nav, the hero, the call to action, a dashboard, a social post) before opening anything, since that picks the gallery. Each one names the live site behind every item, so capture that site with `../scripts/capture-references.mjs` when the layout matters at another width. Checked 05/12/2026:

| Part | Gallery | How it is reached |
|---|---|---|
| Navigation bar, menu, drawer | navbar.gallery: about 526 live-site navbars, desktop and phone shots | Filter pages are plain HTML: `/type/<mega-menu\|dropdowns\|full-screen\|side-bar\|static\|announcement\|search-bar\|breadcrumbs>`, and `/style/<tag>`, which holds the industries too (`/style/ecommerce`); every item is in `sitemap-0.xml` |
| Hero section | supahero.io: about 575 heroes, one flat grid, no filters | The home page HTML lists every `/hero/<slug>`; an item page is a JavaScript shell, so open its "Visit Website" target instead |
| Call to action (button, sign-up, buy block, newsletter, pricing, pop-up) | cta.gallery: about 523, each with a desktop and a phone shot | `/categories/<button\|call-to-buy\|download\|form\|modal-pop-up\|navigation\|newsletter\|pricing>`, `/industry/<name>`, `/mode/<light\|dark>`; all items in `sitemap.xml` |
| A bold phone-first site | loadmo.re: one looping MP4 per site, by tag (`/tag:e-commerce`, `/tag:brutalist`, `/tag:3d`) | Plain HTML; the post page holds the `.mp4` and the live link. `robots.txt` asks 10 seconds between requests: one or two posts per run, not a sweep |
| Micro-interactions, share (OG) images, app store screenshots, launch films | recent.design: daily picks with Category, Style, Colour, Interaction tags, each credited to its creator and source post | Sections `/websites`, `/og-images`, `/app-store-screenshots`, `/app-icons`, `/launch-videos`; item `/i/<id>`. Its filter tabs are client-side, so pick by section, not filter URL |
| Dashboards and app screens from working designers | inspora.design: `?category=Product`, `/posts/<slug>` (an item names its creator and links the original) | The grid loads in the browser; item pages are plain HTML. Rate-limits quickly (429): a few items per run |
| One brand's design language written as rules | styles.refero.design: a DESIGN.md per brand (tokens, type scale, components, do and don't), about 1,341 brands | One style page opened on the user's request, read as one direction source. Its `robots.txt` bars AI crawlers by name, so never sweep it or save its text into a repo (unenforced: nothing blocks either); the project's own DESIGN.md comes from `impeccable document`, not a copy |

A familiar job that is easy to get wrong often has a known public version: the GOV.UK Design System's error summary for form errors (https://design-system.service.gov.uk/components/error-summary/), Slack's status page for status listed by feature (https://slack-status.com/), both read 26/12/2026. Such a page is worth opening for how it orders and groups information, with its colours, type and branding left behind, since a page copied for its look reads as the other product (one creator's tip, @anjal.codes).

A visit is finished when each part has a written decision rather than a feeling: a nav, its type, how many top-level items it shows and what a phone shows closed and open; a hero, the crop, the headline's length in words and where the main action sits; a call to action, where it sits (fold, page end, sticky), the verb on the button and what stands beside it; a dashboard, what the first figure is and how dense the rest runs; a brand's DESIGN.md, the three rules that make its character. Three examples that agree are a convention; one is an idea to argue for.

Social post layouts (posts.design) belong to `carousel-builder` and `product-still`; a motion film's references to `motion-clip`. 60fps.design (§ Galleries and component sources) stays the source for how a phone app moves.

**These galleries hold other people's work, and their pages say so** ("screenshots © their respective owners", "does not claim authorship", `Content-Signal: ai-train=no, use=reference`). A copy taken or shipped from them can't be taken back, so never bulk-download a gallery, keep its images in a repo, or rebuild a referenced site's signature artwork (unenforced: nothing blocks a fetch loop or a commit of images). What stays open is the user's own look-up: a few pages for the task in hand, cited with the item URL and the credited maker, honouring a stated crawl delay or rate limit, and taking the move (a nav type, a CTA's position on the fold, a hero's crop), as below.

## Page inspiration galleries {#galleries}

For a public page's look (a landing page, a site), before choosing a direction. All six fetch with plain `curl` and carry their content in the HTML (checked 03/12/2026):

| Gallery | Use it for |
|---|---|
| fontsinuse.com | Real type pairings in context, searchable by typeface; the strongest of the six for choosing a face |
| minimal.gallery | Restrained sites, filterable by industry tag (`/tag/<industry>/`) |
| onepagelove.com | Single-page sites: the landing page format itself |
| httpster.net | Bolder, award-level layouts |
| hoverstat.es | Unconventional and experimental sites; its HTML has links, not images, so follow them |
| darkmodedesign.com | Dark sites only, when the brief is dark |

siteinspire.com, landing.love, lapa.ninja and land-book.com block non-browser clients (403 or a bot checkpoint even with a browser user agent); capture them with `../scripts/capture-references.mjs` if needed. Same rule: a page's code, copy and signature effect are its owner's, so what you take is the move (a type pairing, a layout idea).

## Sources by craft {#by-craft}

When the part is clear but one craft is weak (default type, a flat background, text that just appears, a silent page), open that craft's source. Checked 07/12/2026 from a designer's "best inspiration sites" reel; sources above (bencho.dev, 21st.dev, supahero.io, fontsinuse.com, awwwards) are not repeated.

| Craft | Source | What it holds |
|---|---|---|
| Components | originkit.dev | Free animated components; copy code, use in Framer, or reach through MCP |
| Components | spell.sh (Spell UI) | React and Tailwind components |
| Text and interface motion | kinetics.colorion.co (Kinetics) | 162 spring-driven animations, each a CSS snippet, many with a React example and an AI prompt |
| Type | fontshare.com | Free faces (Satoshi, General Sans, Switzer); `app-kit/library/type.json` already loads several from its CDN |
| Type | fontesk.com | Free fonts by category; check each licence for commercial use |
| Colour | coolors.co | Palette generator and browsable palette library |
| Sections and details | unsection.com, details.so | Section-first inspiration (pricing, FAQ, footer); small details of real sites |
| Backgrounds | backgrounds.supply | Gradient and AI-art backgrounds, some 4K video; its Gradient Lab tunes animated gradients and exports them |
| 3D and scroll | scrolltide.com, getlayers.ai, motionsites.ai | Scroll-driven templates, WebGL scenes and animated backgrounds sold as prompts for AI coding tools; the best items are paid |
| General | curated.design | Live-site web design inspiration |
| Sound | uisfx.com (UI SFX) | 936 interface sound effects |

Named in the reel but not found at any address tried: Kawaii Design (text animation presets), Animation Dictionary (effects by trigger: hover, click, scroll) and Super Visuals (backgrounds). A guessed address has produced false findings before (§ What comes back, and what to check), so ask the user for the link.

The prompt libraries (Scrolltide, GetLayers, MotionSites) sell a whole look as a prompt, so results look like every other site built from it: take one motion or 3D idea and rebuild it through the project's tokens (§ Galleries and component sources). A UI sound is a product decision, not a polish: it suits only a rare, meaningful event (a payment confirmed), off by default where people work in shared rooms and everyone hears it.