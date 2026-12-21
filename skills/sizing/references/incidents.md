# Sizing incidents

The stories behind the rules in `SKILL.md`. Each rule there keeps its own statement and points here for the full case.

## Incident 2026-10-20: pending entries and a fixed-price site {#incident-2026-10-20}

Three invoice entries still headed "pending" were summed into a 13.00h "unbilled" status. The user corrected it with "all others already billed": those entries had already gone out, so the total would have billed the work a second time.

Separately, a fixed-price site's 1.15h was first drafted as an hourly line. It stayed an hourly line until the user asked to compare it against the RM1k price.

## Incident 2026-08-27: a scope estimate settled against the clock {#incident-2026-08-27}

A day whose commits span about 1.2h of real activity, plus a 27-minute model run the user watched, was first drafted at 19.75h from scope alone (files touched, features delivered). Sized against the commit clock it settled at 9.00h. The table's confidence had hidden that the figure was never tied to the evidence.

## Incident 2026-09-01: a comparable cited without being read {#incident-2026-09-01}

An entry said it was "cross-checked on the 27/08 entry's rate", but the 27/08 entry had never been opened. The 01/09 entry billed 8.00h against that entry's 4.00h, for a strictly harder day. The citation made the figure look calibrated when nothing had been read.
