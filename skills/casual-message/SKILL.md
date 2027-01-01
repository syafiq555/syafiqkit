---
name: casual-message
description: >
  Write a short message in the sender's own voice to a person or small group: a WhatsApp reply, a Chat DM, a reply on a team thread. Use whenever someone wants to answer, nudge or tell someone, even if they never say "message". Phrases: "reply to X", "what should we reply", "make it sound like me". A multi-point post to a space is gchat-format.
---

# Casual Message

Write what the sender would have typed themselves, only faster. The goal is a message the recipient can read and answer in seconds, in the sender's language, spelling and bubble shape. The sender's own sent messages are the style guide, so read them first; with none, draft from the Malay defaults below and say outside the draft that a couple of sent messages would let you match them (📖 `references/incidents.md#sent-messages-style`).

## What separates this from `gchat-format`

A reply to a project's customer or student goes to its own customer-facing skill where it has one (its CLAUDE.md names it).

`gchat-format` converts a document that exists independently of who reads it (a release note, a status update). This skill writes a message to a person. The destination is not the axis: a Chat DM to a colleague belongs here, a WhatsApp broadcast to a client group may not. A WhatsApp Status caption is neither: one plain paragraph whose links can't be tapped, sent to the sender's own chat to forward (📖 `references/worked-cases.md#status-caption`).

When the ask doesn't settle it, route by what the recipient does with it: read and reply is a message, forward or refer back is a document. These are documents too: a new space post with several separate points (`gchat-format` § Is this a document; 📖 `references/incidents.md#heads-up-as-message`); a review of a colleague's work they asked to have checked, even in their thread, each fix under a heading with now, why and the change; a message with a table (`gchat-format`); a space draft with three or more paragraphs on different topics and no heading. Worked cases: 📖 `references/worked-cases.md#message-or-document`.

## Read the destination chat first

A draft is wrong when the point is already answered or asked (here or elsewhere: then acknowledge it instead of repeating it) or someone still waits on the sender. So read the destination chat's recent messages wherever a tool or file shows them, refreshing when their newest is minutes old, since more may have landed. A remembered chat name can be stale, so where it reads empty or long-quiet, list the chats or ask. Say outside the draft what changes it, or that you couldn't read it.

Asking again for what they already said reads as not having read it, so put any "ok?" or other ask through `references/structured-messages.md#ask-gate` first: search the whole chat and any recorded call by the topic's words, and read the request you are answering, whose class covers its sub-cases. State what they asked for, or what is the sender's own call, as the plan (📖 `references/incidents.md#already-asked-earlier`). A suggestion gets the same search, in the project's records too, for what the people it affects have already refused, since the sender would be proposing it again in their own name (📖 `references/incidents.md#already-refused`). A question already asked in this chat stays asked once, even when the request lists it (`structured-messages.md#reply-to-their-message`, its last paragraph).

A "done" under the sender's own unanswered ask reads as asking and not waiting. So check their last message there before any follow-up, and where it asked something still unanswered and they have since acted, edit it to read as done (`structured-messages.md#unanswered-ask-then-done`).

## Replying to their message

Answer the message being replied to rather than summarising it back, finding it first: it may be pasted, screenshotted, or sit turns earlier in the prompt to another skill. Relayed text in someone else's first person reads as the user's own words, so check before treating it as context. Before replying, open `references/structured-messages.md#reply-to-their-message`, which covers restating their point, answering past their doubt, a question about their own draft, a non-technical reader's word for a mechanism.

**Someone sending a run of messages or voice notes gets one reply, once they stop, that covers every point**, since a reply to the latest one reads as the rest unheard. While they are still going (they said more is coming, or the last landed moments ago), say what has arrived and wait, with no draft to send yet. A point the sender has no view on gets a short "noted" or is named outside the fence as left out, and a long run is grouped into two or three parts.

Before telling or replying to a client about a problem they raised or something the team fixed, or to a colleague who asked for a task, open `references/client-messages.md#client-replies`.

An answer that doesn't fit the question, or names something it never offered, usually means the question was unclear: before arguing, re-ask in plain words, trade terms included, with the thing itself attached (📖 `references/incidents.md#answer-past-question`).

## Register is inferred, not asked

Read the register off the phrasing; its degree follows who they are (📖 `references/worked-cases.md#register-from-phrasing`, which also shows a gist). When the relationship isn't established, ask about the relationship, not formality. One case does not infer safely: a named client contact, or in Malay anyone senior (a boss, a director), where `saya`-with-title and casual differ most. Ask even when the relationship looks well established, unless the user's own instructions record how they write to that person or role; then draft in that register and name it in one line outside the fence (📖 `references/worked-cases.md#client-by-phrasing` for a client who lands here by phrasing alone).

