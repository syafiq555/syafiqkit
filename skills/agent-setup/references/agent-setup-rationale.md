# Agent Setup Rationale and Rare Branches

**Read this when a step's reason is needed for a judgement call, or when one of the rare branches named in SKILL.md applies** (a multi-repo session, an agent with no template, an agent that must be used in the session that created it). The steps stay in SKILL.md; the checks stay in `agent-setup-verification.md`.

---

## Why seven

Each agent answers a different question, and the split is by *when* it can be asked. Before code exists, `Explore` asks what's there and `Plan` asks how to build it. `task-builder` is the only one that writes feature code. Afterwards, `code-reviewer` asks "correct?", `code-simplifier` asks "clean?", and `product-reviewer` asks "complete?" against intent no diff shows. "Works?" against the running system is a Playwright spec's job (`setup-playwright`), not an agent's: a spec reruns in seconds and guards the regression, where an agent driving a browser costs minutes per run and leaves nothing behind. The last three report evidence and the user decides, since a reviewer that fixes what it found has destroyed its own witness.

## Explore and Plan write grants

Both agents are granted `Write`: Explore for scratchpad temp files, Plan for `~/.claude/plans/<slug>.md` and its own `.claude/agent-memory/Plan/` notes. Their scoping is left to body prose alone, because the harness enforces field values, not commentary.

## Memory incident

Measured 2026-11-04: a public personal repo's reviewers were pointed at a private notes file, and the memory folder sat unignored until the session noticed it.

The first fix ignored the folder on public repos. The owner reversed that on 14/12/2026 ("agent memory should be committed"): notes are what a later clone starts from, and ignoring a folder with tracked files left its index published and its new notes local. The guard is now what goes into a note, which is prose and so weaker than an ignore line.

## Why Explore and Plan run /read-summary on every call

They take open-ended prompts with no natural "changed files" gate, and missing context is the failure worth preventing.

## Multi-repo sessions

When two repos are driven from one working directory, only the active repo's agents fire; the sibling's never do. So the active agent has to cover both repos, which is why the banner, the second Bootstrap table, the sibling-only tags and the per-repo `git status --short` all exist.

## Agents with no template

A project running agents you didn't write is the normal case outside this repo. This is often mishandled: every check in SKILL.md is phrased against a template, and this agent has none, so it reads as unaffected while actually being unexamined. Only the question "can it still do its job here" applies to it, and what does not apply is anything that would reshape it: don't re-section it, don't restate its rules in this plugin's voice, and don't generate a same-named agent on top of it. If an agent genuinely needs to become template-managed, that's the owner's decision to make explicitly, by creating the template first.

## A row that names a reversed rule

A trap or expected-gap row can name a rule a later client answer reversed, or a scope item moved out of launch. Such a row makes the agent defend the old rule or wave through the new gap, which is why each row is checked against the record it rests on, not just against the repo's vocabulary.

## Registration fallback

The harness reads `.claude/agents/` when a session starts, so `Agent(subagent_type: "code-reviewer")` right after writing the file fails with "Agent type not found", even though the frontmatter is fine. `/reload-plugins` reloads plugins, not project agents. Where setup and delegation adjoin, such as `/done` run immediately after this skill, dispatch `general-purpose` with the agent file handed over as its brief, rather than waiting for the next session to use the new agent.
