---
name: casual-message
description: >
  Write a short message in the sender's own voice to a person or small group: a WhatsApp reply, a Chat DM, a reply on a team thread. Use whenever someone wants to answer, nudge or tell someone, even if they never say "message". Phrases: "reply to X", "what should we reply", "make it sound like me". A multi-point post to a space is gchat-format.
---

# Casual Message

Write what the sender would have typed themselves, only faster.

## What separates this from `gchat-format`

`gchat-format` converts a **document that exists independently of who reads it** (a release note, a status update). This skill writes a **message to a person**. The destination is not the axis: a Chat DM to a colleague belongs here, a WhatsApp broadcast to a client group may not.

The ask usually settles it: "Reply to Syazwan" or "tell the team that…" names a recipient and a speech act; "format this release note" names an artifact. When both seem true (a status update to one person included), ask what the recipient does with it: read and reply is a message, forward or refer back is a document. A timeline posted as a reply, or the session's explanation re-dressed for colleagues, stays a message even via a bare `/gchat-format`. A new space post with several separate points (a status, figures, an ask, a reminder) is a document whether or not anyone said "update group" (`gchat-format` § Is this a document). "Tell the team that…" is a message only while one point follows (📖 `references/incidents.md#heads-up-as-message` when a team post runs past one point). **Tell: your draft for a space has three or more paragraphs on different topics and no heading.**

## Replying to their message

When there is a message being replied to, answer it rather than summarising it back. Find it first: it may be pasted, screenshotted, or have arrived turns earlier as the user's prompt to a different skill. Relayed text in someone else's first person reads as the user's own words, so check before treating it as context.

Before replying, open `references/structured-messages.md#reply-to-their-message`: restating their point, answering past their doubt, the shortest answer to a question about their own draft, and a non-technical reader's own word for a mechanism (their "cache" for a cookie) each have a rule there.

**Before telling or replying to a client about something the team fixed, or to a colleague who asked for a task, open `references/client-messages.md#client-replies`.** The reply reports the result, not how the system works, and the team's build state stays out of it; when asked about effort, price or scope, answer truly, and a limitation, risk or dependency still goes in.

**An answer that doesn't fit the question usually means the question was unclear, not that they chose badly.** Re-ask in plain words with the thing itself attached (a screenshot of the screen or field the question is about), before arguing against their answer; a term of the trade ("byline") is a coined name to them (📖 `references/incidents.md#answer-past-question`). **Tell: your reply argues against an answer that names something your question never offered.**

## Register is inferred, not asked

Do not ask about formality: a second gate only moves the failure one question later.

Read the register off the phrasing: "reply to syazwan" is already casual. The judgement left is degree (a daily colleague differs from a senior manager; both are casual next to a client announcement). When the relationship isn't established, ask about the relationship, not formality.

One case does not infer safely: a named **client** contact, or in Malay anyone senior (a boss, a director), where `saya`-with-title and casual differ most. A client lands here by phrasing alone ("tell X that…" fires whoever X is) and inherits a casual default that is wrong for them. A client relationship carries a register the sender didn't state and a one-line request doesn't show, so ask even when the relationship is well established, unless the user's own instructions record how they write to that person or role; then draft in that register and name it in one line outside the fence.

**Pronouns carry more register than any other word, and `saya` slips through.** `aku`/`saya` and `kau`/`awak`/`you` track the relationship, not the sentence's formality: `saya` to a peer reads as distance, and nothing about the draft looks wrong. Many senders use `aku` with colleagues and `saya` only with clients. Take them from the thread or the sender's draft; where neither shows them, it is a per-sender preference you cannot infer, so ask, alongside the client-contact question. The greeting name is the same kind of fact: docs and CRMs file someone under a name the sender doesn't text ("Ahmad" against "mad"), so take it from the thread or from how the sender refers to the recipient, and ask when neither shows it.

Where the user supplied their own draft or the thread's prior messages, that is the register. Match it rather than improving it.

## Language

Match the language already in use: the user's draft, the thread, or how they phrased the request. Ask only if nothing establishes it.