`aku`/`saya` and `kau`/`awak`/`you` track the relationship, not the sentence's formality. Take them from the thread or the sender's draft; where neither shows them, it is a per-sender preference you cannot infer, so ask, alongside the client-contact question (📖 `references/worked-cases.md#pronouns-and-names`). The greeting name follows the same rule: from the thread or how the sender refers to the recipient, else ask.

A supplied draft or the thread's messages are the register; match it as it stands, and what is already shaped as the message goes as typed. A gist is not a draft: a line the sender types to you in shorthand or another language is the point to make, and shown as typed it goes out in the wrong language, so reword it into the thread's language and their voice first.

**A draft sounds like the sender when each particle, filler and closing question already shows up in their own messages**, since one they never type reads as someone else writing in their name. **Writing to someone above the sender (a boss, a director), a proposal offers help and leaves the decision with them** ("if u want, we can…"), because a line granting permission or announcing how things will run reads as the sender being the boss. Each paragraph opens on what it follows from, so the point doesn't arrive out of nowhere.

**A softer redraft ("too targeting", "not rude", "more empathic") changes the wording and keeps every point the sender gave, adding none**, since the points are why they are writing: move blame from the person to what happens ("after it's built it doesn't get checked"), leave out a new thank-you or offer, then check the redraft against their own lines, first message included. Name any point you would leave out outside the fence, for them to decide (📖 `references/incidents.md#softened-points-kept`).

**A made-up status, answer or reason goes out in the sender's name, so where neither the request, the thread nor the record gives one, the draft carries a visible placeholder ("[alasan]") and you say outside the fence what is missing.**

## Language

**The thread's language decides the draft's language**, not the language the sender used to instruct you: match the user's draft, the thread, or how they phrased the request, and ask when nothing establishes it. A section on how the user writes messages, in their own instructions (global CLAUDE.md or a companion it points to), comes before all of this and outranks every default here, even when the thread shows the register, since it carries rules no thread shows (how a client ask is worded). Code-switch (Manglish) if the user does. Before drafting in Malay, open 📖 `references/casual-malay.md` for fallback spellings, particles, code-switching and a register table.

Before drafting in English, open `references/wording.md`: result before cause, plain words for the reader, how asks and corrections read. The Malay defaults below suit a short conversational reply to a peer, and the sender's own messages beat them. A decision-maker question, a dates-or-estimates reply and a client-group post keep their structure, carrying over only spelling and particles.

- Answer each point first, then the reason after `sebab` ("memang issue", "tak jadi issue"); bubble breaks follow the next section.
- Stop once what the peer's message asked for is answered, since anything past it swaps the sender's voice for ours. Answer their greeting in kind (`wsalam` to their salam, plus the name they call the recipient); a parting line or emoji, how to reply, a numbered offer or a time estimate is the sender's to add if asked (📖 `references/incidents.md#closing-line`).
- Lowercase, almost no punctuation, no emoji. Proof goes in brackets as names ("(db1, db2, db3)"), not links or tables.

## What this produces

Short: usually a few lines, often one. A bubble is a topic, not a sentence: one paragraph, with its command or link. A longer reply takes another bubble for a separate next topic or a follow-up, after a blank line so each pastes alone (📖 `references/incidents.md#splitting-bubbles`). A message is not a document: bold headers, regrouping the sender's points by feature and bullets organising them belong to documents, and so do closing lines (📖 `references/incidents.md#closing-line`). The exceptions are a timeline (one `- ` line per dated step) and the alternatives below.

Alternatives the recipient picks from or answers one by one keep `- ` bullets under their question, even to a peer (questions to a client are numbered) (📖 `references/incidents.md#alternatives-bullets`). A pair reads fine inline ("pdf ke excel?"), as do lists not answered item by item; the rest stays prose. A change the sender is proposing, one plan or several options, ends by asking the recipient's view in the sender's register ("what do u think?"), since "which one?" or "is this okay for you?" reads as already decided (📖 `references/structured-messages.md#options-and-priced`). Priced options quote the shortest commitment the reader could take beside any promo term; questions the recipient will put to someone else get a heading and a plain why each. Number a client how-to for a new screen (`references/client-messages.md#client-replies`).

Start on the substance. A line about the message or your checking delays it: how to use the text ("can paste as is"), the sender's checking ("just checked"), a "Yes <name>," or a "Hi <name>," they didn't open with ("Hi" suits answering theirs or starting a conversation) (📖 `references/incidents.md#opener`).

