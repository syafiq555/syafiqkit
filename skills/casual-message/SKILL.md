---
name: casual-message
description: >
  Write a short message in the sender's own voice to a person or small group: a WhatsApp reply, a Chat DM, a reply on a team thread. Use whenever someone wants to answer, nudge or tell someone, even if they never say "message". Phrases: "reply to X", "what should we reply", "make it sound like me". A multi-point post to a space is gchat-format.
---

# Casual Message

Write what the sender would have typed themselves, only faster.

## What separates this from `gchat-format`

`gchat-format` converts a **document that exists independently of who reads it** (a release note, a status update). This skill writes a **message to a person**. The destination is not the axis: a Chat DM to a colleague belongs here, a WhatsApp broadcast to a client group may not. A WhatsApp Status caption is neither: one plain paragraph (Status shows bold and lists raw; links can't be tapped), sent to the sender's own chat to forward.

The ask usually settles it ("reply to Ana" names a recipient, "format this release note" an artifact). When both seem true, route by what the recipient does with it: read and reply is a message, forward or refer back is a document. A new space post with several separate points (a team post past one point) is a document even if nobody said "update group" (`gchat-format` § Is this a document; 📖 `references/incidents.md#heads-up-as-message`). Worked cases: 📖 `references/worked-cases.md#message-or-document`. **Tell: your draft for a space has three or more paragraphs on different topics and no heading.**

## Read the destination chat first

**Before drafting to a chat, read its recent messages where a tool or file shows them**: whether the point is already answered or already asked (here or in another chat: acknowledge, don't repeat), and who still waits on the sender. **Before any ask, search the whole chat, and any recorded call with them, by the topic's words: if they already asked for it or agreed, do it, don't ask** (📖 `references/incidents.md#already-asked-earlier`). If their newest message is minutes old, refresh just before answering or drafting. If the chat reads empty or long-quiet, list the chats or ask: a remembered name can be stale. Outside the draft, say what changes it or that you couldn't read it. **Tell: you opened none of its messages, or only the newest before an ask.**

## Replying to their message

Answer the message being replied to rather than summarising it back. Find it first: it may be pasted, screenshotted, or sit turns earlier in the prompt to another skill. Relayed text in someone else's first person reads as the user's own words, so check before treating it as context. **A question already asked in this chat stays asked once, even when the request lists it.**

Before replying, open `references/structured-messages.md#reply-to-their-message`: restating their point, answering past their doubt, a question about their own draft, a non-technical reader's word for a mechanism.

**Before telling or replying to a client about a problem they raised or something the team fixed, or to a colleague who asked for a task, open `references/client-messages.md#client-replies`.** The reply reports the result, not the mechanism or the team's build state, and offers to make any fix the team can make, never asking the client to. Asked about effort, price or scope, answer truly; a limitation, risk or dependency still goes in.

**An answer that doesn't fit the question usually means the question was unclear.** Re-ask in plain words with the thing itself attached (a screenshot of the screen or field the question is about), before arguing against their answer; a term of the trade ("byline") is a coined name to them (📖 `references/incidents.md#answer-past-question`). **Tell: your reply argues against an answer that names something your question never offered.**

## Register is inferred, not asked

Read the register off the phrasing; its degree follows who they are (📖 `references/worked-cases.md#register-from-phrasing`). When the relationship isn't established, ask about the relationship, not formality.

One case does not infer safely: a named **client** contact, or in Malay anyone senior (a boss, a director), where `saya`-with-title and casual differ most. Ask even when the relationship is well established, unless the user's own instructions record how they write to that person or role; then draft in that register and name it in one line outside the fence (📖 `references/worked-cases.md#client-by-phrasing` for a client who lands here by phrasing alone).

**Pronouns carry more register than any other word, and `saya` slips through.** `aku`/`saya` and `kau`/`awak`/`you` track the relationship, not the sentence's formality. Take them from the thread or the sender's draft; where neither shows them, it is a per-sender preference you cannot infer, so ask, alongside the client-contact question (📖 `references/worked-cases.md#pronouns-and-names`). The greeting name follows the same rule: take it from the thread or how the sender refers to the recipient, and ask when neither shows it.

A supplied draft or the thread's messages are the register. Match it, don't improve it.

## Language

Match the language already in use: the user's draft, the thread, or how they phrased the request. Ask only if nothing establishes it.

**If the user's own instructions (their global CLAUDE.md or a companion it points to) have a section on how they write messages, read it before this one; it overrides every default below.** Read it even when the thread shows the register: it carries rules no thread shows (how a client ask is worded).

Casual Malay is its own register, not formal Malay made shorter; code-switch (Manglish) if the user does.

**The sender's own sent messages are the style guide; read them first** and copy their spelling, pronouns and bubble shape. With none, draft from the defaults below and say outside the draft that a couple would let you match them (📖 `references/incidents.md#sent-messages-style`).

The defaults suit a short conversational reply to a peer, and the sender's own messages beat them. A decision-maker question, a dates-or-estimates reply and a client-group post keep their structure, carrying over only spelling and particles.

- **Each point answered first, the reason after `sebab`** ("memang issue", "tak jadi issue"); bubble breaks follow § What this produces.
- **Say only what the peer's message asked for.** No greeting beyond answering theirs (`wsalam` to their salam, plus the name they call the recipient), no closing line (not even a parting emoji or one telling the recipient how to answer), and no numbered offers or time estimate unless the peer asked.
- **Lowercase, almost no punctuation, no emoji.** Tech nouns and verbs stay English and lowercase (issue, dashboard, check, fix). Test each word: would the sender say it aloud? Proof goes in brackets as names ("(db1, db2, db3)"), not links or tables.

📖 `references/casual-malay.md`: fallback spellings, particles, code-switching and a register table. Read it before drafting any Malay message.

## What this produces

Short: usually a few lines, often one. A bubble is a topic, not a sentence: one topic is one paragraph (even an acknowledgement plus an ask), with any command or link in the bubble that explains it. Only a longer reply takes another bubble, for a separate next topic or a follow-up, after a blank line so each pastes alone (📖 `references/incidents.md#splitting-bubbles`). A message is not a document: no bold headers, no regrouping the sender's points by feature, no bullets organising them (except a timeline, one `- ` line per dated step, and the alternatives below), and no closing line the sender doesn't use, how to answer included (📖 `references/incidents.md#closing-line`).

**Three or more alternatives the recipient picks from or answers one by one keep `- ` bullets under their question, even to a peer** (`* ` in Chat's composer; questions to a client are numbered, below). Two stay inline ("pdf ke excel?"), as does any list not replied to item by item (what the sender did, steps, facts, offers). A client how-to for a new screen is numbered (`references/client-messages.md#client-replies`). A run-on line of options can't be answered point by point; the rest stays prose (📖 `references/incidents.md#alternatives-bullets`). **Tell: three or more alternatives sit inline, joined by commas and "atau"/"or" or strung as back-to-back "... ke?" questions.**

**Questions the recipient will put to someone else** get a heading and a plain why each.

**No opener about the message or your checking: start on the substance.** No line about how to use the text ("can paste as is"), no narrating the sender's checking ("just checked"), no "Yes <name>," or a "Hi <name>," they didn't open with ("Hi" only answering theirs or starting a conversation) (📖 `references/incidents.md#opener`). **Tell: the first or last line of the draft is about the message rather than part of it.**

**A message to a colleague carries what they must do or know, not the analysis behind it.** A preamble, a row-by-row classification, clauses quoted as proof or a closing line narrating the next step is the session's work leaking in; the recipient asks for the rest. A question keeps the sender's lean in one clause. Leave out what the recipient already knows (whose client, which group, their own words). Suggestions on their work are sent only when asked, and only the one or two that change what they do next. An unasked heads-up is an FYI: the outside answer, the one fact that changes their build, and where the detail lives (a tracker row), never how to build it, an offer to take it, or the clause behind it (📖 `references/incidents.md#colleague-draft-cut`). A colleague who just took on work the sender covered gets the sender's part as additions to their list (📖 `references/worked-cases.md#colleague-additions`). **Tell: the draft argues for an option before the recipient has answered, or lists more than two suggestions.** In any group (a shared Chat space or a WhatsApp group), address whoever must answer (a nudge or a reply included) by tagging them, never by a typed name: in Chat `@Full Name,` (exact display name, then a comma), in WhatsApp `@name` in the text plus `mentions` on the send. A bare "Name," notifies nobody, and a saved contact label ("V") reads as a nickname to the group (📖 `references/incidents.md#mention-display-name`). **Tell: a group draft opens "Hi <name>," while the sender's own earlier line in that thread tagged them.**

Before a team post that asks a question only an outside party can answer, open `references/structured-messages.md#outside-party-question`; before a question to a decision-maker outside the day-to-day work, or explaining how something works to one, `references/structured-messages.md#decision-maker-not-in-the-work`; before a post into a client group, a list of several questions to one client (a DM included), or a findings reply into a team space, `references/structured-messages.md#client-group-post`; before a reply whose body is figures per case, `references/structured-messages.md#figures-per-case`; before a heartfelt message to a partner or family, `references/structured-messages.md#heartfelt-partner-family`.

**Names the session coined don't travel.** Option letters, slugs, tier numbers and doc anchors are plain words only to the sender. Say what each thing *is* unless the recipient used the label, name a meeting by what happened in it, and a tracker row by what it asks (📖 `references/incidents.md#coined-names`, worked cases `references/worked-cases.md#coined-names-examples`). "Full breakdown is in the doc" points at the sender's private workspace: put what the recipient needs in the message. A document they should use goes attached or as its content, never as a link into the repo's working files, even with repo access (📖 `references/incidents.md#repo-file-link`). **Tell: a word in the draft first appeared in this conversation rather than in the thread, or the draft points at a file.**

## Speaking for the sender

With dates, estimates or a work split, length follows the content; these hold until the sender overrides them:

- **Work this session can do now is done before the draft, not promised in it.** Do it, then report it. Promise only what needs the recipient's answer or someone else's input, and an edit that takes minutes is done now (📖 `references/incidents.md#done-before-promise`). **Tell: the draft says "I will" about something no reply is needed for.**
- **A message about something on a screen the recipient uses goes with a picture of it**: something changed (a sheet tab, a layout), or something they or someone they brief must pick or click, where the wrong choice costs them. Capture what they will see in the state the message asks for (the right month chosen, not the default), open it and attach it. Every part must read as the real thing: a broken image, error box or placeholder is fixed at its cause and the shot retaken, never sent or cropped out; if it can't be fixed now, say so beside the picture (📖 `references/incidents.md#broken-capture`). `gchat-format` has the same rule for release notes. **Tell: the draft says "added", "changed", "choose" or "click" about something visible and the send carries no files.**
- **Who sends a client ask is settled before its words.** Grep the project's CLAUDE.md and CLAUDE.local.md for how client asks route (often through a lead who raises them, with direct contact kept for named technical people); where the rule sends it through someone, the draft goes to that person in the team thread, never straight into a client group, even when the client person is in that group (📖 `references/incidents.md#client-ask-route`). **Tell: your draft addresses a client person and its destination is a chat the client is in.** Where the client has named someone to deal with directly ("liaise with X directly"), the client's own "anything you need from me?" gets a status line and no ask, and the asks go to X; read the sender's chat with X first, since what X already holds is not asked again (📖 `references/incidents.md#direct-contact-named`).
- **To a specialist, a point in their own field is a short reminder, never the why** ("spf dan dkim set sekali macam biasa ye", not why emails land in spam), and a business choice inside it is left to the person who owns it ("boleh confirm dengan yy"). Check each ask against what the sender can use right now: an ask for something the sender's side cannot yet use (an IP allowlist on a service you have no access to) is dropped, not sent early.
- **Drafting anything to a client that asks them something or tells them how something runs: open `references/client-messages.md#client-writing` first.** In short: readable cold; courteous, never an order, with the sender's suggestion so "ok" answers it, in varied wording; "Will you be able to" only for the client's own action; a fact only the client holds (bank details, a legal or tax identity) is asked open, never with an invented default; a how-it-runs update gives one open door, never a choice per point; a client ask written as a statement is still a question, unless they already said they will act.
- **A question the sender can answer never goes to the recipient.** Open items from research often concern the recipient's own identity or history, which the sender, as family or a long-time contact, already knows; put them to the sender first and keep only what the recipient alone can answer. The sender's own mail and chat count as the sender: an ask for something that recurs (a renewal, a yearly credential, a document sent before) is searched for how it went last time first, so the ask names the exact email, step or screen (📖 `references/incidents.md#sender-answers-first`). **Tell: the draft asks for a recurring item with "usually" or "maybe" where last year's thread would say which.**
- **Estimates, a colleague's earlier version and a work split** follow the rules in `references/structured-messages.md#estimates-and-split`: name the assumptions, diff against the baseline, and estimate only the sender's share.
- **"It does X now" is checked against the live system, not the build.** Read the state on the environment the message names; where the precondition is missing, say what it waits on ("once the import runs") (📖 `references/incidents.md#live-system`). **Tell: a present-tense line about production that you verified only with unit tests or a deploy log.**
- **"We need to build X" or "X isn't there" is checked in every system the asker's question names, not only our own code.** When the question points at another system (an integration, a vendor, the client's own tool), read what that system offers (its docs, API announcements, help centre) before the draft says the work is ours; our repo alone proves only our side (📖 `references/incidents.md#other-system-check`). **Tell: the message you answer names another system and every source you opened is in our repo.**
- **A fact the draft states about what a user did, or a figure it quotes, comes from the record, not from someone's reading of it.** Before the line goes in, read the session's own events (`posthog-replay-frames` § 1 for a recording) and re-measure over the whole population (📖 `references/incidents.md#record-not-reading`). The recipient's own account (whose bank a payout reaches, their role, which screens they have) is read from their records, never from a name. So does an item's status (a tracker row's, a card's): its last line is someone's reading, so check it per `read-summary`'s Investigation rule, which also has a how-to answer name every route the product offers. **Tell: a line in the draft says what a user did, gives a count or states an item's status, and the only source you opened was another person's message or a tracker cell.**
- **A link in the draft is checked the way the recipient will open it.** A file the session made or uploaded is often private to the sender. Open it signed out (or read its sharing) before drafting; if it isn't viewable, ask who should get access and set it before handing over the draft, since a "share it first" note is read after the message has gone. The opposite result needs a stop too: a file holding people's data that opens signed out is told to the sender before the draft, not passed as viewable (📖 `references/incidents.md#link-check`). A file named, or whose rows they must act on, with no link gets its URL in the draft (`gchat-format` § Is this a document), and several files go as one shared folder link, never a link per file (📖 `references/incidents.md#folder-link`).
- **What a third party said travels as their words.** When the message relays a client's or vendor's answer, quote the line it rests on (a `>` quote in Chat) above your one-line reading, so colleagues can check it. A reply arguing the recipient already said or decided something quotes the line too (📖 `references/incidents.md#third-party-words`). A clause from a signed document (a quotation, a contract) goes as a screenshot cropped to just that clause, attached, with the text saying in plain words what it shows (📖 `references/incidents.md#clause-screenshot`). A result the user asks to pass on (an advisory answer, a review) goes in whole under a one-line intro, never retold (`gchat-format` § Is this a document).

## Syntax

`*bold*`, `_italic_`, `~strike~` and links are the same on WhatsApp and in Chat's composer. A draft headed for a Chat send tool follows its Markdown instead: open `references/structured-messages.md#chat-send-markdown` first. Bullets are the exception: on WhatsApp start each with `- `, not `* `, since a line opening with `*` reads as Chat syntax (📖 `references/incidents.md#whatsapp-bullets`). A Chat reply answering one earlier message quotes it (📖 `references/structured-messages.md#chat-send-markdown`).

**A draft for the WhatsApp send tool** (`message_send`) goes out as written, at most 1000 characters: one bubble in the syntax above (each extra one is another prompt). It can tag (`mentions`, `@name` in the text) and quote (`quote`): a draft asking about their photo, list or figure quotes it, even when newest, with no greeting or "about X" (📖 `references/incidents.md#quote-not-lead-in`). A file goes in its own send, draft as caption; a `message_edit` replacement changes only what needs fixing.

**Anything the recipient must copy or type exactly (a URL, an event or setting name, a key prefix, a command) goes in code formatting**: single ticks inline, triple ticks on their own lines for a list. The draft's own fence then takes four ticks (📖 `references/incidents.md#code-formatting`).

From `gchat-format`'s `## Key Rules` take only the inline syntax; a message with a table is a document and belongs there.

**No em dashes.** A spaced hyphen is the same clause break: use a comma or a full stop. Write money sums in words ("720.49 minus 96.55"), never with a minus sign.

Prefer a bare URL.

**The draft goes in one triple-backtick fence, for the copy button**, even when called too formal. Caveats to the sender go outside it. Unfenced only when the sender asks (📖 `references/incidents.md#fence-unfenced`).

## Ending the turn

**A message the sender asked to send, where a send tool reaches the chat, goes out in the same turn: show it whole in the reply, then call the preview and the send.** One ask covers the follow-ups in that conversation. The permission prompt is the one confirmation, so never wait for a typed "send". Stop at the draft only when they asked for wording alone ("what should I say") or to see it first, will send it themselves, must settle a choice or fact in it, or just declined the prompt (show the changed draft and wait). **Tell: your reply ends "reply send and I'll send it".**

**A draft the sender pastes ends the turn.** A skill or tool call queued after it (a `/done`, a commit) buries words they still have to paste, so start it when they reply. If the chain must continue, end the final reply on the draft, word for word (`references/incidents.md#ends-the-turn`). **Tell: your draft is followed by a `Skill` or `Agent` call in the same message.**
