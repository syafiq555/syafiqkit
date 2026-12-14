---
name: md-to-pdf
description: >
  Convert a Markdown report into a shareable PDF with Mermaid diagrams and bar or line trend
  charts. Use whenever a document must go out as a PDF, or figures would read better as a chart,
  even if they only ask to share it. Phrases: "export to PDF", "make a PDF", "generate PDF".
  PDF to Markdown is doc-to-md.
---

# Markdown to PDF

Convert Markdown files to clean PDFs with rendered Mermaid diagrams **and charts**.

⚠️ **Mermaid does quantitative charts, not just diagrams — never tell the user a chart isn't possible here.** `xychart-beta` renders bars and lines with real axes and gridlines, so a trend or comparison in a table can become a chart in the same pipeline.

| Want | Use |
|------|-----|
| Trend over time, comparison across categories | `xychart-beta` (bar/line, real axes) — pass `-c theme.json`, see Gotchas |
| Flow, hierarchy, funnel, state | `flowchart` / `sequenceDiagram` |
| Part-to-whole, top slice under ~85% | `pie showData` |
| Part-to-whole where one slice dominates | **Neither — keep the table.** Small slices collide into unreadable overlapping labels; a chart less legible than the table it duplicates is worse than no chart |

## Prerequisites

| Tool | Install | Purpose |
|------|---------|---------|
| `md-to-pdf` | `npx --yes md-to-pdf` (no install needed) | Markdown → PDF via Chromium |
| `mmdc` | `npx --yes @mermaid-js/mermaid-cli` (no install needed) | Mermaid → PNG rendering |

Both run via `npx` — no global install required.

## Workflow

### 1. Check for Mermaid diagrams

Count the mermaid blocks in the input. Any at all sends you to Step 2; none skips ahead to Step 4.

⚠️ **A count of zero means nothing until you have proved the file was read at all**, so measure its total line count in the same breath and confirm that came back non-zero. A search reports zero diagrams identically for three situations: the file genuinely has none, the path was wrong or unreadable and the error went to stderr where a captured invocation discards it, and the file contained a single NUL byte so the tool classified it as binary and skipped it silently. The last one is live here, since these documents are often generated or concatenated by other tooling — if a file that visibly has lines reports zero of everything, force the tool to treat it as text and try again. Skipping ahead on an unproven zero ships a PDF with every diagram rendered as a raw code fence, and reports success.

### 2. Extract and render Mermaid diagrams

For each mermaid code block:

```bash
# Create diagrams directory next to the source file
mkdir -p <source-dir>/diagrams

# Write each mermaid block to a .mmd file
# Name descriptively: current-workflow.mmd, architecture.mmd, etc.

# Render to PNG
npx --yes @mermaid-js/mermaid-cli -i <name>.mmd -o <name>.png -s 2 -b white
```

**Sharpness**: `-s` is the render scale; `-s 2` keeps text crisp once the PNG is shrunk to page width. Current mermaid-cli has no `-w` width flag and exits with `unknown option '-w'`; `--size <px>` caps the longest side if a diagram renders too large. If a flag is rejected, `--help` lists what the installed version accepts.

### 3. Create PDF-ready copy

Copy the source markdown to `<name>-pdf.md`. Replace each mermaid code block with its rendered image:

```markdown
<!-- Replace this: -->
` ` `mermaid
sequenceDiagram
    ...
` ` `

<!-- With this: -->
![Diagram Title](diagrams/<name>.png)
```

Keep the original `.md` as the editable source (with mermaid code blocks intact).

### 4. Generate PDF

```bash
cd <source-dir> && npx --yes md-to-pdf <name>-pdf.md < /dev/null
```

Output: `<name>-pdf.pdf` in the same directory. Keep the `< /dev/null`: when stdin is not a terminal (any agent shell tool), md-to-pdf converts stdin instead of the file argument and waits on it forever — no error, no Chromium launch, just a timeout. Empty stdin makes it fall back to the file; a normal run takes seconds.

If no mermaid diagrams (skipped step 2-3), convert directly:

```bash
cd <source-dir> && npx --yes md-to-pdf <name>.md < /dev/null
```

### 5. Rename output (optional)

```bash
mv <name>-pdf.pdf <desired-name>.pdf
```

### 6. Verify

Read the PDF to confirm diagrams rendered and tables are formatted correctly.

## File Convention

| File | Purpose |
|------|---------|
| `<name>.md` | Editable source (mermaid code blocks) |
| `<name>-pdf.md` | PDF-ready copy (image embeds) — regenerate from source |
| `<name>.pdf` | Final output |
| `diagrams/*.mmd` | Mermaid source files |
| `diagrams/*.png` | Rendered diagram images |

## Gotchas

| Issue | Fix |
|-------|-----|
| `md-to-pdf` doesn't render Mermaid | Pre-render to PNG (Step 2-3) — this is by design |
| Diagram text too small in PDF | Raise `-s` (scale), or reshape a wide flowchart (fewer nodes per row, `TB` instead of `LR`) — a wide diagram shrinks to page width whatever its pixel size |
| Mermaid `<br/>` in participant names | Works in mmdc but renders as literal text in md-to-pdf code blocks |
| `--dest` flag not supported | `md-to-pdf` outputs to same dir as input — use `mv` to relocate |
| PDF page breaks mid-table | Add `<div style="page-break-before: always"></div>` before sections |
| Emoji rendering (🔴 ✅ 🟡) | Works in md-to-pdf (Chromium-based) — no issues |
| `xychart-beta` line series near-invisible (pale lavender) on default theme | Pass `-c theme.json` to mmdc with `{"themeVariables": {"xyChart": {"plotColorPalette": "#2563eb, #dc2626"}}}` — one color per series, then verify the PNG visually |
| `mmdc` fails with "Could not find chrome-headless-shell" | Puppeteer's own browser is not installed. Point it at an installed Chrome: write `{"executablePath":"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome","args":["--no-sandbox"]}` to a file and pass `-p <file>` (that path is macOS; use the machine's Chrome or Chromium), or run `npx puppeteer browsers install chrome-headless-shell` once |
| A rendered PNG exists, so the diagram is assumed correct | `mmdc` exits 0 on charts that are unreadable (colliding labels, invisible series). Read every PNG before embedding — a file that rendered is not a file that communicates |
