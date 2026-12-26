# Target types — what counts as a genuine fact in each

Read when the target isn't an obvious SKILL.md — an agent definition, a CLAUDE.md, a slash command, an on-demand reference table, or something carrying ADR blocks. The fact-vs-constraint test is constant; what it protects differs by class.

Getting the class wrong fails both ways: a real boundary read as removable constraint, or stale scaffolding read as an untouchable fact.

**SKILL.md** — loaded only when triggered, so almost everything in a mature one that reads as rigid step-by-step with trip-wires is fair game. Genuine facts are usually narrow and structural: an exact shell command, a file path, a version-bump protocol, a consumer-vs-owner split.

**Agent definitions** (`.claude/agents/*.md`) — body prose is judged as a SKILL.md is, but `tools:` is the mandate boundary (no `Edit` on a reviewer, no `Bash` on a read-only worker). Removing it changes what the agent *is*, so changing `tools:` or the stated mandate takes independent reason to think the boundary is wrong, a much rarer finding than "this reads as rigid."

**CLAUDE.md / CLAUDE.local.md** — loaded on *every* turn of *every* session, so a rule is paid for whether or not it is relevant and the bar for a standing rule is stricter than in a skill or companion. "Unhobble" here does not mean shrink across the board: a judgement call dressed as a mandate costs the same every turn, so it is the first thing to cut.

**Slash commands** (`commands/*.md`) — usually thin (a short imperative wrapping a tool call or skill dispatch), so this pass most often finds nothing, though it is still worth a look. Grown caveats and edge-case handling are a sign it is a SKILL.md wearing a command's clothing and should probably delegate to a real skill.

**On-demand reference tables** (a companion `.md` split out of a CLAUDE.md, a task doc's symptom index, anything headed "read this when the symptom matches") are a fifth cost profile, the one most likely to be force-fit into CLAUDE.md or SKILL.md. A reader arrives holding one symptom and needs one matching row, so the file works only while it scans by row boundary: one bounded, self-contained chunk per gotcha. A table-to-prose conversion is legitimate while each unit still reads as its own lookup chunk (`❌ NEVER | ✅ ALWAYS` and `Symptom | Cause | Fix` are this codebase's way of bounding rows, not the only one). Losing content is not: a merge is exactly where a method name, error code or measured figure drops while the row still reads as faithful. What shows a loss is reading the original's rows against the rewrite and naming what each lost.

This class depends on a genuinely separate file: a different path on disk that nothing `import`s or auto-reads, referenced only by a `📖` pointer. The file boundary settles it, not a heading, a "Reference" label, a claimed history or a "does NOT auto-load" sentence, since the harness loads the whole of an auto-loaded file every session (a header saying "everything here auto-loads" above such a sentence is the tell). A section's size there sets what to prioritise inside the CLAUDE.md pass and does not lift the every-turn cost bar. A prior run read a project CLAUDE.md's own "Part 5 — Reference (former companions)" section, ~63% of the file, as class 5 on its self-description and left it unexamined for overconstraint.

**Not a sixth target type: a MADR/decision log is out of scope.** It records what was decided and why and issues no instructions, so there is nothing to unhobble. The job decides it, not the path: a `tasks/**/current.md` often carries ADR blocks *and* a `| Symptom | Rule |` gotcha table, and that table is the fifth type inside a file a path-based reading would exclude. The section pointed at decides: ADR blocks are records whose decision, rejected options and reasons stay, with only the phrasing open (SKILL.md), and the table is fair game. A request naming only the file, or a design question carrying the asker's own reasoning, earns one clarifying question: which section, and whether they want this pass at all rather than help reasoning through the decision itself.

## Task doc skeleton: the measured failure

Measured 2026-10-01: three of six haiku passes on task docs did one of the forbidden things. They deleted LLM-CONTEXT, renamed sections to "Living Systems" and "Status", and deleted 11 rows "that would have moved if allowed", although the brief allowed the move.

## Syafiqkit files

When the target is a syafiqkit file, the plugin's own authorship conventions apply on top of this pass, owned by 📖 `syafiqkit:update-plugin`: the ownership check before patching (edit the source, not a consumer-side install), the shared-mechanism grep before assuming a fix is single-file, and the version bump + CHANGELOG entry. For a third-party file, none of it applies.

