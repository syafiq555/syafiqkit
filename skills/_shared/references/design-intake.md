# Design Intake: Catch What They Want Before Building

Read by every design, still and motion skill (`uiux`, `taste`, `impeccable`, `motion-clip`, `product-still`, `carousel-builder`, `emil-animate`, `emil-choreograph`, `emil-design-eng`, `emil-gestures`, `emil-remove-animations`, and `design-handoff` for its goal line and example read) before the first pixel, frame or line of styling.

People asking for design work are often not good with words, and a few words undersell what they picture (the owner, 13/12/2026: "sometimes they are not that good with words in order to give the best result"). A client who could not describe the video style he wanted settled it in one message by sending a TikTok link. So find out what they want cheaply: show rather than ask.

Not here: what to build at all, while the product itself is still open, is `brainstorming`'s. Directions for a screen someone else will design are that designer's: `design-handoff` writes the goal line and reads examples, and offers none.

## 1. Say the goal back, always {#goal-line}

**Step 0, before any tool call that captures, renders, downloads, measures or edits** (reading the task docs may come first), write one line of text in this shape. Each skill carries this line at its top as "Step 0, before any tool call", because a rule met only in this file came too late in testing: three sessions read this file and still captured first.

> **Goal:** for [who sees it], so they [feel or do the one thing]: [what you will make or change].

