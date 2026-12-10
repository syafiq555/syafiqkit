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

Existing docs look like greenfield, so this is the easiest case to walk past. What the files cannot show is the **task doc from the previous run**: why the set has its shape, what was deferred, and which claims are already stale. Rebuilding from the files alone gives a confident pass that re-decides settled questions and re-reports resolved gaps.

Invoke `read-summary`, or search `tasks/` for a doc owning the doc set (`ARCHITECTURE-ESSENTIALS`, `PRD.md`, `doc set`), **before reading the docs**: a doc cannot say what a prior session chose to leave out. Measured 2026-09-03: a session verified three files clean and reshaped them before finding the task doc the user had named twice; its `Status:` line was two days behind committed work, so the next session would have re-committed shipped code.

Where that doc exists, this is an **update**, and the pass writes back what changed, what is now uncommitted, and any decision made. Where none exists, create one: a doc set nothing points at is the failure the handoff section warns about.

## Greenfield versus adoption

These are different jobs sharing an output shape; the difference is where truth lives.

**Greenfield**: decisions sit in scope docs, meeting notes and someone's head. Derive: read the source of truth and write views over it. The risk is inventing a constraint nobody agreed to, so every rule traces to something recorded.

**Adoption**: the code is ground truth and it disagrees with people. Archaeology, and the risk inverts: a doc describing the intended system rather than the running one is worse than none, because it gets trusted. What the code does is what the system does.

### Adopting an existing codebase

Read before you write, and prefer evidence in this order: **the code, the tests, git history, then what people tell you.** A test asserting behaviour outranks a comment claiming it; a bug-fix commit records a real constraint; a README often describes the system as of two years ago.

⚠️ **A dependency manifest is a statement of intent, not of what runs.** `package.json`, `composer.json` and `requirements.txt` list declared packages, and a package unwired silently stays declared. Confirm against entry points (layout template, DI container, bootstrap) or import sites before naming the stack. The failure is silent in both directions: a phantom framework directive produces no error. **Tell: you are about to name a framework and your source for it is a dependency list.**

⚠️ **Docs asserting a mechanism decay the same way: nobody edits them when the code is replaced.** Disprove with a **targeted zero**: pick the string the mechanism cannot run without, count it across the tree, and let a zero settle it. Record contradictions rather than picking a side quietly, since a doc still teaching the dead mechanism keeps being read. **Tell: you are copying a mechanism from one doc into another and have not counted the token it requires.**

Hunt for constraints that survived an obvious refactor: redundant-looking guards (usually added after an incident; `git log -S` finds the commit, and its message often carries the constraint), comments explaining why something is not the obvious thing, duplication that has repeatedly resisted collapsing (usually load-bearing), and anything touching money, auth, tenancy or a regulator, where a violation is silent and expensive.

⚠️ **Where code and a stakeholder disagree, record the disagreement rather than resolving it.** Name both and say which runs in production: writing one side down as fact is how a doc becomes confidently wrong, and the disagreement is often the pass's most valuable finding. A real constraint whose reason is lost gets said as such ("this exists and predates anyone here; removing it broke X in 2023"), never guessed at.

#### Surveying a codebase too large to read

An `Explore` report is orientation, not evidence: open the file at the line and grep every identifier, and ask what would have to be true (a guard implies callers that could violate it) before a constraint reaches a doc; a report uniformly confident across a large survey deserves more checks, not less. 📖 `references/survey-large-codebase.md`: open it when the repo is past a few thousand lines and you cannot read it whole, before you dispatch any survey (fan-out, partitioning by subsystem, and the batching and count-verification pointer to `explore-delegation.md`).

## The set, and why it splits this way

| File | Answers | Read when |
|---|---|---|
| `docs/PRD.md` | What must it do, for whom, and what are we deliberately not building? | Scoping, or arguing about whether something is in scope |
| `docs/ARCHITECTURE.md` | How is it built, and what is still undecided? | Designing a subsystem |
| `docs/ARCHITECTURE-ESSENTIALS.md` | What will I get wrong in the next hour? | Before writing any code |
| `CLAUDE.md` | Everything an agent needs, plus where the above live | Automatically, every session |
| `AGENTS.md` | - | A pointer to CLAUDE.md, so non-Claude tools find their way |

The split earns itself through **the essentials file**: an agent about to write a line cannot afford a 300-line architecture document, and one reading only headings misses the rule buried in prose. Essentials is the file it reads whole, every time.

Its admission test: **can this be violated in a single line, silently?** Tenancy scoping and money representation qualify. Deployment, blocked-on and project-management facts do not; they go in ARCHITECTURE.md and essentials cites them at most.

Give each essentials rule its own heading, so the table of contents *is* the rule list; a category heading with rules buried beneath it shows topics, not rules. Numbering is optional, but **cite rules by name, not by number or count**. "The masking rule" survives an insertion; "rule 4" and "the eight rules" go quietly wrong, and the files citing them are agent definitions nobody re-reads.

## Writing them

Derive from what exists, not from a template's idea of a project. Essentials stays short enough to read whole; ARCHITECTURE.md can be long because it is read in sections; a PRD is as long as the scope is.

⚠️ **Check who can read the repo before writing into it** (`gh repo view --json visibility`). On a public repo, `docs/`, `tasks/` and commit history are readable by anyone, and sourcing discipline works against you: an open question, a `[SOURCED]` tag citing a commit hash, or a faithfully recorded contradiction can expose what the owner keeps in a gitignored private file. An open question about the owner's own claims, positioning or plans is private context in question form, and a commit hash sends readers to a subject line written before anyone considered this. Keep that content in the private file, cite the doc's own rule rather than the commit, and say in essentials that the repo is public. 📖 `references/public-repo-check.md` holds the 2026-11-04 incident; open it when a public repo's doc is about to cite a commit or ask an open question.

