---
name: weekly-report
description: >
  Gather a lead's weekly report across projects, or plan the whole team's next sprint and its deck.
  Use whenever a week goes up to a lead, even if only asked what to feed in, or someone leads sprint
  planning. Phrases: "weekly update for my boss", "run the weekly report", "plan our sprint", "I'm
  leading the sprint". Tracker watching: watch.
---

# Weekly report

A boss's weekly report is a count of what the team owns, not a diary. The boss reads it for three things: what he must act on, whether any project is in trouble, and whether anything was dropped since last week.

**Which run?** A weekly report for the lead runs the sections below; the huddle or timesheet, the user's own upcoming task list and the whole team's sprint plan are the three runs at the end of this file. "Give me your tasks" is one person's list; "I'm leading the sprint" or "plan our sprint" is the team's. A request that names the huddle is a huddle run alone, even typed as `/weekly-report` with "for the week and next week", unless its own words also ask for a report or name the lead; the reply then says no report was drafted, so the user can ask for one. When the words do ask for both, the huddle comes first.

## Sources live outside the skill

Start from `~/.claude/references/weekly-report/sources.md`, since it names the projects, each one's repos, chat spaces and trackers, the boss's headings in his own words, who the report goes to, where the boss's answers land, and what the user said to leave out. If it is missing, build it with the user before any gathering, quoting the headings from the boss's message and taking the sources from the project docs and `spaces_list`. Previous runs sit beside it as `<yyyy-mm-dd>.md`.

## Opening question

Some of the report exists in no chat or doc, so one `AskUserQuestion` at the start collects it: their opening line for this week, any task they feel is too much and want reassigned (when the boss allows it), and any idea they want in. The one later ask is the call list under Gathering.

## Material handed in to hold, not report

Material handed in to hold, such as sprint notes marked "no need report, just be aware", goes out to nobody. Save it beside `sources.md` as `notes-<yyyy-mm-dd>.md`, holding who owns what, what was decided, what is still open between whom, and any answers the user gave, so the next run reads it rather than a transcript that is gone. Meeting notes guess speakers and mangle names, so ask which speaker the user was before crediting any action item to them (30/11/2026: the notes labelled the boss's lines with the user's name).

## Gathering

### Last week's baseline

The baseline is last week's file (the newest file whose whole name is `<yyyy-mm-dd>.md`, beside `sources.md`; a `notes-` file is not it) plus every `notes-<yyyy-mm-dd>.md` dated after it. The baseline is covered once every pending item they list stands as closed (with the source that closed it), still open, or dropped by the user, so none vanishes unnoticed (Sentra's weekly business review guide: "actions get raised in the room, recorded in someone's notes, and never come back"). On the first run there is no baseline, so say so and gather the last 7 days. Otherwise the gathering covers the time since the baseline's date; when that file is more than two weeks old, say its date and ask whether reports went out in between and how far back to gather, suggesting the last 7 days. Its pending items are still accounted for either way. The window settled here is what "since the last run" means below. A part saved as not sent may have gone out since (a draft the user sent themselves, an UNSURE send), so search the recipient's chat for it first and mark it sent if it is there. Where the baseline still shows anything not sent, Done, status and idea lines included, carry it into this report and gather from the date of the last report that did go out.

Items the boss owns close mostly in the spaces `sources.md` names as where his answers land. Those spaces hold private remarks and the report goes to someone else, so read them yourself rather than through an agent, covering the time since the last run, to mark items answered, and quote nothing from them (unenforced: no hook checks a draft for quoted lines).

### Facts

