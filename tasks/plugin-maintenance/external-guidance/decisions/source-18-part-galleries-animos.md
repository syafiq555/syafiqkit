<!--LLM-CONTEXT
Status: ✅ Graded 05/12/2026; adopted into uiux, carousel-builder, product-still and motion-clip
Domain: plugin-maintenance/external-guidance (design references, source #18); not here: the gallery routing and per-part notes → ../../../../skills/uiux/
Gotchas (critical):
  - Galleries are reference only: a few pages per request, cited with the maker, crawl delays honoured, no bulk download, no images in a repo
  - styles.refero.design disallows AI crawlers by name: one page a user asks for, never a sweep
  - animos.app's code is not adopted, only its motion vocabulary
Related: `../current.md` (index), `source-19-craft-sources-reel.md` and `source-20-mahsa-redesigns.md` (the same design-reference work), `../../motion-clip/current.md` (the showcase beat)
Last updated: 2026-12-09 (restructured to theme-file shape; no content change)
-->

# Design references: source #18, single-purpose galleries and animos.app {#source-18}

Date: 05/12/2026. Source: an Instagram reel by heya.ui (22/10/2026) listing nine reference sites, "each one is built for one job, so you stop scrolling 2 hours for the same 10 references", plus animos.app, which Syafiq named. His ask: "these are good design reference also improve all our skills, and also check how animos.app does we can incorporate their designs into our skills, use haiku research design research score loop then try on gb-mart". Researched by four haiku agents (one per site group), every key claim re-checked with curl or by opening the saved images and frames.

## Key Technical Decisions {#decisions}

| Item | Verdict | Evidence (05/12/2026) |
|---|---|---|
| navbar.gallery | Adopt, nav part | 526 live-site navbars in `sitemap-0.xml`; plain-HTML filters `/type/<mega-menu, dropdowns, full-screen, side-bar, static, announcement, search-bar, breadcrumbs>`; industries live under `/style/` (`/style/ecommerce`), not `/industry/`. `Content-Signal: ai-train=no, use=reference` |
| supahero.io | Adopt, hero part | 575 `/hero/<slug>` links in the home HTML, no filters; item pages are JS shells (webread `too_thin`), each names its live site; images on an R2 bucket; robots and sitemap 404 |
| cta.gallery | Adopt, call-to-action part | 523 to 524 items in `sitemap.xml`; `/categories/<button, call-to-buy, download, form, modal-pop-up, navigation, newsletter, pricing>`, `/industry/<name>` (24; no `food`), `/mode/<light, dark>`; desktop and phone shot per item; About: "All screenshots © of their respective owners" |
| loadmo.re | Adopt, bold phone sites | One MP4 per post plus "Visit website"; tags `/tag:<name>`; `Crawl-delay: 10`; no ads, curated by one person |
| recent.design | Adopt, interactions, OG images, store screenshots, launch films | Sections `/websites`, `/og-images`, `/app-store-screenshots`, `/app-icons`, `/launch-videos`; item `/i/<id>` credits creator and source post; filters are client-side tabs; `Content-Signal: use=reference` |
| inspora.design | Adopt, dashboards | `?category=Product`, `/posts/<slug>` names the creator and links the original; grid loads client-side; 429 after a few requests |
| posts.design | Adopt into `carousel-builder` and `product-still` | "5,100+ real posts from 1,220+ brands" (home meta); `/categories/<launch, feature, hiring, event...>`, `/picks`; terms: no reuse of third-party work, agents "should cite the original source"; paid API (one credit per request) not used |
| styles.refero.design | Adopt as one direction source, on request only | A DESIGN.md per brand (tokens, type scale, components, do and don't, agent prompt guide); 1,341 style URLs in its sitemap. `robots.txt` disallows `ClaudeBot`, `anthropic-ai`, `Claude-Web` and other AI crawlers by name, `*` allowed: so one page a user asks for, never a sweep, never its text saved into a repo. The project's own DESIGN.md stays `impeccable document`'s job |
| 60fps.design | Already in `uiux` | Its robots disallow `ClaudeBot` (training) and allow `Claude-User` and `Claude-SearchBot`, so a user-directed fetch stays fine; first read as a block, corrected the same session |
| animos.app | Adopt the motion vocabulary, not the code | Vite SPA; template registry in a lazy chunk: 70 templates in 9 groups (landing copy says 25), cards not device frames, 6 frame shapes, 12 easing presets, MP4/WebM at 30 or 60 fps, Pro $9/month. Frames opened: cover flow, orbit ring. Built three of its moves as `motion-clip`'s `showcase` beat |

## Where it landed {#landed}

- `uiux/references/case-study-research.md` § Galleries by the part you are designing: the routing table, what to write down per part (nav type and item count; hero crop, headline length, action position; call to action position, verb, what stands beside it; dashboard first figure and density; a DESIGN.md's three character rules), "three that agree are a convention, one is an idea", and the reuse rule (a few pages, cited with the maker, crawl delays honoured, no bulk download, no images in a repo).
- `uiux/SKILL.md`: the research section and the single-element fix rule both open the part's gallery and write the note into the plan or task doc. `taste`: one gallery move, and a hero gallery informs the dealt hero's crop and headline length only.
- `carousel-builder` § 2: three or four posts of the same job on posts.design before a new series. `product-still` § 1: recent.design and posts.design before a share card or store set.
- `motion-clip`: the `showcase` beat (decision in `../../motion-clip/current.md` § D-showcase).

## Checks {#checks}

- Score loop on 1.523.0, stop rule 16/20 (default, the user set none): round 1 fresh judge 18/20, ceiling 8/10. Its fixes (a wrong `/type/dropdown` slug, the write-down line, bigger 16:9 cards, the example story) went in unscored.
- Headless session given a nav and sign-up redesign request through `/read-summary`: chose navbar.gallery `/style/ecommerce`, `/type/search-bar`, `/type/mega-menu` and cta.gallery `/industry/ecommerce`, `/categories/newsletter`, `/categories/form`; all returned 200.
- `/done` review (1.523.2): code reviewer found a top-left crop on mixed-size captures, a push-in that collided with the pull-out on short beats, and unvalidated `focus`/`ratio`; product reviewer found taste's hero row had no outlet, uiux's polish path skipped the galleries, and measured readings had no home in `judge-setups.md`. All fixed.

## Tried on GB Mart {#gb-mart}

Five free-form campaign templates captured at 390 and 1280 (`http://gb-mart.test`; https gives a cert error and 404 assets). Per part: heroes were boxed cards with small type where all four supahero picks led with display type and an edge action; four of five pages ended at the footer where cta.gallery picks end on an offer band; all five fell back to one white grid below the hero. The busy GB Mart session built the closing offer band on every template and carried each template's colour into its product rail; the display-type hero stayed on its headroom list. Its loop met the stop rule after round 4 (beacon-mart `tasks/marketplace/ui-redesign/decisions/score-log-templates-05-12.md`). A 9:16 showcase film of nine shopper screens was rendered from the redesign captures as the beat's first real use.
