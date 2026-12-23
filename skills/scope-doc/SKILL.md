---
name: scope-doc
description: >
  Turn a client's requirements into a detailed scope in Word that a quotation can be copied from, with optional internal hours pages. Typed only.
argument-hint: "[requirement file, chat or project] [client copy only]"
disable-model-invocation: true
---

# Scope Document

**Goal:** whoever writes the quotation can copy from it, the client can approve it without a call, and the developer can build and test from it. It is finished when the Word files the user wants exist (by default one with internal hours pages and one client copy), a fresh reader has checked the final text against its sources, and the user has the files with the points that are theirs to decide.

Those three readers know different things, so plain words and one idea a line serve all of them, and a rule sits with the item it belongs to.

## Gather

A scope is only as complete as the sources under it, and wording written first tends to survive the facts that contradict it. So start from:

- **The client's requirement, whole.** Word files often carry the real item list and a second specification as embedded files (`word/embeddings/`), which a plain text export leaves out.
- **What was said since:** calls, chat, email, tracker. A later answer changes the document, and the scope names the date it was given.
- **The client's code or system, item by item:** what exists, what is half built, how records are identified. A sentence about their system that nobody opened is the one the client will correct. For a new build, or a system you cannot open, say in the scope which it is, and lean on the calls instead.
- **The last scope or quotation this reader accepted,** for its shape. If they named one, open that one.

Requirement files often hold real people's details, and a copy in a shared folder cannot be taken back. Keep them out of shared folders and repos, and delete your download once the review below is done.

## Write

Copy `references/example/scope.json` and `hours.json` into the project and fill them in. Each item has a purpose, what is included, how it works (with one worked example where a rule is easy to misread), and anything still to confirm.

- **The client should find everything they asked for**, or they start wondering what else is missing. If an ask looks too big or worth cutting to a "first version", take that to the user: it is a commercial choice.
- **What stays unknown after looking goes in as a provisional sum**: an allowance, confirmed in writing once the detail is known, higher or lower, deducted if the client declines. Say what would settle it, since a provisional sum used in place of finding out moves the risk to the client. The amount itself is set in the quotation, not here. The example holds the wording.
- **What they asked to have as a choice is an option**, with its own heading, so they can decline it without touching the rest.
- **Limits live in "Basis of this scope"**, a few lines (new requests agreed first, who pays third parties), since a long list of exclusions reads as refusing work the client asked for. What the client themselves ruled out goes in the item's note with its date.
- **Open points come with a suggested answer**, and the scope is written on that answer, so a silent client still gets something buildable. Read each item beside its question: the two drift apart as the text is edited.
- **The client copy gets passed on**, to managers and other vendors. Roles read better there than people's names, internal hours and prices nobody has agreed do not belong, and a security gap needs just enough detail to approve the fix.

Read each item once more as the person who will use it. Four gaps hide well: a waiting, review or failed list nobody can clear; a match rule that works for new records and loses older ones; an action with no word on who may do it; two sources that can disagree with no rule for which wins.

## Hours

Hours come from `Skill(syafiqkit:sizing)`, item by item, and go on the internal pages, so a client copy on its own needs none. Price is usually someone else's decision, and a figure in this file reads as already decided, so add one when the user asks for it. The builder refuses a table whose total does not match its rows.

## Build

In a temporary folder with the `docx` package (`npm init -y && npm install docx`):

```bash
node ${CLAUDE_SKILL_DIR}/scripts/build-scope.cjs <scope.json> "<name>-with internal hours.docx" --hours <hours.json> --logo <logo.png>
node ${CLAUDE_SKILL_DIR}/scripts/build-scope.cjs <scope.json> "<name>-client copy.docx" --logo <logo.png>
```

Leave out `--hours` or `--logo` when there is none. Render the result and look at the pages, since a table or heading can break where the text looks fine. A search of the client copy for people's names, "internal", hours and currency shows what slipped through.

## Review, then send

A correction after sending reaches someone who may already be copying the old file, so the check comes first. Give a fresh agent the final text and its sources, and ask for claims the documents or code do not support, items that contradict their questions, and promises wider than intended. A fix can bring its own mistake, so have the changed lines read again, and stop when a look finds nothing that changes what is promised.

Then hand over the files, the total hours when they were sized, and the points the user should decide. A sent message cannot be recalled, so sending waits for the user's word and goes through `Skill(syafiqkit:casual-message)`.
