# Verifying a Research Dispatch

A research run leaves no artifact, so the file checks all no-op and the report's prose is the only thing to grade. Prose is where fabrication is cheapest: an invented source costs nothing while retrieving one can fail, so the invented finding reads *more* polished than the real one.

## Spot-check the claims: the host, the figure and the date

Open two or three cited URLs yourself before relaying anything, especially any claim that decides something, and confirm which host or environment actually answered.

**A resolving URL grades the page, not the figure.** A real page often carries a *different* number from the one attributed to it, and a URL check passes it clean. For any figure or threshold, find the number on the page, not just the page.

**A decision resting only on `OLDER` sources gets one search for a newer one before you relay it**, on any subject that moves (prices, models, vendor features, benchmarks). 15/12/2026: a December 2025 study said dropping old tool output from an AI chat halves the cost; a November 2026 write-up showed it costs 2.6 times more once the prompt cache is priced, which reversed the advice.

## Absences and walls of failures still need checking

Ask the report to separate what was retrieved from what was not. An agent that must file `COULD NOT RETRIEVE` has somewhere to put a gap other than a guess.

**A report where most cells say "not stated" has not found an absence; it has shown the brief pointed at pages that don't carry the answer.** Re-brief once at a different source kind (release notes, component demos and props) before relaying, and say what stayed unsourced if it is still thin. Source kinds that have worked for the second pass: walk-through articles with screenshots, app-store listings, a live page driven in a browser. A caveat on a thin table is not that second pass (2026-11-10: a live-store checkout survey came back mostly "not found" and went to the user as is).

**A `GAP:` line the agent wrote after spending its budget is the same case**: a stop, not an absence finding. Spot-check `DOUBT` and `CHECK` claims first. Retest its failed sources (the negative-finding check below), then re-brief once at a different source kind or relay it labelled as a gap. Relay it in plain words ("not found: X; tried Y") in place of the raw `GAP:` line, and a `DOUBT` claim with its doubt beside it.

The dangerous failure is not an invented claim but a conclusion drawn *from* the retrieval failures: "these sources 404, therefore the literature has moved offline." It arrives as a finding about the world, sourced to nothing, and reads as *more* trustworthy for being visibly self-critical.

Measured 2026-09-01: a research agent filed eleven dead URLs and concluded no major company publishes guidance on a mainstream practice; three of the four load-bearing ones returned 200 on retest. It had guessed URLs rather than searched.

A negative finding is the one kind of claim whose evidence *is* the absence itself, so retest before relaying. Retry a couple of the named failures with a browser `User-Agent`, since vendor and marketing pages routinely 403 a bare agent while serving a browser:

```bash
curl -sL -o /dev/null -w '%{http_code}' -H 'User-Agent: Mozilla/5.0 …' '<url>'
```

A guessed URL 404s for reasons that say nothing about whether the page exists.

Measured 09/12/2026: four runs turned a WebSearch refusal of reddit.com into "no Reddit evidence", a tool gap read as a finding.

Retest whenever a report concludes something does not exist and the only evidence is its own failed fetches.

## Notes are not status {#notes-are-not-status}

A person's status taken from a note, tracker cell or follow-up row is the note writer's reading. For each status that decides a next action or a message to a third party (a client asked for a result, a chase sent), open the person's own line the report quotes and confirm it says the same thing, not a nearby thing ("kursus" is a course, not a test result). On a mismatch or a `NONE FOUND`, report the mismatch and the line you read in place of the note's status as fact. Read only the statuses that decide something. This matters most when you are about to ask or tell someone about a person's status and the only source you opened is a note.

## "The plugin can't" is not "the platform can't"

A negative finding about an integration (a vendor's plugin, SDK or connector lacks a feature) is a fact about that integration, and relays as a limit of the platform behind it unless you separate the two. Before it reaches a recommendation, ask whether the platform's own API does the thing: if it does, "build our own integration" is an option the user needs to see, with a size, beside "accept the limit". Measured 17/11/2026: research found WooCommerce's Stripe plugin has no FPX; the answer went out as "Stripe means cards only", and the user had to ask "is there no way for fpx to work?" before the own-gateway route (taken once before, for another gateway) was offered. The miss shows when the options for a missing feature are "use the vendor's plugin without it" and nothing that names the platform's own API.
