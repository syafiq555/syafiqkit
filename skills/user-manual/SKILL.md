---
name: user-manual
description: >
  Write or extend a small system's user manual: steps, E2E screenshots, Word or PDF editions. Use
  whenever people need written steps, even if they only ask for a guide. Phrases: "write a user
  manual", "buat guide", "we need a guide for the staff". In-app guides go to help-centre, marketing
  images to product-still.
---

# User Manual

A manual is judged by whether a reader finishes a task, so it is organised by what they came to do, not by what the product contains. Get the scope and the shape right first; the file format is the last and cheapest decision.

## Scope from what users do, not from what you just built

The usual failure is documenting the slice of the product you most recently worked in: the guide is internally coherent, covers a fraction of the user's day, and nothing about it looks wrong from the inside. So enumerate the surfaces the user actually reaches (their real navigation, not the routes you happen to know) and check the list against whatever the *client* asked for, where such a statement exists (a requirements message, an activity list, a scoping doc), since it usually names things a feature-shaped reading misses. Where the product replaces something (a spreadsheet, another system, a phone call to head office), a short "what moved, and where it is now" table near the front is often the most valuable thing in the document.

Verify each surface is live and populated before writing about it. A manual describing a screen the reader cannot open is worse than no manual, and deployment claims in internal docs decay silently, so check the running system.

## Shape: tutorials, then task lookup, then reference

These are three different modes and mixing them serves none. Diátaxis (📖 https://diataxis.fr/) is the standard treatment and worth reading once. **Tutorials** are followed start to finish by someone new, in order, on a single path. **Task sections** answer one question for someone who already knows their way around. **Reference** is looked up, mirrors the product's own structure (the menu, the API surface), and stays austere. Lead with two or three tutorials, since that is what a first-time reader needs and what the rest can assume; a section that only describes a screen has skipped the tutorial layer, however good the description.

A tutorial step is one action, one sentence, because Microsoft's authoring research (📖 https://learn.microsoft.com/contribute/content/style-quick-start) finds a reader takes the first sentence, acts on it, and misses the rest: put the explanation beneath the step, not after the action in the same sentence. The same source treats a procedure past ~12 steps as too long, so split it.

Headings name the task, not a question: "Checking your available credit" reads as a manual; "Can I still place an order?" reads as an FAQ, and a document of those is a support page rather than a guide. End each journey on what to do about what was found, because the moment a reader most needs the manual is when the answer is bad news (over the limit, blocked, payment missing), and a section that stops at "here is the screen" abandons them there.

## Screenshots

Capture them from the E2E suite, not by hand: a spec regenerates them as the UI moves, where hand-taken images rot silently until a reader is looking at a screen that no longer exists. Write a dedicated capture spec rather than reusing the regression specs, whose screenshots are incidental and commonly `fullPage: true`, which composites a fixed sidebar over the page heading. Take viewport shots, after the network settles and scrolled to the top.

Write to a path that is actually committed: test-output directories are usually gitignored, so shots landed there vanish from the commit and the manual ships with broken images. `docs/<thing>/images/` works.

Fixtures are often empty, and an empty screen teaches nothing: a list rendering "no records found" shows layout and no content. Look for an account with real data, and prefer the state that shows the interesting case (a blocked order, a populated cart, an error banner) over the happy path.

⚠️ Open every screenshot before writing prose around it. A passing spec proves the page returned 200, not that the image communicates: it can be mid-load, mid-animation, or of a screen that is not what its route name suggested. Reading them also corrects your own model of the product (a screen labelled "purchase orders" may be a different journey than you assumed, and describing it as the wrong one sends readers to the wrong menu).

## Small system or big system

A manual suits a small system: one audience, a handful of screens, a document read through or signed off. Once the readers are several roles of a big, changing app who look things up mid-task, the same Markdown is better served inside the product as a help centre: invoke `help-centre`, which owns that size judgement, converting a manual, and the build. The writing rules above still apply to every page it serves.

## Word and PDF editions

Generate them from the Markdown, which stays the single maintained copy. The formal apparatus a printed manual carries (title page, revision history, numbered chapters and figure captions) belongs in a build script, so the source stays readable on its own. Strip in the build what only makes sense on a doc site: `{#anchor}` syntax renders literally, in-page links go nowhere in print, and a hand-written contents list duplicates the generated TOC. Add generated intermediates to `.gitignore`.

`pandoc` handles `.docx` including embedded images: `--toc --number-sections --reference-doc reference.docx`, where the reference doc comes from `pandoc -o reference.docx --print-default-data-file reference.docx` and controls the Word styling. For PDF, `md-to-pdf` with a print stylesheet; add explicit page breaks so a step list never separates from its screenshot.

Skip the regulated-industry apparatus (approval sign-off blocks, document classification markings, control numbers) unless the manual is genuinely entering a compliance process; on an ordinary product guide it reads as theatre.

⚠️ A build reporting success is not a document: a missing-image `.docx` opens fine and looks complete until someone scrolls. Unzip the `.docx` and confirm `word/media/` holds the images and `word/document.xml` holds the TOC field and the heading hierarchy.

## Verify before handing over

Check that every image path resolves and no image is orphaned; both fail silently. Re-run the capture spec from an empty directory to prove it reproduces exactly the set the manual references, which is what stops the images rotting.

Say plainly whose data the screenshots show. Fixture figures in a guide going to real customers is a judgment call for the user, not a detail to leave implicit.