**If the user's own instructions (their global CLAUDE.md or a companion it points to) have a section on how they write messages, read it before this one; it overrides every default below.** Read it even when the thread shows the register: that section carries rules no thread shows, such as how an ask to a client is worded. A personal section never opened loses to shared examples.

Casual Malay is its own register, not formal Malay made shorter: a trimmed formal sentence still reads like a letter. Manglish follows the same rule: code-switch if the user does.

**The sender's own sent messages are the style guide; read them before drafting.** Where they are in the session, the thread or memory, copy their spelling, pronouns and bubble shape. Without any, draft from the defaults below and say outside the draft that a couple of their sent messages would let you match them (📖 `references/incidents.md#sent-messages-style`).

The defaults suit a short conversational reply to a peer, and the sender's own messages beat them. A decision-maker question, a dates-or-estimates reply and a client-group post keep their structure, carrying over only spelling and particles. Pronouns and the recipient's name follow the pronouns rule in § Register is inferred, not asked.

- **Each point answered first, the reason after `sebab`** ("memang issue", "tak jadi issue"); bubble breaks follow § What this produces.
- **Say only what the peer's message asked for.** No greeting beyond answering theirs (`wsalam` to their salam, plus the name they call the recipient), no closing line, and no numbered offers or time estimate unless the peer asked: those read as AI.
- **Lowercase, almost no punctuation, no emoji.** Tech nouns and verbs stay English and lowercase (issue, dashboard, check, fix). Test each word: would the sender say it aloud? Proof goes in brackets as names ("(db1, db2, db3)"), not links or tables.

📖 `references/casual-malay.md`: a fallback spelling list when the sender's own are unknown, plus particles, code-switching and a register table. Read it before drafting any Malay message.

## What this produces

Short: usually a few lines, often one. A bubble is a topic, not a sentence: points on one topic share one bubble joined with a comma or full stop, and a command or link sits in the bubble that explains it. A reply on one topic is one paragraph, even when it acknowledges one thing and asks another; a second bubble, after a blank line so each pastes alone, is for a longer reply whose next topic stands apart, and a later one can carry a follow-up (📖 `references/incidents.md#splitting-bubbles` when a reply might split into bubbles). No bold headers, no regrouping the sender's points by feature, no bullets organising them (a timeline is the exception: one `- ` line per dated step), no closing line the sender doesn't use, including one telling the recipient how to answer or a parting emoji (📖 `references/incidents.md#closing-line`).

