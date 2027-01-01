---
name: sizing
description: >
  Size work in hours: before it starts, or again partway when an estimate looks wrong, from how fast
  similar work went; after, as invoice lines from commits. Use whenever someone asks how long work takes,
  doubts an estimate, or what to bill. Phrases: "how many hours", "size this", "your sizing is off", "invoice".
---

# Sizing

Hours for work not started yet (§ Size Work Ahead), for what is left of work under way (§ Sizing again partway), or for work already done (§ Bill Work Done). All start from time somebody measured (this repo's commits, a session, a past job of the same kind), because a figure drawn from a feature list alone comes out several times too high for agent-assisted work.

## Size Work Ahead {#size-ahead}

A figure is only as good as the evidence under it, and the first one spoken is the one people remember: every correction after it costs trust in the next. So the evidence comes first, and a day count with no source from § Pace behind it is a guess wearing a number.

What makes a figure hold up:

- **It covers what is missing, not what was asked for.** A feature list prices every line as new work, while the routes, models and screens often show half of it built already. In an empty project everything is new, setup and first deploy included. A change asked for on a call is first read line by line against the signed or sent quotation, since people describe all they want, priced parts included (29/12/2026: two "extra" items from a client call, one of them already inside the fixed fee: "dont take everything in the meeting"). A client's written requirement gets the opposite check, against the notes or recording of what was agreed (📖 `../_shared/references/recorded-calls.md`), since the person writing it up can describe a flow differently; where the two differ, size the agreed one and name the difference for the client to confirm (30/12/2026: an integration sized from the document alone left out a step the call notes already held).
- **It comes from the pace of the person doing the work** (§ Pace), since the same job takes different people different time. Asked to size something again, every row is looked at again, and a row kept from an earlier estimate is marked as kept, since the reader takes the new total as all new.
- **It can be taken apart.** Minutes beside each part, and the past feature each was compared with, let someone else find the mistake: `list screen, 300 lines, 25 min at the measured pace, like the standings screen (320 lines)`. One round number for an item hides that nobody looked.
- **It agrees with the measured pace, or says why not.** Parts priced one by one grow, because each gets rounded up and testing gets added again. The measured pace already holds tests, fixes, reviews and docs, so a row for any of them beside it counts the same time twice. Item hours stay as measured, and any margin is a row of its own that the reader can see and remove.
- **It separates building from waiting.** Client testing, fixes after it, the manual, going live and an outside service take as long as the people involved, however fast the building goes. As rows in the same table, with hours or whose wait it is, they stay in the total the reader plans around; in a sentence underneath they get lost.
- **It says how sure it is, and why.** Work against an outside service or a file nobody has opened is the least certain; naming what would settle it turns a doubt into a next step. A label carries that doubt ("provisional, confirmed after access") rather than extra hours, since padding reads as work.
- **It gets checked later** (§ Estimates against actuals), which is how the next one improves.

**Hours are not the price.** Whoever asked for hours gets them as sized. A buyer who has a per-module price and a day count will divide one by the other, so mentioning the rate that comes out lets the user decide whether the count belongs in the message. Padding the count to justify the price misstates the work to the person paying for it.

### Pace {#pace}

| Source, in order | When it answers | How |
|---|---|---|
| This repo's commits | It prints a pace (3,000 or more added lines) | Judge the item's added lines from the files it touches and a past screen like it, then `python3 ${CLAUDE_SKILL_DIR}/scripts/pace.py <repo> --like <expected added lines>`; for an item over about 900 lines add `--max <twice that>`, so the list of similar features holds some of its size |
| The person's saved profile | A new repo, or too little history here | `pace.py --profile` |
| Their other repos | No profile, or one over a month old | `pace.py <repo> <repo> ... --sessions --save`, on the repos closest in kind |
| Their Claude sessions | Work that leaves no commits (a quote, a document, a design, reading an unfamiliar database or codebase, getting connected to a server) | A past session that did the same kind of job, timed from its first and last messages with gaps over 10 minutes left out |
| The person | Nothing above exists | One or two similar jobs they finished and how long each took, asked of them |

With none of these, a range labelled as a guess is the honest answer, and the smallest item, built first, turns it into a measurement for the rest. One person's pace says nothing about another's, so someone else's work rests on their own commits (`--author`) or what they say it took.

**An item's hours are its expected lines times the pace the script prints**, minutes per 400 added lines over the last 30 days (or the longer period it names, when those hold too little code) with every kind of work included. The expected lines are counted the way the script counts them: code and tests, without SQL, JSON or docs, whose time is already in the pace. An item that is mostly SQL, or one document to write, has too few lines for this, so time a past one of its kind (the sessions row above) and say which; one step repeated over a pile of text, files or records goes by § Bulk work of one kind. Tried on 29 past weeks in three repos, the figure was usually 0.64 to 1.53 times what the next week took. One item varies more than a week does, so a range of half to double is a fair judgement for it. The time of single features reads safer and is far too high: features committed in one go show no time and drop out of that list, so only the slow ones are left. Sizing from its upper quarter came out about 3 times too high (30/12/2026: 📖 `references/incidents.md#incident-2026-12-30`).

Beside the pace, the script prints clues to compare with:

- **Slower features**, the time before each commit that did not land with others, and the past features closest in size. They are there to compare with; the pace gives the item's one figure, neither added to nor averaged with these.
- **Quality**, the share of added lines that went into fixes. The pace already carries that time; a high share is worth telling the reader, since it means more rounds.
- **Efficiency**, working hours in Claude sessions per feature of the same size, as far back as session files are kept (often a few weeks). Sessions running side by side count once and work done from another project's folder is missed, so it comes out low, which suits it to comparing one period or project with another and rules it out for sizing an item.

### Bulk work of one kind {#bulk}

Work that repeats one step over a pile (translating, rewording, renaming across files, data entry, moving records) is sized from the pile, because the pace above describes new features and a pile goes at its own speed, often many times faster with agents side by side (01/01/2027: 📖 `references/incidents.md#incident-2027-01-01`). The aim is a figure someone else can rebuild: a count, a speed and who does what. Three things give it:

- **The whole pile, counted in what the step uses up:** words, strings, rows or files, per part, the same way for every part and for the slice. Text inside code is counted without its keys and code, which a plain `wc -w` takes in and which can add a third, so the reply says what was counted. Every part is counted, since the one nobody opened can be the largest: in one job, the help guides held more words than all the screens together.
- **How long a real slice took, its checking included.** A finished part of the same job answers it best; before one exists, a past job of the same kind does, and `~/.claude/sizing/estimates.md` is where those are written, so a `grep -i` there for the kind of work (translat, rename, import) comes before any guess. For translation with no row of your own, one measured job ran at about 35,000 English words an hour (the words people read, keys left out), fifteen small agents translating side by side and one agent reading every line. A borrowed speed is named as borrowed, and while any part rests on one, the reply ends by offering to time a small slice of it, since that turns the rest into arithmetic.
- **Who does the checking.** An agent reads tens of thousands of words an hour and a person one or two thousand, so assuming a person reads it all multiplies the answer by twenty or more. The work is sized as it will really be done; a reader from outside, such as a native speaker, is a waiting row in the same table, like client testing above, with their hours and whose they are. The build and the wait each get a subtotal, so the reader sees both and neither is mistaken for the other.

Hours here are one person's clock, as the pace is, so that person's agents working at the same moment count once. The reply says so beside the total (`about 15 agents side by side, counted once`), since with fewer the figure grows. Different people's hours add up, with the calendar time said beside them. A part unlike the slice (plain guides, when the slice was text inside code) takes a past speed of its own kind if the log has one and the slice's if not, as one figure with a range, since two totals leave the reader nothing to repeat. It is named as the least certain.

The pile is rarely the whole job. A switch to turn it on, or text to move out of code, is ordinary work at the pace above, tests and fixes already in it. Checking screens or retaking pictures is a pile too: count them and time one. The pile's own test run gets a row, from how long the last such run took.

Under the table, one line lets the reader rebuild the figure, and holds for a job sized partway too:

`About 6 h (4 to 9) on one person's clock, about 15 agents side by side, counted once. Largest part: help guides, 28,000 words. Speed borrowed from the last translation; I can time a 2,000-word slice to replace it.`

### Sizing again partway {#partway}

"Your sizing looks off" is answered with a measurement, since by then part of the job has a real time. A figure worked out from the old estimate carries the old mistake into the new one, so the old figure is only there to compare with. With nothing started, the whole job is sized again as if for the first time. The answer holds:

- **The new total first, spent plus left, against the old total**, with which way the old one missed and why. Hours left set against the old total compare two different things.
- **Spent**, from the clock (commits or session times). Commits show nothing before the first one, so a slice under an hour timed that way is said to be rough.
- **Left**, part by part, by what each part is: more of the same pile at the speed of the part done, a feature at the pace above, and anything unlike both as § Bulk work of one kind says for an unlike part, or as a labelled guess when it is no pile at all. The old estimate's row, trimmed, is not a measurement.
- **A sentence to pass on, when the old figure already went to a client or a boss:** the old figure, the new one, why it moved and what is still unmeasured. Whether the price moves is theirs to decide.

In the log, the new row covers what is left and gives the count and the speed it used ("28,400 words in 0.8 h"), which is what the next job of that kind looks for. The row it replaces gets an actual that starts with a word (`replaced; 10.7 h in all`), so the script leaves it out and the same hours are not counted twice.

### Estimates against actuals {#estimates-log}

An estimate nobody compares with the result teaches nothing. `~/.claude/sizing/estimates.md` holds one row per item sized for real work: date, project, item, estimated hours, source used, and the actual, blank until the item ships and its commits or sessions show it. The script adds them up as `past estimates`, so the first step of a new sizing is filling the actuals of what has shipped since (a plain number first in the cell, then any note). The actual of a bulk job starts with a word too (`bulk; 7.1 h`), since its miss says nothing about the pace of features. Once five or more by this method are in and they land on one side, multiply the new figure by what they took over what they said, and say so, which tells the reader why it moved. The script lists estimates by the older, slower method apart, since their ratio would correct a mistake this method no longer makes. The rows name clients and their work, so the file belongs on this machine and nowhere shared. `profile.json` beside it holds figures only.

## Bill Work Done {#bill-done}

An invoice line tells a client what they are paying for, and the commits are the evidence for it.

### Workflow

The commits in the period (today and yesterday unless the user names one) come from `git log --since="YYYY-MM-DD" --until="YYYY-MM-DD" --format="%h %s (%ad)" --date=short`. A client pays for outcomes, so commits that built one thing belong on one line, with the hours from § Hour Estimation. Where the project keeps an invoice-tracking doc (e.g. `tasks/billing/invoices/current.md`), its existing entries decide where the lines and the total land, which makes the next section the place to start: a table drafted first often has to be redone.

### New Invoice vs Updating an Existing One

The question behind every wording is whether this work continues the previous invoice or starts another. Entries are dated `## INV-YYYY-NNNN` blocks, and the doc's own habit is the best guide: an entry titled "17–18/07/2026" shows that one invoice can span days.

- **Continuing** ("use the previous invoice", "add to the last invoice") puts the lines in the most recent `## INV-…` entry whose dates cover or touch the new commits. Its total and the LLM-CONTEXT status line change with it, or the doc disagrees with itself.
- **Starting** ("new invoice", or no entry covering the date) takes the next number in sequence.
- **Unclear, with an entry already covering today**, usually means continuing, since same-day and next-day work tends to belong together.

**A shared date is not a shared invoice.** With several contributors, today's entry may bill someone else's work, and going by dates merges two people's billing under one total. The SHAs settle it: an entry that names none of the commits being billed is a different piece of work, however well the dates fit, and gets a separate entry beside it. A line in each saying why both exist ("separate from 0012, which bills Sam's work") saves them from a later reader who sees a duplicate and quietly merges them.

**The doc knows only what was recorded in it, and billing happens outside it.** "Pending" may mean unbilled or may mean nobody updated the heading, and the file cannot say which. The user can, so an unbilled total waits for their word on which entries have gone out; without it the client may be billed twice. Marking the billed ones in the doc's own style spares the next reader the question. Three such entries once read as 13.00h unbilled (📖 `references/incidents.md#incident-2026-10-20`).

### Separately Priced Work

A fixed-price site or a quoted add-on is already paid for by its agreed price, so its commits inside the hourly total charge the client twice. Sized by the same clock and set beside that price, the hours show the user how the job really went, and whether to bill any of it is theirs to say (📖 `references/incidents.md#incident-2026-10-20`).

### Hour Estimation

#### User Time Logs

A time log from the user (e.g., "2:20pm - 2:36pm") is the best evidence there is, so its times and descriptions stand as written, with hours rounded to 0.25h.

Without a log, commit timestamps stand in: weaker evidence of the same thing, but always there, and stronger than scope alone.

#### The Clock First

Commit timestamps show time that really passed, which no table can. `git log --format='%ad %h %s' --date=format:'%H:%M' --reverse` lists them; a gap over ~90 minutes marks a new sitting, and the sittings added together are the hours.

Two ways the clock misleads:

- **Commits that all land at once:** a session that lands everything at ship time has a near-zero span, which says nothing about the work. The transcripts hold the span the commits miss, as the first and last `"timestamp"` of each `~/.claude*/projects/<project>/*.jsonl` naming the feature (a second Claude account keeps its own folder, such as `~/.claude-2`, so logs missing from one may sit in another), and they are still better evidence than pace or the table. Sessions that ran side by side share the same hours, so the union of their spans is the time worked, while their sum bills an hour twice.
- **Wall-clock time is not billable time:** first message to last commit takes in planning, unrelated work and gaps. The time between one commit and the next is closer to the work itself.

#### When the Clock Gives Nothing

With no usable clock and no transcript, the person's measured pace (§ Pace) comes first, because it describes how that person really builds. With no history either, 📖 `references/no-clock-hours.md` has a table by type of change; it was written for hand-written work, and the one agent-assisted day checked against the clock took about half of what it said.

#### Checking Against Prior Entries

Scope figures read as confident whether or not they are right, and the last two or three invoice entries are the nearest thing to a second opinion: work of the same kind, already accepted. Their line items show whether this total sits where it should, and saying which entry it was compared with, and why it is higher or lower, lets the client follow the reasoning. The comparison is worth something only when the entry has been opened in this session. One entry claimed to match an earlier rate nobody had looked at, and billed 8.00h where a harder day had been 4.00h (📖 `references/incidents.md#incident-2026-09-01`).

### Output Format

```markdown
## Invoice Line Items — Development Work (Date Range)

| Date | Service Description | Duration | Hours |
|------|---------------------|----------|------:|
| DD/MM/YYYY | **Title** — Brief description | HH:MM – HH:MM | X.XX |

### Summary

| | Hours |
|---|------:|
| Item 1 | X.XX |
| **Total Billable Hours** | **X.XX** |
```

### Wording the Lines

The client reads the invoice without having seen a commit, so a line names what they can now do or what stopped going wrong. Where agent-assisted work had to be estimated without the clock, the lower figure is the safer one, since the one scope figure checked against the clock came out at about twice the real hours (19.75h against 9.00h).
