---
name: brainstorming
description: >
  Explore intent and requirements before building something new or architectural, while what to build
  is open. Use whenever someone is unsure what to build or how, even if they never say "brainstorm".
  Phrases: "brainstorming", "design exploration", "how should we build". A settled screen goes to uiux.
---

# Brainstorming Ideas Into Designs

Turn ideas into fully formed designs through collaborative dialogue. Every project goes through this process regardless of perceived simplicity, because "simple" projects are where unexamined assumptions cause the most wasted work. A design of a few sentences is enough for a simple one.

<HARD-GATE>
Settle the design with the user before invoking any implementation skill, writing code or scaffolding a project: a build started on an unapproved design is the work most often thrown away. Wait for explicit approval.

**Escape hatch**: If the user explicitly says "skip design", "just implement", or "I already know what I want", acknowledge and delegate to implementation immediately.
</HARD-GATE>

## Steps

Complete in order, since each step's answer shapes the next:

### 1. Explore project context
Check files, docs, recent commits to understand current state.

### 2. Ask clarifying questions
Use the `AskUserQuestion` tool for every question, one per message, with multiple-choice options in preference to open-ended ones, focused on purpose, constraints, and success criteria. Apply YAGNI: leave speculative features out, since each one is scope nobody asked for.

A question about what a screen shows or where something sits on it ("where is it bought", "how does the user get there") is a design question, not a requirement. Invoke `uiux` to produce directions with previews from the app's real surfaces, and put those in the question instead of options drafted from memory. Measured 2026-10-20: a "where is it bought" question went out with hand-written options, and the user answered "can use uiux skill to give suggestions?".

### 3. Propose 2-3 approaches
Use `AskUserQuestion` to present the approaches as options. Lead with your recommendation and include trade-offs in the option descriptions.

### 4. Present design
Scale each section to its complexity: a few sentences if straightforward, up to 200-300 words if nuanced. Cover: architecture, components, data flow, error handling, testing.

After each section, use `AskUserQuestion` to ask if it looks right (options: "Looks good", "Needs changes"). Revise until approved.

⚠️ **The design must reach the user whichever surface renders, so it goes in two places.** Prose ahead of the call can arrive detached from the question (2026-09-05: two rounds came back "wdym?" and "I don't see anything you're talking about"), and an option's `preview` may not render at all (2026-10-27: a script sent only as a preview came back "I don't see the script ?"). Write the whole section in the reply above the call, put it again in the "Looks good" option's `preview`, and restate it in one line in the question text; keep Step 3's trade-offs in the option descriptions.

### 5. Transition to implementation
Present a concise implementation plan inline and ask the user how they want to proceed.
