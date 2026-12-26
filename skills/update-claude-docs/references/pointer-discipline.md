# Pointer discipline (`> 📖` lines in CLAUDE.md)

A pointer is a load-bearing instruction, not a citation. Four facts govern writing one, following one, and keeping one true.

## 1. Finding the target by content, not folder name

Folder names are engineer-domain-named and rarely match the topic (`upload-redesign` owns "QC", `payout` owns "refund"). A pointer to a non-existent or wrong doc is worse than no pointer: the reader lands somewhere plausible and never knows it's wrong. So the target of a `> 📖 See tasks/.../current.md` line comes from searching the task docs' bodies and headers for the concept's vocabulary and its synonyms first.

## 2. Writing a pointer FROM a CLAUDE.md

A session reading CLAUDE.md directly won't follow a bare pointer unprompted, so put the 1-2 most critical facts inline beside it. This is what keeps companions on the hot path instead of invisible.

Exception: a task doc's own `## Gotchas` table pointing to a reference file (`📖 See .../gotcha-name.md`) works bare, since `Explore`/`Plan` reliably follow doc-level pointer rows (`structure.md` §6). The exception rests on how those agents read task docs, so it stops there: a CLAUDE.md `📖` line keeps its inlined facts.

## 3. A pointer's own summary clause goes stale

A pointer's `Covers: …` list is a claim about the companion's contents and rots when the companion changes, including when *you* just changed it. So each companion edit carries a re-read of the pointer against it in the same pass, correcting the summary, or the reader goes looking for a gotcha that isn't there.

## 4. Following a pointer — verifying what you found

**Companions live outside the normal discovery paths.** They sit in `.claude-companions/` (outside version control or in gitignored parts), so a search within the main repo won't find them: it returns either nothing (if you didn't know the file existed) or just the pointer line referencing them (if the companion's contents are stale). Verify a companion by reading the file, because search reaches tracked, searchable facts and stops there.

The two directions fail differently and neither announces itself. **Zero results in a codebase-wide search reads as "no one has written this down," so the fact gets added fresh, into a file that already covers it, one companion away.** The duplicate is invisible afterward because both copies are correct; they only drift later. **A topic judged New from a search that excluded the companion directory is this failure, and reading the companion before adding the fact is what catches it.**

The other direction: **your only hit for a topic in the main codebase is the line that names the file where the topic is documented.** That's evidence the fact is stale in the companion, not present in the main files.
