# Read-Summary Branches

Opened from the SKILL.md pointer that names each section. A Tell that names a symptom its rule does not stays in SKILL.md.

## Scanned and image-only copies {#scanned-copies}

A document the work rests on that exists only as a PDF, scan, photo or screenshot (a contract, spec, invoice, signed form) gets a copy made first with `doc-to-md` (OCR; scanned pages kept as pictures for their diagrams), before any claim is quoted from it. A `pdftotext` copy of a scan comes back blank with no error, and a page you only looked at leaves nothing to grep or diff. A bug screenshot or a page you only glance at needs no copy.

## Investigation details {#investigation}

### A check of what is waiting in a chat account {#chat-check}

Open every chat active in the window, the newest few included, and in open ones the voice notes, images and slips. Read what the user's own side promised ("will send the receipt"): a last-speaker check counts that as answered. A first check that skimmed recent text missed a three-day-old enquiry and another customer's ID sent to the wrong person (15/12/2026). Many chats is volume, so split them across `haiku` agents, and name any chat or media left unopened, since a summary of who is waiting is only as good as what was opened.

### A question that names a past session {#past-session}

Transcripts live in `~/.claude/projects/<repo-path-with-dashes>/*.jsonl`. List the sessions in the named window by their typed user prompts (tool results, skill bodies and cross-session messages are not prompts), pick the one whose prompts share the question's subject words ("claude.md", "mechanism", "structure" point at a doc-structure session, not at a session that merely edited CLAUDE.md), and read that session's last few assistant summaries before answering. The question's vague word ("this mechanism") usually names what that session built, and "is ours like this" asks you to compare it against the thing the working directory owns (asked from `~/.claude`, "our claude.md" is the personal `~/.claude/CLAUDE.md` and its companions, not the other repo's). Ask which session only when two candidates survive that read, and quote each one's opening prompt in the options. Measured 06/12/2026: a headless run found the right session (`d993b994`, index-first task-doc routing), never opened it, and asked the user which of three mechanisms they meant.

Video soundtrack: reuse an installed speech-to-text model before installing another, such as the `mlx_whisper` that `motion-clip`'s setup installs at `~/.local/share/motion-clip/venv/bin/mlx_whisper`. It is not on PATH, so `which` finds nothing (29/11/2026: a second copy was built in `/tmp` after a `which` search). For several voice notes use `setup-tools`' `scripts/transcribe-voice-notes.sh`, one transcript per note.

Chat message with an attachment: the listing shows file names, never the picture. Download each with the chat tool's `attachment_download` (a webp needs converting to PNG before `Read`) and view it before answering or building from the message text (10/12/2026: a client's "border with the word 12.12" was drawn as a full frame, then a rounded pill that read as a button; two teammates' Shopee screenshots in the thread showed a flush bottom-left corner ribbon, and the user asked "is it what they wanted? can u research").

