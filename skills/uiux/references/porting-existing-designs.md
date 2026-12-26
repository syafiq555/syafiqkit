# When a design already exists: porting, not redesigning

Read this when the user has provided a finished prototype, a Figma file, annotated screenshots or a Claude Design project. The job is a port: reproduce what is there at the target platform. A prototype reads as *material for* designing, so redesign tempts silently. Calling it "a behaviour reference, not a finished design" licenses a rebuild that renders correctly, matches the design system and drops everything the real design worked out.

## Port vs redesign

Read a supplied design before proposing anything or asking the user a layout question, since the answer may be sitting unread in the conversation. Where your instinct differs from the design, the design wins unless you can name the platform constraint that overrides it.

What wins is the design's decisions on flow, fields, states and copy; where it predates the app's current design language, its visual look yields to the current system. The exception is any line asserting how the system behaves: a default, a rate, when a state applies. A prototype runs on a mock engine, so these read as decided when guessed. Check each against domain docs and code before porting, and port the real behaviour in the design's voice.

Measured 2026-09-22: a supplied prototype held three invite modes (single, bulk-paste with preview, shareable link), Malaysian licensing fields and a save-as-draft flow. A from-scratch redesign reproduced only the obvious mode and none of the rest, and it cost two user turns re-deciding layout questions the prototype had already settled.

## Screens the design never drew

A port turns up states the prototype skipped (errors, returning users, existing accounts). Filling them yourself, then passing your copy to a builder, feels like finishing the port but is design off the designer's surface. While that surface is live (a Claude Design project, a Figma file), brief the gap through `design-handoff`; builders wire the logic behind plain placeholder screens, and the designer's answer replaces them. UI copy in a builder brief that the design doesn't have shows you filled a gap yourself.

Measured 2026-09-26: invented button copy for four sign-in states went to a builder and the user asked for a design handoff first.

## Briefs to builders

Hand builders the design source itself in place of your summary of it. A summary keeps the decisions (flow, fields, copy) and drops what a builder needs: which atom, which tone, what sits on which row, tabs versus segmented control, radio card versus icon card. Builders fill each gap with the app's nearest pattern, so screens render cleanly, pass the token grep and still aren't the design.

Point each builder at the raw file, with the anchors and line range of each of its screens (including script data the markup loops); a brief that cites a summary doc and no line range of the design file shows the source didn't travel. Require a per-screen list of remaining differences in each report. Open the screenshots yourself before telling the user anything is done, since "screenshots taken and opened" in a report is the builder's claim, not your check.

Measured 2026-10-01: six builders briefed from a design-reference summary each drifted (segmented pills for underline tabs, icon cards for radio cards, old status-chip stacks under new column headers), and the user caught three in a row from screenshots.