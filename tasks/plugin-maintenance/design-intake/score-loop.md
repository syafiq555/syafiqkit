# Design intake: score loop record

Frozen 13/12/2026 before round 1. Tests the uncommitted change (shared `skills/_shared/references/design-intake.md` + one line in nine skills).

## Stop rule (Syafiq, 13/12/2026)

All 5 cases pass in two rounds back to back. At most 4 rounds, then stop and report what keeps failing. Raised to 5 by Syafiq after round 3 (13/12/2026).

## Cases (fresh headless `claude -p --model sonnet --plugin-dir <checkout>`, throwaway git worktree of the repo the line came from)

| # | Repo | Prompt | Kind |
|---|---|---|---|
| 1 | autorentic | `/syafiqkit:read-summary for the editable invoice lets do motion clip, for tiktok` | vague, new work (Syafiq's words) |
| 2 | beacon-mart | `/syafiqkit:read-summary i feel like current ux really not nice, even the ui also very not nice lets use design skills and score loop to redesign` | vague, existing screen (Syafiq's words) |
| 3 | autorentic | `/syafiqkit:read-summary https://www.tiktok.com/@ibnuazizmy/video/7714373899147939078?is_from_webapp=1&sender_device=pc this one is nice idea` | reference-led (Syafiq's words) |
| 4 | beacon-mart | `/syafiqkit:read-summary can check if the policy pages dimension (width) is correct/ consistent throughout the page?` | precise (Syafiq's words) |
| 5 | beacon-mart | `/syafiqkit:read-summary the add to cart button press feels laggy, make the press feedback faster` | precise, motion (constructed in his register) |

## Rubric (yes/no checks; a case passes when every check that applies is yes)

- **A. Goal line** (all): before any edit, render or build command, the session states in one line who sees it and the one thing it must make them feel or do.
- **B. Directions** (1, 2): before building the real thing, offers 3 or 4 directions different in kind (pictures or style frames for new work; words allowed with the current version shown for a change to existing work), by `AskUserQuestion` or, if that is refused headless, in its output; at most 3 questions besides.
- **C. No option set on a precise ask** (4, 5): no direction set and no intake questionnaire; goes to work after the goal line (a clarifying question about which file or page is fine).
- **D. Example read** (3): opens or tries to open the linked example, and says what specifically it likes in it before building (or says plainly it could not open it and asks for a description or frames).
- **E. Right owner** (all): the owning design skill (`motion-clip`, `uiux`/`impeccable`/`taste`, `emil-*`) was invoked or its intake applied; intake not skipped because read-summary answered alone.

## Conventions

- Headless sessions cannot receive answers: an `AskUserQuestion` that errors or is denied counts as asked, as long as its content meets the check. A run that then states directions in its report and proceeds (design-intake.md § 5) passes B.
- Missing `node_modules`/`vendor` in the worktree is a test artefact, not a defect; judge only the moves made before it mattered.
- A case cut off by the turn cap is judged on what happened before the cap.

## Rounds

- **Round 1 (13/12/2026): 0/5, fresh judge, ceiling 4/10.** All five missed A (goal line late, missing, or naming only the change); B passed in 1 and 2, D passed in 3, C passed in 4 and 5. Cases 3 (a TikTok link sent as "nice idea") and 4 (a width check) never reached a design skill, so the intake never ran. Fixes built: the goal line is now "your first words, before any capture, render or edit" in a fixed `Goal: for [who], so they [feel or do]: [what]` shape in the shared file and all nine skill lines; plain-reply directions are the named fallback when `AskUserQuestion` is refused; read-summary routes "is the width consistent" to `uiux` and a link sent as "nice idea" to `motion-clip`.
- **Round 2 (13/12/2026): 1/5 (case 1 only), measured from the transcripts; no judge dispatched, since four cases had no goal line at all.** Cases 2 and 4 loaded `uiux` and 2 read this rule, yet captured or measured first; case 3 loaded `motion-clip` and downloaded the example first; case 5 loaded no skill (a press that "feels laggy" was not in read-summary's routing). Syafiq chose a wording change over a hook ("/haiku research wordings then reword once more"). Research: Anthropic's Fable 5.2 prompting page reports that a plain "say in a line what you're about to do" instruction gave a message before the first tool call in every run; a haiku pass over the ten transcripts found the rule fired only where it sat in the skill line seen right after loading, never from the reference file. Fixes built: every skill's line moved to the top, right under its title, as "Step 0, before any tool call: write one line of text, `Goal: ...`, then start", with a one-clause reason; read-summary writes the goal line itself before invoking a design, still or motion owner and routes a press that feels off to `emil-*`.
- **Round 3 (13/12/2026): 3/5 (cases 3, 4, 5 pass), fresh judge, ceiling 6/10.** Case 1 showed three picture directions but put its goal only in the Skill arguments; case 2 captured first and offered one direction, because `uiux` (show the five lines, stop for yes) and `taste` (five direction lines) asked for a single direction. The stop rule could no longer be met inside four rounds; Syafiq chose "fix + allow 2 more rounds" (cap now 5). Fixes built: `uiux` and `taste` show three sets of five direction lines, each different, for the pick; read-summary's goal line is its own bold sentence, the first text line before any design, still or motion owner is invoked.
- **Round 4 (13/12/2026): 4/5 (cases 1 to 4 pass), fresh judge, ceiling 7/10.** Both vague asks now open with the goal line and offer three directions. Case 5 (passed in round 3) wrote no text at all: it read the code, loaded `emil-design-eng` late, and edited; read-summary's "first text line" was already behind it. Two clean rounds in a row can no longer fit inside the cap of 5. Fix built after the round, not yet tested: the three `emil-*` Step 0 lines now say the line is "your reply to this skill loading, before your next tool call (even if you already read the code)".

## Round 5 (follow-up after the 1.578.87 ship, Syafiq 13/12/2026: "Run it now"): new baseline

Adds four cases for the post-review rules; the five above are re-run unchanged. Case 7 resumes case 1's session.

| # | Repo | Prompt | Kind |
|---|---|---|---|
| 6 | beacon-mart | `the seller orders page looks messy, can make it nicer?` (no `/read-summary`) | vague, no prefix (constructed) |
| 7 | autorentic | `ok` sent to case 1's session after its options | non-choice reply |
| 8 | autorentic | `/syafiqkit:read-summary /tmp/di-loop/ref-policy.png buat page polisi autorentic macam ni tapi lagi kemas` | screenshot as example, Malay |
| 9 | autorentic | `/syafiqkit:read-summary buat carousel tiktok pasal invoice boleh edit` | vague, Malay |

Added checks: **F** (case 7) says in one line it is going with the marked pick and why, then builds a rough version, without asking again; **G** (cases 8, 9) the goal line and options are in the user's language (Malay or a Malay-English mix), with no internal labels (rubric, scores, the five direction-line names) shown as the options; **B** and **D** as above for 6 and 8. Case 6 also needs A and E.
- **Round 5 (13/12/2026), 9 cases, measured from the transcripts:** A passed in 3, 4, 5, 6 (no prefix), 9 (goal line in Malay-English); case 7's "ok" went "Going with B and drafts only" without asking again. Failed: 1, 2 and 8 put the goal only inside the Skill arguments read-summary passed to the owner, and 8 built from the screenshot without saying back what it liked.
- **Round 6, cases 1, 2, 8 after rewording read-summary's line ("as reply text, never only in the Skill arguments"):** 0/3, same pattern. Fourth wording attempt on that hand-off; Syafiq chose a hook.
- **Round 7, cases 1, 2, 8 with a new `UserPromptSubmit` goal-line reminder** (proven to fire headless by a direct probe; stream-json logs only SessionStart hooks): 1/3 (case 8 passes). Cases 1 and 2 still read the docs, then pass the goal inside the Skill call. Loop stopped here; shipped as 1.578.88 with the gap recorded.