("Goal: for a driving school's TikTok followers, so they want to book a lesson within 20 seconds: a 9:16 clip of the booking flow.") A line that says the change alone ("the press eases over 100 ms, making it quicker") names no person and no feeling, so it fails: both halves carry the check. Write it before any rendered directions, since one that first appears in the final report is too late to catch anything. It holds for a precise ask too ("make this button 8 px smaller" still gets "so the row stops wrapping on phones"), because a wrong goal caught in one line costs nothing and one caught after the build costs the build. These are the "single message" and "desired behaviour" fields of a creative brief, which practitioners keep even for a small update ([Shopify on creative briefs](https://www.shopify.com/blog/creative-brief): "Even if you have an existing piece of creative that simply needs an update... a creative brief is still important").

Write it once per request, in the user's language, and again when the goal changes; `read-summary` writing it before a hand-off counts, so the owner skill does not repeat it. A half you had to guess carries "(guess)", so a user who answers "ok" knows what they agreed to. The line is a statement, not a question: write it and carry on unless the ask is vague (below). A half you cannot fill from the request and the chat is your first question.

**Then, before the first capture or edit, search the recorded calls** where a recordings tool or meeting notes exist and someone other than the user has a say in the work (📖 `recorded-calls.md`), and write the result as one `Calls:` line under the goal line, since what was said there can change the goal. `read-summary` having done it counts. For a one-line fix, go straight to the edit.

## 2. Precise or vague {#precise-or-vague}

**Precise**: the ask names the thing and the change (this button, slide 3, the intro; its size, colour, words, timing). After the goal and `Calls:` lines, build. An example to copy is precise about the look but not about which part they liked, so it takes § 4's say-back first.

**Vague**: new work whose look or feel is unstated ("lets do a motion clip for tiktok", "the ui very not nice, redesign"), or a change described only by a feeling ("make it better", "lagi best"). Lovable's builder uses the same test: it "doesn't ask about the look when your prompt already describes it" ([Lovable prompting docs](https://docs.lovable.dev/prompting/prompting-library)). A vague ask gets § 3 before any build.

## 3. A vague ask: show directions, ask little {#directions}

In one `AskUserQuestion`, after the goal line (when that tool is unavailable or refused, put the same directions and questions in the reply and stop there; that is the normal fallback, not a failure):

- **Three directions, four at most, each different in kind** (not three shades of one idea). NN/g recommends "a minimum of 3 different design alternatives... 5 is probably the maximum" ([parallel design](https://www.nngroup.com/articles/parallel-and-iterative-design/)); past four, people can no longer say how the options differ.
- **Something the user already knows (their logo, name, palette, a screen used daily) keeps a refined version of itself among the directions**: a round of replacements only reads as throwing away what they had. A creator's "literal icons lose, go abstract" logo method is for a new mark or an asked-for new logo, not a refresh (13/12/2026: nine abstract marks were all turned down, "our previous logo much nicer?", and eight refinements of the existing mic landed in one pick).
- **Pictures for new work** (a new screen, page, video, still or carousel). **A change to something that already exists may use plain-word options, with the current version shown beside them** (the owner's call, 13/12/2026). Words are where it got lost; the picture settles it.
- **Rough is enough**: a style tile, a wireframe-level render, one style frame per video direction plus the storyboard as a list, in place of three finished comps. Fully built options make people stitch parts together into a "Frankencomp" ([Samantha Warren, Style Tiles](https://alistapart.com/article/style-tiles-and-how-they-work)); video studios show style frames and a storyboard before any animatic ([Boords](https://boords.com/blog/the-seven-steps-of-animation-production)).
- **Invite a mix** ("or take A's colours with C's type"), since in NN/g's study the merged design beat the best single one.
- **At most three questions**, drawn from what the request and chat leave open, each carrying an example or a picture rather than an abstract word ("friendly like this, or friendly like that?"). The cap is judgement, not a measured number; what is measured is dropping whatever the chat already answers.

- **Their words, in their own language and register.** Each option is a picture plus one sentence they could say back ("calm and white, like a clinic"). Internal labels (the five direction lines, scores, rubric words) mean nothing to them, so those stay with you. Put whatever they need to choose in the question text, treating a preview as an extra, and let them answer their way: "just say 'the second one', or 'the first but darker'". NN/g's heuristic: "Use words, phrases, and concepts familiar to the user, rather than internal jargon" ([ten heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)).
- **Mark one direction as your pick**, with a one-line reason, so an "ok" has something to accept.

The real build starts once they have picked. **"ok", "whatever you think" or "you decide" accepts your marked pick**: say so in one line ("going with B because it reads fastest on a phone; say if you want A") and build it rough first, so a wrong guess stays cheap. An answer to only some questions settles those; the rest take your stated default.

A clip refresh is the same case in `motion-clip`: ask what the viewer should take away before touching its capture script (incident: `../../motion-clip/references/brief-research.md#refresh`).

## 4. An example they send is the strongest brief {#examples}

A link, screenshot or video the user sends outranks their words, so look at it (download a video and watch the frames; read a screenshot as a rendered thing). Their "nice" is the vaguest word in the request, so the real build starts once they have confirmed or corrected your reading: say back **what specifically you think they like in it** (the pace, the hook, the colour, the captions) and what you will leave out of your version (its brand, its music). Route by what the example is for (a screen, a page, a clip, a still), not by the site it came from. The goal line written before you open it may name the example ("like the clip you sent").

A link that will not open (TikTok, Instagram and Reddit block bots): say so plainly and ask for a screenshot, a screen recording or one sentence on what caught their eye.

When they gave no example and the ask is vague, one of your questions may ask for one: "got any video or page you like? send me the link". Studios routinely ask for examples and pair each adjective with one (Warren, above).

## 5. When nobody can answer {#headless}

A headless, scheduled or `/goal` run writes the goal line and the directions into its report, picks the one that best fits the goal, says why in one line, and proceeds, since no answer can come.

## Where the pictures come from {#pictures-per-skill}

| Skill | Rough directions as |
|---|---|
| `uiux`, `impeccable` | Three quick renders of the key screen, or annotated captures of three reference products |
| `taste` | The five direction lines (product, character, world, moments, signature) per option, with one hero capture each |
| `motion-clip` | One style frame per direction (render one beat) plus its story table as a list |
| `product-still`, `carousel-builder` | A draft of the first still or slide 1 per direction, rendered at its real slot size |
| `emil-animate`, `emil-choreograph`, `emil-design-eng`, `emil-gestures` | New motion: the same element at three feels as short looping clips, or a toggle in the running app, each named in plain words (the owner's call, 13/12/2026: new motion is new work, so pictures). A change to existing motion, or a run nobody can answer: words plus a reference most people know |
| `emil-remove-animations`, `design-handoff` | None: the first only subtracts, and the second leaves directions to the designer. Both still write the goal line, and `design-handoff` puts it at the head of the brief |
