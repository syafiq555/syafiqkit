---
name: setup-project-docs
description: >
  Establish core docs (PRD, ARCHITECTURE, ARCHITECTURE-ESSENTIALS, CLAUDE.md, AGENTS.md)
  for a codebase with none. Use whenever agents guess scope or rules because nothing is written
  down, even if unnamed. Phrases: "set up the docs", "we need a PRD", "onboard this codebase". Not one
  CLAUDE.md gotcha (update-claude-docs).
---

# Set Up Project Docs

Establish the documentation layer a project reads before every session: what it must do, how it is built, and the short list of rules that break it.

## First: has this already run?

Existing docs look like greenfield, so this is the easiest case to walk past. Only the previous run's **task doc** shows why the set has its shape, what was deferred and which claims are stale; rebuilding from the files alone gives a confident pass that re-decides settled questions and re-reports resolved gaps. So start by finding that doc, through `read-summary` or a search of `tasks/` for whatever owns the doc set (clues: `ARCHITECTURE-ESSENTIALS`, `PRD.md`, `doc set`). Measured 2026-09-03: a session verified three files clean and reshaped them before finding the task doc the user had named twice; its `Status:` line lagged two days, so the next session would have re-committed shipped code.

Either way the run finishes with a task doc on record. If one was found, this is an **update**, and the doc gains what changed, what is now uncommitted and any decision made; with none, leave a new one behind, since a doc set nothing points at decays (see After).

## Greenfield versus adoption

**Greenfield**: decisions sit in scope docs, meeting notes and someone's head, so the docs are views written over that source of truth. The risk is inventing a constraint nobody agreed to, which is why each rule traces to something recorded.

**Adoption**: the code is ground truth, what the system does, and it disagrees with people. The risk inverts: a doc describing the intended system rather than the running one is worse than none, because it gets trusted.

### Adopting an existing codebase

Read your way in before writing, trusting evidence in the order **the code, the tests, git history, then what people tell you**: a test asserting behaviour outranks a comment claiming it, a bug-fix commit records a real constraint, and a README often describes the system as of two years ago.

A dependency manifest states intent, not what runs: an unwired package stays declared in `package.json`, `composer.json` or `requirements.txt` with no warning. A framework named from that list alone is the usual way a phantom directive gets written, silent in both directions, so let the entry points (layout template, DI container, bootstrap) or import sites settle what the stack is.

Docs asserting a mechanism decay too, since nobody edits them when the code is replaced. A **targeted zero** tests one before it travels into another doc: pick the string the mechanism cannot run without, count it across the tree, and a zero settles it (it is dead). Record the contradiction, because the doc teaching the dead mechanism keeps being read and a quietly chosen side hides it.

The constraints worth hunting are the ones that survived an obvious refactor: redundant-looking guards (usually added after an incident; `git log -S` finds the commit, and its message often carries the constraint), comments explaining why something is not the obvious thing, duplication that has repeatedly resisted collapsing (usually load-bearing), and anything touching money, auth, tenancy or a regulator, where a violation is silent and expensive.

The disagreement between code and a stakeholder is often the pass's most valuable finding, so record both sides and which one runs in production; one side written as fact is how a doc becomes confidently wrong. A real constraint whose reason is lost still belongs, described honestly ("this exists and predates anyone here; removing it broke X in 2023").

#### Surveying a codebase too large to read

An `Explore` report is orientation, not evidence, so a constraint earns its place in a doc once you have opened the file at the line, grepped every identifier and asked what would have to be true (a guard implies callers that could violate it); a report uniformly confident across a large survey deserves more checks, not less. Past a few thousand lines, where the repo cannot be read whole, open 📖 `references/survey-large-codebase.md` before dispatching any survey. It covers the fan-out, subsystem partitioning, and the batching and count-verification pointer to `explore-delegation.md`.

## The set, and why it splits this way

| File | Answers | Read when |
|---|---|---|
| `docs/PRD.md` | What must it do, for whom, and what are we deliberately not building? | Scoping, or arguing about whether something is in scope |
| `docs/ARCHITECTURE.md` | How is it built, and what is still undecided? | Designing a subsystem |
| `docs/ARCHITECTURE-ESSENTIALS.md` | What will I get wrong in the next hour? | Before writing any code |
| `CLAUDE.md` | Everything an agent needs, plus where the above live | Automatically, every session |
| `AGENTS.md` | - | A pointer to CLAUDE.md, so non-Claude tools find their way |

**The essentials file** justifies the split: an agent about to write a line cannot afford a 300-line architecture document, so essentials is the file it reads whole, every time.

Its admission test: **can this be violated in a single line, silently?** Tenancy scoping and money representation qualify. Deployment, blocked-on and project-management facts do not; they go in ARCHITECTURE.md and essentials cites them at most.

## Writing them

The docs describe the project that exists, not a template's idea of one, and each rule in them comes out unhobbled: the goal, its reason and the finish line, with what would have been a "do not X" written as the outcome wanted plus why. A prohibition earns its place where the act cannot be undone or leaves the machine, stake first. Length follows use: essentials stays short enough to read whole, ARCHITECTURE.md can be long because readers take it a section at a time, and a PRD is as long as the scope is.

In essentials, head each rule separately, so the table of contents *is* the rule list; a category heading with rules buried beneath it shows topics, not rules. Numbers are optional. Cite a rule by name, since "the masking rule" survives an insertion, while "rule 4" and "the eight rules" go quietly wrong in agent definitions nobody re-reads.

