# Casual message incidents

The measured stories behind rules in `SKILL.md`, `structured-messages.md` and `client-messages.md`. Each heading names the rule it backs; the rule stays where its Backs line points, and the story here is its evidence.

## Sender's own messages set the style {#sent-messages-style}

Backs: the sender's own sent messages are the style guide (SKILL.md § Language).

Measured 05/11/2026: a colleague's draft only matched their voice after the session studied WhatsApps they had sent.

## Bubbles and the whitespace they cost {#splitting-bubbles}

Backs: a short reply is one bubble, and a longer one gets a bubble per topic (SKILL.md § What this produces).

Measured 12/11/2026: a six-point WhatsApp drafted as five bubbles came back "too many spaces between the texts", and two bubbles were accepted.

Measured 21/11/2026: a two-sentence Chat thread reply in two bubbles was refused at send, "for this simple message no need the extra whitespace, combine them".

## Closing line on a question list {#closing-line}

Backs: no closing line the sender doesn't use, including a line telling the recipient how to answer (SKILL.md § What this produces).

Measured 2026-10-26: a three-question WhatsApp to a client ended "Reply ikut nombor pun ok 👍", and the sender's own version simply stopped after question 3.

## Alternatives as bullets {#alternatives-bullets}

Backs: three or more alternatives keep `- ` bullets (SKILL.md § What this produces).

