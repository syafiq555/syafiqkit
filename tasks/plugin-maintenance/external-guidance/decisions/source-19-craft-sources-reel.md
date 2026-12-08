<!--LLM-CONTEXT
Status: ✅ Graded 07/12/2026; new sites added to uiux's sources by craft, three not found
Domain: plugin-maintenance/external-guidance (design references, source #19); not here: the craft table and its motion routing → ../../../../skills/uiux/
Gotchas (critical):
  - Kawaii Design, Animation Dictionary and Super Visuals had no address found: ask the user for the link, never guess one
  - Some names in the reel are different products (originkit.com, gradientlab.co, getlayers.com): add the address the frame shows, not the name's first hit
  - Prompt libraries sell a whole look: take one idea and rebuild it through tokens
Related: `../current.md` (index), `source-18-part-galleries-animos.md` and `source-20-mahsa-redesigns.md` (the same design-reference work)
Last updated: 2026-12-09 (restructured to theme-file shape; no content change)
-->

# Design references: source #19, inspiration sites by craft {#source-19}

Date: 07/12/2026. Source: an Instagram reel by hugomxnning (20/11/2026, "Why their AI sites look better ... they're better at inspiration"), listing the "best inspiration sites past six months" in nine crafts. The caption names only Scrolltide and Bencho as keeping their best items on a paid plan. Syafiq's ask, through `/update-plugin`: "these are nice". The site names were read from a contact sheet of the 58 s video, since the caption lists none; each address was then checked with curl, `read_page` or the reel's own full-size frames.

## Key Technical Decisions {#decisions}

| Craft | Site | Verdict | Evidence (07/12/2026) |
|---|---|---|---|
| Components | 21st.dev, originkit.dev, spell.sh | 21st.dev already listed; the other two added | originkit.dev title "Free Animated component library for modern websites", copy code, Framer or MCP; spell.sh "UI components ... for modern React and Tailwind CSS" (originkit.com is an unrelated brand-files product) |
| Text animation | Kinetics | Added | kinetics.colorion.co: "162 animated UI examples with CSS snippets, 99 React examples, and 153 AI prompts" |
| Text animation | Kawaii Design, Animation Dictionary | Not found | Frames show a "KAWAII DESIGN" preset grid and an "ANIMATION DICTIONARY" catalogue filtered by plays on its own, hover, click, scroll; kawaii.design is a parked domain, no Animation Dictionary address resolved, searches found neither |
| Fonts | Fontshare, Fonts In Use, Fontesk | Fonts In Use already listed; the other two added | Fontshare already feeds `uiux/app-kit/library/type.json`; fontesk.com "Free Fonts & Typefaces" |
| 3D and scroll | Scrolltide, GetLayers, MotionSites | Added, one idea at a time | scrolltide.com frame: "A curated library of scroll-driven templates and prompts"; getlayers.ai "Cinematic AI sites, made easy", templates, WebGL scenes, backgrounds (getlayers.com is an unrelated aggregator); motionsites.ai "1,000+ award-winning website templates, 3D sites and video backgrounds, made as prompts" |
| Colours | Pinterest, Coolors | Coolors added; Pinterest too general | coolors.co "The super fast color palettes generator" |
| Sections and details | Unsection, details.so, Supahero | Supahero already listed; the other two added | unsection.com "Section-First Website Design Inspiration"; details.so "Best Web Design Inspiration" |
| Backgrounds | backgrounds.supply, Gradient Lab, Super Visuals | backgrounds.supply added with Gradient Lab as its tool; Super Visuals not found | The reel's Gradient Lab frame carries the "Backgrounds Supply" header (gradientlab.co is a different product); supervisuals.ai is parked, supervisuals.com renders nothing |
| General | Pinterest, Awwwards, curated.design | curated.design added | Awwwards already listed |
| Sounds | UI SFX, Bencho | UI SFX added; Bencho already listed | uisfx.com "936 Interface Sound Effects" |

## Where it landed {#landed}

- `uiux/references/case-study-research.md` § Sources by craft: one table by craft, the three not-found names with "ask the user for the link", and two rules. Prompt libraries sell a whole look, so they give one idea rebuilt through tokens. A UI sound is a product decision, used only on a rare, meaningful event.
- `uiux/SKILL.md` (the research dispatch sentence) sends one weak craft to that section; `uiux/references/motion-routing.md` sends spring and text animation there. Added after `/done`'s product reviewer found the section had no pointer leading to it.
- Not pointed from `taste`: it deals its own palette and type, and a pointer to Colour and Type sources would undercut that.

## Checks {#checks}

- `/done` reviewers on 1.545.0: the code reviewer found no defects (anchor unique, no site repeated from earlier sections); the product reviewer found no skill step led to the section, fixed in 1.545.1 by the two pointers above.
- Headless Sonnet session, read-only, plugin loaded from this checkout, prompt "/syafiqkit:uiux the background on my landing page hero looks flat and the fonts look default. where can I find better ones?": it opened § Sources by craft and led with fontshare.com and backgrounds.supply, then gave the rebuild-one-idea rule.
