---
name: weekly-report
description: >
  Gather the user's share of a lead's report across projects, carry last week over, draft for
  Chat. Use whenever a week goes up to a lead, even if only asked what to feed in. Phrases:
  "weekly update for KL", "what do we report to HL", "what do I feed KL this week", "run the weekly
  report". Tracker watching: watch.
---

# Weekly report

A boss's weekly report is a count of what the team owns, not a diary. The boss reads it for three things: what he must act on, whether any project is in trouble, and whether anything was dropped since last week.

**Which run?** A weekly report for the lead runs the sections below; the huddle or timesheet and the upcoming task list are the two runs at the end of this file. A request that names the huddle is a huddle run alone, even typed as `/weekly-report` with "for the week and next week", unless its own words also ask for a report or name the lead; the reply then says no report was drafted, so the user can ask for one. When the words do ask for both, the huddle comes first.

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
