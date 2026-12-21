---
name: function-parameter-limits
description: >
  Enforce the parameter-count rule: 0 ideal, 1-2 fine, 3 means wrap arguments into an object,
  4+ means the function does too much. Use whenever a function gets a fourth positional argument or
  a second boolean, even if nobody calls it a parameter problem. Phrases: "too many parameters",
  "parameter object", "max-params".
---

# Function Parameter Limits

A function's parameter count is one of the cheapest, highest-signal smells in code review. The goal is to catch it while writing or reviewing, name the real cause, and where asked, enforce it with a linter without falling into the two traps that make naive enforcement backfire.

## The rule (and why)

| Count | Verdict | Why |
|-------|---------|-----|
| **0** | Ideal | Nothing to misorder; the function operates on already-bound state. Usually a sign of a well-focused method. |
| **1** | Fine | One input, one job. |
| **2** | Acceptable, but watch order | Two same-typed args (two IDs, two booleans, two dates) can be silently swapped at the call site. Readable, but the first place argument-order bugs appear. |
| **3** | Stop and wrap | The real cliff. Three args exceed what a reader holds in their head; comprehension cost more than doubles. Wrap related args into an object/DTO. |
| **4+** | Almost never positional | Either "the function is doing too much" or "these args are really one concept." Extract a parameter object, split the function, or both. |

The field agrees: Robert C. Martin (*Clean Code*) names the counts niladic (0) / monadic (1) / dyadic (2) / triadic (3, "avoid") / polyadic (4+, "needs special justification, and then shouldn't be used anyway"); Martin Fowler (*Refactoring*) names the "Long Parameter List" smell and answers with **Introduce Parameter Object**; Steve McConnell (*Code Complete*) allows up to about 7, the number of chunks a brain holds (Miller's Law). The strict end gives "wrap at 3", the lenient end gives "~7 is the absolute max.". Pick a lint limit between them by language, but the guidance you give while writing or reviewing is always "3+ → consider a parameter object."

## When advising (writing or reviewing code)

A bare count tells the author little, so diagnose why the list grew and recommend the fix that fits that cause. Args that travel together (`startDate, endDate` everywhere) become a parameter object (`DateRange`), and behavior can later hang off it (`range.contains(d)`). Many optional settings, common in TS/JS, become an options object, `fn(required, { ...optionals })`: order-independent, self-documenting, extensible without breaking callers. Many required fields that need immutability or validation suit a Builder (Bloch, *Effective Java* Item 2), which ends the telescoping-constructor explosion. Two or more booleans or same-typed positionals are the loudest smell: a bare `book(customer, true, false)` is unreadable (Fowler's Flag Argument anti-pattern), so split into named methods (`premiumBook()`) or label each value (`{ isPremium: true }`).

Keep the correction proportionate. For a genuine 2-arg helper an options object is pure ceremony; the threshold exists so you wrap at 3, and three similar lines beat a premature abstraction.

Example of the shape wanted, for a request "is this too many?" on `sendInvite(email, name, isAdmin, isTrial)`: "Four params, two of them booleans, so call sites like `sendInvite(a, b, true, false)` can't be read or safely reordered. Recommend `sendInvite({ email, name, isAdmin, isTrial })`, or split admin and trial into named variants if they never combine." Give the one recommendation.

## When enforcing (adding a lint rule)

The shape is the same in every language; the tool and limit differ. Read the reference for the project's stack:

| Stack | Tool | Reference |
|-------|------|-----------|
| TypeScript / JavaScript | ESLint `max-params` (already present in most projects) | `references/typescript.md` |
| PHP | PHPMD `ExcessiveParameterList` (usually a **new** dev dependency) | `references/php.md` |
| Python | Pylint `too-many-arguments` (R0913) | `references/python.md` |

Same workflow, in this order because each step depends on the one before:

1. **Pick the limit.** Match the language's ergonomics, not one magic number. TS/JS call sites are unforgiving, so flag at 4 (limit 3, mirroring the rule); PHP method signatures and DI tolerate more, so flag at 6 (limit 5). When unsure start lenient and tighten, because a rule that flags 150 things on day one gets disabled.
2. **Measure the blast radius first** with the real tool, before committing to a limit (see the two gotchas below). Choose `warn`/advisory over `error` when violations pre-exist, so the build doesn't break on day one.
3. **Carve out what legitimately has many params**, chiefly DI constructors (next section).
4. **Verify**: run the linter, confirm the count matches your blast-radius measurement, do a boundary check (lower the limit by one, the count must rise, then restore), and confirm the carve-out excluded what it should.
5. **Wire it in advisory-first**: a manual script or a `warn`-level rule, not a blocking CI gate, unless the user asks for hard enforcement.

## Two gotchas that make or break enforcement

### 1. DI constructors legitimately have many params

 In DI-heavy codebases (Laravel DDD Services/Actions, Spring, NestJS, Angular) a constructor taking 6+ injected collaborators is idiomatic, not a smell; the same holds for data-carrier constructors (Mailables, Events, DTOs with many fields). A flat limit flags all of them as false positives and the rule gets ignored, so exclude constructors. If the linter can't (PHPMD's `ExcessiveParameterList` has no exclude-by-name), filter them in the runner script (`grep -v` the constructor token) or pick a limit high enough that no constructor trips it. The per-stack references show the exact mechanism.

### 2. Verify blast radius with the real tool, never a line-oriented grep

 A line-oriented `grep`/`rg` can't span newlines, so any signature written one-param-per-line returns a false zero, and DI constructors are almost always multi-line, so it undercounts by an order of magnitude. Use the actual linter (`eslint`, `phpmd`, `pylint`), which parses an AST. If you must grep, use a multiline-aware flag and prove the count against the tool before trusting it.

## Output when invoked

An advisory request ("is this too many?", "should I wrap these?") gets the count's verdict, the why, and the one specific refactor (parameter object, options object, builder or split). An enforcement request ("add a lint rule") gets the stack's reference read, the real blast radius measured, the limit, carve-out and severity proposed, then implemented and verified, with the blast-radius number and the boundary-check result surfaced so the user can trust the rule fires correctly.