⚠️ **These filenames promise a shape, and sourcing discipline alone will not keep it.** Followed faithfully against a repo that records constraints richly and product intent not at all, it yields a well-verified document of the wrong kind. A reader opening `PRD.md` expects personas, success metrics, user stories and acceptance criteria; `ARCHITECTURE.md`, a diagram, runtime trace and glossary. Without them the doc reads as incomplete and its real content gets skipped. Measured 2026-09-01: an adoption pass shipped a "PRD" with no personas, metrics or acceptance criteria and an "ARCHITECTURE.md" with no diagram, runtime view or data model, both reported complete; the user had to say twice that neither matched its name. 📖 `references/standard-shapes.md` (arc42, C4, PR/FAQ, Shape Up, and section-by-section expectations for both files). **Read it before writing either; pick the frame first and say which you picked.**

**A section the repo is silent about gets kept and marked, not deleted.** This is the instruction most likely to be misread as license to omit. Filling an empty heading with plausible prose is wrong, but so is dropping a section the document's name promises: `[TBD — no target recorded]` reports that nobody has decided, which is actionable, while silent omission produces a document that looks finished and makes the gap invisible to the person who could close it in a sentence. Delete only what this project has no analogue for; the test is whether a reader would come looking for it. Tag derived claims `[SOURCED]`, `[INFERRED]` or `[TBD]` so a reader can tell which is which; a later tidying pass must not strip those tags.

State what is **not** being built and why, in both the PRD and essentials. Absence feels like it needs no documenting, so it is the section most often omitted, and it is what stops work nobody wanted: "no self-service registration, because users are onboarded by hand" prevents a feature being invented.

Where something is undecided, name it, name who decides it, and say what it blocks. A doc that quietly picks a default has made someone else's decision invisibly.

## Wiring it together

CLAUDE.md indexes the set, links a `tasks/<domain>/CLAUDE.md` task-doc index where one exists without copying its rows, and says which file wins when two disagree (usually the one closest to the source of truth: a task doc over a derived view, code over both). AGENTS.md is a pointer, not a copy; two instruction files drift, and the copy is always the stale one.

If the project has agents under `.claude/agents/`, their Bootstrap tables need the new paths, since an agent written before the docs existed never reads them. 📖 `agent-setup` owns that; a doc move without it leaves the fleet citing paths that no longer resolve.

**Restructuring a doc the fleet already cites needs the same handoff, and it hides better than a move.** A rewrite keeps the filename, so every Bootstrap row still resolves while the sections they promise are renamed, folded or dropped, and nothing errors. Re-run `agent-setup` after reshaping a doc, and also when a doc keeps its headings but changes what a reader may conclude from it, since a row describing the old contract is wrong in a way no path check sees.

## Verifying the docs you wrote

This is the pass over the finished files; the survey check happens earlier, before a fact is written.

Grep every path the new docs cite and confirm it resolves. A relative path written from the wrong directory is the common failure, and it reads fine.

Check the facts you can. A figure, date, identifier or path should trace to a source; a number in a derived doc that appears nowhere in source is wrong or invented. On an update, reconcile every date and status line against the task doc that owns it, not only the doc's own earlier text: a faithful refresh of a stale view keeps it stale.

A deploy claim (live, shipped, on staging) is the exception. A task doc's status lags deploys in both directions, and a doc set edited on a staging branch can call staging work live. Settle it by ancestry (`git merge-base --is-ancestor <sha> <deploy-branch>`), and settle "in use" by a production count, since shipped code can have no users. A roadmap row saying something is ready names who judged it: our own review read as the client's verdict is the same invisible decision as a defaulted open question. Read the essentials file whole and ask whether a stranger could follow it before their first edit.

**A rule that tells callers what to do (pass an argument, call a helper first) is checked in every method it covers, not only in the helper that implements the mechanism.** The helper shows what happens when a method uses it, not whether each method does: one may ignore the argument, another default it, a third refuse without it. A method that skips the mechanism may never name it, so a search for its words can miss that method: list the methods by what they read or change (every writer of the stock, every query on the table), open each, and write the rule with its exceptions. **Tell: your list of covered methods came from searching for the mechanism's own words.**

**Verifying a figure settles whether it is right, never whether it belongs.** An exact count decays silently on the next commit, and nothing recomputes it. Prefer the shape plus the command that re-derives it. Keep an exact figure only where precision is the argument: a **zero** ("no view carries an `@vite` directive") is load-bearing because the reader's conclusion flips when it stops being zero, whereas 173-vs-175 never is. **Tell: you have verified a count and are about to paste the digits into a doc nobody will recount.** The same holds for counting the doc's own contents.

## After

Recommend `/agent-setup` if agents now bootstrap from these files, and `update-claude-docs` as the ongoing home for gotchas found later: this skill establishes the set, that one maintains CLAUDE.md within it.

**Say who maintains the three new files**, because nothing points at them and an unowned set decays fastest. This skill runs once; `read-summary` reads it at the top of its pointer chain. ⚠️ **A doc set carrying `[TBD]` headings and `[SOURCED]`/`[INFERRED]` tags must name them protected at handoff.** Pruning passes see them as empty sections and unverified markers, the purest form of what they remove, so the convention must reach the pruner and not live only in the doc it governs. The plugin carries it in `condense-task-doc`, `condense-claude-md` and the `claude-md-pruner` template; state it in the project too, since hand-run cleanup obeys none of them. Neither can judge whether a rule still passes the essentials admission test. Growth is the failure mode: a file that stops being read whole has lost its value while every line stays true, so the maintenance question is whether it is still short enough that someone reads all of it.