**In any group (a shared Chat space or a WhatsApp group), address whoever has to answer (a nudge or a reply included) by a tag and no typed name**, since a bare "Name," notifies nobody and a sent group message cannot be recalled. In Chat `@Full Name,` (exact display name, then a comma); in WhatsApp `@name` in the text plus `mentions` on the send. A saved contact label ("V") reads as a nickname (📖 `references/incidents.md#mention-display-name`). Unenforced.

A message to a colleague carries what they need to do or know, not the analysis behind it. A preamble, a row-by-row classification, clauses quoted as proof or a closing line narrating the next step is the session's work leaking in; the recipient asks for the rest. A question keeps the sender's lean in one clause, and a draft that argues for an option before the recipient has answered, or lists more than two suggestions, has leaked. Suggestions on their work come when asked, as the one or two that change what they do next. An unasked heads-up is an FYI: the outside answer, the one fact that changes their build, and where the detail lives: the card and tracker row it belongs to, each named and linked, plus the line said on the call when the fact rests on one; how to build it, an offer to take it and the clause behind it wait until they ask (📖 `references/incidents.md#colleague-draft-cut`). A colleague who just took on work the sender covered gets the sender's part as additions to their list (📖 `references/worked-cases.md#colleague-additions`).

Names the session coined mean nothing to the recipient: option letters, slugs, tier numbers and doc anchors are plain words only to the sender. Say what each thing is unless the recipient used the label, name a meeting by what happened in it, and a tracker row by what it asks (📖 `references/incidents.md#coined-names`, worked cases `references/worked-cases.md#coined-names-examples`). Put what the recipient needs in the message, not a pointer to the sender's private workspace. A document they should use goes attached or as its content (📖 `references/incidents.md#repo-file-link`).

Open the matching section before these kinds of message: a team post asking a question only an outside party can answer, `references/structured-messages.md#outside-party-question`; a question, explanation or approval ask to a decision-maker outside the day-to-day work, `references/structured-messages.md#decision-maker-not-in-the-work`; a post into a client group, a list of several questions to one client (a DM included), or a findings reply into a team space, `references/structured-messages.md#client-group-post`; a reply whose body is figures per case (a client choosing gets a picture too), `references/structured-messages.md#figures-per-case`; a heartfelt message to a partner or family, `references/structured-messages.md#heartfelt-partner-family`. Anything that asks a client something or tells them how something runs opens `references/client-messages.md#client-writing` first.

## Speaking for the sender

**A client group message cannot be recalled, so route a client ask before wording it.** Grep the project's CLAUDE.md and CLAUDE.local.md for how client asks route. Where the rule sends it through someone, draft it for that person in the team thread, not the client group, even with that person in it (📖 `references/incidents.md#client-ask-route`). A client who named a direct contact gets a status line and no ask, since the ask was already delegated, and a specialist a short reminder in their own field (📖 `references/incidents.md#direct-contact-named`). Unenforced.

**What someone showed the sender in private is answered to that person only**, since a message to whoever it is about shows who told and cannot be unsent. No "keep this between us" line unless the sender asks (📖 `references/incidents.md#shared-in-private`).

Estimates, a colleague's earlier version and a work split follow `references/structured-messages.md#estimates-and-split`; with dates, estimates or a work split, length follows the content until the sender overrides.

The recipient waits on a promise, so do what this session can do now before drafting, an edit of a few minutes included, and keep promises for what needs their answer or someone else's input (📖 `references/incidents.md#done-before-promise`).

Put a question the sender can answer to the sender first, keeping only the open items the recipient alone can answer, since asking them their own identity or history reads as not knowing them (📖 `references/fact-sources.md#sender-answers`). The sender's own mail and chat count as the sender: for something that recurs (a renewal, a yearly credential, a document sent before), search how it went last time, so the ask names the exact email, step or screen rather than "usually" or "maybe" (📖 `references/incidents.md#sender-answers-first`).

Check "It does X now", or what a setting lets someone do, against the live system on the environment the message names, not the build: a present-tense line about production verified only by unit tests or a deploy log is unverified. Where the precondition is missing, say what it waits on ("once the import runs") (📖 `references/incidents.md#live-system`).

Our repo proves our side alone, so before a draft says "we need to build X", "X isn't there" or that the work is ours, check every system the asker's question names and read what another system it points at offers (📖 `references/incidents.md#other-system-check`).