Measured 23/11/2026 (issue #36): four guesses at which part of a colleague's use case was missing came back joined by commas and "atau" in one sentence, and the sender asked to keep the bullets.

## Opener about the message {#opener}

Backs: the first line is part of the message, not about it (SKILL.md § What this produces).

Measured 18/11/2026: a scope posted for a colleague to paste into a quotation came back "no need to say can paste as is".

Measured 20/11/2026: across several replies in one thread, the openers narrating the sender's checks made recipients call them automated ("nampak cliche", "balas semua auto"), even when they had asked for the check.

Measured 01/12/2026: a thread reply confirming a manager's hunch opened "Yes <manager's name>, the data is there." and came back "no yes <name> lol"; it went out as "The data is there."

## Names the session coined {#coined-names}

Backs: names the session coined don't travel; a past meeting is named by what happened in it, and a tracker row by what it asks (SKILL.md § What this produces).

Measured 23/11/2026: "21 oct" came back "reword it in a way he can flash back", and "row 2, 3, 11 and 12" came back "still hv a lot of numbers".

## Shortest answer to a draft question {#shortest-answer}

Backs: a colleague's question about their own draft gets the shortest answer that settles it (structured-messages.md#reply-to-their-message).

Measured 18/11/2026: "which point is this assumption for?" got a four-part mapping; the colleague replied "er" with a screenshot already laid out right, and the next draft came back "keep it much more simpler".

## Promise work the session can do now {#done-before-promise}

Backs: work this session can do now is done before the draft, not promised in it (SKILL.md § Speaking for the sender). A promised second round commits the sender to something the recipient waits for, which is why an edit that takes minutes is done now.

Measured 2026-10-14: a draft promised a document revision "in the next version", and the sender asked why it was not simply updated before sending.

## Question the sender can answer {#sender-answers-first}

Backs: a question the sender can answer never goes to the recipient (SKILL.md § Speaking for the sender).

Measured 25/11/2026: a message to the sender's mother asked whether her old shop listing and her books were hers, and came back "u think i don't know".

Measured 03/12/2026: a DM asking a manager for a renewed certificate's password guessed where the provider "usually" sends it. The sender stopped the send: "can check back how did we resolved this last time ?". One mail search found last year's thread, where the provider's ready-for-download email carries the PIN in its step 3, and the ask became "forward me that email".

## Checking a present-tense production claim {#live-system}

Backs: "it does X now" is checked against the live system, not the build (SKILL.md § Speaking for the sender).

Measured 2026-10-22: a team note said typed old codes "credit" a partner, while that partner's record did not exist on either server yet; the sender caught it only by asking "show evidence of ur claims?".

## Figures and events from the record {#record-not-reading}

Backs: a fact about what a user did, or a figure quoted, comes from the record (SKILL.md § Speaking for the sender).

Measured 22/11/2026: a team reply said a lister "never clicked next", taken from a colleague's account, and had to be corrected after the events showed one click. Its "5 of the last 8 drafts" came back as "a bit bias, check againts all", and the 90-day count was 14 of 55.

Measured 25/11/2026: an agency named after a person was called "the landlord" in a client reply, and the user asked "what landlord one? are u sure?".

Paraphrases, AI summaries and first looks compress events, and a count someone else took covers only their slice.

## A link the recipient cannot open {#link-check}

Backs: a link in the draft is checked the way the recipient will open it (SKILL.md § Speaking for the sender). A note under the draft saying "share it first" is read after the message has gone, so the access is fixed before the hand-over.

Measured 09/11/2026: a team message pointed at a slide deck only its owner could open, and the sender asked "i dont think the slide able to view ?".

## Third party's words quoted {#third-party-words}

Backs: what a third party said travels as their words (SKILL.md § Speaking for the sender).

Measured 2026-10-22: a note relaying a client's two answers came back as "give evidence from their replies".

Measured 23/11/2026: a reply arguing the recipient had decided something came back "Quote what he said".

## Thread reply length on Chat {#chat-length}

Backs: a Chat send holds about 1,000 characters, so a longer draft is shown already split (structured-messages.md#chat-send-markdown).

Measured 23/11/2026: an approved three-paragraph thread reply was refused at preview for length and posted as two.

## Bullets on WhatsApp {#whatsapp-bullets}

Backs: on WhatsApp bullets start with `- `, not `* ` (SKILL.md § Syntax).

Measured 03/11/2026: a client-group WhatsApp drafted with `* ` bullets came back "change to whatsapp format", and the accepted copy changed only the bullets.

## Code formatting for typed strings {#code-formatting}

Backs: anything the recipient must copy or type goes in code formatting (SKILL.md § Syntax).

Measured 17/11/2026: a WhatsApp asking a client to add a webhook (an endpoint and four event names) came back "make it easier for code one may use ticks or triple ticks".

## Client reply explains internals {#client-reply-internals}

Backs: a reply to a client reports the result, not how the system works, and the team's build state stays out of it (client-messages.md#client-replies).

Measured 24/11/2026: an account-closure "done" email lost its cancelled-bills line, "no need to explain the bill", then "Bucky can let them know", "no need mention bucky".

Measured 23/11/2026: a "done, invoices linked" reply grew a paragraph on why linked invoices stay off the statement of account and an RM 1,000 to chase; the sender answered "this seems like can confuse them" and "just fix for the apac, no need explain to them, they dont care, they only want result".

Measured 27/11/2026: "dont mention switch lol, they dont [know] we pre build it already".

## Suggestion wording varies {#suggestion-wording}

Backs: a question to a client carries a varied suggestion (client-messages.md#client-writing).

Measured 27/11/2026: nine "Which one is it?" questions were reworded to suggestions, then "Will it work for you if" on every line came back "a bit excessive".

## Client ask needs a question {#statement-ask}

Backs: a client ask written as a statement is still an ask (client-messages.md#client-writing).

Measured 27/11/2026: a reply ending "once your team fixes them on their side, we'll update" needed rewording to "Will your team be able to …?".

## How-it-runs update {#how-it-runs}

Backs: telling a client how something will run is not a question (client-messages.md#client-writing).

Measured 30/11/2026: an update to a client's IT lead on how the month-end commission run, a new agent's upline and an agent move work ended each of the three points with an alternative ("We suggest keeping it this way, or we can make it run on its own"), under the heading "Steps that are done by hand today". The sender rejected both ("seems like not nice which u prefer", "i dont want the done by hand, looks like a bit weird") and wanted "for tomorrow, this is how it runs; if you expect it differently, let us know and we can change it", with the user-manual sections named.

## Unfenced draft {#fence-unfenced}

Backs: the draft goes in one fence so the sender gets a copy button (SKILL.md § Syntax, the fence paragraph).

Measured 16/11/2026: an unfenced WhatsApp draft came back "cant it be something like i can click copy ... like gchat format way?", the same reversal `gchat-format` records for its own no-fence default.

## Draft that ends the turn {#ends-the-turn}

Backs: the draft ends the turn (SKILL.md § Ending the turn).

Measured 2026-10-08: a WhatsApp reply was drafted and `/done` was invoked in the same reply, and the sender had to ask "where the msg?".

## Heads-up framed as a team message {#heads-up-as-message}

Backs: "Tell" in § What separates this from `gchat-format`: a space draft with several topics and no heading is a document.

Measured 01/12/2026: a four-paragraph heads-up framed as a "team message" was refused as "hard to read, no hierarchy, it's not conversational".

## Mention by display name {#mention-display-name}

Backs: the person who must answer is addressed as `@Full Name` in a shared Chat space (§ What this produces).

Measured 01/12/2026: a nudge addressed by a bare name came back "Use mention instead by name", since only the exact display name becomes a mention that notifies them.

Measured 02/12/2026: a post opening "@<three-word name> V asked in the group..." came back from the send preview as "not tagged (no member by that exact name)": a capitalised word after the mention is read as part of the name, and a name typed with more words than the member's is never tagged. A comma after the name fixed it.

## Answer past the question {#answer-past-question}

Backs: an answer that does not fit the question means the question was unclear, so re-ask with the thing attached (§ Replying to their message).

Measured 01/12/2026: asked "Dourr Team or a name?", the boss answered with the brand persona's name; the reply drafted to argue against it was refused, "he didnt understand what was my questions".

## Worked wording for varied suggestions {#suggestion-forms}

Backs: a suggestion varies its wording, and the question form reserved for things the client must do themselves (client-messages.md#client-writing).

Forms that vary the question on each line: "We suggest X. Ok with you?", "Shall we keep …?", "Is it ok if we …?", "Happy for … to stay as today?".

Why "Will you be able to …?" is kept for the client's own action: asking someone to predict their own action nudges them to follow through, though the effect is small (Wood et al. 2015, 116 tests, d = 0.24, https://pmc.ncbi.nlm.nih.gov/articles/PMC4931712).

## Worked wording for a client statement that needs no question {#statement-ask-forms}

Backs: the courteous forms of a client ask, and the case where the client already said they will act (client-messages.md#client-writing).

Courteous forms: "Will your team be able to …?", "Could you …?". Not applying: the client already said they will fix it, so "thanks, we'll update once they're in" stays a statement.

## A proof picture with a broken part {#broken-capture}

Backs: opening a picture means checking what it shows (§ Speaking for the sender, the picture bullet).

04/12/2026: screenshots proving a price change to a client were taken on a test server whose product photos were missing. They were opened, the empty photo frames were seen, and they were sent anyway ("the prpduct image broken"). The retake cropped the photos out ("why no product image lol"). Copying the missing files onto the server and retaking the full page is what was wanted: a picture sent as proof reads as the product, so a broken part reads as a broken product.

## Client question in a team draft {#team-draft-outside-question}

Backs: a question only an outside party can answer goes to the tracker, not a team draft (structured-messages.md#outside-party-question).

Measured 18/11/2026: a team draft asked a colleague for the client's refund timeframe and gateway choice under a lead-in about the list; the sender answered "this business logic can put to the tracker not by asking" and "no need to mention [them] on that one".

## Five questions to two leaders without a recap {#recap-before-questions}

Backs: a decision-maker outside the work gets a feature recap before the questions (structured-messages.md#decision-maker-not-in-the-work).

Measured 04/11/2026: a five-question group message to the CEO and CTO came back three times ("cont4ext pls", "need more ellaboration, they probably forgot some feature we have", "for [both of them] too need context") before it carried a feature recap and today, problem and plan per question.

## Findings post that named a colleague {#findings-post-named-colleague}

Backs: a findings post to a space names no colleague and checks who can read it first (structured-messages.md#client-group-post).

Measured 26/11/2026: prose and label-bullet drafts of a findings post were refused, "Don't mention anyone".

Backing the readership check: the same post was edited the next morning at the CEO's request.

## Cost simulation sent as casual lines {#cost-simulation-lines}

Backs: figures per case take a bold label and one line per figure (structured-messages.md#figures-per-case).

Measured 23/11/2026: a cost-simulation reply to the CEO (four storage sizes, each with monthly cost, yearly cost, packs, income and net) went out as casual lines and came back "use gchat-format, abit hard to understand"; edited in place as one labelled block per size, it was accepted.

## Anniversary wish built from categories {#anniversary-categories}

Backs: a heartfelt message is built from moments only the sender holds (structured-messages.md#heartfelt-partner-family).

Measured 10/11/2026: a wife's anniversary wish was turned down twice ("too general", "i dont like it") and accepted once it carried the nights she asked him to come to bed while he stayed on the laptop.

## Mechanism term corrected in the first line {#mechanism-term}

Backs: a non-technical recipient's word for the mechanism stands when the answer is the same (structured-messages.md#reply-to-their-message).

Measured 16/11/2026: a reply to a client's "can it be don't bound by cache?" opened by explaining it was a 30-day cookie, and came back "drop the technical correction ... as long as the mechanism is the same no issue".

## Bullets re-spaced at send {#bullets-respaced-at-send}

Backs: `- ` bullets stay together under their lead line in a Chat send (structured-messages.md#chat-send-markdown).

Measured 27/11/2026: three approved thread replies had their bullets re-spaced at send.

## Colleague draft cut to the ask {#colleague-draft-cut}

Backs: a message to a colleague carries what they must do or know, not the analysis behind it, and never "I drafted it already" (SKILL.md § What this produces).

Measured 07/12/2026: three drafts cut to 191 characters, "dont make it as command, put short details only, can refer to the tracker".

Measured 06/12/2026: a reply built from a council run came back "seems very hard to understand", and the sent version kept two asks.

Measured 07/12/2026: "no need to say i drafted it already, can add towards her cases".

## Repo file sent as a link {#repo-file-link}

Backs: a document the recipient should use goes as the file itself, not a link into the repo (SKILL.md § What this produces).

Measured 07/12/2026: a task doc linked from its GitHub page drew "dont put the link", then "send file md instead".

## Client ask routed through a lead {#client-ask-route}

Backs: a client ask goes to the lead the project's CLAUDE.md names, never straight into a client group (SKILL.md § Speaking for the sender).

Measured 07/12/2026: a rate-card ask drafted for a client WhatsApp group came back "can send to hl, let hl send to them".

## Another system checked before "we need to build" {#other-system-check}

Backs: "we need to build X" is checked in the other system the question names, not only our repo (SKILL.md § Speaking for the sender).

Measured 07/12/2026: "we should add it before launch" went out on our code alone, then "i'm not sure whether sitegiant got or not?".

## Shared folder instead of a link per file {#folder-link}

Backs: several files go as one shared folder link (SKILL.md § Speaking for the sender).

Measured 07/12/2026: seven slide links came back as "can give folder instead lol".

## Clause as a cropped screenshot {#clause-screenshot}

Backs: a clause from a signed document goes as a cropped screenshot, not pasted text (SKILL.md § Speaking for the sender). Pasted clause text reads as the sender's own copy, and a whole-section crop buries the line.

Measured 06/12/2026: "can ss instead of quote from the quotation", then "can crop more".
