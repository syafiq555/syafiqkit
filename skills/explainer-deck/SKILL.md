---
name: explainer-deck
description: >
  Build a Google Slides or .pptx explainer deck: each mechanism beside one worked example,
  checked against source. Use whenever someone must explain how a system, process or contract
  works, even unasked for slides. Phrases: "make a deck to explain X", "make the deck more
  visual". A page read alone is understanding-guide.
---

# Explainer deck

The audience hears you talk and has never read the source. A deck that lists steps fails them twice: they read instead of listening, and a step name says nothing about the rule behind it. So every rule they must grasp gets **the thing itself drawn** (how a fee is cut, how a cart splits, what happens when parcels combine) beside **one worked example in real figures**, with talking points in the speaker notes, not on the slide. One running example (one order, one customer, one case) threads through every slide, so figures stay comparable and the audience follows a story, not a catalogue.

## 1. Research and outline before building

A draft from memory is an untested design, so start from how strong teams present this kind of thing. The rules this skill already carries came from that research: one story, then the others (GOV.UK service demos); titles that state the point (assertion-evidence); narration in the notes, not on the slide (Mayer's redundancy principle, Duarte); things compared side by side (Tufte); a progress strip; open points shown where they arise, then gathered once.

A wrong claim or picture is cheapest to change before anything is built, so the research ends in a slide-by-slide outline in the reply that the user approves: per slide, its type, its short heading, the one claim, and for a mechanism, which picture and which example.

How much goes on the slide depends on the presenter, so find out from them whether they read speaker notes at all, how they want them (talking prompts or full script), and whether the audience gets the deck afterwards (a deck read later needs more on the slide). Notes are wasted on a presenter who does not read them, so write each slide's `sub` as the line they say aloud, ending in the question the room must answer, and put that question in `waits_on` on a coloured box (`decideInk`/`decideBg` in `theme`) (08/12/2026: "i don't really read the notes so how ?").

## 2. Write the deck as data

The deck is one JSON spec. `scripts/build.js` checks it and draws it, so you write content and the script owns layout. The slide types, the 10 picture kinds with their limits and the source-checking fields are in 📖 `references/spec.md`, worth reading before writing a spec, and `example/deck.json` is a small complete one to copy from.

The source checks run only when the spec lists `sources` (and `facts` or `workings` for figures); without them the build prints `UNCHECKED` and verifies nothing.

Sources are text files cited by line, so convert a PDF, .docx or .xlsx with `doc-to-md` first and cite the converted file's lines. Vendor docs hosted on ReadMe usually serve each page as markdown when `.md` is added to its URL, and the site's `/llms.txt` lists every page, so `curl` them into the deck's sources folder, which keeps the page's exact words.

### Choosing the pictures {#choosing-pictures}

The picture's job is to show the mechanism. The kinds table in `references/spec.md` says what each shows, and `flow` fits where the order itself is the point. `ladder`, `panels`, `compare` and `ledger` fill with bullets in boxes, which a presenter cannot talk through, so where a built-in kind would only restate a list, draw the idea yourself and place it with the `image` kind, with the consequence pictured: a menu bar with every module lit after a fault, the wrong customer's record filling up, a struck-out check beside the line that replaced it (03/12/2026: three such slides came back "hard to explain when presenting"; redrawn, the deck scored 12 to 18 of 20).

A drawn picture works when it fills its frame and reads from the back of the room. Write each one as a `<figure id>` in one HTML file sized 1184 by 374 CSS px (the full-width picture area), with body text about 18 px or more: content centred in padding at 14 px rendered at a 9 to 11 px cap height in Google's render and left the slide's bottom fifth empty (16/12/2026; CSS `zoom` on the content block is the quick fix). A mechanism slide with `waits_on`, `rule` or an example shrinks the picture area from 470 to 374 px high, so a picture that needs the full 1184 by 470 omits them and carries the open question inside itself. An `example` box earns that space by holding figures the picture lacks, so one that restates the picture goes. Render with `NODE_PATH=~/.cache/explainer-deck/node_modules node <skill>/scripts/render-figures.js pictures.html <id>...` (PNGs land beside the HTML), then open each PNG before building and let `scripts/measure-figures.js` report smallest text, lowest contrast and fill, so numbers decide. The figure check reads the visual's `text`, not the PNG, so the two have to stay in step.

Where the real thing exists, show it, not our simplified version. Show a client's own spreadsheet as their tab, a captioned excerpt with a red box on the row the point rests on, on a full-width `image` mechanism slide (a `screen` slide caps the picture and leaves the lower half empty); 📖 `references/client-spreadsheets.md` has the route, `scripts/crop-sheet-rows.py` and the cleanup, worth reading before a slide shows their rows. In a progress, checkpoint or demo deck, show what was built with the `screen` slide type, a `stills` render of the actual app beside what it does; a reader takes every bullet as visible in the picture, so mark anything the screen does not show "Also built:".

Each mechanism a person goes through needs two slides side by side in the deck, a `journey` slide and then the mechanism slide. The mechanism shows the rule; the journey shows ONE named person's moments (a picture, what they do, where it happens), with everyone else's work under an "out of their sight" line, the shape journey maps and service blueprints use (NN/g: "Provide one point of view per map"). Both are needed: a swimlane of every actor's steps reads as "all I see is a bunch of boxes", and swapping the mechanism pictures out for journeys loses the logic the audience asked for. Two outcomes on one row read as one sequence, so put alternative paths on the second row (`under`). Where the client has not chosen between two options, "Option A" and "Option B" read as a menu, so draw one journey for what gets built and an "If ... instead" slide for the other.

### Labels and wording {#labels-and-wording}

A full-sentence heading reads as a paragraph and wraps to two lines, so keep a heading to 3 to 5 words, with the claim as the smaller line beneath (`sub`). A label should say what it is, as "In the source" and "Waiting on" do and "The rule" does not; `strip_label`, `waits_label` and `example_labels` take the audience's own words (e.g. "In the quotation", "Decision tracker").

Where the source is code and the audience doesn't write it, the picture says what happens and the code stays in the kicker. Citing every mechanism pulls the code's own words onto the slide (routine names, snippets, "endpoint", internal field names; a file name, function name or code in a picture or table cell is the symptom), and a manager reads none of them (03/12/2026: "a lot, a bit hard to understand, not straight forward"; rewritten in plain words it scored 17 of 20). So write each step as the event ("Results saved to the wrong customer", "Asks: is this a real customer? → answer ignored → saves anyway") and keep file and line in `kicker`. Show a code panel only under a plain row that already says the same thing, and limit the glossary to the few words the room will hear, each with an example, since a manager reads neither code nor a long word list. The finish line is that the reader would not have to ask about any word on any slide, checked by reading each slide's text as them before building.

### Figures and open points {#figures-and-open-points}

The audience should be able to tell where every figure came from. Each example is `quoted` (from the source or the running case), `worked` (we calculated it from the source's rates, with the working in a `workings` file) or `made_up` (shows the mechanism, invents nothing the source leaves open). A figure we derived is `worked`: the checker enforces this, and review kept finding derived figures under the "from the source" badge. `quoted` also needs a `facts` file or cited lines near each figure, so a picture of TSB's own arithmetic is `worked`. A `worked` picture slide with no example box draws the `example_labels.worked` badge at its top right, so word it for what it marks ("Worked out by TSB"; "Suggested" is for the deck's suggestions).

What the source leaves open is part of the rule. A default, rate or day count it does not settle is a gap the slide shows, naming who decides in `waits_on`. A default is also half the rule, so a rate with a per-party override, a premium tier or a start date gets its own slide beside the default figures, in the order the rules apply (a `ladder`). The open questions live in the project's decision tracker or task doc, so check that list once per mechanism before building and put each live question on the picture it affects, named by what it asks (14/11/2026: a fee slide showed only 10% and 3.5%, and the owner asked "what about the override and 12% and all? There's open questions for each one?").

### People and hierarchy {#people-and-hierarchy}

A reader should know whose slide they are on. Without a colour per person and section breaks every slide is the same template (14/11/2026: a team deck read as "generic", scored 14 of 24 on a design critique, with no person colour and no section breaks). So give each person and seller one colour in `parties`, put `owner` on their slides and name them the same way in tables and pictures so cells fill in that colour; open each section with a `section` divider and close on a `hero` slide naming what the deck builds to. For a product with its own brand, take the `theme` from that brand, the coloured `section`, `title` and `hero` slides included (the `dark*` and `hero*` tokens in `references/spec.md`): left at the default they draw near-black, which reads as someone else's template (08/12/2026: "change the black screen").

A deck about people in a hierarchy (uplines, downlines, a team) has one more job, or the audience spends the call asking who is under whom (27/11/2026: a commission deck in letters, then a split diagram, were both sent back). Name the people, giving letters from the source ("A, X, XZ") made-up names that share the first letter so the audience can map back. Draw the tree once, as a real three-level drawing with each person's team bracketed (a `split` reads as two children of the top), and repeat who sits under whom with the `chain` strip on every figure slide where money passes between them.

### Working, story and decisions {#working-story-decisions}

For a source the audience reads and owns, such as a contract or commission plan, show the working in its own words (for code, see the wording rules above). One slide gives the source's formula once, large, with its wording quoted under each part; each figure slide then opens with that formula in one line and labels each term with the source's vocabulary ("differential bonus: her 20% minus his 10%"), since a phrase we coined ("she keeps the difference") came back as "what does it mean?". A formula written as slide text, or the full quoted formula repeated on every slide, both came back unreadable, so typeset formulas and trees in LaTeX and place them with the `image` kind (📖 `references/latex-images.md`).

A point the audience must settle needs somewhere to start, and a table already sorted into "wrong" and "right" leaves the presenter nothing to lead with ("dont know how to start"). Tell it as a story: what happened, then how the source counts it, then what is actually true, with the disputed figure in one highlight colour everywhere it appears. Where the source may be deliberate, have the notes ask neutrally ("is that on purpose, or should it count once?") and say what each answer costs.

A deck that proposes something opens on the audience's side: one introduction slide with what they asked for, what we did about it and what today covers, then what we found, and our suggestion only once the problem it answers has been shown. A suggestion on the second slide asks them to judge an answer before they have heard the question (31/12/2026: an approved outline put it there, and the presenter sent it back: "start with the introduction first dont go directly w suggestion"). Keep the introduction to that one slide, so the answer still comes early, and check the audience's own words quoted there against the slide with the suggestion: "nothing manual" on slide 2 beside four manual steps on slide 7 reads as a broken promise.

A choice the room must make needs our pick and its reason on screen: a three-column table with the pick in a plain cell left the bottom half empty and was read as "four near-identical tables" with "no reason for the pick" (16/12/2026). In place of a `ledger`, draw a decision picture from `templates/decision-figures.html` (`decide-grid` for several small questions, `decide-lanes` for an order-of-work choice), with our pick ticked among the options, one reason per row, and what happens if nobody answers; the drawn grid scored full marks on that criterion.

### Parallel writers {#parallel-writers}

Parallel writers (one agent per section) work well because the spec is data. Each does well with `references/spec.md`, its section's sources, the running example's fixed facts, and a sanctioned empty answer for every field it might be tempted to fill with a guess. The quote check proves the quote exists, not that the claim beside it is right, so read every figure and `waits_on` it returns against the source.

## 3. Build

```sh
npm install --prefix ~/.cache/explainer-deck pptxgenjs lucide-static @resvg/resvg-js playwright     # once; keep all four in that package.json, or a later install removes the rest (playwright only for render-figures.js)
NODE_PATH=~/.cache/explainer-deck/node_modules node <skill>/scripts/build.js deck.json out.pptx
```

`--check` validates without drawing. The build refuses anything over a limit in `references/spec.md` (word counts, flow length, parts that don't add up), an undeclared party, an em dash, a quote or figure the cited sources don't support, and a journey screen, tool, condition or icon that breaks its rules there. Each refusal stands for a slide that once broke on screen or misled someone, so fix a refusal in the spec and leave the check as it is.

Where a deck needs a slide type the script lacks (a custom end summary, an agenda per session), add it to the script as a new type or kind: every slide built from the same code stays consistent, and a layout fix reaches every slide of that kind.

## 4. Check what Google drew

Google Slides lays a converted .pptx out itself (it ignores shrink-to-fit, substitutes fonts and breaks lines differently). The script sizes text itself for that reason, but only Google's render is evidence. 📖 `references/google-slides.md` covers upload, re-upload at the same link, export and what to look for.

A rebuild overwrites the edits people made (unenforced), so a deck that people edit by hand, or whose link the audience already holds and the sign-in cannot write, gets changed in place instead: follow 📖 `references/google-slides.md#hand-edited-deck`, reading it before the first edit.

Overflow, overlaps and words broken mid-way pass every check above and show only in the slide image, so open each one you changed. Check too that a screen's own page title reads at least 14 px tall in Google's render (pdftoppm at 96 dpi). Below that, crop tighter (a smaller font shrinks it further), or move the picture to a `mechanism` slide with an `image` visual, which takes the full width (a form sketch read at about 10 px on a `screen` slide and 19 px full width).

A request to polish the deck, or to use design skills on it, asks for a design pass on that render, and a rebuild that passes the checks is not one (09/12/2026: a deck re-uploaded after a rebuild alone was stopped with "already polish with design skills ?"). Run `impeccable` critique (with `uiux` or `taste` where they fit) on Google's slide images, fix through the spec and the authored pictures, then rebuild and look again. A "polished" deck is ready to go out once a design skill has run on its render, not before.

Google drops a `video` slide's clip (embedded to play offline, `references/spec.md`) on conversion, so its render cannot show it. Check the clip in the .pptx itself (`unzip -l` lists `ppt/media/*.mp4`) and play it once in PowerPoint or Keynote before the room does.

## 5. Hand it over

### Sharing {#sharing}

What someone has opened cannot be taken back, so who can open the deck is the user's answer, got before sharing it: the team's domain, named people, or anyone with the link (unenforced). Anyone-with-link also reaches whoever the link is forwarded to, which matters when the deck carries internal notes.

The hand-over is a link (Google Slides) or the file, and it is done when the audience can open it. A deck uploaded with a sign-in is private to that account until shared, so set the chosen audience with the gsheets MCP's `drive_file_share` on the deck's id (it covers files that sign-in uploaded) and, for anyone-with-the-link, confirm it opens signed out (`curl -sL -o /dev/null -w '%{http_code} %{url_effective}'` stays on the deck, not a sign-in page). Without that server, hand the user the audience to set in Drive's Share dialog.

### Client copy {#client-copy}

Speaker notes travel inside the file, so whatever they say reaches the client with the deck and stays with them (unenforced: the build cuts cues only when asked). Build a client's deck with `"notes_for": "client"` (📖 `references/spec.md`); for one that people edit by hand, read and fix its notes in place instead (§ 4). Either way, grep the built notes for the team's cue words before sending. The client build cuts a cue and keeps the fact after it, so write each cue as a prefix ("Raise row 7: a refund after payout comes off the next payout"); cutting whole cue lines once lost the facts they carried.

Give a deck that may reach a client later the sender's logo from the start (`logo_on_dark` and `logo_on_light`), even while it is internal: the user's "might show to client too" is that signal.

### Before it goes out {#before-it-goes-out}

The audience sees whatever the spec holds, so take internal session agenda slides and lines like "the page runs on my laptop" out of it first. A deck saying where work stands today also gets every line resting on someone outside the team (a client, a vendor) read again at its newest source (chat, email, tracker, test sheet, recorded call), since the build compares them only with the facts file you wrote; one you cannot check reads "not confirmed". The user presents what you built, so tell them what it assumes: which slides use made-up numbers, and the open points the deck raises. Keep the spec and sources together in the project, so the next revision is an edit and a rebuild.
