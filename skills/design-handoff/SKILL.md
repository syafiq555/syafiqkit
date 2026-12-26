---
name: design-handoff
description: >
  Write a brief for someone else to design a screen: a designer, Claude Design, a contractor. Use whenever
  someone else owns a screen and you are tempted to suggest a layout, even if no one says brief. Phrases:
  "give me the prompt", "brief for the designer", "business side only". Withholds layout; designing it is
  uiux.
---

# Design Handoff

**Step 0: right after the line naming the surface (below), and before any other tool call, write one line of text, `Goal: for [who uses the screen], so they [feel or do]: [what the brief asks for]`, then start.** Where others have a say, what they said on a call can change that goal, so search recorded calls next and write `Calls: [what they held]` (📖 `../_shared/references/recorded-calls.md`). The goal line heads the brief too, since the designer needs the goal more than any layout. When the person sends an example, say back what they like in it (📖 `../_shared/references/design-intake.md` § 4), and leave the directions to the designer, whose part they are.

Someone else is designing. Your job is to give them what they cannot look up, and to leave the part that is theirs alone.

The failure this skill exists to prevent is sincere and hard to see from the inside: you know the domain, you have read the docs, a shape has already formed in your head, so the brief comes out carrying that shape. It reads as thoroughness, but it spends the designer's judgement on ratifying yours, and it arrives with enough authority that a junior designer will not push back on it.

**When the request arrives with more than one candidate surface in view, an excellent brief for the wrong screen absorbs the whole effort,** since a brief is long and researched and the error surfaces only when the designer answers about something else. Salience is the trap: the surface you most recently worked on wins, which is exactly the one your own shape has already formed around. So settle the surface in one line first, by opening your reply with its name and file path, plus, where the request pointed at an attachment by position, which one you took it to mean: research started with the target unnamed is how the wrong screen gets chosen. 📖 `references/handoff-incident-patterns.md#{surface-selection}` for a measured 2026-09-20 incident where this cost a full misdirected brief.

## Withhold the design, ship the constraints

The line is not "avoid UI words". It is **who decides**: a layout inside the brief arrives with enough authority to replace the designer's judgement, so the brief carries the business facts and leaves the layout to them.

A designer cannot look up how billing works, which two operations hide behind one screen, what a regulator requires, or which past decision already cost someone money. That is what you alone have, and leaving it out is the other way to waste their time. The brief is complete once those business facts are in it.

Yours to state: purpose, audience, frequency, the operations involved, business and legal rules, data that must be captured, states that exist in reality, measured failures. Theirs to decide: layout, hierarchy, step count, which control, what collapses, what goes first, copy.

Every brief also asks for motion, because motion graphics are part of the UX on phone and desktop. Empty, success and first use are shown in motion, changes move from where they came, constantly used controls stay still, and reduced motion keeps the same information. What moves is theirs.