**On a public repo, anyone can read `docs/`, `tasks/` and commit history, and a push cannot be taken back** (unenforced), so learn who can read the repo (`gh repo view --json visibility`) before settling what the docs say. Sourcing discipline works against you there: an open question, a `[SOURCED]` tag citing a commit hash, or a faithfully recorded contradiction can expose what the owner keeps in a gitignored private file. An open question about the owner's own claims, positioning or plans is private context in question form, and a commit hash sends readers to a subject line written before anyone considered this. Put that content in the private file, have the doc cite its own rule in place of the commit, and say in essentials that the repo is public. 📖 `references/public-repo-check.md` holds the 2026-11-04 incident, for when a public repo's doc is about to cite a commit or ask an open question.

The filenames promise a shape that sourcing discipline alone will not keep: against a repo that records constraints richly and product intent not at all, it yields a well-verified document of the wrong kind. A reader opening `PRD.md` expects personas, success metrics, user stories and acceptance criteria; `ARCHITECTURE.md`, a diagram, runtime trace and glossary. Without them the doc reads as incomplete and its real content gets skipped. Measured 2026-09-01: an adoption pass shipped a "PRD" with no personas, metrics or acceptance criteria, reported complete; the user had to say twice it did not match its name. So settle each file's frame before writing it, and say which you picked; 📖 `references/standard-shapes.md` has the choices (arc42, C4, PR/FAQ, Shape Up) and section-by-section expectations for both files, so open it while writing either file.

The name also decides what the repo's silence means. A section the name promises stays even where the repo is silent about it, marked `[TBD — no target recorded]`; one with no analogue in this project goes. Tag derived claims `[SOURCED]`, `[INFERRED]` or `[TBD]`, and let the tags outlast any tidying, since they are what tells a reader a claim was never confirmed. 📖 `references/standard-shapes.md` § The gap that is not an omission explains why and how to tell the two cases apart.

Give what is deliberately **not** being built, and why, a place in both the PRD and essentials. It is the section most often omitted, and it stops work nobody wanted: "no self-service registration, because users are onboarded by hand" prevents a feature being invented. For anything undecided, name it, who decides it and what it blocks, because a doc that quietly picks a default has made someone else's decision invisibly.

## Wiring it together

CLAUDE.md is the index: it lists the set, links a `tasks/<domain>/CLAUDE.md` task-doc index where one exists without copying its rows, and says which file wins when two disagree (usually the one closest to the source of truth: a task doc over a derived view, code over both). AGENTS.md is a pointer, not a copy, since two instruction files drift and the copy is always the stale one.

Agents under `.claude/agents/` written before the docs existed never read them, so their Bootstrap tables need the new paths. 📖 `agent-setup` owns those tables, so re-run it whenever what an agent relies on has shifted: a moved doc leaves the fleet citing paths that no longer resolve; a reshaped one keeps every row resolving while the sections it promises are renamed, folded or dropped, and nothing errors; and one with the same headings can change what a reader may conclude, which no path check sees.

## Verifying the docs you wrote

The set is finished when a stranger could read the essentials file whole and follow it before their first edit, and when what the docs claim holds up. A relative path written from the wrong directory is the common failure and reads fine, so grep the cited paths and see that each one resolves. A figure, date, identifier or path should trace to a source; a number in a derived doc that appears nowhere in source is wrong or invented. On an update, hold each date and status line against the task doc that owns it, since a faithful refresh of a stale view keeps it stale.

Deploy claims (live, shipped, on staging) are the exception: a task doc's status lags deploys in both directions, and a doc set edited on a staging branch can call staging work live. Settle them by ancestry (`git merge-base --is-ancestor <sha> <deploy-branch>`), and "in use" by a production count, since shipped code can have no users. In a roadmap row saying something is ready, name who judged it, because our own review read as the client's verdict is the same invisible decision as a defaulted open question.

A rule telling callers what to do (pass an argument, call a helper first) holds only if every method it covers follows it. The helper that implements the mechanism cannot show that: one method may ignore the argument, another default it, a third refuse without it, and a method that skips the mechanism may never name it, so a search for the mechanism's own words misses exactly those. So list the methods by what they read or change (every writer of the stock, every query on the table), open each and write the rule with its exceptions.

A figure can be right and still not belong. An exact count pasted as digits goes stale silently on the next commit, since nothing recomputes it, so prefer the shape plus the command that re-derives it. Digits earn their place where precision is the argument: a **zero** ("no view carries an `@vite` directive") is load-bearing because the reader's conclusion flips when it stops being zero, whereas 173-vs-175 never is. The same holds for counting the doc's own contents.

## After

This skill establishes the set once, so the handoff is complete when it names what carries the set on: `/agent-setup` if agents now bootstrap from these files, `update-claude-docs` as the ongoing home for later gotchas (it maintains CLAUDE.md within the set), and who maintains the three new files, since nothing points at them and an unowned set decays fastest. `read-summary` reads the set at the top of its pointer chain.

Pruning passes read `[TBD]` headings as empty sections and `[SOURCED]`/`[INFERRED]` tags as unverified markers, so name both as protected at handoff, or the next prune deletes them. The convention has to reach the pruner as well as the doc it governs, so the plugin's `condense` and `claude-md-pruner` template carry it; state it in the project too, since hand-run cleanup obeys neither. Neither the plugin's cleanup tools nor a hand-run cleanup can judge whether a rule still passes the essentials admission test. Growth is the failure mode: a file that stops being read whole has lost its value while every line stays true, so the maintenance question is whether it is still short enough that someone reads all of it.
