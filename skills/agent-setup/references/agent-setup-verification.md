# Verifying Agent Files

**Read this when checking agent files, whether you just generated them or are auditing a project someone set up months ago.**

**A generated agent and its template are not supposed to match**: generation restates each rule in the project's own vocabulary (one `Explore` talks about backend/frontend and DDD, another about SKILL.md and command markdown). Comparing wording therefore flags every healthy agent as drifted and passes one that kept the heading and lost the content. What you establish by reading is that each agent **can still do its job in this project**. Fixed values (a colour, a model tier, a line that is itself the enforcement) can be checked however you like.

**Make sure any check can fail in the direction you care about**, proven against a file you know is broken. This file once carried a frontmatter comparison that reported every agent healthy for its whole existence, because it compared the same literal `---` extracted from both files. Elsewhere a flag that silently cancelled another inverted a coverage sweep, which still passed because a file matching neither side of the question is missing from both answers. Automating is fine; trusting a green result you never made go red is not.

---

## Read the agent as the agent will execute it

This is where the findings are: open each file and walk its process in order, as the agent would.

**A careful prose read still misses missing capability**, since it anchors on reworded lines and stops looking past them: a softer nearby sentence passes for a redelegation ban the template states outright. One session read all eight agents this way, judged four clean, and found real gaps in three of those four only after running `diff` on each; the same missing redelegation rule recurred across five of the eight files, and the read had passed every one. So `diff` the full file against the template before that read, and sort the output into "reworded, ignore" or "capability absent, real finding".

⚠️ **A heading-only diff (`diff <(grep '^#' a) <(grep '^#' b)`) is as blind as that frontmatter comparison**: a wholly new section shows as one changed heading line, like a rename (`## Review Lenses` to `## What Counts as a Gap` reads the same as `## Interrogate the Rules` appearing). Confirmed live 2026-09-09: a `product-reviewer` template gained an "Interrogate the Rules" business-analyst pass (7 new named checks) the day the project's agent was verified, and a heading diff was read as tailoring until the user asked "are u sure only that?" twice. So diff the whole file with the full text visible (no `grep` or `-q` projection), and call an added or heavily changed heading a rename once you have opened both bodies under it.

**Does every step's command match what the file's own warnings demand?** A banner mandating one command above a step that runs a different one is a contradiction in which the step wins. Both are present, so no presence check and no absence check will ever see it.

**Is anything a step depends on stated after the step that needs it?** A never-remove list below the step that deletes, a scope guard below the step that writes: present, and unreachable. Position, not presence.

**Are commands right in their arguments, not just their names?** The command name reads fine while its glob matches nothing and the zero reads as a clean result.

**Does every path the file cites actually resolve?** A consolidation commit that merges or deletes layer files leaves agents pointing at paths that no longer exist. The subtle case: a bare `CLAUDE.md` with its directory prefix stripped still resolves to a real file, the wrong one. Both read as ordinary rows.

**Do the inline rules earn their place?** They should be the facts that cause crashes or corruption at runtime if missed: a column name that differs from its accessor, a base class that has to be extended. Anything derivable, any one-time setup, any symptom-indexed gotcha belongs in CLAUDE.md, which the agent reads at runtime anyway.

---

## Fixed values

Exact strings, where a difference is always a defect.

**Colour, per agent name, the same in every project:** Explore green, Plan blue, task-builder pink, code-reviewer red, code-simplifier cyan, claude-md-pruner yellow, product-reviewer purple.

**Model tier:** Explore runs haiku; every other agent runs sonnet. An in-file override earns its place through a comment justifying it; an unjustified deviation is drift. The mirror image is invisible to any file check, because it happens at dispatch: passing `model:` to a registered `subagent_type` silently overrides that agent's own tier with no error, so keep `model:` for `general-purpose` or for a tier that was asked for explicitly.

**`name:` on Explore and Plan** is exactly that, capitalised with no hyphen: it is what shadows the built-in agents, so a typo silently un-shadows them.

**`memory: project`, plus a line that actually reads it back.** The grant does nothing on its own; an agent that never globs `.claude/agent-memory/<name>/` accumulates notes no session will ever see. All seven agents need both halves. Check the templates for the same thing — a template shipping without the read-back bakes the gap into every project generated from it afterwards. The fastest read on a whole fleet is one grep for `agent-memory` across the definitions, and the confirming tell sits on disk: an agent-memory directory that exists and is **empty** while its siblings are populated is one nothing ever read, because nothing wrote there either. Measured 2026-09-01: a `task-builder` carried the grant and an empty directory while its template had the read-back line all along. Notes are committed, so also check the leak guards of SKILL.md Step 1: the private-fact line, and a scratchpad path outside the repo.

