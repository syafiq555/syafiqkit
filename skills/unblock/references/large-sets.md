# Large candidate sets

## The cut {#large-sets}

Past about a hundred candidates, this cut replaces the per-doc `haiku` batch in `../SKILL.md` § Read each candidate doc in full; its rows, agent return shape and checks still apply.

No run reads them all well, and a cut you name beats a sample you don't. The cut is the docs changed most recently, each read as `../SKILL.md` § Read each candidate doc in full says (by section where it carries the anchors, else whole), batched by domain folder a few docs to an agent (a doc over about 30 KB keeps its own).

- **Size.** Aim for about a hundred docs, so widen the week when it lands far under. When it lands far over, rank by how likely each doc's open items are to be acted on now (a Quick Start "Blocked" or 🔴 line, the number of open markers, the date) and read down the ranking until the batch is about that size.
- **Dates.** One pass of `git log --no-merges --name-only --format='@@%cs' -- tasks` dates every doc, in place of the per-doc `git log -1` in `../SKILL.md` § Find every open item. Each path takes its newest date from commits listing no more than about twenty task docs, since a refresh pass or release record marks every doc it touches without changing what they say (one on 21/11/2026 touched 62). A doc whose every commit is bulk is undated, so treat it as old; uncommitted edits count as today.
- **Older docs that stay in.** Some older docs hold claims that `../SKILL.md` § live-check exists to test. The last two weeks of chat and the tracker help find them, so pull those before cutting (when one is unreachable, still apply the other keeps). Keep:
  - sprint and priority lists (grep headings for sprint, priority, roadmap, next up);
  - docs holding a feature name or card id from that chat or tracker window (grep the set for each);
  - lines saying a capability is "not started" or "nothing exists", or that a sibling repo or shared package owns or ships it (grep the sibling or package name on a line with "owns", "ships", "lives in" or "not started", since a bare sibling name matches most docs in a two-repo product). If this kind alone runs past about fifteen docs, keep those also named in chat or the tracker and list the rest under not checked with that reason.

  A date-only cut once skipped a sprint list whose "Not started" item had already shipped in a shared package.
- **Report it.** The headline names the cut. Every marker doc left out goes under not checked with its reason (outside the window, ranked below the cut, over the fifteen-doc limit). A finding that rests on the unread set says so on its own line.

## Incidents behind the rules {#incidents}

The dated stories behind the rules in `../SKILL.md` and the cut above.

- **Corrections across 60 days (26/11/2026):** "So all done ?" came back when the decisions file held two confirmed, unbuilt items the Quick Start never mentioned. "recheck" came three times in one session, because the answer had come from a doc, not the live system. A tenant app was struck off as done while its own repo's doc still said store review. "production now also not important, i meant development for now" was the last one. Each answer read as complete, and none said what it had not opened. Behind `../SKILL.md` § Find every open item and the headline rule.
- **Partial reads (measured sessions):** 29 task-doc reads came back cut to a 2 KB preview, and the session carried on from `head -200` or a grep. Behind `../SKILL.md` § Read each candidate doc in full.
- **Marker cut (28/11/2026):** 163 of 289 docs carried markers, and a one-week cut read 51 whole across ten agents. Behind the large-set trigger.
- **Tracker cards left out (04/12/2026):** "check my card in clickup too" found a campaign-pages card buildable bar one dependency, which the doc pass had never listed. Behind the tracker-card inventory line.
- **Teammate-owned cards (05/12/2026):** two cards owned by teammates were listed as buildable and built without asking him. Behind the rule that a card assigned to someone else is never "I can build".
- **Two docs disagreeing (01/12/2026):** "agree with KL who takes S1-09" went out as a "For you" item from a planning-call note, while the DM and a later ledger line already held KL's answer. "check the dm with kl too" followed. Behind the later-dated-doc rule and the DM check.
- **Peer session (26/11/2026):** a sales file was reported as holding nothing while a peer session was loading those sales and committing docs about it. Behind the peer-session check.
- **"Not started" that shipped (28/11/2026):** a "not started" foundation had shipped two package versions earlier, behind this repo's older pin. The cut-side story for the same episode is the sprint-list sentence in § The cut. Behind the shared-package check.
- **Client answers against the signed document (06/12/2026):** a voucher-return default and a fee option each contradicted the signed quotation. Behind the decision-with-quoted-line rule.
- **Spot checks of "hardcoded" lines (06/12/2026):** 2 of 4 spot-checked lines were wrong. Behind the grep-before-listing rule.
- **28/12/2026, a build reported finished without `done`:** three builds were tested, pushed and released on the user's yes, and the user then had to type `/done` themselves. Its reviewers found two real defects and a report whose main figure was off screen, all already on a client's production site, so it took a second release.
- **Unscoped decision row (15/12/2026):** a task-doc table row "D-17 reminder cadence: reminders on days 1/7/14/29 unbuilt" became the build line "reminders only go out 3 days before; D-17 says 1, 7, 14 and 29". D-17 itself is the Enterprise non-payment ladder; the builder applied it to every plan, the product reviewer caught it, and the user chose Enterprise only. Behind the rule that a decision-based row quotes the decision's scope.
- **Stale decision (02/12/2026):** a decision asked of the user had shipped two weeks earlier behind a default-on switch, and two of four dispatched builds came back "already built". Behind the code-grep check on every "I can build" and decision row.
