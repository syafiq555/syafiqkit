# Read-Summary Branches

Opened from the SKILL.md pointer that names each section.

## Open items in a task doc {#open-items}

Open items show in `## Next Steps {#next-steps}`, the Quick Start's Blocked line and a grep of the folder's `decisions/` for open markers, since older docs keep some there.

## Upstream check {#upstream}

A checkout can lag its remote, so before "absent": `git fetch`, `git log --oneline HEAD..@{u}`, `git ls-tree -r --name-only @{u} -- <dir>`. 2026-10-12: a doc's `decisions/` siblings were reported absent while one commit ahead on `origin`.

## Project doc set {#docs-set}

A "gap" is often a documented exclusion: read `PRD.md` before reporting one, `ARCHITECTURE.md` for cross-subsystem work. Their dates and status can lag (task doc wins on a date or decision, code on what is built); name any lag.

## Scanned and image-only copies {#scanned-copies}

A document the work rests on (contract, spec, invoice, signed form, etc.) that exists only as a PDF, scan, photo or screenshot gets a `doc-to-md` copy (OCR; scanned pages kept as pictures) before it is quoted. `pdftotext` on a scan returns blank with no error, so check the copy for empty pages. A bug screenshot or glanced page needs no copy.

## The knowledge store {#knowledge-store}

The index (`~/.claude/knowledge/INDEX.md`, built by `learn`) holds one line per note: `as_of | creator/id | status | type | title | use_when | [topics]`; the note is `sources/<creator>/<id>.md`. `grep -iw` the question's nouns against it (matching lines only; a noun that is part of a creator's folder name matches all their lines), open at most 5 notes (most nouns matched, newest on ties) and read each Principle and Example.

- A figure is the creator's claim: quote it "per <creator>, as of <date>"; a decision (price, quote, go/no-go, adopting a tool) re-checks the primary source first.
- The `Checked` list is an agent's snippet-level lead (3 of 5 hand-checked disagreements were wrong), so it upgrades nothing. A URL in a note is not a page you saw: cite it once opened, else leave it out and say "per <creator>".
- A film note (`-technique` type) is what a session saw, not the creator's claim or always their work, so the wording is "seen in <creator>'s reel". It does not age like a figure.
- Other notes over 90 days old by `as_of` are leads (over 12 months, say so). A figure found wrong at its primary source gets `status: needs-recheck`; rerun `learn`'s `scripts/build-index.py` to index it. `needs-recheck` or `superseded` notes stay leads.
- Subjects fits but no note answers: one line saying so, then WebSearch or memory; a miss is not a finding about the topic.

## Investigation details {#investigation}

Video soundtrack: reuse an installed speech-to-text model, such as `~/.local/share/motion-clip/venv/bin/mlx_whisper` (not on PATH, so `which` misses it; 29/11/2026: a second copy was built in `/tmp`). Several voice notes: `setup-tools`' `scripts/transcribe-voice-notes.sh`, one transcript per note.

Chat message with an attachment: 10/12/2026: a client's "border with the word 12.12" was drawn as a frame then a pill, while teammates' screenshots in the thread showed a corner ribbon, and the user asked "is it what they wanted? can u research".

"Where do I get X": 25/11/2026: one export was named; "are u sure this is the only way?" turned up a monthly summary screen in the same menu.

Status list built from chat or tracker text: 28/11/2026: 4 of 9 stuck rows drafted from tracker cells were wrong, one listing products live 11 days; "when reading chat always verify via task docs".

Reported unsent, sent by another channel: 17/12/2026: a "spec email" was reported unsent, but the spec list had gone by WhatsApp 12 days earlier.

A "shared" screenshot: 26/11/2026: "u didnt check i think this got inside the tracker".

### A check of what is waiting in a chat account {#chat-check}

Items first: 10/12/2026: a mixed list across two team chats drew "mine one?".

