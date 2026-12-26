# Create / Rewrite modes

Cold-path modes for `update-claude-docs`, opened when one is explicitly invoked; Capture stays inline in SKILL.md.

## Prerequisites

Both modes depend on these:

- **The capture filter**: resident space is for load-bearing rules the code cannot reconstruct, so leave out what is derivable from the codebase (a directory listing, a tree search, the manifest, a tool's own help), what a linter enforces, and what is feature-specific enough for that feature's task doc.
- **structure.md, read in full**: hierarchy, template shapes, section taxonomy (§3), capture filter rationale, formatting conventions, split guidance.
- **Anchors on every heading**: missing `{#anchor}`s break `📖 See file#anchor` pointers and the companion index.
- **House style:** LLM-CONTEXT header, `❌ NEVER / ✅ INSTEAD` and `Symptom | Cause | Fix` tables, file+symbol references in place of line numbers, sections in taxonomy order (structure.md §3), and parent cross-references for shared concepts (`> Schema: parent CLAUDE.md #{plans}`).
- **Real content only:** tool output can carry trailing markup tags into a file, so look over its last few lines before saving and remove any.

## CREATE MODE

Scaffold a new CLAUDE.md for a repo, layer, or subdir that has none: a lean house-style file, not an exhaustive dump.

1. **Pick the template from structure.md §5**: a project root with sub-repos → root-router (routes, doesn't hold every rule); a sub-repo or `app/`/`react/` layer → domain-or-layer; a single split-off directory → subdir (one focused table, no LLM-CONTEXT header); `~/.claude/` → global.
2. **Write from what the codebase shows, so nothing in the new file is guessed.** Every line passes the capture filter (Prerequisites). Gather:
   - **Commands**: the non-obvious test/build/seed/dev commands, read from `package.json` scripts, `composer.json`, Makefile or README.
   - **Architecture**: the 3-5 dirs a newcomer must know, with ✅/⚠️ marking canonical vs legacy. Not the whole tree.
   - **Stack + entry points** for the LLM-CONTEXT header (framework versions from lockfiles; entry files).
   - **Critical rules / gotchas**: those you can justify from the code (a broken legacy model, a schema quirk, a route-placement constraint), since an empty section beats a guessed one.
3. **Write in house style** (Prerequisites), each section in structure.md §3 taxonomy order.
4. **Stay under budget**: target <200 lines. A fresh scaffold near the cap is carrying too much, so the highest-signal, truly cross-cutting rules stay. A block specific enough to one feature has a home in that feature's task doc (structure.md §6 Lever 2), so look there before dropping it.
5. **Validate**: done when anchors are present and unique, tables well-formed, every rule traces to the code, no secret value is in the file (a committed one can't be recalled, so `CLAUDE.local.md` takes the key name; unenforced), cross-refs resolve and the content is all real (Prerequisites).

## REWRITE MODE

Restructure an existing CLAUDE.md to the canonical layout and formatting without losing any load-bearing rule. A *structural* rewrite: not a capture pass, and not primarily a shrink.

### Before step 1: house style applies, whatever the file currently looks like

This mode restructures to the canonical shape in `structure.md`, here and in a consumer's repo alike: a rewrite was asked for, so a pass that defers to the file's existing shape delivers nothing, and the plugin's opinion on how a CLAUDE.md is built is what installing it buys. A uniform shape shows that one pass produced it, not that anyone intended it or that it is right. Where the file's shape and `structure.md` disagree, `structure.md` wins.

What binds is content, not form: step 1's inventory and step 7's diff stop a conversion dropping a rule (a table cell's content quietly goes missing exactly there), and step 5's capture filter is the only thing licensed to remove anything.

Say in one line what you restructured before the rewrite lands (*4 tables to prose, 11 bullets to ❌/✅ rows, 3 sections reordered, 6 anchors added*), so the file's owner meets the change in your summary, not in a diff.

📖 `../../_shared/references/adopt-vs-impose.md`: the rule in full, and why task docs are the one artifact this doesn't extend to.

**Settle which kind of file this is first, since two kinds skip step 2's taxonomy, and one of them also changes step 4.**

**A companion (`.claude-companions/**/*.md`) skips §3's taxonomy.** Nobody reads it at session start; a reader arrives holding a failure. So group its sections by the moment the reader is in (building a report figure, debugging a callback) under a short symptom router at the top, add a `Not here: <topic> → <file>` line under the opening line for each companion whose topic it overlaps (and the same line in that one), and leave an Architecture gap unfilled. Steps 1 and 3 to 7 apply unchanged. A companion over 40 KB whose sections serve different readers splits into subject files instead of being re-sectioned in place: 📖 `../../condense-claude-md/references/split-decision-tree.md`.

**A skill, agent, reference, README or other file that is neither a `CLAUDE.md` nor a companion keeps its own shape**, which outranks "house style applies" above: it skips the taxonomy of step 2 and the table conversions of step 4, its frontmatter stays byte for byte, its steps stay in the order a session walks them, and rare branches sit behind a pointer. Steps 1, 3, 5, 6 and 7 apply.

1. **Inventory every rule in the current file** before touching anything (each constraint, gotcha and command), so you can prove none is dropped: a rewrite that silently loses a hard-won gotcha is worse than no rewrite.
2. **Re-section to the taxonomy order** (structure.md §3). Move each rule into its section. If the file has no Architecture section (common in a gotchas-only file that grew incident by incident), derive one from real contracts or sibling classes (e.g. a "4 mutually-exclusive-precondition sibling Actions" table); derive structure from what the code has and nothing more.

3. **Convert tables to prose where they carry reasoning.** A row whose Fix/✅ cell explains WHY ("because X, so Y") becomes prose stating that reasoning; only bare lookup values stay tabular. Apply this to every row, including in a uniformly shaped table: uniformity is what a past pass left, not a convention to protect. Re-check each section before moving on, since fixing one doesn't carry over to the next.

   The split runs both ways: an answer that is one exact string (a command, an error message, a port, an id) stays a row, because converted to prose it reads complete and cannot be acted on.
4. **Normalize formatting to house style** (Prerequisites): free-form bullets → `❌/✅` rows; debugging notes → `Symptom | Cause | Fix` rows; add missing `{#anchor}`s (the template's names are for headings that have none). Keep every EXISTING anchor's name, even where structure.md's template shows a different one (`{#critical}` beside an existing `{#test-critical}`): other files cite it, and renaming breaks them with nothing inside this file to show it. A "no inbound links" check you ran yourself is not clearance, since task docs, agent memory and sibling repos cite anchors too. Line numbers drift, so cut them back to file+symbol, and drop session storytelling, since the constraint is what the reader needs.
5. **Apply the capture filter** (Prerequisites) as you go: a rule that is discoverable from code, linter-enforced, or feature-specific gets *removed* (feature-specific content routes per step 6), not reformatted. This is the one place Rewrite deletes.
6. **Route mis-placed rules:** a rule one layer down goes to (or creates) the subdir/domain file; a cross-cutting rule buried in a subdir moves up to the layer. A feature-specific block with no layer goes to that feature's task doc, leaving a bare `📖 See <file>` pointer as the only trace.
7. **Validate**: it passes when a diff of the rule inventory (step 1) against the rewritten file shows every load-bearing rule still present (possibly relocated), zero dropped.

   ⚠️ **The inventory is a memory of what you meant to keep, so checking against it cannot detect what you never noticed dropping.** A pass that cut a third of the file has reported "zero rules dropped" in good faith on exactly this basis. So pair it with one mechanical count that doesn't depend on recall; unique backticked identifiers are cheapest, being literal strings a reformatting cannot invent:

   ```bash
   comm -23 <(grep -o '`[^`]*`' "$ORIG" | sort -u) <(grep -o '`[^`]*`' "$NEW" | sort -u)
   ```

   Every name it prints is a candidate, not a finding: most are legitimately reworded or relocated, and the count alone never settles which. For each, ask whether the *rule* survives in some wording, and whether the fact is recoverable from the codebase or a task doc. A fixture roster derivable from its seeder is a correct cut; an obligation whose only home was this file is a real loss. Read the affected sections whole before concluding either way, since a rule can survive in different words.

   The pass also isn't finished until every `📖` pointer you wrote resolves to an existing file (`[ -e ]` per path). This catches a pointer to a companion you meant to create but didn't, which reads as thorough routing until a reader follows it. After a companion lands, re-read the parent's pointer row for it (`pointer-discipline.md`): its symptom list is a claim about the sections you just moved.

   ⚠️ **Existing on disk and being in the commit are different claims, and `[ -e ]` cannot tell them apart.** A companion you just wrote is untracked while the file pointing at it is already tracked, so `git commit -am` ships the live pointer and leaves the target behind, a broken pointer that passed the check above. So ask git rather than the filesystem about anything you created this session (`git ls-files --error-unmatch <path>`, or a `??` in status), since a docs-only session is where a new reference gets written and never staged.

   Finish with the file holding real content alone (Prerequisites) and the prose-vs-table check (step 3) re-run on every section you touched, as a final pass across the whole file.
