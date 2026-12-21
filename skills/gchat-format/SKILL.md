---
name: gchat-format
description: >
  Format a document posted to a Google Chat space: release notes, changelogs, status updates. Use whenever a whole team or group should hear several things at once (what shipped, figures, asks), even if they say "tell the team" rather than "update". Phrases: "update to the group", "post this in Chat". One reply to a person is casual-message.
---

# Google Chat Formatter

Convert Markdown or plain text into Google Chat's formatting syntax.

## Is this a document, or a message in your own voice?

The next section's standing says who receives the text; this one asks how dressed-up it should be.

A "reply to X", "tell Y that…", or a message in the sender's own words to a named person is `casual-message`, not this skill: hand off **before** drafting. This shape (fence, bold headers, bullets, formal close) fits a post that exists independently of who reads it, such as a client-group post answering findings and asking several questions, numbered ones included, in the sender's voice, or a list of several questions to one client in a DM (`casual-message/references/structured-messages.md#client-group-post`). A findings reply into a team thread takes this shape too: several messages, each under a `**heading**`, every bullet a full sentence on what the figure means (references/incidents.md#findings-reply-shape). So does a review of a colleague's own work they asked to have checked (slides, a doc, a draft), even inside their thread: each fix under a `**heading**` with what it says now, why, and the change (references/incidents.md#deliverable-review).

**A scope, a price breakdown, an estimate or a status write-up is a document even when one colleague is its only reader**, since they keep it and work from it (or build their own proposal on it): title, headed sections, short factual lines, no "I", "you" or "we", and the detail each item needs (for a scope: what exists, what gets built, what counts as complete, what is left out). The detail comes from what was read or said: a feature, exclusion or day count nobody gave goes under "To confirm" or is left out, since a scope line is a promise at that price. The next paragraph covers answers to someone's message, not this. **Tell: your draft holds prices or scope per module and a line opens "I rechecked" or "you were right"** (references/incidents.md#scope-to-one-colleague).

**When the user invokes this skill by name for a colleague's reply, it supplies the syntax and the fence; `casual-message` still supplies the content.** Read a typed `/gchat-format` as a request for the syntax, not the shape, or the reply comes out as a document: a reason under every point, the question restated, a closing plan. Load `casual-message` and write to its rules (the answer and the sender's lean, one line a point, nothing the recipient already said), then convert here. Each point still says what it means for the reader inside its one line (what the draft says against what the system does, or what the choice changes for the user): a bare label ("3.1 Advanced") is as unreadable as a padded reason. The shape has failed in both directions, so read references/incidents.md#shape-calibration before settling a colleague reply's shape. Figures per case keep a bold label per case and a `- ` line per figure (`casual-message/references/structured-messages.md#figures-per-case`). **Tell: the slash command was this skill and the recipient is one named person, a small group, or a thread those colleagues are already talking in, however many points the draft carries** (a colleague's live thread wants plain paragraphs, not headings, unless the reply answers their request to check their work: references/incidents.md#colleague-thread-reply).

A bare invocation on your own last answer (steps, an explanation) is a message too, since the sender will post it to colleagues: take the voice from their messages in the session and the shape from `casual-message`.

**An "update group" or "update the team" ask is a document, not that reply, and so is any new post to a space with several separate points (a status, figures, an ask, a reminder), however worded.** It names the group, not a person whose message is being answered: a new top-level post with a bold title line, bold section labels and `- ` items, shaped like the sender's earlier update posts there, even when the topic grew from an older thread. Post inside the thread only when the user says reply (references/incidents.md#update-group-in-thread). **Tell: the ask names the group, and your send call carries a `thread` the user never named.**

