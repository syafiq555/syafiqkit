# Product Reviewer Memory

- [Unhobble can regress a settled decision](unhobble-vs-settled-decisions.md) — check `decisions/*.md` Rejected sections before accepting a MANDATORY→judgment rewrite
- [Plugin gap: no arrival-rate-style gate for unhobble](plugin-gap-unhobble-vs-arrival-rate-gate.md) — D50/D54 guards bloat regression, nothing guards absolutism-softening regression
- [Checklist rule cited siblings as compliant without grepping](checklist-rule-worked-example-unverified.md) — a new rule's "Model: X/Y/Z already do this" is a testable claim, verify before accepting
- [Unhobble can drop a pointer to shared machinery, not just reword it](unhobble-drops-standing-rule-pointer.md) — grep post-rewrite file for the `_shared/references/*.md` filename; a vanished citation reads as complete prose and hides the gap
- [New trigger phrase can point at the wrong entry-point section](multi-entry-point-trigger-placement.md) — for scaffold/harden-style skills, check the trigger's own wording implies which section, not just that content exists somewhere
- [Unhobble can drop the terminal repair instruction, not just the citation](unhobble-verify-section-drops-repair-step.md) — grep pre-rewrite Verify sections for "update/fix by/regenerate," confirm an equivalent survives; judgment prose reads complete even when it's diagnosis-only
- [A wrong measurement method can be fixed in its outputs without fixing its source](root-cause-fix-vs-symptom-fix.md) — grep the CHANGELOG for the exact broken value; a prior entry documenting the same bug is evidence the fix-the-symptom pattern already failed once
- [New content can reintroduce a settled dependency decision](new-content-vs-settled-dependency-decision.md) — a "load plugin X" pointer added by ordinary editing (not just unhobble) needs a Dependencies-table + decisions/*.md check
- [Adoption: agent rows added but template capabilities missing](docs-adoption-agent-rows-vs-template-drift.md) — grep the generated agent for what the row promises; essentials-vs-CLAUDE.md precedence lived only in the task doc
- [Vendored skill review checks](vendored-skill-review-checks.md) — desc cap on neighbour, compaction ceiling, changelog order, stale build rules after handoff
- [One metric split into several](single-metric-split-checks.md): check stop rule, report line, named scale and unattended path in one pass
- [Mod pane dedup set misses sibling fields](mod-pane-covered-set-misses-sibling-fields.md) — Other docs 'covered' set lacked decisions; measure on a real repo, not a 1-file fixture
- [Token-limit condense review checks](token-limit-condense-review-checks.md) — anchor grep, tiktoken without -I, re-count working tree for peer edits
- [Condensed reference, inbound claims](condensed-reference-inbound-claims.md) — check what each citation says the file holds, not only the anchor
- [Release size claims on a refresh](refresh-release-claims.md): check the changelog's "shorter" per skill, since an unhobble pass can grow a small file
- [Skill rename strands project agents](skill-rename-consumer-agents.md) — release note must say to run /agent-setup
- [Test neighbouring peer edits](test-neighbouring-peer-edits.md) — compare the whole committed file, not just that the other line is absent
- [Moved headings and unread state](moved-headings-and-unread-state.md) — walk every run mode; saved state needs a reader
