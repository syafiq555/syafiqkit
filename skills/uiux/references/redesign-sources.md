# Redesign sources {#redesign-sources}

Background for redesign-recipe.md: where each designer's posts came from, how often each one says a step's words, and how each designer shows a redesign. The moves and rules stay in the recipe. Open this file when you cite a source or a count, when a move's origin is questioned, when a redesign has to be shown the way a designer shows one, or when adding a designer.

**Designers.** The recipe is distilled from Mahsa Nasiri's (@uidesignmahsa, mavelo.io) 22 phone app redesigns catalogued on 08/12/2026, Ariakit's (@ariakitjs, ariakit.org, a React component library) 8 desktop app shell and component designs catalogued on 09/12/2026, and Adrien Ninet's (@adrien.ninet) 18 concept and before-and-after posts catalogued on 10/12/2026 (mostly landing pages, many built by AI tools), checked against admin design systems and NN/g research.

**Mahsa's words, counted.** How often Mahsa says it in words, counted 08/12/2026 as exact phrases (lowercased, whitespace collapsed) in her captions and Whisper transcripts of her voiceovers across the 22: "so you can", "so you see" or "so you know" in 12 (Df493DUj37t, DfxPer4DPgD, Dfz0Uf6jzMS, DfuqqaYHKZA, Df7ioiymTD6, DfsF38iEhsc, DgNkOpiA2_S, DgTCYnjtH5T, Df2ZFefFYsD, DgIamzDlQie, Df-Hcc1iV2b, DgAsOqNglVj), "at a glance" in 11, "under your thumb" in 4, "tab bar" in 6, "before and after" in 17. The rest show a step on screen without naming it, so the steps are her pattern, not a rule she states for every post. Her stated principles (LinkedIn, 24/04/2023, four for decision-making screens): "Present facts progressively to prevent overwhelming consumers" (progressive transparency); give "visual cues" that help people keep track of "their selections and progress toward their objectives" (the article's "Cognitive enables", meaning enablers); "Provide users with immediate feedback"; and use smart defaults. Her progress cues ("58 Stars to your next reward", "45 of 60 XP, 15 XP to go", "3 of 5 stays") are the second of these on screen.

**Ariakit's words, counted.** The words they repeat, counted 09/12/2026 by script over all 47 captions plus the transcripts and slide text of the 12 posts fetched: "pointer" in 6 posts, "radius" in 8, "scroll" in 6, "hover" in 5, "Claude" in 5; Mahsa's "so you can" and "at a glance" in none.

**Adrien's words, counted.** His words across the 18, counted 10/12/2026 by script over captions and transcripts: "premium" in 8 posts, "slop" in 5, "generic" in 3.

## How each designer shows a redesign {#showing}

**Mahsa:** each post opens on the current screen and names its faults, fixes it section by section with one short reason each, and ends on before and after side by side. `uiux`'s step 6 (four pictures, before and after at 375 and 1280) is the same shape: write each change as "<what moved>, so you can <job>" under the pictures.

Her other 77 posts (34 tool roundups, 21 tips, 22 personal) carry no screen design of hers, so they are not examples here.

**Ariakit:** each post takes one component or shell and names its details one per slide ("01 / 05 The button stays put"), each a short title and two plain sentences on what the detail does for the person using it. Faults are drawn, not described: a red measure where the draft is off ("192 px" the toggle travels, "12" against "8" padding), green where the fix lands ("0 px", "11.2" on every side), and motion replayed at "0.1x speed" beside its real timing ("147 ms"). A run of posts fixes Claude's own first pass ("Claude gets this sidebar wrong unless you teach it"), which makes their details a checklist for `uiux`'s own output (redesign-recipe.md, § Details a first pass misses). For `uiux`'s step 6, add the measure: under the before and after, name the one number that changed ("toggle travel 192 px to 0 px").

Ariakit's other 39 posts: 4 opened and found to be tips, and 35 typed from their captions alone (33 tips, 2 promotion) and not opened. Among those 35 are component reels (tabs in detail, checkbox and checkbox-card recipes, a text field, breadcrumbs, tooltips) that may show more of their own screens; a later run can fetch them. The tips whose details reappear in the designs above are folded into the recipe's § Ariakit's look.

**Adrien:** short videos of a generic draft, then the rebuilt screen, told as the tool or preparation that got there; faults are named in a line ("purple gradient included"), seldom marked on screen. Adrien's other 484 posts: 475 typed from captions as tool promos, tips or personal and not opened, and 9 opened that give no block: tool walkthroughs, a brand-identity carousel, and a van landing page (DMp8RSKojst) shown too briefly to rebuild.

**Sources read and links.** Read 08/12/2026 (Mahsa), 09/12/2026 (Ariakit) and 10/12/2026 (Adrien); quotes are on the pages.

- Adrien Ninet's posts: https://www.instagram.com/adrien.ninet/ (502 of 502 reached; typed by caption as 0 redesigns, 5 concepts, 8 unclear, 15 tips, 415 tool posts, 59 personal; 27 fetched, 0 failed, giving 18 design posts in 15 blocks).

- Ariakit's posts: https://www.instagram.com/ariakitjs/ (47 of 47 reached; typed by caption as 1 redesign, 2 concepts, 6 unclear, 3 borderline, 33 tips, 2 promotion; the 12 that were not plain tips or promotion fetched in full, 0 failed, giving the 8 design posts in the recipe and 4 tips). Most of their reels are music with the words on screen, so the slide and frame text is their voice.
- Mahsa's posts: https://www.instagram.com/uidesignmahsa/ (99 of 135 reachable from the grid; the 22 design posts in the recipe). Her principles article: https://www.linkedin.com/pulse/ux-design-strategy-initial-steps-mahsa-nasiri
- Carbon: one primary action, https://carbondesignsystem.com/patterns/common-actions/ ("a single primary button with all others being secondary"); tables, toolbar, batch bar, row heights, https://carbondesignsystem.com/components/data-table/usage/
- Atlassian: one page header per page, https://atlassian.design/components/page-header/usage
- NN/g: heuristics for complex applications (stable placement, accelerators, long waits, error prevention), https://www.nngroup.com/articles/usability-heuristics-complex-applications/ ; progressive disclosure, https://www.nngroup.com/articles/progressive-disclosure/ ; complex application design, https://www.nngroup.com/articles/complex-application-design/ ; complex-app users, https://www.nngroup.com/articles/complex-apps-users/
