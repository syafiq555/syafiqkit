---
name: scope-doc
description: >
  Turn a client's requirements into a detailed scope in Word that a quotation can be copied from, with optional internal hours pages. Typed only.
argument-hint: "[requirement file, chat or project] [client copy only]"
disable-model-invocation: true
---

# Scope Document

**Goal:** whoever writes the quotation can copy from it, the client can approve it without a call, and the developer can build and test from it. It is finished when two Word files exist (one with internal hours pages, one client copy), a fresh reviewer has read the final text against the client's own documents and code, and the user has read it.

Three readers means plain words, one idea a line, and every rule stated where the item is.

## Gather

A scope is only as complete as the sources under it, so these are read before any wording:

- **The client's requirement, whole.** Word files often carry the real item list and a second specification as embedded files (`word/embeddings/`), which a plain text export leaves out.
- **What was said since:** calls, chat, email, tracker. A later answer changes the document, and the scope names the date it was given.
- **The client's code or system, item by item,** when there is one: what exists, what is half built, how records are identified. A sentence about their system that nobody opened is the one the client will correct.
- **The last scope or quotation this reader accepted,** for its shape. If they named one, open that one.

A requirement that holds personal data or belongs to a private project stays out of shared folders, and a downloaded copy is deleted once read.

## Write

Copy `references/example/scope.json` and `hours.json` into the project and fill them in. Each item has a purpose, what is included, how it works (with one worked example where a rule is easy to misread), and anything still to confirm.

- **Everything the client asked for is in.** Something that cannot be sized yet is a provisional sum: an allowance, confirmed in writing after the detail is known, higher or lower, deducted if the client declines. The example holds that wording. It is for what stays unknown after looking, and the item says what would settle it, since a provisional sum used in place of finding out moves the risk to the client. Something they asked to have as a choice is an option. An ask dropped or cut down to a "first version" is the user's decision, so it is raised with them, not written in.
- **Limits live in "Basis of this scope"**, a few lines (new requests agreed first, who pays third parties), since a long list of exclusions reads as refusing work the client asked for. What the client themselves ruled out goes in the item's note with its date.
- **Every open point has a suggested answer**, and the scope is written on that answer, so a silent client still gets something buildable. An item and its question say the same thing.
- **The client copy uses roles, not people's names,** and carries no hours, prices or detail about a security gap beyond what is needed to approve the fix.

Read each item once more as the person who will use it. Four gaps hide well: a waiting, review or failed list nobody can clear; a match rule that works for new records and loses older ones; an action with no word on who may do it; two sources that can disagree with no rule for which wins.

## Hours

Hours come from `Skill(syafiqkit:sizing)`, item by item against the code, on the internal pages only. Prices stay out unless the user asks for them. The builder refuses a table whose total does not match its rows.

## Build

In a temporary folder with the `docx` package (`npm init -y && npm install docx`):

```bash
node ${CLAUDE_SKILL_DIR}/scripts/build-scope.cjs <scope.json> "<name>-with internal hours.docx" --hours <hours.json> --logo <logo.png>
node ${CLAUDE_SKILL_DIR}/scripts/build-scope.cjs <scope.json> "<name>-client copy.docx" --logo <logo.png>
```

Render both and look at every page. Search the client copy for people's names, "internal", hours and currency before it is called clean.

## Review, then send

A fresh agent checks the text before anyone receives it: every claim against the client's documents and code, contradictions between items and questions, and promises wider than intended. A correction after sending reaches someone who may already be copying the old file. In the run this skill came from, the review ran after sending and found a rule that would have lost older customers' records.

Changes made after that review get read again. Then show the user the two files, the total, and the points they should decide. Sending goes through `Skill(syafiqkit:casual-message)` and waits for the user's word.