Paraphrases and first looks compress events, so take a fact about what a user did, a figure, an item's status or the recipient's own account from the record, and re-measure a figure over the whole population; a draft whose only source was another person's message or a tracker cell is the failure (📖 `references/incidents.md#record-not-reading`). Reading each kind of record: 📖 `references/fact-sources.md#record`.

What a third party said travels as their words. When the message relays a client's or vendor's answer, quote the line it rests on (a `>` quote in Chat) above your one-line reading, so colleagues can check it. A reply arguing the recipient already said or decided something quotes the line too (📖 `references/incidents.md#third-party-words`). A clause from a signed document (a quotation, a contract) goes as a screenshot cropped to just that clause, attached, with plain words for what it shows (📖 `references/incidents.md#clause-screenshot`). A result the user asks to pass on (an advisory answer, a review) goes in whole under a one-line intro rather than retold (`gchat-format` § Is this a document).

A message about something on a screen the recipient uses (a change, or something to pick, click or filter, in our product or in their own Excel) goes with a picture of it, one per screen it names; a draft saying "added", "changed", "choose" or "click" about something visible, with fewer files than screens, is short. Capture what they will see, open it, attach it; the WhatsApp order of pictures is in 📖 `references/structured-messages.md#whatsapp-send`.

**A sent capture cannot be recalled and proof reads as the product, so one with a broken part (image, error box, placeholder, a squeezed table) is never sent or cropped.** It goes out once the cause is fixed and the capture retaken, since cropping the break out hides it (📖 `references/incidents.md#broken-capture`). Unenforced.

Check a link in the draft the way the recipient will open it. A file the session made or uploaded is often private to the sender, so open it signed out (or read its sharing) before drafting; if it isn't viewable, ask who should get access and set it, since a "share it first" note is read after the message has gone. The opposite result stops you too: when a file holding people's data opens signed out, tell the sender before drafting rather than pass it as viewable (📖 `references/incidents.md#link-check`). A file named, or whose rows they have to act on, with no link gets its URL in the draft (`gchat-format` § Is this a document), and several files go as one shared folder link (📖 `references/incidents.md#folder-link`).

## Ending the turn

**A message the sender asked to send, where a send tool reaches the chat, goes out in the same turn: show it whole in the reply, since a sent message cannot be recalled, then call the preview and the send.** One ask covers the follow-ups in that conversation. The permission prompt is the one confirmation, so send without waiting for a typed "send" or adding an `AskUserQuestion` Send step before it. End the turn at the draft when they asked for wording alone ("what should I say") or to see it first, will send it themselves, or just declined the prompt (show the changed draft and wait), and when the draft has a choice or fact for them to settle. Enforced by the permission prompt on `message_send`.

**A draft the sender pastes ends the turn.** A skill or tool call queued after it (a `/done`, a commit) buries words they still have to paste, so start a `Skill` or `Agent` call when they reply, not in the draft's message. If the chain has to continue, end the final reply on the draft, word for word (`references/incidents.md#ends-the-turn`). Unenforced.

## Syntax

`*bold*`, `_italic_`, `~strike~` and links are the same on WhatsApp and in Chat's composer. A draft headed for a Chat send tool follows its Markdown instead: open `references/structured-messages.md#chat-send-markdown` first, and quote the earlier message a Chat reply answers. Bullets differ: `* ` in Chat's composer, `- ` on WhatsApp, where a line opening with `*` reads as Chat syntax (📖 `references/incidents.md#whatsapp-bullets`). Drop blank lines inside a WhatsApp `> ` quote, which show as `>`.

A draft for the WhatsApp send tool (`message_send`) goes out as written, as one bubble in the syntax above, and one asking about their photo, list or figure quotes it (`quote`), even when newest, the quote standing in for a greeting or "about X" (📖 `references/incidents.md#quote-not-lead-in`). A file goes in its own send, draft as caption; a `message_edit` replacement changes only what needs fixing. Length limit and picture order: 📖 `references/structured-messages.md#whatsapp-send`.

Anything the recipient has to copy or type exactly (a URL, an event or setting name, a key prefix, a command) goes in code formatting: single ticks inline, triple ticks on their own lines for a list. The draft's own fence then takes four ticks (📖 `references/incidents.md#code-formatting`).

Pauses take a comma or a full stop. Money sums go in words ("720.49 minus 96.55"), since the em-dash check flags a minus sign in a sum. Prefer a bare URL.

The draft goes in one triple-backtick fence, for the copy button. Caveats to the sender sit outside it, and it goes unfenced if the sender asks (📖 `references/incidents.md#fence-unfenced`).
