# Verifying a Research Dispatch

A research run leaves no artifact, so the file-based checks all no-op and the report's prose is the only thing to grade. That prose is exactly where a fabrication is cheapest: inventing a source costs nothing while retrieving one can fail, so the invented finding runs toward being *more* polished than the real one.

## Spot-check the claims, and grade the number rather than the page

Open two or three cited URLs yourself before relaying anything, especially any claim that decides something, and confirm which host or environment actually answered.

**A resolving URL grades the page, not the figure.** A real page about the subject routinely carries a *different* number from the one attributed to it, and that passes a URL check clean. For any figure or threshold, find the number on the page rather than confirming the page exists.

**A decision resting only on `OLDER` sources gets one search for a newer one before you relay it**, on any subject that moves (prices, models, vendor features, benchmarks). 15/12/2026: a December 2025 study said dropping old tool output from an AI chat halves the cost; a November 2026 write-up showed it costs 2.6 times more once the prompt cache is priced, which reversed the advice.

Ask the report to separate what was retrieved from what was not. An agent that must file `COULD NOT RETRIEVE` has somewhere to put a gap other than a guess.

**A report where most cells say "not stated" has not found an absence; it has shown the brief pointed at pages that don't carry the answer.** Re-brief once at a different source kind (release notes, component demos and props) before relaying, and say what stayed unsourced if it is still thin. Source kinds that have worked for the second pass: walk-through articles with screenshots, app-store listings, a live page driven in a browser. A caveat on a thin table is not that second pass (2026-11-10: a live-store checkout survey came back mostly "not found" and went to the user as is). **A `GAP:` line the agent wrote after spending its budget is the same case**: a stop, not an absence finding. Spot-check `DOUBT` and `CHECK` claims first. Retest the sources it names as failed, then re-brief once at a different source kind or relay it labelled as a gap. Relay it in plain words ("not found: X; tried Y"), never the raw `GAP:` line, and a `DOUBT` claim with its doubt beside it.

## An honest wall of failures still needs checking

The dangerous failure is not a claim invented in place of a retrieval: it is a conclusion drawn *from* the retrieval failures. The discipline works exactly as designed, and then the agent reasons from its own empty result: "these sources 404, therefore the literature has moved offline." That arrives as a genuine-looking finding about the world, sourced to nothing, and reads as *more* trustworthy than a normal answer because it is visibly self-critical.

Measured 2026-09-01: a research agent filed eleven dead URLs and concluded that no major company publishes guidance on a mainstream practice. Three of the four load-bearing ones returned 200 on retest. The agent had guessed URLs rather than searched.

A negative finding is the one kind of claim whose evidence *is* the absence itself, so retest before relaying. Retry a couple of the named failures with a browser `User-Agent`, since vendor and marketing pages routinely 403 a bare agent while serving a browser:

```bash
curl -sL -o /dev/null -w '%{http_code}' -H 'User-Agent: Mozilla/5.0 …' '<url>'
```

A guessed URL 404s for reasons that say nothing about whether the page exists.

Measured 09/12/2026: four runs turned a WebSearch refusal of reddit.com into "no Reddit evidence", a tool gap read as a finding.

**Tell: the report concludes something does not exist, and your evidence for that is the report's own failed fetches.**

## Notes are not status {#notes-are-not-status}

A person's status taken from a note, tracker cell or follow-up row is the note writer's reading. For each status that decides a next action or a message to a third party (a client asked for a result, a chase sent), open the person's own line the report quotes and confirm it says the same thing, not a nearby thing ("kursus" is a course, not a test result). On a mismatch or a `NONE FOUND`, report the mismatch and the line you read; never relay the note's status as fact. Statuses that decide nothing are not worth a read. **Tell: you are about to ask or tell someone about a person's status and the only source you opened is a note.**

## "The plugin can't" is not "the platform can't"

A negative finding about an integration (a vendor's plugin, SDK or connector lacks a feature) is a fact about that integration, and it relays as a limit of the platform behind it unless you separate the two. Before the finding reaches a recommendation, ask whether the platform's own API does the thing: if it does, "build our own integration" is an option the user needs to see, with a size, beside "accept the limit". Measured 17/11/2026: research found that WooCommerce's Stripe plugin has no FPX, the answer went out as "Stripe means cards only", and the user had to ask "is there no way for fpx to work?" before the own-gateway route (which the project had already taken once, for another gateway) was offered. **Tell: your options for a missing feature are "use the vendor's plugin without it" and nothing that names the platform's own API.**