Where the person has asked for a particular movement, name the element, what it does and when, since "animate it" gets everything fading in at one speed (one creator's tip, @ux.kia 12/12/2026, untested); the returned design can also be asked to name its own movements.

**A constraint and a solution arrive in the same sentence shape, and the solution is the one that feels more helpful.** "Two operations hide behind this screen and a PM needs to know which they are doing" is a constraint. "Use a segmented control for new-vs-existing" is a solution wearing a constraint's clothes: it names a component, so it has already designed. The test is whether the sentence still instructs once you delete the *reason*; a brief that names a component, a step count, or an ordering has failed it. Where a real constraint implies a mechanism (a control must stay visible, a warning must appear at the moment of the choice), state the requirement and the consequence of missing it, which leaves the mechanism to them.

## What only you can supply

Measured failures outrank everything else in the brief and are the first thing to look for, because they are unguessable and they change decisions. "The submit button was hidden until a field was filled; a real signup abandoned onboarding on that screen and never came back" does more work than any amount of principle, and it constrains without prescribing.

Dig for the ones with a number, a date or a person attached. A rule stated as principle invites debate; the same rule with a cost attached settles it.

## Read the docs, then cut most of what you read

Task docs are the source, but a doc extract is not a brief. Docs are organised by domain, so a sweep for one screen returns constraints for three: neighbouring surfaces, implementation notes, test names, deploy mechanics. Passing those through is worse than omitting them, because the designer cannot tell which apply and will either honour a rule for a screen nobody is designing or discount the whole list.

**The docs read earlier in the session cover the screens you started on, and the brief ends up naming more operations than that.** A brief is about a feature, so it names neighbouring operations as requirements: renew, terminate, retry, pause. Each has its own domain and its own doc, and the reading done at session start feels like it covers them, while a rule written from memory or from the nearest doc reads as authoritative beside its sourced neighbours. So the brief is ready to write when the doc that owns each operation and state it will name has been opened this session (`read-summary`'s discovery finds it) and each business rule comes from something you read; one with no source to point to is a rule to go and read, or leave out. A designer's first questions about any operation are these, so the brief answers both:
- what it does to things already prepared or already sent;
- what each named state means (what makes a bill "failed", say).

📖 `references/handoff-incident-patterns.md#{billing-brief}` for a measured 2026-10-07 incident where incomplete research left the designer with unanswerable questions and one false rule.

Anything that means something just to a person editing the code costs the designer a read for nothing, so keep the business fact and leave its file path out. A constraint earns its place when someone who has never seen the repo understands it, after translating if need be; one that can't be made that clear is left out.

**A doc's decision may already have been overridden by the person you are briefing.** Docs record what was settled when written; a later conversation can reverse it, and the doc rarely says so. Shipping the stale side sends the designer around an obstacle that no longer exists. So hold each decision against what this session has said before pasting it, and where it was overruled, say which way it went and why: an override with its reason is useful context; an unmarked contradiction costs a whole review cycle.

## Check whether it has been designed already

A screen being rebuilt has often been designed before, and the prior artboards are usually in the repo. Finding them changes the ask from "design this" to "here is what you specified, here is what shipped, here is where they diverged", which is both cheaper and more likely to be right, since a fresh exploration re-decides things that were already settled well.

This matters most where the prior design was *sound and partially implemented*. Re-briefing it cold gets the same answer back a second time, and the real problem (that the design was not followed) goes unaddressed and unmentioned.

**A prior design carries its decisions forward and leaves its look behind.** Its flow, fields and states were settled; its colours, type and mode were whatever the product looked like that week. Offered as the starting file, it hands the designer an outdated design language to extend, and nothing flags it: the prototype renders, it matches the old brief, and it predates a rebrand only by date. So before calling a file from a design project (rather than the running app) "current", compare its date with the app's last visual change; when it is older, the brief cites what it decided and the file stays out. 📖 `references/handoff-incident-patterns.md#{rebrand-prototype}` for a measured 2026-09-30 incident where an outdated palette was included in a new project.

## Show the current state

The designer needs to see the screen as it is now, so screenshot it from the running app at the widths and states that matter; a throwaway browser-test spec that walks the flow and screenshots each step at desktop and phone width is the reliable way, and it reaches states a hand walk-through skips. First load and fully-populated are different screens and the gap between them is often the whole problem; a form that looks empty on arrival and runs to thousands of pixels once filled cannot be described in prose as well as it can be shown.

The awkward states belong in that set too (the empty one, the error, the branch a seeder cannot build), since a designer would otherwise guess at them, and guessing produces a design for the happy path alone.

## Delivering it

A chat message, a ticket, a doc and a paste into another tool are different shapes, so find out where it is going before formatting. For Google Chat, `gchat-format` owns the syntax. When a follow-up is worth raising with the designer, write the words for the person to paste, because "ask them" leaves the composing to them, whatever the destination.

A brief works when a person reads all of it: it opens on what the screen is for, puts the measured failures where they cannot be skipped, and closes by offering the material you held back (prior artboards, extra screenshots, the full doc) instead of attaching all of it up front.

**When the destination is a project filesystem rather than a person**, that last rule inverts: a designer opening a project reads what is in it, and material you held back to offer is material they never see. Write the reference files too, split by what each answers (the brief, the assets and links, the source material in its own voice) so a reader lands on the one they need instead of scrolling one long file. Check what the project already contains before writing, since these tools seed a new project from whichever system was last active and the inherited one may belong to a different product.

**Where the destination is a project with a filesystem, the person needs both artefacts: the files in the project, AND the text the person sends to the designer.** The person asked for something to *send* ("give me the prompt"), and files in a project are addressed to the designer, not to them. Ending on a report of what you wrote leaves them holding nothing to paste, and it reads as completion because the research is real. Project files belong in the designer's workspace; the prompt belongs in the person's hands in the turn's closing message, since one given mid-turn and followed by more tool work scrolls away. Measured 2026-09-30: a prompt sent mid-turn, followed by twenty tool calls, left the user asking where it was.

Keep the prompt to what the files do not already carry: once the brief opens with the ask and names its own siblings, the prompt is a few lines, and padding it back into a summary of the brief is the same failure wearing the opposite face. Revising the brief after the prompt went out makes that prompt stale, so give a fresh one.

Screenshots of more than a few KB can't go through the design tool's `write_files`, since the bytes pass through model output and get truncated. Stage them in one folder under the names the brief cites, and give the user that folder path in the same closing message as the prompt, since they upload the files by hand.

The destination's own facts are worth proving before the brief states them. A URL you constructed rather than copied from a live page is the common defect: it looks authoritative in a brief and sends the designer to a 404, and a fetch tool will answer a question *about* a page that does not exist by assembling the answer from elsewhere, so the content reads correct while the address is wrong. So a URL goes in once `curl -sL -o /dev/null -w '%{http_code}' '<url>'` shows the page is there; 📖 `../haiku/references/verifying-research.md` for why a fetch's success is never evidence the address was real.

## After

If the returned design contradicts a constraint you supplied, that is worth reading twice before treating it as a mistake: a designer who breaks a rule often found something wrong with it, and the rule may be yours to fix rather than theirs to follow. 📖 `../judgement/SKILL.md` for whose call it is once you know which.

**The rules a design adds are the ones nobody checks.** A returned design answers its own open questions by assumption: a tax on by default, a rate, a state that applies "only when the date has passed". Those assumptions never contradict the brief, because the brief never named them, so a contradiction check passes them through, and a port plan that lists only the design's deviations from the brief carries them unchecked. So a port plan is ready when each business rule the design states, and the brief did not supply, has been checked against the domain's docs and code and recorded as kept, corrected, or a question for the user. Put those questions through `AskUserQuestion` before presenting the plan, so it carries no default nobody chose. Measured 2026-10-07: a returned billing design defaulted SST to on at 6% for every agency, against an opt-in rule that exempts residential rent.

An agent's claim that something is **absent** (a confirm step, legal text, a state) is the claim most likely to be wrong, and the one that turns into build work, so read the returned design yourself rather than through a summary. 📖 `references/reading-canvas-designs.md` for how, and the measured case.

**A file read through a design tool exists only in your context, and the tool's sign-in can lapse mid-session, so save each design file to disk on first read and write its capture doc then, while the source is still there.** A subagent may not have that access at all, which rules out pointing a build agent at the source, and a capture left to wrap-up comes from memory. Measured 2026-10-08: after a long port session the design sign-in had expired. Only the one file that happened to overflow to disk could be captured in full. Two others were rebuilt from context, and one had 59 lines never read.
