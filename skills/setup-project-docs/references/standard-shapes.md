# Standard shapes for a PRD and an architecture doc

What a reader expects when they open `PRD.md` or `ARCHITECTURE.md`. Consult when writing or restructuring either. The skill body owns what may be claimed; this file owns the shape the claims go in.

**`ARCHITECTURE-ESSENTIALS.md` is deliberately not here.** No external convention applies: its shape is decided by its admission test (*can this be violated in a single line, silently?*), which the skill body owns. Judge it by whether it is still short enough to read whole, never against a template.

The two files with external conventions are where a sourcing-first pass goes wrong. These filenames are a promise: a reader opening `PRD.md` looks for personas, metrics and acceptance criteria; one opening `ARCHITECTURE.md` looks for a diagram and a runtime trace. A well-sourced document answering different questions than its title advertises reads as incomplete, and the reader goes looking for the real one.

## Architecture

Two published conventions, solving different problems. A team that adopted one will expect it.

**[arc42](https://arc42.org)**: twelve numbered sections, stable since 2005, the safe default when a doc serves several audiences:

1. Introduction & Goals: *quality goals*, ranked rather than listed, since the ranking settles trade-offs
2. Constraints: what you are not free to change
3. Context & Scope: the system's boundary and its external partners
4. Solution Strategy: the handful of decisions everything else follows from
5. Building Block View: the codemap, which module owns what
6. Runtime View: traced scenarios, not structure
7. Deployment View: what runs where
8. Crosscutting Concepts: the conventions that recur everywhere
9. Architecture Decisions
10. Quality Requirements: and how each is verified
11. Risks & Technical Debt
12. Glossary

**[C4](https://c4model.com)**: four zoom levels (context → container → component → code), diagram-first and lighter. Better when the main deliverable is orientation rather than a record.

Whichever frame, three things carry most of the value and are most often missing:

- **A diagram.** Even ASCII. Prose describing a topology is read three times and understood once; a picture inverts that.
- **A runtime view.** Structure says what exists; a traced request says how it behaves, and shows which flows a change will perturb. Trace the two or three that carry the most risk.
- **A glossary.** Every project has words a newcomer will mis-grep. Cheapest section to write, and the one that saves the most time.

## PRD

No canonical template; the recognised shapes agree more than they differ:

- **Amazon PR/FAQ (Working Backwards)**: write the launch announcement and customer FAQ first; if the press release is dull, the product is dull.
- **[Shape Up](https://basecamp.com/shapeup)**: a *pitch* of five ingredients: problem, appetite, solution, rabbit holes, and **no-gos** (explicitly excluded scope).
- **Google's design doc**: context and scope → **goals and non-goals** → design → **alternatives considered** → cross-cutting concerns.

What a reader expects in a file named `PRD.md`:

| Section | Answers |
|---|---|
| Problem & positioning | Why does this exist, and why now |
| Personas | Who is it for: goals, pains, behaviour, what success means for each |
| Success metrics | What number tells you it worked, with a target |
| Scope | What it does today |
| User stories & acceptance criteria | What "done" means, testably |
| Out of scope | What is deliberately not built, and why |
| Roadmap | What comes next, and what is explicitly undated |
| Open questions | What is unresolved, who decides, what it blocks |

**Non-goals earn their own named section.** Shape Up, Google and the ADR tradition converge on this independently. It prevents a whole feature being invented, and it is the section most often dropped, because absence feels like it needs no documenting.

## The gap that is not an omission

A repo often records constraints richly and product intent not at all: code and task docs carry escrow rules and column semantics, while personas, metrics and acceptance criteria live in someone's head. That asymmetry is normal, not a failed search, and it is the trap this file names.

**Keep the standard section and mark the gap; do not drop the section because the repo is silent about it.** A heading marked `[TBD — no target recorded]` tells a reader that nobody has decided, a real and actionable finding. Silently omitting it produces a document that looks finished, and the missing metric is invisible to everyone who reads it afterwards, including the person who could have supplied it in a sentence.

This is the one place the general instinct (delete an empty section rather than fill it with plausible prose) needs qualifying. Delete a section this project has no analogue for. Mark a section the document's name promises and the project has not decided yet. The test: would a reader come looking for it?

Tag a derived fact inline (`[SOURCED]` / `[INFERRED]` / `[TBD]`) so a reader can tell it from a transcribed one. A persona inferred from the code's flows is a reasonable start and a bad thing to plan against unnoticed. Tags are content, not scaffolding: tidying them away destroys the only record that the gap exists.
