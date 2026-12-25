---
name: hobby-review
description: >
  Socratic debrief of a finished book, anime, game or show against its taste rubric in current.md:
  passed and failed axes and new taste signals. Use whenever they finished, dropped or played
  a hobby item and wants to talk it over, even if just the title is named.
  Phrases: "I finished X", "I watched or read or played X".
disable-model-invocation: true
---

# Hobby Review — Socratic Debrief

A conversation-driven review that surfaces the user's real experience with a hobby item, then maps it onto the existing taste rubric. The goal is to **discover new taste signals**, not just confirm known ones. Derive questions from the current.md rubric's axes, not from memory or training data, and let the user tell you what they thought: the Socratic method means *they* surface the insight, so an assumed answer defeats the point. Flag new signals as "new axis candidate" rather than silently adding axes the rubric lacks.

<HARD-GATE>
Output the verdict only once the conversation has covered all four, so it rests on what the user said:
1. The most surprising or memorable aspect (or expectation gap if mood was mixed/disappointed)
2. Whether the item delivered on the rubric's most important axis
3. How it compares to the user's anchor/baseline title (first impressions only if still watching)
4. The gap question — "if this had one more season/arc/chapter, what would make it perfect?"
</HARD-GATE>

## Steps

### 1. Load context

Read the matching `tasks/hobbies/<domain>/current.md`. If no path was given, infer domain from what the user mentioned. Extract:
- The **Criteria Reference Card** axes (the rubric)
- The **anchor title** (baseline "this is my vibe" reference)
- The current **Top Picks** for comparison

### 2. Identify the item

Confirm which title/item the user experienced. If ambiguous, ask once.

### 3. Pre-flight classification (AskUserQuestion)

Before the Socratic arc, use `AskUserQuestion` once to classify the session, both questions together in one call. They are **classifiers** that orient the arc, not elicitors that replace it.

**Question 1 — Completion status**
- Header: "Progress"
- Options: Still watching / Finished / Dropped
- Use to branch the arc: partial watch → soften the anchor comparison to "first impressions vs anchor" rather than a full verdict

**Question 2 — Opening mood**
- Header: "First impression"
- Options: Loved it / Decent start / Mixed / Disappointed
- Use as the probe baseline: "mixed" or "disappointed" → open the arc by asking what the gap was between expectation and reality, before asking about memorable moments

### 4. Run the Socratic conversation

Ask **one question per message** so each answer is the user's own (AskUserQuestion is only for the Step 3 pre-flight). Follow this arc, adapting wording naturally so it doesn't feel like a form:

**Arc** (steps 1, 2, 3 and 5 are the HARD-GATE's four gates; step 4 is only for an ambiguous answer):
1. **Most memorable moment** — open with the sharpest or most unexpected thing. This surfaces what the item actually *did* to them, not what they expected. If mood was "mixed/disappointed", open with the expectation gap instead: "what were you hoping for that didn't land?"
2. **Delivery on the anchor feeling** — did it deliver the core vibe they come to this hobby for? (E.g., for anime-romance: "did it give you the couple payoff?")
3. **Comparison to anchor title** — if *finished*: where does it sit relative to their baseline, what does it do better or worse? If *still watching*: "based on what you've seen, how does the vibe compare to [anchor] so far?" — frame as first impressions, not a final verdict.
4. **Rubric axis drill-down** — for any axis where the answer was ambiguous or surprising, probe one level deeper. (E.g., "so the FL was warm — but did it feel earned or was it just her personality from ep 1?")
5. **Gap question** — ask it even after the other three gates are covered: "if this had one more season / arc / chapter, what would make it perfect?" — reveals unmet expectations and new axis candidates.

Stop after the gap question, since past it the conversation is at diminishing returns.

### 5. Output the verdict

After the conversation has covered all four gates, gap question included, output this structure:

```
## Verdict: [Item Title] ([Year if known])

**Rubric result**
| Axis | Result | Evidence from conversation |
|------|--------|---------------------------|
| [Axis 1 from rubric] | ✅ Pass / ❌ Fail / ⚠️ Partial | [one-line summary of what user said] |
| ... | | |

**Placement**
Where it sits relative to existing Top Picks — one sentence. E.g. "Sits between X and Y: beats X on [axis], loses to Y on [axis]."

**New taste signals** (if any)
Any axis or preference the user revealed that isn't in the current rubric. Flag as: "New axis candidate: [name] — [what it measures]". These are surfaced for the user to decide whether to add to the Reference Card; they are NOT automatically written.

**Recommendation**
Whether to update the Top Picks table for this item, and what the updated row should say. One sentence.
```

The rubric and Top Picks are the user's own taste record, and the user decides what to keep. Output the verdict in plain text in the conversation and write nothing to the doc (unenforced: no hook or permission stops an edit).