**Three or more alternatives the recipient picks from or answers one by one keep `- ` bullets under their question, even to a peer** (`* ` in Chat's composer, § Syntax; a client group numbers its questions, below). Two options stay inline ("pdf ke excel?"), and so does any list the recipient doesn't reply to item by item: what the sender did, steps to follow, facts, or things the sender offers to do. A run-on line of options can't be answered point by point; the rest of the message stays prose (📖 `references/incidents.md#alternatives-bullets` when a draft lists options). **Tell: three or more alternatives sit inline, joined by commas and "atau"/"or" or strung as back-to-back "... ke?" questions.**

**An opener about the message is the same slip at the top.** A line about how to use the text ("can paste as is") goes (📖 `references/incidents.md#opener`). **Tell: the first or last line of the draft is about the message rather than part of it.** An opener narrating the sender's checking ("just checked") is the same slip about the work, and so is one agreeing with the asker by name ("Yes <name>,", "You're right <name>"): open on the finding.

**A message to a colleague carries what they must do or know, not the analysis behind it.** A question keeps the sender's lean in one clause ("leaning own table so WC emails don't fire"); suggestions on their work keep the one or two that change what they do next. A preamble on why they're asked, a row-by-row classification, clauses quoted as proof, or a closing line narrating the next step is the session's (or a council's or reviewer's) work leaking in; the recipient asks for the rest (06/12/2026: a reply built from a council run came back "seems very hard to understand", and the sent version kept two asks). **Tell: the draft argues for an option before the recipient has answered, or lists more than two suggestions.** In a shared Chat space, the person who must answer (a nudge is exactly this) is addressed as `@Full Name`, their exact display name, never a bare "Name,": the send tool turns only that into a mention that notifies them, and reads a capitalised word right after it as more of the name, so put a comma after the name when the next word is capitalised ("@Ana Lee, V asked") (📖 `references/incidents.md#mention-display-name`).

Before a team post that asks a question only an outside party can answer, open `references/structured-messages.md#outside-party-question`; before a question to a decision-maker outside the day-to-day work, `references/structured-messages.md#decision-maker-not-in-the-work`; before a post into a client group or a findings reply into a team space, `references/structured-messages.md#client-group-post`; before a reply whose body is figures per case, `references/structured-messages.md#figures-per-case`; before a heartfelt message to a partner or family, `references/structured-messages.md#heartfelt-partner-family`.

**Names the session coined don't travel.** Option letters, slugs, tier numbers and doc anchors are plain words only to the sender. Say what each thing *is* ("designers key in the BOQ themselves", not "option A") unless the recipient used the label; name a meeting by what happened in it, and a tracker row by what it asks (📖 `references/incidents.md#coined-names`). A closing "full breakdown is in the doc" points at the sender's private workspace, so put in the message what the recipient needs to act or answer: what stays manual, what to cut, assumptions, open questions. **Tell: a word in the draft first appeared in this conversation rather than in the thread, or the draft points at a file.**

## Speaking for the sender

A reply under the sender's name commits them to what it says. With dates, estimates or a work split, length follows the content rather than the short default, and these defaults hold until the sender overrides them:

- **Work this session can do now is done before the draft, not promised in it.** Do it, then report it. Promise only what needs the recipient's answer or someone else's input (📖 `references/incidents.md#done-before-promise`). A promised second round commits the sender to something the recipient waits for, so an edit that takes minutes is done now. **Tell: the draft says "I will" about something no reply is needed for.**
- **A message saying something the recipient can see has changed (a sheet tab, a screen, a layout) goes with a picture of it.** Capture what they will see (a crop of the provider's own export for a shared file, or a screenshot of the built screen), open it, and attach it to the send; words alone make them open the file to check. Opening it means checking every part reads as the real thing: a broken image, error box or placeholder is fixed at its cause (the missing file, the data) and the shot retaken, never sent or cropped out; where the cause can't be fixed now, say so beside the picture (📖 `references/incidents.md#broken-capture`). `gchat-format` has the same rule for release notes. **Tell: the draft says "added" or "changed" about something visible and the send carries no files.**
- **Drafting anything to a client that asks them something or tells them how something runs: open `references/client-messages.md#client-writing` first.** In short: a question carries the sender's suggestion so "ok" answers it, courteous and never an order, in varied wording, with "Will you be able to" only for the client's own action; a fact only the client holds (bank details, a legal or tax identity, a decision with nothing to go on) is asked open, never with an invented default; a how-it-runs update gives one open door, never a choice per point; a client ask written as a statement is still a question, unless they already said they will do it.
- **A question the sender can answer never goes to the recipient.** Open items from research often concern the recipient's own identity or history, which the sender, as family or a long-time contact, already knows; put them to the sender first and keep only what the recipient alone can answer. The sender's own mail and chat count as the sender: an ask for something that recurs (a renewal, a yearly credential, a document sent before) is searched for how it went last time first, so the ask names the exact email, step or screen rather than a guess at it (📖 `references/incidents.md#sender-answers-first`). **Tell: the draft asks for a recurring item with "usually" or "maybe" where last year's thread would say which.**
- **Estimates, a colleague's earlier version and a work split** follow the rules in `references/structured-messages.md#estimates-and-split`: name the assumptions, diff against the baseline, and estimate only the sender's share.
- **"It does X now" is checked against the live system, not the build.** Deployed, tested code can still do nothing until the data it acts on arrives. Read the state on the environment the message names; where the precondition is missing, say what it waits on ("once the import runs") (📖 `references/incidents.md#live-system`). **Tell: a present-tense line about production that you verified only with unit tests or a deploy log.**
- **A fact the draft states about what a user did, or a figure it quotes, comes from the record, not from someone's reading of it.** Before the line goes in, read the session's own events (`posthog-replay-frames` § 1 for a recording) and re-measure over the whole population (📖 `references/incidents.md#record-not-reading`). The same holds for the recipient's own account, such as whose bank a payout reaches, what role they hold, which screens they have: read their records, never off a name. So does an item's status (a tracker row's, a card's): its last line is someone's reading, so check it per `read-summary`'s Investigation rule. **Tell: a line in the draft says what a user did, gives a count or states an item's status, and the only source you opened was another person's message or a tracker cell.** A how-to answer names every route the product offers, per `read-summary`'s Investigation rule.
- **A link in the draft is checked the way the recipient will open it.** A file the session made or uploaded is often private to the sender, so the link works for them and nobody else. Open it signed out (or read its sharing) before drafting; where it isn't viewable, ask who should get access and set it, then hand over the draft, since a note under the draft saying "share it first" is read after the message has gone (📖 `references/incidents.md#link-check`). The reverse miss is naming a file with no link, as if "shared with the company" let readers find it: the URL goes in (`gchat-format` § Is this a document). **Tell: the draft carries a link and a footnote about sharing it.**
- **What a third party said travels as their words.** When the message relays a client's or vendor's answer, quote the line it rests on (a `>` quote in Chat) above your one-line reading, so colleagues can check it: a paraphrase alone reads as your interpretation. A reply arguing the recipient already said or decided something quotes the line too (📖 `references/incidents.md#third-party-words`). A result the user asks to pass on (an advisory answer, a review) goes in whole under a one-line intro, never retold (`gchat-format` § Is this a document).

## Syntax

`*bold*`, `_italic_`, `~strike~` and links are the same on WhatsApp and in Chat's composer. A draft headed for a Chat send tool follows its Markdown instead: open `references/structured-messages.md#chat-send-markdown` first. Bullets are the exception: on WhatsApp start each with `- `, not `* `, since a line opening with `*` reads as Chat syntax (📖 `references/incidents.md#whatsapp-bullets`).

**Anything the recipient must copy or type exactly (a URL, an event or setting name, a key prefix, a command) goes in code formatting**: single ticks inline, triple ticks on their own lines for a list. The draft sits in a fence, so make that outer fence four ticks to keep the inner triple ticks (📖 `references/incidents.md#code-formatting`). **Tell: the draft asks someone to enter a string in a dashboard and the string is plain text.**

Of `gchat-format`'s `## Key Rules`, take only the inline syntax; ignore its header, table and fence conversions. A message that has you converting a table is a document and belongs there.

**No em dashes.** A hyphen with a space on either side is the same clause break and does not satisfy this: use a comma or a full stop. A `- ` at a line's start is a bullet. That holds when the hyphen does arithmetic too (`720.49 - 96.55` reads as a dash to the sender, and some editors turn it into one), so write money sums in words ("720.49 minus 96.55 plus 231.71 = RM 855.65"), and never use a Unicode minus `−`.

WhatsApp and Google Chat differ on link rendering and strikethrough across clients. Where it matters, prefer the plainest form that works in both: a bare URL rather than a labelled link.

**The draft goes in one triple-backtick fence, so the sender gets a copy button.** The fence is the container, not the register: casual text in a fence still pastes as text, and what reads as over-formal is the document inside it (headers, a reason per point, a formal close), so keep the fence when a draft is called too formal. Anything said to the sender (a caveat, what stays unchanged) goes above or below the fence, never inside it. Leave it unfenced only when the sender asks (📖 `references/incidents.md#fence-unfenced`).

## Ending the turn

**The draft ends the turn.** When another skill or tool call is queued after it (a `/done`, a commit, the rest of a wrap-up), the draft gets buried under that skill's load and output, so the sender scrolls back for words they still have to paste. End the turn on the draft and start the next step when they reply. If the chain must continue, restate the draft word for word as the last thing in the final reply (`references/incidents.md#ends-the-turn`). **Tell: your draft is followed by a `Skill` or `Agent` call in the same message.**
