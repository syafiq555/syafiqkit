# What a Task Doc Is Authoritative For

Opened when a doc's claim about a running system or an open bug is load-bearing for your answer.

## A doc's diagnosis for an open bug is a hypothesis, not a fact

The real cause is often adjacent but different in kind, or another doc's fix has since contradicted it (tell: the prescribed fix addresses something other than the row's cause).

## Measuring live state

- **Running a researched tool**: research does not license running one that writes or deletes, as the loss may be permanent. Read its source for data-loss reports first; you are not ready until you can name the exact paths from code you read.
- **Remote state from local absence**: "prod's `.env` has no `AWS_*`" does not mean the bucket is gone, so ask the remote with a call that tells presence from denial (`HeadBucket`: 403 = exists, 404 = absent).
- **A config difference marked deliberate**: the choice may be real while the values drifted, so read them from the running system.
- **"It's the staging environment"**: read the concrete value that makes it test (API-key prefix, bucket, DB name, `mode` field) from the running process.
- **A stale `file:line` anchor or count**: the citation decays while the rule stays true. Find the symbol before doubting the rule, and recount (`find | wc -l`) rather than trust a figure like `177 models`.

## Measuring something still in flight {#mid-reaction}

Check the artifact's mtime against when the event began, or take two reads far enough apart to disagree. 2026-09-03: a credentials file read three minutes into a container start showed intact tokens and was used to call a correct incident write-up wrong. 📖 `../../ship/references/ship-deploy-verification.md` § Reading a Destination That Is Still Reacting.

## External API claims {#external-api}

"The vendor requires X" describes someone else's system, and a false limit hides the correct fix: check the vendor's release notes and docs page (they can lag each other), then correct the doc.

## A declared technology is not a loaded one {#loaded-not-declared}

2026-09-01: `vite`, `tailwindcss` and `alpinejs` were declared in a Laravel app shipping Bootstrap 5 and jQuery from static files, with no `@vite` in its 518 views and no build output.

## A doc header's shorthand is not its architecture

"React" in a header may mean the library, an SDK or one layer: when it matters, read past the tables to the prose and confirm on disk.

## A doc's shorthand ID isn't self-explanatory

In anything said to the user, name what an ID (`D8`, `R2`, `D-gateway-fee-cap`) refers to, keeping the ID as a back-reference. Numeric IDs collide across split docs (each has its own `D-3`), so qualify with feature or file; topic slugs are self-describing.

## A doc that records both an ask and a conclusion

Scope from the ask. A later conclusion often resolved one premise (cost, constraint, feasibility) yet reads as settling the whole request; re-check it, especially if you are scoping from "the work is therefore".

## Telling a router from a decisions file

A `decisions/` file can be pure routing with a substantive-looking Quick Start. `grep -cE "^### D([0-9]|-[a-z0-9])" <file>` returning 0 means no decisions, provided the project follows that ID convention.

## Reading a large verbatim copy through its outline

With a `<name>-outline.md` beside a large verbatim copy (contract, quotation, policy), find the section's line range there and read that, not the whole (`sed -n 'START,ENDp'`). A stale outline gives wrong ranges without error, so run the generator's `--check` first where the outline names one. With no outline, list headings or bold section lines with `grep -n` and read the range.

"Does the copy say anything about X?" follows the same rule: ask the outline which sections own the topic and read them whole. A grep hit loses its table's decision column, misses other wording and skips a neighbouring row that narrows it ("future", "Stage 2"), so use grep to locate an exact ID or phrase and read its section before quoting. Tell: your grep targets the copy, not its `-outline.md`, and you are about to rely on a hit. 17/11/2026: two seller questions were keyword-grepped across a 1,490-line requirements copy and the quotation, lines cut at 400 characters, with both outlines beside them.

## Incidents behind the read-summary rules

- **Live measurement is not corroboration** (SKILL.md top): on 2026-09-20 ledger questions answered from SQL and controllers alone were contradicted on two points by the domain's companion (direction comes from amounts, never transaction type; "running balance" is account-wide).
- **A second guess** (📖 `../SKILL.md` § A second guess): 2026-10-29: two hours of guesses on a suite failing under parallel load, one a fix its diagnosis doc already recorded as not working.
- **Reported unsent, sent by another channel** (📖 `../SKILL.md` § Investigation): 17/12/2026: a "spec email" reported unsent: the spec list had gone by WhatsApp 12 days earlier.
- **A "shared" screenshot** (📖 `../SKILL.md` § Investigation): 26/11/2026: "u didnt check i think this got inside the tracker".
- **Delegated plan defaults** (📖 `../SKILL.md` § Plan Mode): 2026-10-07: six part-payment rules went in this way, including a fee that could be charged twice.
- **A wait on a peer** (📖 `../SKILL.md` § Shared Checkouts and Writes): 2026-10-27: a clip session waited on the user until told "communicate with the session"; the peer's reply carried a selector change that would have broken the capture.
