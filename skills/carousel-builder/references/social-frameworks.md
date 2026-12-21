# Social copy: pick a frame, then strip the AI tells

Read this when writing a post's words (`post.txt` and the slide copy), before the first build. A frame decides what each slide is for; the tells list is what a reader spots as machine-written and scrolls past.

## Pick the frame by what the post does

| Post does | Frame | Slides, in order |
|---|---|---|
| Sells one offer | **AIDA**: Attention, Interest, Desire, Action | Hook that stops the scroll; the problem in the reader's words; what changes for them, shown; the one action |
| Sells a product's details | **FAB**: Features, Advantages, Benefits | One slide per feature, each ending on what the buyer gets, never the feature alone |
| Proves with a real case | **STAR**: Situation, Task, Action, Result | Where the customer was; what they needed; what was done; the result as a figure with its condition |
| Explains a change or an idea | **SCQA**: Situation, Complication, Question, Answer | What everyone knows; what broke; the question that raises; the answer, then how to act on it |
| Argues an opinion | **PREP**: Point, Reason, Example, Point | The claim; why; one real example; the claim again as the takeaway |

One frame per post. Slide 1 is always the hook and the last slide the action, whatever the frame (SKILL.md § 2). A frame with no real material behind a step (no customer for STAR, no figure for the Result) is the wrong frame: pick another rather than inventing the step.

Sources: AIDA, `en.wikipedia.org/wiki/AIDA_(marketing)`; STAR, `en.wikipedia.org/wiki/Situation,_task,_action,_result`; SCQA is the introduction from Barbara Minto's Pyramid Principle; PREP, `strategiccommunicatorinstitute.com/frameworks/prep`. FAB is long-standing sales practice with no documented origin found; it stays because it maps cleanly to feature slides. Other acronyms that circulate on social media (HERO, HEAR, CARS, QUEST, SDS) had no credible source when checked (03/12/2026), so they are left out.

## Tells that read as machine-written

The word list the checker enforces lives in `rules.json` `banned`; the template ships a starter list, and a series adds its own. The fuller list for page copy, with why each word fails and what to write instead, is `../taste/references/copy-tells.md`; use it for the read-through. What a word list cannot catch:

- **"Not just X, but Y"** and "It's not X, it's Y": a contrast with a claim nobody made. State Y.
- **Emoji at the start of every line or heading.** The checker blocks emoji by default; a series that allows them still keeps line starts free of them.
- **Bold on every other phrase.** Bold one thing per slide, or nothing.
- **Groups of three by reflex** (fast, simple, secure). A weak sign alone, since people write in threes too; it counts when every list on the post has three items.
- **A claim with no reference**: "+40%" with no "vs last month", "thousands of customers" with no number. Give the comparison and the source, or cut it.
- **A hook that fits any product** ("Ready to level up?"). Swap in a competitor's name; if the hook still works, rewrite it with this product's own nouns.

Source for the contrast frame, emoji, bold, threes and the starter vocabulary: Wikipedia's "Signs of AI writing" (`en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing`), which itself warns these are signs to check, not proof.