**Diagnostics:** `code-reviewer` and `code-simplifier` hold `mcp__ide__getDiagnostics`; leave it off `product-reviewer`, which judges completeness rather than correctness.

**`task-builder` has no `tools:` line at all.** That is deliberate and load-bearing: an absent `tools:` inherits every tool available to subagents, which is the only way to hold `Agent` alongside everything else, and writing any list back narrows the agent to exactly that list, so adding one silently revokes the spawn grant. This also means any sweep that enumerates tool grants by looking for a `tools:` block cannot see task-builder's at all and will report it unaffected.

**`disallowedTools: [Write, Edit]` on `product-reviewer`.** This line *is* the read-only enforcement. Leaving `Write` and `Edit` off the `tools:` list does not block them on an agent with `memory:`, because Claude Code adds Read, Write and Edit to such an agent and they work outside the memory folder too. This repo's own `product-reviewer` shipped without it, guarded only by a `# NOTE: read-only by design` comment that reaches whoever edits the file and reaches the agent as nothing. So verify a read-only agent by whether the enforcing line exists, since that line, not a match with the template's frontmatter, is what blocks the write. Check the spelling while you are there, since an agent's `disallowedTools` is camelCase where a skill's is hyphenated `disallowed-tools`, and the wrong one is inert rather than invalid. Only `product-reviewer` needs the line: `code-reviewer` omits it deliberately (its read-only-ness is role prose, not frontmatter), as do `code-simplifier`, `Explore`, `claude-md-pruner` and `task-builder`. When a generated agent and its template both omit a line, that agreement is the strongest evidence available, so the pairing stands.

**`description:` is single-quoted (an apostrophe doubled), and 350 characters or fewer.** Unquoted, a `: ` inside it is invalid YAML. Claude Code still loaded such files (09/12/2026), so nothing shows it; check by parsing, not by reading: `ruby -ryaml -e 'puts YAML.safe_load(File.read(ARGV[0]).split(/^---\s*$/)[1])["description"].length' <file>`, which fails on bad YAML and prints the length without the quotes. A length measure alone passed five unparseable files. Every session carries every agent's description in its Agent tool listing whether the agent runs or not, so a long one is paid on every turn by a reader (the calling session) that needs only what the agent does, when to send it and one boundary. Move reasoning, committed-decision lists and caller instructions found there to the body or the project's `CLAUDE.md`, or drop them where the Agent tool's own guidance already says them. Measured 09/12/2026: one project's eight descriptions were 557 to 1,453 characters, about 8,300 in all, carried by every session.

**Keep known-broken API names out of every agent:** `goToDefinition` and `findReferences` are broken in this harness, so any agent recommending them has regressed to something that will not work.

**Keep every path in a committed agent file machine-independent**, since a literal `/Users/<someone>/...` collides for every colleague on a different setup. Multi-repo agents resolve the sibling at runtime through a placeholder instead.

**The `📖 ../../_shared/references/agent-may-not-redelegate.md` pointer is dropped from a generated agent.** That relative path resolves only inside the templates tree, and a project checkout need not have the plugin installed at all. Its absence is correct, not a defect to repair — the rule it points at travels as prose instead.

---

## What each agent must still be able to do

Each of these replaces a phrase-match. Ask the question, read for the answer, and accept whatever words the project used.

**code-reviewer** — does it carry patterns *from this project* that look like defects but are deliberate, each with the reason it stays? An empty table under a correct heading is the failure this catches; the heading was never the point.

**code-simplifier** — does it name code in this project that looks redundant or single-use and must survive anyway, with why? Same shape: the rows are the content, the heading is packaging.

**product-reviewer** — does it sort findings by whether a user is actually blocked, distinguishing must-fix-now from known-and-accepted from optional polish, so a reader can tell which class any finding lands in? And does it name who this software is actually for? The tier *names* are project vocabulary; the three-way distinction is the property. A generated file can keep all three tiers and still review with one lens, so ask two further things. Does it say that journeys tracing clean is where the rules and presentation passes *begin*? Does its Product Context table carry this project's real audiences rather than the shipped placeholder comments? A reviewer with no named parties cannot ask whether a capability given to one belongs to the other, and that question is unanswerable rather than merely unasked. It also runs the three design skills (`uiux`, `impeccable`, `taste`) in review form and researches how real products handle each 🔴 or 🟠 moment, so check that its `tools:` list carries `WebSearch`, `mcp__webread__read_page` (the default reader, where installed) and `WebFetch`: a `tools:` list narrows the grant, and a reviewer told to research with no web tool returns "not found" for every product while reading as diligent.

