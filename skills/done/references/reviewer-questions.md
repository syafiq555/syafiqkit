# Reviewer Questions: Research Before Asking

Read this when Step 1's agents return with questions for the user, before building the one `AskUserQuestion` call. The rule that every reviewer question goes through that single call before Step 4 stays in SKILL.md.

## Behaviour questions: research first

Research each behaviour question in the batch before the one `AskUserQuestion` call. The trigger, the research pass, its skip cases and the Tell are in `../../_shared/references/decision-first-output.md` § Earning the decision.

## Every reviewer question reaches the batch

The product reviewer's list counts, and so does any code reviewer line saying "a decision to confirm" or "the user's call", however low it ranks. (21/11/2026: a refund-timing decision sat under a code reviewer's LOW notes and missed the question batch.)

## Screen-state questions are not asked

The Design step's `uiux` pass decides a screen-state question, not the user, unless the answer changes who can do or see something or what a customer is promised (📖 `../../_shared/references/decision-first-output.md` § Earning the decision).

## Later rounds

A finding that surfaces after the first batch is researched in the run that found it, not when its round comes (📖 `../../_shared/references/decision-first-output.md` § Earning the decision).
