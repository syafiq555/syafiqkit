---
name: md-to-pdf
description: >
  Convert a Markdown report into a shareable PDF with Mermaid diagrams and bar or line trend
  charts. Use whenever a document must go out as a PDF, or figures would read better as a chart,
  even if they only ask to share it. Phrases: "export to PDF", "make a PDF", "generate PDF".
  PDF to Markdown is doc-to-md.
---

# Markdown to PDF

Convert Markdown files to clean PDFs with rendered Mermaid diagrams **and charts**. The goal is a PDF a reader can use: every diagram and chart legible, tables intact, and the editable `.md` left untouched.

Mermaid does quantitative charts, not just diagrams, so tell the user a chart is possible here. `xychart-beta` renders bars and lines with real axes and gridlines, so a trend or comparison in a table can become a chart in the same pipeline.

| Want | Use |
|------|-----|
| Trend over time, comparison across categories | `xychart-beta` (bar/line, real axes): pass `-c theme.json`, see Gotchas |
| Flow, hierarchy, funnel, state | `flowchart` / `sequenceDiagram` |
| Part-to-whole, top slice under ~85% | `pie showData` |
| Part-to-whole where one slice dominates | **Neither: keep the table.** Small slices collide into unreadable overlapping labels; a chart less legible than the table it duplicates is worse than no chart |

## Prerequisites

| Tool | Install | Purpose |
|------|---------|---------|
| `md-to-pdf` | `npx --yes md-to-pdf` (no install needed) | Markdown → PDF via Chromium |
| `mmdc` | `npx --yes @mermaid-js/mermaid-cli` (no install needed) | Mermaid → PNG rendering |

Both run via `npx`, so no global install is required.

## Workflow

The order matters: diagrams must be PNGs before the PDF is built, because `md-to-pdf` does not render Mermaid (by design).

### 1. Check for Mermaid diagrams

Any block sends you to Steps 2 and 3; none skips to Step 4. A count of zero means nothing until you have also measured the file's total line count and seen it come back non-zero, because a search reports zero identically when the file has none, when the path was wrong and the error went to stderr where a captured invocation discards it, and when a single NUL byte made the tool classify the file as binary and skip it silently. The last is live here, since these documents are often generated or concatenated by other tooling: if a file that visibly has lines reports zero of everything, force the tool to treat it as text and try again. Skipping ahead on an unproven zero ships a PDF with every diagram rendered as a raw code fence, and reports success.

### 2. Extract and render Mermaid diagrams

```bash
# Create diagrams directory next to the source file
mkdir -p <source-dir>/diagrams

# Write each mermaid block to a .mmd file
# Name descriptively: current-workflow.mmd, architecture.mmd, etc.

# Render to PNG
npx --yes @mermaid-js/mermaid-cli -i <name>.mmd -o <name>.png -s 2 -b white
```

`-s` is the render scale; `-s 2` keeps text crisp once the PNG is shrunk to page width. Current mermaid-cli has no `-w` width flag and exits with `unknown option '-w'`; `--size <px>` caps the longest side if a diagram renders too large. If a flag is rejected, `--help` lists what the installed version accepts.

### 3. Create PDF-ready copy

Copy the source markdown to `<name>-pdf.md` and replace each mermaid code block with its image. The original `.md` keeps its mermaid blocks as the editable source.

```markdown
<!-- Replace this: -->
` ` `mermaid
sequenceDiagram
    ...
` ` `

<!-- With this: -->
![Diagram Title](diagrams/<name>.png)
```

### 4. Generate PDF

```bash
cd <source-dir> && npx --yes md-to-pdf <name>-pdf.md < /dev/null
```

Output: `<name>-pdf.pdf` in the same directory. Keep the `< /dev/null`: when stdin is not a terminal (any agent shell tool), md-to-pdf converts stdin instead of the file argument and waits on it forever, with no error, no Chromium launch, just a timeout. Empty stdin makes it fall back to the file; a normal run takes seconds.

With no mermaid diagrams (Steps 2-3 skipped), convert the source directly:

```bash
cd <source-dir> && npx --yes md-to-pdf <name>.md < /dev/null
```

### 5. Rename output (optional)

```bash
mv <name>-pdf.pdf <desired-name>.pdf
```

### 6. Verify

Read the PDF and confirm diagrams rendered and tables are formatted correctly. A PDF is checked by looking at it, because an exit code of 0 and an existing file also hold for unreadable charts.

## File Convention

| File | Purpose |
|------|---------|
| `<name>.md` | Editable source (mermaid code blocks) |
| `<name>-pdf.md` | PDF-ready copy (image embeds), regenerate from source |
| `<name>.pdf` | Final output |
| `diagrams/*.mmd` | Mermaid source files |
| `diagrams/*.png` | Rendered diagram images |

## Gotchas

| Issue | Fix |
|-------|-----|
| `md-to-pdf` doesn't render Mermaid | Pre-render to PNG (Step 2-3), this is by design |
| Diagram text too small in PDF | Raise `-s` (scale), or reshape a wide flowchart (fewer nodes per row, `TB` instead of `LR`): a wide diagram shrinks to page width whatever its pixel size |
| Mermaid `<br/>` in participant names | Works in mmdc but renders as literal text in md-to-pdf code blocks |
| `--dest` flag not supported | `md-to-pdf` outputs to same dir as input, use `mv` to relocate |
| PDF page breaks mid-table | Add `<div style="page-break-before: always"></div>` before sections |
| The reader opens it on a phone, so A4 text arrives tiny | A phone fits the page to its screen, so give the page the phone's width: under `css:` in the front matter `@page { size: 100mm 300mm; margin: 8mm 7mm; }`, and `preferCSSPageSize: true` under `pdf_options:`. 100mm shows 14px text near full size; at 130mm it already drops to about 11px. For a single page, set the height to fit, then confirm with `pdfinfo` (Pages: 1) and by opening the render |
| Front-matter `css:` on tables is ignored (boxes, tall rows stay) | The built-in stylesheet's table rules are more specific: mark `td` padding and borders `!important` |
| Top padding set on the page's first block is ignored, so the content starts at the paper's edge | The built-in `body > :first-child { padding-top: 0 }` beats a class selector: set the space as a top margin in `pdf_options` (`margin: 14mm 0 0 0`) |
| Emoji rendering (🔴 ✅ 🟡) | Works in md-to-pdf (Chromium-based), no issues |
| `xychart-beta` line series near-invisible (pale lavender) on default theme | Pass `-c theme.json` to mmdc with `{"themeVariables": {"xyChart": {"plotColorPalette": "#2563eb, #dc2626"}}}`, one color per series, then verify the PNG visually |
| `mmdc` fails with "Could not find chrome-headless-shell" | Puppeteer's own browser is not installed. Point it at an installed Chrome: write `{"executablePath":"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome","args":["--no-sandbox"]}` to a file and pass `-p <file>` (that path is macOS; use the machine's Chrome or Chromium), or run `npx puppeteer browsers install chrome-headless-shell` once |
| A rendered PNG exists, so the diagram is assumed correct | `mmdc` exits 0 on charts that are unreadable (colliding labels, invisible series). Read every PNG before embedding: a file that rendered is not a file that communicates |