**"Send X to someone" about a result the session produced (an advisory answer, a review, a report) sends the result itself, not a summary of it.** Convert only its syntax, keep its wording, sections, labels and caveats, and put a one-line casual intro in the sender's voice above it (`casual-message`). A paraphrase reads as the sender's own opinion and drops the evidence labels and owners the reader needs to act on. A result past the send limit (4,000 characters in the gchat tool) is handed over in a fence for the user to paste, not split into a run of sends unless they ask for that (references/incidents.md#summarised-result).

**Any post, edit or reply that names a file (a deck, doc, sheet or recording) carries its link, when its readers are meant to open it.** "Shared with the company" does not make a file findable. Take the id from the task doc, the upload result or the owner's link; failing those, search Drive and match on the id, or ask the sender, never build a URL by hand. Check it opens for the readers the way `casual-message` § Speaking for the sender does, and ask before widening sharing. In a client post, internal files (a costing, a build reference, a task doc) are not linked: link a client copy or say it is available on request (references/incidents.md#file-link-client-post). A repo working file (a task doc, a `decisions/` page) for the team is attached to the send, not linked on GitHub (references/incidents.md#repo-file-attached). **Tell: the draft mentions a file and holds no URL.**

## Whose thread is this? Settle standing before drafting

Ask who the participants are before drafting, since wrong standing gives text that is well-formed and on-topic but still wrong to send. A draft that tells a named person on the other side what to do, @-mentions them with an action item, assigns work to someone who doesn't report to the sender, or closes a discussion that isn't the sender's to close has the standing wrong.

Common case: a vendor or support engineer answering into a **customer's** internal thread, where the sender is a guest. State what the product does and what was found, leave the decision with them, and offer rather than direct where a fix touches their data or tenant. Reversed, it reads as the vendor running their operations.

Before drafting a post a client reads, open `../casual-message/references/client-messages.md`: `casual-message` § Speaking for the sender and § Replying to their message hold in a document too, and that file (§ Client replies for the build-state rule) carries the client rules (suggestions, how-it-runs updates, build state) in full. An internal release note to the sender's own team keeps its build detail.

Inside the sender's own team, an `@` tag asking a colleague to act (check billing, approve, decide) goes in only when the user's request named that ask, because an edit removes the line but not the notification the tag sent; an ask you inferred goes above the fence as an offer (read references/incidents.md#guessed-billing-tag first). Where the user's instructions name an assistant that works a teammate's threads for them (an AI bot added to the space), a post asking that teammate tags the assistant too, with a one-line brief and the source link, when the preview shows it as a member: the instructions say to offer it, and drafting is where it was missed (references/incidents.md#assistant-tag).

**Findings that reach two products' teams go out as one post per team's space, not one combined post.** Sort each finding by which team acts on it and shape each post around that team's open question; a sibling product cited only as evidence stays one line in each (references/incidents.md#split-team-posts). **Tell: your draft for one space has a section about a product that space's team doesn't run.**

## Release notes: shape the content BEFORE formatting

**Where the note is going has usually answered the shape question already.** A destination that has carried release notes before (a tracker list, a Chat space, a wiki page) holds prior entries that set length, structure and voice, overriding these defaults, brevity included. **Open the latest entry at the destination before drafting, and match what it does**, latest by date, not title, since names drift. A format the project's own instructions write down for that destination outranks both the entries and these defaults when `ship` or another skill sends you here. Entries set length, structure and voice, never whether to format: when the user invoked this skill by name and the earlier posts are plain text, the user is asking for the formatting those posts lack, so bold the headings and make the lists real. The case is at references/incidents.md#destination-entries.

**A release note about a changed screen goes out with captures of the built screen**, one set per screen the note names, phone and desktop, each opened first, attached to the post or sent as a reply in its thread, also when drafted outside `ship` and sent through a Chat send tool (`ship`'s `references/ship-deploy-verification.md` § Release Captures). **Tell: the note names a screen and your send call carries no files, or it names several and the files cover fewer.**

A **release note or deployment announcement** (not final prose the user only wants reformatted) becomes a short user-facing announcement, not a work log:

| ❌ NEVER include | ✅ Keep only |
|------------------|-------------|
| HOW it works (mechanics, counts, prefixes, backfill numbers, verification steps) | WHAT changed, in one line, and why it matters to a user |
| Deployment/ops steps ("Deployed to staging", "applied policy", "ran backfill") | A single status line IF relevant (e.g. "On staging for testing") |
| "Still to come" / "outstanding" / caveats / data-integrity notes | - |
| Multiple sections for one shipped thing | One outcome = 1-3 lines total |

**Length follows what shipped, never which environment it shipped to.** A staging deploy of one fix is a one-line note; a staging deploy of ten days' work is not. Size the note from the source: a handful of items compresses to a few lines, sixty items does not compress to sixteen. Where the deploy is large, the environment is one clause at the top ("now on staging"), not a reason to summarise the body away.

**Terseness is the instruction this section can't help over-applying.** The first specifics cut are the ones that made each item land (the figure, the affected count, the before-state), since they look like the "mechanics" the table bans; a count of who was affected is *what changed*, not *how it works*. The case is at references/incidents.md#terseness-sixty-items. **When the source is long, draft at the source's own level of detail and cut only what the ❌ column names.** **Tell: your draft's word count is under half the source's and you reached that by trimming detail rather than by merging duplicates.**

Regroup by feature, not the source's `Added`/`Fixed` split, which scatters one feature across sections. Lead with a prose sentence on what a user can now do that they couldn't before, group the feature's items together (whichever heading they came from), and demote unrelated items under a catch-all. A bug that reads as "this feature now works" goes under the feature. A changelog rarely gives the before-state: ask for it or pull it from the task doc. A note opening with a bullet, every item at one level, means the regroup didn't happen (worked example: references/example-release-note.md).

Before delivering a condensed release note, count the distinct shipped items in the source (each `###`-level bullet under Added/Changed/Fixed, per repo if multi-repo) and the bullets in the output. A lower count is expected only for items deliberately merged as near-duplicates or cut as a caveat or ops step per the table above; a genuine shipped item missing means the condense went too far.

### Progress and milestone posts to a team

**A progress post opens, under its title, with one status line saying whether the work is done and what is left** ("development done and tested on local, only going live left once the client confirms"): a list of what was built leaves readers asking "so is it done?" (17/12/2026, the user's own edit before sending). **A progress or celebration post to a team is the team's news, so it credits the team, never "my cards".** Lead with what the team reached, group by area of the product rather than owner, and keep any ask neutral, naming nobody to chase it. A post listing only the sender's work with a thank-you tacked on reads as self-promotion however accurate it is (references/incidents.md#my-cards-post).

**Credit is per item, and a tool is never the maker.** A thank-you in the opening line does not cover an item that names a tool as its subject ("films are made with motion-clip") instead of the person who made it. For each item, ask who made its source material and name them; the sender's part is the polish or assembly. A how-to for the same team also skips setup its readers already run, such as a tool or plugin everyone has installed, and when they run the same plugin it names the skill (slash command) that drives each step and gives the opening prompt to paste, since a step list without them leaves the reader to rediscover the route (cases: references/incidents.md#credit-per-item and #how-to-skill-names).

### Work not shipped: research, a plan, a proposal

**A post about work nothing shipped explains the situation and what was done; it never reads as decided.** Say what was found (quoting the spec or requirement lines that ask for it), what was done (research, a plan, where it lives), and list every row or card written under a teammate's name in full so they can change it. Open the first post on a topic with "nothing confirmed yet" where true; a follow-up inside a thread that already treats it as open skips the line (a repeated caveat reads as padding there: references/incidents.md#open-line-follow-up). Keep the sender's caveats in their words. A `Decided` heading over a proposal commits the team (references/incidents.md#plan-post-decided). Research the session chose to run says, per section, whose question it answers (the thread's ask, or an open check from an earlier post), and a duty or rule it names says what that duty asks in practice: a section nobody in the thread raised reads as a new worry (references/incidents.md#security-research-post).

## Key Rules

**Where the text goes decides the syntax, and the two Chat routes disagree on `*`.** The rules below are for text **pasted into the Chat app's composer** (the clipboard route), where `*text*` is bold. Text **posted through an API or MCP send tool** (`message_send`, `message_edit`) is read as Markdown: `**text**` is bold, `*text*` renders *italic*, each list item is its own line starting `- `, and a typed `•` runs its lines together. Two plain lines separated only by a line break also join into one paragraph (references/send-tool-route.md#line-breaks). So on that route a multi-point post puts its points as `- ` items under each `**heading**`, with a blank line only between sections (list items and code blocks keep their own lines); a blank line after every plain line leaves white space. Prose stays prose, and lines that must read as a pair (Before / Now) or a numbered list keep a blank line between them. A post that fits the send tool's limit (4,000 characters) goes as one message, never split to look shorter (Syafiq 21/12/2026: "can we include everything 1 message"); only a longer one is split at section boundaries and shown before approval. Write headings and labels as `**bold**`, bullets as `- `, links as bare URLs, and pass the text without the code fence § Output Format asks for, since the fence posts literal backticks. The other conversions (tables to label lines, no em dashes) still apply on this route. The case is at references/send-tool-route.md#asterisk-headings. **Tell: your next step after formatting is a send tool call, and the text holds a single-asterisk heading.**

The clipboard route needs these conversions:

### Headers -> Bold text
All `#` headers become `*bold*`, with the `#` removed.

```
# Title        ->  *Title*
## Section     ->  *Section*
### Sub        ->  *Sub*
```

### Bold
```
**text**   ->  *text*
__text__   ->  *text*
```

### Italic
```
_text_     ->  _text_    (unchanged)
*text*     ->  _text_    (only if it was italic, not bold)
```

Convert bold first, so any `*text*` left afterwards is italic.

### Strikethrough
```
~~text~~   ->  ~text~
```

### Bullet lists
```
- item     ->  * item
* item     ->  * item
+ item     ->  * item
```

WhatsApp takes `- item` instead, and every other conversion here holds there (`casual-message` § Syntax). Numbered lists (`1.`, `2.`) stay as-is.

### Inline code & code blocks
Stay unchanged: Chat supports `` `inline` `` and ` ```blocks``` `.

### Links
```
[text](url)              ->  <url|text>
https://bare-url.com     ->  unchanged (auto-linked by Chat)
```

### Block quotes
`> text` stays unchanged, since Chat supports it.

### Tables -> Bullet list with bold labels
Tables are not supported in Google Chat. Each row becomes a bullet with its first column as `*bold*`.

**Narrow tables (≤3 columns):** each row stays one inline bullet.
```
| Field      | Required | Notes       |
|------------|----------|-------------|
| First Name | Yes      | Tenant name |

->

* *First Name*: Yes, Tenant name
```

**Wide tables (4+ columns):** never comma-join the values, since that is unreadable. Make the first column a **bold label line with no bullet marker**, and each remaining column a dash sub-line. The worked row is at `references/example-release-note.md#wide-table`.

Chat renders `*` as a bullet **only as the line's first character**, so never indent bullets to nest. The label line plus dash sub-lines is also the only reliable way to show several values under a parent. Many rows: offer a trimmed version (totals, or top N). Labels and column headers are `*bold*`, never `_italic_`.

### Em dashes
**NEVER output an em dash (`—`) in converted output**, from the source or from your own prose. Strip the Unicode `—` and the ASCII `--` alike:

```
*Label* — description     ->  *Label*: description
*Label* -- description    ->  *Label*: description
sentence — continuation   ->  sentence, continuation
sentence -- continuation  ->  sentence. Continuation
```

After a bold label, use `:`. In prose, use a comma, full stop or colon, whichever the sentence wants.

**A single hyphen with spaces on both sides is the same clause break, so it is not a fix:** `sentence - continuation` gets rejected the same way. A hyphen belongs only in a compound modifier (`14-day`, `send-date`).

### Unsupported: remove or simplify
`---` rules, HTML tags and nested bold-italic (use `*bold*` or `_italic_`) are removed or simplified; em dashes follow the section above.

## Output Format

**When the destination is an email, not Chat, write plain text**: headings become plain lines, lists keep `-` or `1.`, links stay bare URLs, and no `*bold*` (detail in references/send-tool-route.md#email). The fence, em-dash ban and shape rules still apply: say in one line above the fence that it is plain text for email.

Wrap the entire output in a triple-backtick code fence by default, whatever the copy method. Omit it only when the user explicitly asks for no fence; a prior default of no fence was reverted by the user, so don't reintroduce it. The fence is the final output container: caveats and offers go above it, and nothing follows the closing backticks, since text after the fence reads as part of the message to paste. Label it so its extent is explicit ("copy everything inside the fence below, nothing outside it").

Within the fence: strip inner inline backticks (Chat renders them literally inside a code block), keep blank lines between sections, keep emojis.

## See Also

📖 `references/example-release-note.md`: a changelog-to-Chat transformation showing the regroup, syntax conversion and fencing together.
📖 `references/incidents.md`: the dated case behind each rule that names one; open the anchor the rule gives.
📖 `references/send-tool-route.md`: line breaks on the send-tool route, for a multi-point post sent through `message_send`.