**claude-md-pruner** — does it contain no size threshold of its own, handing that decision to `condense` instead? The absence of a hardcoded number is the property; naming the delegate is evidence for it, not a substitute. And does it branch on which artifact it is pruning — a CLAUDE.md and a task doc have different never-remove content — before it starts deleting?

**Explore and Plan** — is Explore's answer its reply text rather than a file the caller has to open, and does anything it writes go somewhere that cannot disturb the caller's work? Is Plan's writing confined to its plan file and its own memory folder, never application source or task docs? Both agents' write scoping is instructional rather than harness-enforced, so look for it in the body text.

**Every task-doc-consuming agent** — does it discover the task doc through the shared discovery skill rather than describing its own search procedure, and does it hold the tool grant that lets it?

**Any Agent-holding agent** — does its body say, in its own words, that it may spawn only retrieval-shaped children, never one of its own kind, and never hand off its own assignment? A YAML comment beside the grant does not do this. Explore is the deliberate exception: nested Explore is its designed behaviour.

---

## A Bootstrap row can cite a section that no longer exists

A row citing a *section* of a doc goes stale when the doc is restructured: `docs/ARCHITECTURE.md` still resolves while the promised section is gone or renamed, and nothing errors. This is the common case, since docs are reshaped far more often than moved, by sessions with no reason to think about the fleet. Measured 2026-09-01: two documents were rewritten to standard templates hours after the agents were wired to them, and four rows across `Plan`, `product-reviewer`, `code-reviewer` and `claude-md-pruner` pointed at sections that no longer existed.

So verify a section citation against the doc's actual headings rather than against the file existing. And where a row characterises what a doc *contains* (a tagging convention, a fixed template, a deliberately-kept record), re-read that too — a doc can keep every heading and change what a reader is allowed to conclude from it.

## Placeholders and real content

A freshly generated agent can have every heading and table and no project content, its rows still the template's `<!-- e.g. ... -->` examples. Phrase-matches pass it (frontmatter best of all, being legitimately copied verbatim), so ask of every fill-in table whether it names something that exists in **this** project; one holding only the examples never fires.

**The inverse case reads as the strongest finding you will get, and is usually correct content.** A section the template has and the agent lacks is exactly the missing-capability shape this file tells you to hunt — but `self-organize-agent-memory` deliberately moves an agent's big standing tables into `.claude/agent-memory/<agent>/`, so a mature fleet's largest tables are absent from the definitions BY DESIGN. A code-reviewer with no `Known False Positives` heading has either lost it or migrated it, and diff cannot tell you which; the verdict arrives already shaped like a defect because you went looking for one. Reconstructing it re-creates content the agent was already reading, and nothing later contradicts you. So rule out a move before calling an absent section a gap: glob that agent's memory directory and read its `MEMORY.md` index. A one-line pointer near where the section used to sit is the tell, and its absence is what turns this into a real finding. The genuine defect is the reverse pair: a memory file that no line in the agent ever reads back, which is the same silent failure as a missing `memory: project` read-back above.

---

## Missing agents, and which side is stale

**A template with no generated counterpart is a missing agent, not drift**: enumerate both sides by name, the one comparison that survives any rewrite, and create what's absent in the same pass.

For agents that do exist, **which side is stale is a finding, not an assumption.** The two files are edited by different passes: a prose or density sweep rewrites the template, while a session fixing live agent behaviour edits the generated copy. Both can be ahead of each other on different axes at once, so "restore from the template" discards whatever real fix the generated side was carrying. Decide per topic rather than per file. Differences clustering into distinct subjects, rather than one contiguous block, is the signal that both were edited independently.

Copying toward the template needs its own read, because a generated file legitimately holds project-specific text — "this repo is markdown-only, no code symbols to navigate" is correct locally and wrong upstream in a file meant to be generic.

"Out of date" means a **missing capability**: a step, grant, guard or table subject the template's agent has and this one lacks. A missing capability makes the agent misbehave only in the situation it existed for, rare enough that nobody notices until it matters.

---

## Do this yourself

A delegated "check all these files" summary reports whole missing sections and silently drops everything finer — which is the opposite of what this is for, since the finest details are where the drift is. A clean report is the one most likely to go unchecked, precisely because nothing in it looks worth a second look: a real session accepted a clean eight-file sweep from three parallel agents, and found two genuine gaps only after being asked "are you sure?" and re-reading one pair by hand.

Treat any delegated pass as a first draft to spot-check. At minimum, re-open the agent carrying the least redundancy — the shortest generated file relative to its template — before repeating someone else's conclusion as your own.