Done means every chat active in the window (the period the user asked about, else since the last check), newest included, was opened (voice notes, images, slips too) and the user's side's promises ("will send the receipt") found, which a last-speaker check counts as answered (15/12/2026: a skim missed a three-day-old enquiry and another customer's ID sent to the wrong person). Split many chats across `haiku` agents; name any chat or media left unopened, or a partial check reads as full.

### A question that names a past session {#past-session}

Transcripts are `~/.claude/projects/<repo-path-with-dashes>/*.jsonl`. Find the one session meant among the window's typed user prompts (not tool results, skill bodies or cross-session messages) by subject words ("claude.md", "mechanism", "structure" mean a doc-structure session, not one that merely edited CLAUDE.md), and understand it from its last few assistant summaries. "This mechanism" usually names what that session built; "is ours like this" compares it with what the working directory owns (from `~/.claude`, "our claude.md" is `~/.claude/CLAUDE.md` and its companions). Ask "which one?" if two candidates survive, quoting each opening prompt in the options (06/12/2026: a run found the right session, `d993b994`, never opened it and asked which of three mechanisms).

## Build-plan research brief {#build-plan-research}

Each brief also asks for the code it would touch (file:line) and how strong products handle it (URL per claim), ending with `haiku`'s four research lines as written, N at 8 (📖 `../../haiku/SKILL.md`, "For research", which also adds a `uiux` design agent for any item a person sees). Its claims are leads: fold what survives a spot-check against files into the plan, then build. The user wants this "everytime we want to build something" (17/11/2026: it caught a plan treating a 15-day payout cycle as the payable wait, a missing permission and an unrouted payment callback). Open decisions it surfaces get their own pass on how others handle each (📖 `../../_shared/references/decision-first-output.md` § Earning the decision).

## Study or adopt a tool {#study-a-tool}

Rival research is for a pick still open, a tool only a colleague uses included; only an "install X" the user has already decided on, or an already-picked tool, skips it. A colleague's setup is one candidate: dispatch `haiku` on the rivals (📖 `../../haiku/SKILL.md`, "For research"), including what their users switched away from and where screenshots are, and wait before naming a pick. The user judges from real screens: show the pictures or send the files (opening or linking is not showing), the user's or a colleague's before vendor store shots, labelled; where none exist, say so (13/12/2026: an offer built on one colleague's setup drew "research first" twice, then "show me both ui first").

A prior decision to wait on X is input: if its blocker is gone, ask what that unlocks. Vendor docs can lag release notes, so read both (Claude Code: its CHANGELOG; 22/11/2026 the Code Mode page listed a refusal dropped two releases earlier).

## Meeting record {#meeting-record}

- The transcript is ground truth; walk it block by block against the decision list (deck, board or agenda). Done: every question has a timestamped outcome, and undiscussed, parked or ambiguous ones went through `AskUserQuestion`, not left as "not discussed" (24/11/2026: six of thirteen were, and drew "ask me all not discussed one").
- Speaker naming: 📖 `../../_shared/references/recorded-calls.md` § How, step 4 (ask who was in the room first).
- Auto-summaries can be wrong (one asked to remove a download button from screens that had none), so check named screens, buttons and fields against the code.
- A how-to choice left open (how replies reach customers, which tool holds data) gets `haiku` research (📖 `../../haiku/SKILL.md`, "For research") before asking, findings inside the options; a few searches of your own are not that research (12/12/2026: asked after them, drew "/haiku research", which found a remote device-link route and a privacy cost). A pure price, priority or preference choice goes straight to the user.

## Skill routing {#skill-routing}

11/12/2026: "lets improve the design for the homepage" never reached `uiux`, though the match is on what is wanted. On 2026-10-07 "research uiux" went to a general web agent in place of the owner, and drew "u didnt use the uiux skill for research?".

For a request that carries a second job:

- Improve, polish, redesign, research or check (width, spacing, alignment, consistency) an app screen, or design a new screen or whole app → `uiux` (27/12/2026: "how do we design the whole app?" was answered from memory and skipped its order)
- Video, reel or post link as an idea or style to make ("this one is nice idea") → `video` (`stills` for a still or slides); its intake says back what is liked (13/12/2026: answered from task docs, no goal line)
- Same link to study how it was made → `learn` first (one link is a feed of one, filing a `motion-technique` note); `video` only when a film is then wanted (17/12/2026: a study went straight to film-making and was redone)
- A press or motion that feels off → `ui-motion`; a public page's look → `taste`; designer brief → `design-handoff`
- A post several people should read → `gchat-format`; recording a decision or state → `task-summary`; "I can't read all of this" → `understanding-guide`
- A screenshot test failing with no code change → `setup-playwright`; stopping or changing alerts that arrive with Claude closed → `headless-watch`
- A colleague asking for the user's tasks for a coming period (sprint planning) → `weekly-report`'s task-list shape, before drafting (huddle and tracker cards miss dated meetings in chat)

