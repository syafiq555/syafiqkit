# Non-default Modes: Docs-only, Infra-only, Ops-only

Read the section for the session's mode; a session matching none is full mode.

## Docs-only mode

### Counting and the ARCHITECTURE check

The count covers both this session's commits and the uncommitted diff, since code committed earlier was never reviewed. For a diff touching `docs/ARCHITECTURE*.md`, open each cited `file:line` and re-derive each stated count, since a reviewer of a markdown-only diff has no reason to doubt them.

### Referential integrity

A hand-rolled sweep that flags many pointers usually has a faulty extractor, so trust a run once it has resolved a known-good and a known-bad pointer correctly. Method: `${CLAUDE_SKILL_DIR}/../_shared/references/editing-skills-checklist.md`.

### Product reviewer scope

Product: instructions or prompts for an assistant people talk to, a user guide, public docs, and a plugin's skills, commands and agent files, which ship to every installer and decide what their sessions do. Not product: project notes (task docs, a project's own CLAUDE.md). The file kind doesn't settle it; who reads the diff's output does.

Skipping it was wrong twice: 2026-10-29, a deployed advisory assistant's instructions (the user asked where it was; it found six gaps), and 14/11/2026, a plugin skill fix (11 workflow defects).

## Infra-only mode

The diff is **entirely code that configures or operates an environment**: CI workflows, `docker-compose*.yml`/`Dockerfile`, build and nginx/env config, and the provisioning, promotion and guard scripts beside them, ops scripts and safety-gate checks included (nothing else exercises their logic, so the reviewer earns its place there). The test is that failures are SILENT (no test would fail) and hit an environment rather than a user journey.

**Exception:** a compose/env change that flips a feature flag on exposes a user-facing capability, so the product reviewer runs.

**Step 1**: reviewer only, whatever the file count; no user journey means no product reviewer. Its prompt is adversarial: it gives the change's PURPOSE and what it must not break, and asks for empirical verification, since two call sites of one command can need opposite treatments.

**Imperative infra** (shell or ops scripts) also gets the simplifier: promote/rollback pairs and lists that must stay in step drift, and a reviewer finds that only if prompted. Declarative compose/nginx/YAML has nothing to DRY.

Steps 2-5 as normal. **Output**: Product ➖ "infra-only", and Simplify likewise unless it ran.

## Ops-only mode

The session changed a **running system** (provisioning or seeding, a data migration or backfill, an out-of-band deploy or config flip) with **no repo diff and no session commit** in any repo.

**Step 1**: none of the three code agents, and the docs-only integrity check is no substitute, since nothing was edited yet. **Verification is a READ-BACK:** query the live system for each value the session claimed to set and report what it returned, since an action's own return value is not evidence. This replaces Step 1's Output row.

Steps 2-5 as normal, and **Step 4 is the whole point**: the task doc is the only place a live change exists. Record there what changed, in which environment, and anything synthetic or temporary that a later reader could mistake for real.

**Output**: mark Simplify/Review/Product as ➖ "ops-only, no repo diff"; report the read-back on the Review row.