A draft written before any fact-gathering anchors its checker on last week, so the facts come in blind. One `haiku` agent per project, in parallel (📖 `../haiku/SKILL.md` for the brief's rules), gathers that project's week blind: what shipped and by whom (commits since the last run's date, after a fetch, by the commands in `sources.md`), what moved in its chat spaces, its tracker rows counted by status from the sheet itself, and last week's items for that project with what closed each. An agent sees its brief and not this session, so each brief carries the `sources.md` leave-out list verbatim, limits client data to counts, and tells the agent to send and write nothing.

### The week's recorded calls

**Read the week's recorded calls yourself, never an agent**, where a recorder or meeting notes exist (📖 `../_shared/references/recorded-calls.md`). The calls that count are the work calls on the user's own projects since the last run, found by date since titles say nothing. Take each one's summary, plus the transcript at any line you would report. Credit the boss with a decision only from a call he was on.

Few people heard a call and the report tells more, so before the draft, put to the user in one `AskUserQuestion` what was agreed or promised there and is not already in a chat, tracker or commit: a short list (project, what, date and time in the call) to keep or drop. If nobody can answer, the list is unconfirmed, so drop it all and note "calls not reported, unconfirmed" in the saved file. A kept line goes through the leave-out list and the checker like any other. With no work calls that week, tell the user so in one line.

### Cited sources

Agent findings can be stale or wrong, so open two or three cited sources per project yourself, starting with any figure that changes a count or a "needs the boss" line. The 26/11/2026 run needed: client tracker dates that had moved, tracker rows closed but still open in a task doc, and work credited to the wrong person. An agent's claim that a figure was superseded is worth only the message behind it, so open that message: a later "136 inquiries" was a total, not the unanswered count it was said to replace.

## What goes in

The report's sections are the boss's headings, in his order and words; each line carries its project tag. The rules each heading follows:

- **Needs the boss** and **mechanisms needing his input** are for what he alone can settle; the pending items he owns feed them. A business question the client must answer goes on the client tracker.
- **Ideas** are the user's answers plus what the team proposed in the spaces this week; a proposal reads "suggested" until someone decides it.
- **Done** names outcomes per project and who did them (commit authors, matched by email per `sources.md`). This is an account to the lead, so per-person credit is right here. A project with no code shipped says so and names what moved instead.
- **Status** is one word per project with its reason. On track; at risk, meaning a date is exposed while work can still move; waiting, meaning nothing moves until a named person acts; off track, meaning a date was missed. "Stuck" in the boss's count is waiting plus off track.
- **Pending issues** count one decision or one tracker row as one item, each with one owner (the person who acts next) and its source. A client tracker's open total and a list of open client questions are reported as separate counts. Give per-project totals, the sum, and how many carried, closed and new since last week. A cause nobody has confirmed reads "not yet confirmed", with who will confirm it.
- **Client items** read "may need a follow-up" and name with whom, since client dates move week to week and the line stays true until the input arrives (the user, 26/11/2026).
- A heading with nothing this week prints "None this week" rather than vanishing.

The report goes to the lead, so leave out what `sources.md` lists.

## Draft and check

You draft the lines from the gathered facts and the baseline. Then one more `haiku` agent per project, handed that project's draft lines and their sources but not your reasoning, marks each line CONFIRMED, WRONG or UNVERIFIED with a source (file:line, commit, chat time and author, sheet row). Verifying a stated claim catches what an open question misses.

A marked line reaches the lead under the user's name, so settle every mark before sending: correct a WRONG line from its source or drop it, and open an UNVERIFIED line's source yourself, then keep it, drop it, or label it "not yet confirmed". A figure that changes a count or a "needs the boss" line gets its source opened again, as § Cited sources says. Tell the user which lines changed or went.

## Sending

Draft through `gchat-format`'s send-tool route in its document shape (the user chose it over `casual-message` on 26/11/2026), opening with the user's line.

The report leaves this machine and some things slip past the leave-out list, so before the preview, scan the draft for RM figures, quotation or invoice words, an IC or phone number, and a dated client deadline.

It goes to the recipient `sources.md` names, as one message when it fits the send tool's 4,000 characters. A longer one splits at headings. Show the full text of every part in one reply first, so the user can object while nothing is posted. Then preview and send one part at a time: the send tool refuses a DM or thread send once a newer message has arrived, and the part before is one. A "chat moved on" refusal stops nothing: show the newer message and preview that part again. An UNSURE part is re-read in the chat before the next one goes. A denied part, or any other refusal, stops the parts after it; if some are already posted, the report is half-posted, so say which the lead has and offer to send the rest or delete those (`message_delete`).

Next week's baseline is this run's record, so whatever happened (sent, denied, refused NOT SENT, UNSURE WHETHER SENT, stopped after a denial, or a draft the user sends themselves), save `~/.claude/references/weekly-report/<yyyy-mm-dd>.md` (the run's date): each pending item as `item | owner | source | first seen` with per-project totals, the status line, the ideas, and each part's text with its state. Anything not confirmed sent is saved as not sent, so next week carries it. The file is an internal baseline and may keep exact client dates in the source column. Client dates move week to week and one carried into the next report would be stale, so keep them in the baseline.

## Huddle or timesheet run

**Invoked for the user's own huddle or timesheet instead** (this week's summary rows, a tidy, next week's plan), the sheet is the whole job, so the opening question, the project agents, the baseline file, the sending and the pending-item steps stay out, and the rows follow the user's own huddle instructions (their global `CLAUDE.md` and whatever file it points to for the sheet). With none to be found, ask for the sheet and how its rows are laid out before writing to it.

### What carries over

The gathering carries over, so take the week from every repo's commits since Monday, and carry or drop by name each daily row still unticked. Daily rows show only what the user logged each day, so a summary built from them inherits every gap (27/11/2026: one made that way missed an app-store approval that sat only in the mobile repo; the user replied "seems like not really summary ?").

A row saying "corrected", "fixed" or "sent" is a claim about what went out, so open that thing before writing it (24/12/2026: a row called a quotation "corrected" from the email's subject line, while the PDF inside still carried the wrong total).

### Next week's rows

Next week's rows come from each project's open items, the week's recorded calls and the client chats. Work done early leaves its plan row standing, so check each row already planned against its task doc first (24/12/2026: a "1 Jan switch" row outlived the switch by two days).

## Upcoming task list run

**Invoked for the user's own upcoming task list** (a colleague collecting sprint items: "give me your tasks for these two weeks"), nothing goes to the lead, so the opening question, the report sections and the baseline file stay out. A list they already sent for this window is the starting point, and the answer is that list plus what changed since, so search the user's own recent sent messages to colleagues and the lead before gathering (14/12/2026: a "my side for these 2 weeks" DM sent that morning turned up only after four agents had rebuilt the list).

### Gathering with the window forward

The gathering still applies, with the window turned forward: each project agent also lists what the user owes in it (dated meetings, calls, demos and deadlines, plus open work), from the chat spaces and the DMs with the lead as well as task docs and trackers. A meeting or call someone asked the user to attend often sits only in chat, so huddle rows and tracker cards alone miss it. Who it is with comes from the task doc or thread about that meeting (14/12/2026: a list built from the huddle and cards missed a next-day client walkthrough, and put the lead on it).

### Reading it back

Read the answer out short, project by project, then draft it through `casual-message`.

## Team sprint plan run

**Invoked to plan the whole team's sprint** (someone asked the user to lead planning: "help lead the sprint later"), the result is a deck the room can settle the sprint from. Nothing goes to the lead, so the opening question, the report's sections and leave-out list, the project agents, the sending and the baseline file stay out. It is finished when each person has a slide that matches the records, every fact only a teammate knows is either answered or shown as an open question, the lines about outsiders have been checked, and the user has the deck's link.

### What each person already carries

The last sprint's deck comes first, then each person's huddle, the chat spaces, trackers and task docs, since the deck names project owners a huddle leaves out (28/12/2026: a project looked ownerless from two huddles, while the last deck had its builder and overseer). `sources.md` lists the decks; where it does not, search Drive for the last one and add it there. Where `sources.md` is missing or lacks any of these, settle the projects, repos, teammates, chat spaces, trackers, where huddles are logged and the state whose holidays apply with the user in one question, and save them there; the boss's headings are for the report alone. With no earlier deck, confirm each project's owner with the user.

- **The team is who works here now**, taken from this week's huddles and chat, since a commit-author list keeps people who have left.
- **Built means it is where the team tests it**: after a fetch, compare each project's deploy branch, or what its server runs, with main, since a planned row outlives work finished early. A project with no such place reads "merged, not checked as deployed".
- **Working days leave out public holidays** of the team's state, looked up for the sprint and for the next big deadline. A figure the team was already told that turns out wrong is corrected on the slide.
- **Load is read per person across every project**: set each one's open work, in rough days, against their working days, less leave and support time, and flag whoever it does not fit, since a sprint that fits one project can still land two big jobs on one person in the same weeks.

### Asking the team

Each teammate gets one short message through `casual-message`, early enough to answer before the meeting. It says what was already taken from their records, then asks only what no record holds: whether an unlisted project is starting, what is due in the second week, any leave, whether the load is too much. The whole team reads a slide, so anything private (hiring, money, a client's price, health), whether a teammate said it or a chat, call or tracker holds it, goes on one only if the team has already seen it or its owner gave it for the plan.

### The deck

`explainer-deck` builds it, from an outline the user has approved; a plan deck needs no running example or mechanism pictures. A shape that worked: days left to the next big deadline, what is built against what is left, a calendar of fixed and planned dates coloured by person (each person's planned days come from their huddle, the user's own included), one slide per person (this week, next week, waiting on), what can block the team and who chases each, and the choices to settle, each with a suggested pick and its reason. Every person's slide has the same columns, with "To confirm today" where they have not answered; a date, owner or status shown on two slides matches; and a client's lateness is worded as the client's.

A later reply goes into the same link, on every slide showing a fact it changes: the person's, the calendar, the counts, the blockers, the choices. Before each upload, check the deck's last-changed time against your own last upload. Sharing moves that time too, so after each upload export the PDF and .pptx beside the spec, outside `~/.claude`. When the time has moved, export both again under new names: the same text, slide images and speaker notes (only the .pptx has notes) mean nobody edited it. Where someone has, change it in place by `explainer-deck`'s steps for a hand-edited deck, because a rebuild wipes their edits. After each upload, open Google's render of every changed slide, since a table that grew can run off the slide while the build passes (28/12/2026, on the shared link).

### Before the team sees it

The team takes a shared deck as fact, so every line resting on someone outside the team (a client, a vendor, their IT person) is read again at its newest source: their chat (WhatsApp included), email, tracker row, test sheet or recorded call. A huddle, task doc or your own facts file keeps an old state, and the deck's build checks lines only against that file (28/12/2026: six such lines were wrong on a deck already posted, and the user had to ask for the check). It is done when each such line (a date, a status, a figure, a "waiting on", a blocker) has its source and that source's date in the saved outline and matches it, or reads "not confirmed" on the slide and is named to the user. A figure is written with the day it was said, so an old one is not read as today's. Before a later upload or post, look for anything newer on each such line. "Nobody has this" is a claim too, so search the chats and the tracker's replies for who has been chasing it.

The user picks who can open the deck. When the team should read it first, `gchat-format` posts the link, what each reader should check, the choices to settle and the meeting time, after a look in that space for anyone waiting on the time; a time nobody has set is asked of the user. A slide changed later takes the post's matching line with it, as an edit.

### What is saved

At the first upload, and after each later one, save the outline, who was asked, what they answered, where the deck's spec sits, the upload time and the team post's link as `~/.claude/references/weekly-report/sprint-<yyyy-mm-dd>.md`, and the deck's link in `sources.md`, since a late reply often arrives in a new session and the next sprint starts from them. The file has its own name because the weekly run reads `notes-` files into the lead's report, and these answers were not given for that. What the room decides goes into the project's own sprint plan doc once the meeting has happened; until then the picks are suggestions.
