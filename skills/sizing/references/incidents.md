# Sizing incidents

The stories behind the rules in `SKILL.md`. Each rule there keeps its own statement and points here for the full case.

## Incident 2026-10-20: pending entries and a fixed-price site {#incident-2026-10-20}

Three invoice entries still headed "pending" were summed into a 13.00h "unbilled" status. The user corrected it with "all others already billed": those entries had already gone out, so the total would have billed the work a second time.

Separately, a fixed-price site's 1.15h was first drafted as an hourly line. It stayed an hourly line until the user asked to compare it against the RM1k price.

## Incident 2026-08-27: a scope estimate settled against the clock {#incident-2026-08-27}

A day whose commits span about 1.2h of real activity, plus a 27-minute model run the user watched, was first drafted at 19.75h from scope alone (files touched, features delivered). Sized against the commit clock it settled at 9.00h. The table's confidence had hidden that the figure was never tied to the evidence.

## Incident 2026-09-01: a comparable cited without being read {#incident-2026-09-01}

An entry said it was "cross-checked on the 27/08 entry's rate", but the 27/08 entry had never been opened. The 01/09 entry billed 8.00h against that entry's 4.00h, for a strictly harder day. The citation made the figure look calibrated when nothing had been read.

## Incident 2026-12-30: sized from the slow features only {#incident-2026-12-30}

A client's second list of changes was sized at 9.2h, on top of 4.6h already counted for one connection in it, and was built and tested on made-up data in about 40 minutes of clock time the same evening. The user: "see we do quite fast". The script had timed each feature by the gap before its commit and left out every gap under 5 minutes, which is what finished work committed together looks like: 50 of 123 features in one repo, 35 of 57 in another. The estimate then took the upper quarter of the rest, 71 minutes per 400 lines. Tested on 26 past weeks, that method said 3.3 times what the week took (middle half 1.5 to 5.2), and all work of the last 30 days divided by its lines 0.92 times (0.64 to 1.53, 29 weeks). The new count's own first version kept the lines of a commit that follows a long break without its time, which read too fast, and added up two repos worked on at once as separate hours; the reviewer caught both before release. No logged estimate had its actual filled in, so nothing had shown it.

## Incident 2027-01-01: translation sized as if it were new features {#incident-2027-01-01}

Putting a whole site into a second language was sized at 22.5h, "up to 55", by turning the text count into 14,200 lines of code at 38 minutes per 400, and the reply said more agents would only shorten the wait. The user, partway: "seems like ur sizing a bit off right ?" Fifteen small agents side by side and one careful read had finished 28,400 words in 0.8h, against 9.5h sized. The first correction, 6 to 8 hours, was given without opening this skill: it scaled the parts not started from the old estimate and filled the rest with a guess. The user: "i bet that one also off". Counting the text then showed the parts left held 2.4 times the words already done, and the help guides, sized at half an hour, 105,000 words, more than everything else together. Measured that way, 6.9h were left and about 10.7h in all: the first figure was too high, and its correction too low. Testing the new rule showed the same mistake by another route: two Haiku runs sizing a fresh translation of 43,000 words with nothing timed yet said 45 and 58 hours, because they assumed a person would read every word, while a third that found this job in the log said 1.2.

What others do agrees: count something tied to the size, then multiply by what your own past work of that kind took, with judgement last (Steve McConnell's "count, compute, judge", as summarised at maltzj.com/posts/book-report-software-estimation, read 01/01/2027).