Reply drafted inline: 26/11/2026: two inline WhatsApp drafts came back "use casual-message".

### Bare chat screenshot {#bare-screenshot}

The user's own last lines name the job they took on ("bagi idea", "I'll check"), and that job is the work. 06/12/2026: three screenshots of a client's video request, where the user had written "prepare lah dulu, lepas tu bagi idea", got a drafted answer and "that's not what i wanted, research what marketing we can do".

A message asking the user to think through their arrangement, plan or view needs brainstorming first, even after they give the reason ("we want to discuss what is best" is said to this session, not the sender) (15/12/2026: a reply to the lead was drafted twice before they said they wanted to brainstorm).

## Plan mode {#plan-mode}

A brief's skill re-run by hand from the rubric skips rules such as the settled list that stops a later judge reversing an earlier one (27/11/2026: fresh judges flip-flopped four rounds).

Delegated plan defaults: 2026-10-07: six part-payment rules went into a plan as defaults, including a fee that could be charged twice.

## Config-value blocker {#config-value}

A superseded integration's section needs a dead label at its heading, or a reader debugging a live payment lands in the wrong adapter. 2026-09-11: `tasks/credit/engine/current.md` carried "Request 2C2P production credentials" as a 🔴 blocker while production resolved `config('services.payment_gateway.driver')` to `curlec` (also its default) in both `printenv` and `config()`.

## Doc audit {#doc-audit}

Errors hide in least-checked fields (`Quick Start`, `Status:`, `Immediate next actions`): check those. A doc's silence doesn't make it incomplete.

## Stash {#stash}

A stash can lose work repo-wide for good, a peer's too: keep it for a merge needing one path parked. `--keep-index` still takes every unstaged file. For a file's old content, a failure's age or a line's author, use `git show HEAD:<path>`, `git diff HEAD -- <path>`, `git log -S` or a second worktree at HEAD. Full rule: `../../_shared/references/diff-ownership.md`.

## A second guess {#second-guess}

2026-10-29: two hours of guesses on a suite failing under parallel load, one of them a fix its diagnosis doc already recorded as not working.

## A wait on a peer {#peer-wait}

2026-10-27: a clip session waited on the user until told "communicate with the session"; the peer's reply carried a selector change that would have broken the capture.

## Decision-first narration {#decision-first-narration}

2026-09-14: ~12 consecutive replies opened by narrating working state before the user asked what the spam was.

## A question a sibling doc already answers {#sibling-decision}

Incidents: 2026-10-21: a "build or reword" question contradicted the owning domain's answer; 2026-10-26: a stale receipt balance went out as new, though the `Related:` payments doc held it and the user's decision.

## Spec rows and product behaviour {#spec-rows}

- The spec often settles a decision a researched item surfaces, sometimes in another module's rows (21/11/2026 and 22/11/2026: bare questions came back "Check brs", "Research rbs" and were settled by BRS rows such as M12.16 and M9.20, and by three design systems; 24/11/2026: four "spec is silent" questions, asked after reading only each item's row, came back "follow rbs").
- A researched default still loses to the signed text (25/11/2026: a split link window from a competitor's help page was built, then reverted over the quotation's "within the same attribution window as product links").
- "Nothing in the spec or code about X" holds after `PRD.md` and spec rows (§ Project doc set), a zero confirmed by a known-present string, a search on the noun the code acts on (not the verb you guessed) and a look in the owning file; say what you searched.

## Unused item: why before what {#unused-item}

It may be a leftover or duplicate, so the offering question says what last used it (`git log -S '<its name>'`) and whether live data shows its moment ever happens (15/11/2026: "redesign all 8" and "wire up the expired email" were reversed once history showed preview-page leftovers and a duplicate).

## Decision shapes {#decision-shapes}

One path: name it and why. Several: each trade-off, then pick if they point one way, else name the dimension the user decides on. A missing fact: if the decision hinges on something unmeasured, say what to measure and how it would change the decision.