Chat check with no owners (10/12/2026: "check the group" returned one list across two team chats, closing on a question that mixed in other people's jobs; the user asked "mine one?").

Status list built from chat or tracker text (28/11/2026: a stuck-rows list drafted from each tracker cell's last lines had 4 of 9 rows wrong, one a "list all products" row whose products had been live for 11 days; the user stopped the send with "when reading chat always verify via task docs").

Screenshot saying something was shared (26/11/2026: a turn closed asking the user to paste a link that sat on the tracker row, and the user answered "u didnt check i think this got inside the tracker").

A "where do I get X" or "is there a way to" question gets every place the product offers X, not only the first one a doc names: read the app's menu or route definitions and open each candidate screen, since a domain's doc describes only its own screen (25/11/2026: a fee-breakdown answer named one export; the user asked "are u sure this is the only way?", and a monthly summary screen in the same menu turned up).

Chat and remote, for a question about where work stands now or a forwarded ask: the team's chat is the latest messages of the space the project's instructions name, listed rather than keyword-searched, since a team routing the ask never repeats the asker's word; plus the user's DM with anyone an item turns on. Read the remote beside the docs and tracker, since decisions, handovers and asks land there before any doc records them.

An answer built from chat or tracker text checks each item against its own task doc (grep its row number or subject) and, where it names live data, the live system, before it is listed or sent, since a tracker or chat line is a lead, not its state: work and decisions after it land in the task docs first. The `unblock` hand-off reads every open item whole, checks each against live sources and names what it did not check.

A doc line saying something to a person was "not sent", "still to ask" or got "no reply" is checked against the direct chat with that person before it is reported as owed: docs record the email or group thread and miss the side channel (17/12/2026: "spec email to the client's IT: no send recorded" was reported as unsent; the whole spec list had gone by WhatsApp 12 days earlier). Reporting something unsent or unanswered from only the doc and a group chat is the miss this guards.

## Study a tool or feature {#study-a-tool}

The deliverable is what the tool would change in the user's work: capability gap, gains per workflow, costs, a recommendation. A plain "install X", or a tool they already picked, is already decided, so rival research is for picks still open.

A colleague's setup is one candidate, not the answer. Dispatch `haiku` on the rivals (📖 `../../haiku/SKILL.md`, "For research"), including what their users switched away from and where each finalist's screenshots are, and wait for it before naming a pick. Show the pictures in the reply or send the files (opening them yourself or linking is not showing), the user's own or a colleague's before a vendor's store shots, and say which are which; where none can be had, say so. On 13/12/2026 an install offer built on one colleague's setup drew "research first" twice, then "show me both ui first".

A prior decision to wait on X is input, not the answer: when its blocker turns out gone, ask what that unlocks. A vendor's docs page can lag its own release notes, so read both (for Claude Code, its CHANGELOG; 22/11/2026 the Code Mode page still listed a refusal two releases after the changelog dropped it).

## Meeting record {#meeting-record}

A question written into a plan as "not discussed" is a question nobody asked (24/11/2026: a plan marked six of thirteen deck questions "not discussed" and came back with "ask me all not discussed one").

Naming the recording's speakers follows 📖 `../../_shared/references/recorded-calls.md` § How, step 4 (who was in the room is asked first).

An auto-summary's action item naming a screen, button or field is checked against the code first: one asked to remove a download button from two screens that had none. The decision list may be a deck, a board or an agenda; walk the transcript block by block.

A how-to choice the meeting left open (how replies reach customers, which tool holds the data) is researched before it is asked: dispatch `haiku` on the options (📖 `../../haiku/SKILL.md`, "For research"), wait, then ask with what it found inside the options. Your own two or three searches do not count: on 12/12/2026 a reply-route question asked after them drew "/haiku research", and the agents found a remote way to link a device and a privacy cost the question had left out. A choice that is only price, priority or preference is the user's to make directly.

The transcript is ground truth. Every question on the decision list gets an outcome with its timestamp; one left undiscussed, parked or ambiguous goes to the user through `AskUserQuestion` before the plan or record is finished, since a "not discussed" or "open" row with no question sent leaves the record unfinished, and so does a how-to question with no research agent behind it.

## Build-plan research brief {#build-plan-research}

Each item's haiku brief also asks for the code it would touch with file:line, and how strong products handle it, with a URL per claim, ending with `haiku`'s four research lines copied as written, N at 8 (📖 `../../haiku/SKILL.md`, its "For research" paragraph, which also adds a `uiux` design agent to the batch for any item a person sees). Spot-check the claims against the files, fold what holds into the plan, then build. The user asked for this pass on every build.

Open decisions that research surfaces get their own pass on how others handle each choice (📖 `../../_shared/references/decision-first-output.md` § Earning the decision).

## Plan mode {#plan-mode}

A `uiux` research pass, a `design-handoff` read or a `haiku` research agent is read-only, so it runs in plan mode too, since skipping it there is the same miss (27/11/2026: fresh judges flip-flopped for four rounds).

Settled list: a loop run by hand skips the skill's own rules, such as the settled list that stops a later judge reversing an earlier one.

## Spec rows and product behaviour {#spec-rows}

Spec-silent cases (21/11/2026: dashboard access asked bare was answered by the BRS row "Permissions are independently configurable by function and data scope"; 22/11/2026: a returns line, order-list rows and status colours were each asked bare mid-build and sent back as "Check brs", "Research rbs", "Research", then settled by BRS M12.16, BRS M9.20 and three design systems).

Points-back case (24/11/2026: four of five questions called the spec silent after reading only each item's row came back "follow rbs"; maker-checker, seller-portal, downstream-reconcile and least-privilege rows in other modules decided all four).

A build feels researched because its items were, while each decision it surfaces is asked from the codebase's current state, and the spec often settles it (the 21/11 and 22/11 cases above).

A researched default is the easiest one to send (25/11/2026: a split link window was recommended from a competitor's help page, built, then reverted over the signed quotation's "within the same attribution window as product links").

An absence claim ("nothing in the spec or code about X") is a claim about your search, not about the product. Before saying it: read the project's `PRD.md` and spec rows (§ Project doc set), confirm the zero with a string you know is present, search by the noun the code acts on (the thing being exported, not the verb you guessed), and open the file that would own the feature. Report what you searched and where, so a wrong zero can be caught.

## Unused item: why before what {#unused-item}

Examples of what nothing uses: a template with no sender, a notification with no dispatch site, a job no schedule runs. Before offering to build or redesign any of them, find what last used it with `git log -S '<its name>'`, and check live data for whether the moment it would fire ever happens. Put the answer in the question.

## Doc audit {#doc-audit}

Sweep the fields written once and checked least (`Quick Start`, `Status:`, `Immediate next actions`), since those carry the costliest staleness. An offer parked on the user's reply isn't routing: the finding dies with the conversation.

## Skill routing {#skill-routing}

A colleague asking for the user's own tasks for a coming period (sprint planning) goes to `weekly-report`'s task-list shape, invoked before drafting: a list built from the huddle or tracker cards misses dated meetings that sit in chat.

A reply drafted for the user to send goes through `casual-message` even when nobody asked for one, since an inline draft drifts from the sender's voice (26/11/2026: two inline WhatsApp drafts came back as "use casual-message"). That covers a reply the user wants, not one inferred from a bare screenshot: on 06/12/2026 three screenshots of a client's request for marketing videos, where the user had last written "prepare lah dulu, lepas tu bagi idea", got a drafted answer to the client's latest question, and the user said "that's not what i wanted, research what marketing we can do".

Job to skill, for a request that carries a second job, matched on what is wanted rather than the words used (11/12/2026: "lets improve the design for the homepage" as this skill's arguments never reached `uiux`, so the designer-feed recipe was skipped): improving, polishing, redesigning or researching how an app screen looks, or checking it (width, spacing, alignment, consistency across pages) → `uiux`; a video, reel or post link sent as an idea or style to make ("this one is nice idea") → `motion-clip` (`product-still` or `carousel-builder` when it is a still or slide set), whose intake says back what is liked in it (13/12/2026: such a link was answered from the task docs alone, and no goal line was ever said); a video, reel or post link sent to study how it is made ("study this video", "how was this made", "learn from this reel") → `learn-feed` first, a single link being a feed of one that files a `motion-technique` note, and `motion-clip` only when the user then wants a film built from it (17/12/2026: "lets study this video making" went to `motion-clip`, a build skill, and the study had to be redone through `learn-feed`); a public page's look → `taste`; designer brief → `design-handoff`; a post several people should read → `gchat-format`; recording a decision or state in a task doc → `task-summary`; "I can't read all of this" → `understanding-guide`; a screenshot test that fails with no code change → `setup-playwright`; stopping or changing alerts that arrive with Claude closed → `headless-watch`.

A tool or skill a doc researched is checked the same way before it runs: read its source or inputs first. A skill's name states its subject, not the input it needs, so a skill you are about to recommend is checked too.

## Project doc set {#docs-set}

`PRD.md` earns its read before you report something as missing, since a "gap" is often a documented exclusion. `ARCHITECTURE.md` is read when the work spans subsystems. A date or status line in these files can lag the task doc; name any lag in your reply.

## Config-value blocker {#config-value}

A superseded integration's section needs a dead label at its heading, or the next reader debugging a live payment lands in the wrong adapter. The adapter, client and credential paths all still read as healthy while the config value is wrong, so each one passes a code read.

## Stash {#stash}

Reserve `git stash` for a merge that needs one path parked. `--keep-index` still takes every *unstaged* file, which on a shared checkout is a peer's in-flight work.

The full ban on stash is in `../../_shared/references/diff-ownership.md`, which only wrap-up and doc skills load. A session that reads docs and then builds meets the command with nothing else loaded, so this line is the only warning it gets. What a file used to contain, whether a failure predates your edits, and which session wrote a line are answered by `git show HEAD:<path>`, `git diff HEAD -- <path>`, `git log -S`, or a second worktree at HEAD, none of which move a byte.

## Upstream check {#upstream}

A checkout can sit behind its remote, so a doc's file that seems missing may exist upstream. Run `git fetch`, then `git log --oneline HEAD..@{u}` and `git ls-tree -r --name-only @{u} -- <dir>` to see what the remote holds under that folder.

## Decision-first narration {#decision-first-narration}

Applied from memory, the rule degrades into narrating working state: what you still need to read, the plan restated. That reads as diligence, so nothing stops it.

## Sibling decision example {#sibling-decision}

A storage rule belongs to the storage domain even when a compliance doc lists it.

## Bare chat screenshot {#bare-screenshot}

The user's own lines in the chat name the job they took on ("bagi idea", "I'll check"), and that job is the work: read the thread's last lines from the user before drafting anything (the 06/12/2026 miss is under Skill routing above). When none of them names a job, ask.

A message that asks the user to think something through (their arrangement, their plan, their view) is brainstormed with them first, even after they state the reason: "we want to discuss what is best" is said to this session, not to the sender. Lay out the options with your lean, ask the one fact that decides between them, and draft the reply once they have picked (15/12/2026: a reply to the lead was drafted twice over, and the user had to say they wanted to brainstorm).

## Open items in a task doc {#open-items}

Sections that show what is open: `## Next Steps {#next-steps}`, plus the Quick Start's Blocked line and a grep of the folder's `decisions/` for open markers, since older docs keep some open items there.

## Decision shapes {#decision-shapes}

Several paths: list each one's trade-off, then pick the best fit if the trade-offs point one way, or name the dimension the user should decide on. A missing fact: if the decision hinges on something unmeasured, say what to measure and how it would change the decision.

Work items to pick from, wherever they came from (research, a meeting, a tracker, a chat): read each one's owner off its card, row or record before writing the options. Offer the user's and the unowned ones, and name a teammate's as theirs outside the options. One on a teammate's card or row is theirs even with no builder named, and having researched an item doesn't make it the user's.

## The knowledge store {#knowledge-store}

The index (`~/.claude/knowledge/INDEX.md`, built by `learn-feed`) holds one line per note: `as_of | creator/id | status | type | title | use_when | [topics]`; the note is `sources/<creator>/<id>.md`. `grep -iw` the question's nouns against it (read the matching lines only; a creator's folder name is in every line, so a noun that is part of it matches all), open at most 5 notes, the ones matching the most nouns, newest first on ties, and read each note's Principle and Example. Quote a figure as "per <creator>, as of <date>": it is the creator's claim, so a decision (a price, a quote, a go/no-go, adopting a tool) re-checks the primary source first. The `Checked` list is an agent's snippet-level lead (3 of 5 hand-checked disagreements were wrong), so it never upgrades a claim: a URL inside a note is not a page you saw, so open it now and cite it, or leave it out and say "per <creator>". A film note (a `-technique` type) is what a session saw in that creator's reel, not their claim and not always their own work, so say "seen in <creator>'s reel"; it does not age like a figure. Any other note whose `as_of` is over 90 days old is a lead (over 12 months, say so); a figure found wrong at its primary source sets that note's `status: needs-recheck`, and `learn-feed`'s `scripts/build-index.py` is rerun so the index line shows it. A `needs-recheck` or `superseded` note is a lead only, whatever else it says. When the Subjects line fits but no note answers the question, say so in one line and go on to WebSearch or memory: a miss in the store is not a finding about the topic.
