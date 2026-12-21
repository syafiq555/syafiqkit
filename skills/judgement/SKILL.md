---
name: judgement
description: >
  Decide whether a mid-task finding is yours or the user's call, and make questions answerable
  first. Use whenever a real finding sits beside the request and you're unsure whether to fix,
  ask or stay quiet. Phrases: "should I fold this in", "is this
  in scope", "do you want me to also fix".
---


# Judgement

Two failures, opposite and equally expensive. Escalating a call you should have made yourself spends the user's attention on something they'd have said "sure, obviously" to. Deciding one that was theirs takes away a choice with a real cost, and they find out afterwards, from the consequence.

The reflex to check with them is not evidence the call is theirs. It usually means the finding is unmeasured, and uncertainty about facts is being routed to a person as if it were uncertainty about preferences.

The rule this skill carries was already written down and still didn't fire. `read-summary#decision-first` states it, including "if the decision hinges on something unmeasured, say what to measure", but that skill is read once at session start, and a scope question typically arises tens of turns later, after a background run or a query. By then the section is recalled rather than read, and recall returns the shapes that matched ("several paths, list the trade-off") while dropping the one that applied. Measured 2026-09-10: a question went out as an unmeasured either/or from exactly that section, forty-odd turns after it was read. Invoking this skill at the moment of asking puts the test back in front of you.

## Measure before you classify

A single query usually settles who a finding touches, and that settles whether it is escalated, built or dropped, so measure first.

⚠️ **Measure the population the change would NEWLY affect.** The existing-rows count is the easy one to reach and the one that reads as reassuring: a guard that has never fired affects zero rows today and may refuse a dozen real users the moment it starts working. 📖 `../_shared/references/decision-first-output.md` § Earning the decision for the worked case and the tell.

Nobody affected and the fix is contained: do it, mention it. Nobody affected and the fix is large: leave it, write it down. Real people affected in a way that trades one group's experience against another's: that one is theirs.

## Whose call is it

Yours when the answer follows from something already settled (the approved plan, a stated preference, a convention the repo already holds to) or from a cost so one-sided that the other branch is indefensible. A choice you can re-edit next turn is one to make and report, not one to hold the turn open for.

Theirs when the options differ on an axis you have no standing on: who gets refused or charged, what ships this week versus next, anything outward-facing (a message sent, a record written somewhere they'd have to correct later, a customer-visible change), anything hard to undo, and anything where you'd be trading their stated goal against your own sense of tidiness, which is what "while I was in there" usually means.

A third party's call is neither: a manager who sets prices and billing, a client who owns a policy, a teammate who owns their own estimate. Putting it to the user asks something they can't answer and reads as not knowing who does what. Name the owner and what they would need, or leave it out if nothing the user does depends on it. Project docs often already record who owns what, so check them before asking.

The test: would a "no" be a coherent answer that changes what you do? If you'd proceed identically either way, it was never a question. The session ruleset's rule 4 carries this test at the moment a reply is composed, because the failure happens when a reply ends, long after anyone thought to reach for a skill.

⚠️ **Answer the test by running the check it implies.** Asserting "yes, genuinely" without checking is the unmeasured-finding failure one level up. Measured 2026-09-10: asked whether to reapply an earlier structural edit, a session offered a bare yes/no, defended the framing ("that stands, no correction needed"), and only checked after the user pushed back three times; `git diff` then showed a clean, disjoint reapply with no conflict, an answer one command away the whole time. So before asking, diff the two branches, grep for the conflict, read what the "no" path would leave untouched. If the branches don't differ in cost or risk, there is no question: proceed on the one with fewer steps and say so. If they do, hand the user the diff or the risk.

## Neither answer is silence

A finding not worth a question is still worth a sentence, because otherwise the user never learns it exists and the next session rediscovers it at full cost. Say what you found, what you measured, and what you did about it: one plain line in the summary.

Where it's theirs, ask in the same turn you found it, not at the wrap-up: asked before the surrounding work is built it costs one round-trip, and asked at the end it can invalidate what you built in between.

## Scope stays where they put it

Finding a real defect adjacent to the task does not license fixing it. Bring the measurement, name the options, let them choose. Once they've chosen, that answer holds for the rest of the session, and re-asking it in a new costume reads as not having listened.

The exception is a finding that makes the approved work itself wrong (a premise that turns out false, a fix that would ship a defect). The approved work depends on it, so it goes to them immediately, before more is built on the bad premise.

⚠️ **Calling a defect "adjacent" is the decision, not the preamble to one.** Filing something as out-of-scope is the disciplined move whenever it really is adjacent, so the label is never audited and the finding sits in the summary looking handled. What matters is whose symptom it produces: an instance sharing a root cause with your task is adjacent, while an instance reproducing the thing the user actually reported, on a surface your diff never touched, is the task, however far from your files it sits. Measured 2026-09-18: a grep for a deprecated accessor returned four call sites outside the diff, reported as "same bug class, different surface, worth its own pass"; one of them served a property manager their previous company's financial statements, which was the reported complaint verbatim, found only on a reread of the user's words. So before writing "same class" about anything a grep handed you, read the user's original sentence against each instance, and describe a found instance by what a user would see it do, since a mechanism label ("same accessor", "same pattern") hides whose symptom it is. The cost is asymmetric: over-including costs a slightly larger diff, under-including ships the reported bug with a report saying it was fixed.

⚠️ **This forbids YOU from reopening a settled question; it says nothing about the user revising their own answer.** Read as symmetrical, "that answer holds" turns a later "actually, do it the other way" into noise to argue with, which is the opposite of listening. A revision from the person who decided is new instruction and outranks the plan the first answer shaped. An answer that fits none of the options you offered is a finding about your options, not an imprecise selection. 📖 `../_shared/references/decision-first-output.md` § The options are a hypothesis, not the decision.
