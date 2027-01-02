# uiux scripts

Deterministic instruments for the defects a screenshot read misses. Node 22+, no npm install. Chrome, Edge or a Playwright Chromium must be installed.

## screen-timeline.py

```
python3 -I screen-timeline.py <video> --probe <second> --crop X,Y,W,H [--frame-out frame.jpg]
python3 -I screen-timeline.py <video> --crop X,Y,W,H --page "Calendar=app.example.com/calendar" [--page ...] [--step 10] [--json out.json]
```

From a recording of someone using a system: minutes per app or page, the least number of switches, and the order they went in. Needs Python 3, `ffmpeg` and `tesseract` rather than Node. Run `--probe` first on two or three seconds to get the crop onto the address bar alone, since bookmarks and tab titles in the crop count as pages. `--crop` is fractions of the picture (left, top, width, height). Name every page seen in the recording, the ones you don't care about too: an unnamed one comes back as "unreadable", and one nearly the same as a named one (`/reports` beside `/report`) is counted as it. A part of the address under eight letters has to be read exactly, so a blurry `/stock` also comes back as "unreadable". In a browser recording a desktop app (Excel, WhatsApp) has no address bar, so its time lands in "unreadable" and is not counted as a switch: when that figure is large, look at a few of those seconds. A recording made wholly in a desktop or phone app is measured by its window title or screen heading instead: crop to that and name pages by the words there (`--page "Cart=My Cart"`), the whole heading rather than a short word that others contain. With no steady heading, take a frame every 10 to 30 seconds with `ffmpeg`, read them, and say the minutes were judged by eye. A visit shorter than `--step` is missed, blurry seconds come back as "unreadable" too, and a guided call shows some switches the guide asked for, so report all three beside the figures. An 82-minute 3K recording took about 30 seconds at `--step 20` on an M-series Mac.

## save-login.mjs

```
LOGIN_PASSWORD=<pw> node save-login.mjs --url <login page> --email <login> --out <file.json>
                    [--email-field css] [--password-field css] [--submit css]
```

Opens the login page, fills the email and password fields (defaults: an email/`name=email` input and the password input), submits, waits until the page leaves the login path, and writes the cookies and that origin's localStorage as a Playwright storage-state file for `check-render --storage-state`. Exit 1 when it stays on the login page (wrong credentials, a second step, a different submit button). Pass the password through `LOGIN_PASSWORD`, not `--password`, so it stays out of shell history. Save it right before each batch: a server can drop a session within minutes.

## detect-signed-in.mjs

```
node detect-signed-in.mjs <url> --storage-state auth.json [--widths 1280,390] [--scheme light|dark]
                          [--steps steps.json] [--allow-password-field] [--out DIR]
```

Runs `impeccable detect` on a page behind a login, which the detector cannot open itself. It loads the file `save-login.mjs` wrote, opens the page at each width and prints the findings; `--out` also saves each as `detect-<width>.json` (`width`, `url`, `findings`). `--steps` takes the file `record-clickthrough.mjs` reads, for a slow page (`waitFor`) or a state behind a click. Exit 0 no findings, 1 findings, 2 when it could not run or a width was not scanned: a bad or other-site login file, a sign-in page or a password field on the page, an error or a page still loading, a failed step, or the detector itself. A page with a password field of its own (change password) takes `--allow-password-field`.

## probe-design-system.mjs

```
node probe-design-system.mjs [repo-root=.] [--json]
```

Read-only. Reports the stack, token sources (Tailwind config keys, `@theme` blocks, CSS custom properties by prefix, theme files), shared component directories with import sites for the top 20, raw-value counts per file (colour literals, Tailwind arbitrary values, inline styles, `!important`, px in style props, literal component props) outside token files, whether a token lint exists (`tokenLint: present|absent` with evidence), and the repo's CLAUDE.md files. Email templates, static exports and fixtures are not counted as leaks. A Flutter repo (a `pubspec.yaml` with the Flutter SDK) is read too: Dart classes of `static const` tokens count as token sources, `widgets/` and `components/` folders as shared components with import counts from `import '...dart'` lines, and literal `Color(0x..)`, `Colors.x`, `EdgeInsets`, `BorderRadius.circular`, `SizedBox`, `Duration` and `fontSize` numbers as raw values. Generated `*.g.dart` and `*_test.dart` files are skipped.

## check-render.mjs

```
node check-render.mjs <url | file.html> [--out DIR] [--widths 375,768,1280] [--scheme light|dark|both]
                      [--storage-state auth.json] [--selector css] [--steps steps.json] [--wait-for css]
                      [--allow id,id] [--json]
```

Renders the page at each width (default 320, 375, 768, 1280) and colour scheme (default both when the page has a dark theme a visitor can reach, else light: a class-based dark theme counts only when the page already wears the class, shows a theme switch or runs a theme script, and a skipped one prints an INFO line; `--scheme dark` grades it anyway). Writes a top-of-page and a full-page PNG per run plus `report.json` to `--out` (default `uiux-check/<timestamp>/` in the OS temp folder, so nothing lands in the repo), prints a table, the screenshot paths and a closing PASS/FAIL line that counts WARNs not in `--allow` and names their ids. Exit 1 when a FAIL is not in `--allow` (a WARN never fails); 2 on a usage or load error, a bad `--steps` file, a failed step, or a width/scheme run that errored partway (the verdict then says the check was incomplete). An HTTP 4xx/5xx prints a warning, since an error page would otherwise pass. `--json` prints the full report instead of the table.

`--storage-state` signs in from a Playwright storage-state file (the login an e2e suite saves). `--selector` limits the element checks to that subtree; document-level checks still run. `--steps` takes the same step file as `record-clickthrough.mjs` (shared through `lib/steps.mjs`) and runs it after load and before measuring, so a state reached by clicks (a modal opened from a row, a nested confirm, a typed search) is what gets measured; pair it with `--selector '[role=dialog]'` to measure only the open dialog. A step whose target is not found stops the steps, measures the state before it and exits 2. `clickLabel` matches the start of a control's text, so "View" also matches "Viewing as": use a longer label or a `click` selector. Herd's "Edit with Herd" pill is hidden before measuring. `--wait-for css` holds measuring until a match is visible (20 s cap; it runs as the first step, so a miss exits 2): an app screen that fetches data after load is otherwise measured as its spinner or skeleton, and a capture showing one is not a measurement. Choose a selector the loaded screen alone has (a data `testid`, a heading), since one the skeleton also carries starts the measuring early.

| id | level | what it means |
|---|---|---|
| `contrast` | FAIL / WARN | text under WCAG AA (4.5:1, 3:1 large) against the painted backdrop; WARN when a gradient or picture sits behind and it cannot be measured |
| `clipped-text` | FAIL | text cut by an ancestor's `overflow:hidden` or a fixed height, with no ellipsis |
| `truncated` | WARN | ellipsis or line-clamp with no `title` / `aria-label` to read the full text |
| `overlap` | FAIL / WARN | a control intersects another control (FAIL) or text (WARN) by more than 4px |
| `covered` | FAIL / WARN | something sits over the centre of a control at the top or bottom of the page; a fixed or sticky cover is FAIL |
| `tap-target` | FAIL / WARN | widths up to 430px: under 24x24 FAIL, under 44x44 WARN; measures the element's own box, except a stretched link (an `::after` or `::before` pinned to all four edges), which is measured by the positioned box it covers |
| `cursor` | FAIL / WARN | clickable element without a pointer cursor (FAIL for `button` and `a[href]`) |
| `sibling-size`, `sibling-align`, `uneven-gap` | WARN | three or more consecutive look-alike siblings with uneven heights, off-grid edges or unequal gaps; the odd one is named |
| `starved-cell` | WARN | a short value (4 to 20 characters, no comma, no `<br>`) breaks over two or more lines in a table row, or in a repeated grid or flex row of three or more cells, while a cell beside it is at least 120px and twice as wide |
| `long-note` | WARN | a note in the same kinds of row runs past 75 characters on one line with another cell to its right |
| `hanging-word` | WARN | centred text or a heading of two or three lines leaves one word alone on the last, under half the width of the longest line |
| `card-in-card` | WARN | a bordered or shadowed rounded box inside another within two levels, both over 120px wide; a link styled as a button (under 80px tall, no heading, paragraph, list or image inside) is a control, not a card |
| `h-overflow` | FAIL | the page scrolls sideways, or text runs past the edge under a hidden `overflow-x` |
| `em-dash` | FAIL | an em dash in visible text, a placeholder or a pseudo-element |
| `modal-open` | WARN | a dialog is open at load, so the screenshots show it and the page behind is only partly checked |
| `viewport-meta` | WARN | no viewport meta, so phones shrink the page |

Known limits: click listeners are seen only when attached directly (delegated React or jQuery handlers are invisible, so a clickable `div` there is caught only by `role`, `onclick` or framework attributes); a gradient or picture backdrop is reported as "cannot measure" and never as a pass; a bottom-of-page cover check needs a page that actually scrolls.

## contact-sheet.mjs

```
node contact-sheet.mjs <check-render --out dir | png> ... [--capture w375-light-full] [--crop 1400] [--columns N] [--gap 20] [--max 2000] [--no-labels] [--out sheet.png]
```

Puts several captures side by side in one labelled PNG, so pages, directions or a before and after are compared in one `Read`. A folder argument takes its `<capture>.png` (check-render's names: `w375-light-top`, `w1280-dark-full`, `w375-light-blur8`); a `.png` argument is used as it is. Each tile keeps the top `--crop` source pixels and is scaled so the whole sheet stays within `--max` px on its longer side, since the Read tool shrinks anything larger past legibility. It renders through the same Chrome as check-render (no image library), prints the output path, size and tile width, and writes to the temp folder unless `--out` names a file. Five phone pages in one row land near 2,000 x 1,460 px; desktop captures read better with `--columns 2`.

## render-layout-options.mjs

```
node render-layout-options.mjs <url> --options options.mjs [--storage-state auth.json] [--widths 1280,375]
                               [--wait-for css] [--out DIR] [--no-current] [--crop 1400]
```

Shows two or three layout directions for a screen that already exists without building any of them: it opens the live page, applies each option, and captures it beside today's screen. `options.mjs` default-exports an array of `{ name, css?, run? }`; `css` is a stylesheet added to the page and `run` a function (arrow, `function` or method shorthand) sent into the page as source, so it can't use variables from `options.mjs`, that moves, wraps or hides the page's own elements, so each option carries real data, real components and the real chrome. Each option and width is a fresh page load. Writes `<out>/<name>/w<width>-light-{top,full}.png` (today's screen first as `current`, unless `--no-current`) and one `sheet-w<width>.png` per width through `contact-sheet.mjs`, captioned by option name. Exit 2 on a usage or load error, a redirect to sign-in, a `--wait-for` miss, or an option whose `run` throws: each is named under "Not captured" and the sheet line ends `MISSING <name>`, so a sheet with a direction left out is never read as complete. Open every sheet before offering it: a moved element can leave an orphaned heading or a gap no script sees. For a direction that needs new markup or new data, build it on the real page with made-up props instead (`../references/real-page-lab.md`).

## record-clickthrough.mjs

```
node record-clickthrough.mjs <url> --steps steps.json [--widths 375,1280] [--storage-state auth.json]
                             [--fps 6] [--pause 1500] [--out DIR] [--scheme light|dark]
                             [--from-load] [--reduced-motion]
```

`--from-load` records from navigation (entrance, loading and empty-state motion; `--steps` may be left out), and `--reduced-motion` records what a person with motion turned off sees.

Plays a scripted click-through and records it through Chrome's screencast, then samples the frames at `--fps` and tiles them into `sheet-<width>.png` per width, in a grid about as tall as it is wide so a terminal preview of it stays readable on a phone (needs `ffmpeg` on PATH; without it the frames stay), with `timeline.json` naming the frame each step started on. `steps.json` is an array of `{ "click": "css" }`, `{ "clickLabel": "Select Almonds" }` (the first visible control whose aria-label, label or text starts with it, searched inside an open dialog or drawer first and skipping one an overlay covers, so a same-named control behind a drawer is never tapped; a screen-reader-only label is followed to its control; a disclosure's `<summary>` counts as a control), either click narrowed to one repeated container by adding `"within": "css"` and optionally `"withinText": "text"` (the first `within` match whose text includes `withinText`; the click then searches only inside it, so `{ "clickLabel": "Review", "within": "[data-testid=card]", "withinText": "Curvo" }` taps that card's Review, which plain CSS cannot select by text; no matching container stops the steps like any missing target), `{ "wait": ms }`, `{ "waitFor": "css" }` (holds until a match is visible, 20 s cap or `"timeout": ms`), `{ "scroll": px }`, `{ "type": "sel" }` (typed into the focused element one key at a time, so a search box or combobox runs its filtering and loading as a person sees it) or `{ "press": "Escape" }` (also `Enter`, `Tab`, `Backspace`, `ArrowDown`, `ArrowUp`); each click, type and press records `--pause` ms after it. check-render captures a page at rest and so never shows an open popup, a search's results or its no-match state; record those here. Phone widths (under 768) tap through touch events, since touch emulation drops synthetic mouse clicks. The widths play one after another against the same server, so a step that changes saved data (publish, delete, submit) finds its target at the first width alone and the next one exits 1 on "steps not found". For such steps, give each width its own fresh record, one width per run. Read a sheet left to right, top to bottom: a control that greys, a label shown for one frame, or a card that jumps after a click is a finding a still cannot carry. Exit 1 when a step's target was not found.

## check-pass.mjs

```
node check-pass.mjs <pass folder> [--screens part,part] [--interactive] [--since file,file] [--no-critique] [--no-motion] [--public]
```

Fails a design pass whose folder lacks a required result, since invoking the design skills reads as the pass while their measuring halves go unrun. It walks the folder and recognises each tool's output by content, not file name: the probe's `--json`, a `check-render` report per `--screens` entry with a phone and a desktop width in one run and no FAIL, a `record-clickthrough` timeline at a phone and a desktop width (with `--interactive`), a `--from-load` and a `--reduced-motion` recording (per `--screens` entry, recorded into `<pass>/motion-<screen>` and `<pass>/reduced-<screen>`; `--no-motion-for` drops named screens with no motion moment, `--no-motion` the whole pass), an `app-kit` `inspect.mjs` report, `lint.txt` holding `lint.mjs --app` output (both replaced under `--public`, for a public marketing page, by `taste`'s `consistency.mjs` `report.json` with no FAIL and `copy-lint.json` from `copy-lint.mjs --json`, since the app-kit inspector fails a landing page on app-screen rules), and `critique-a.md` and `critique-b.md`, each `impeccable` reviewer's report as the parent saved it (`--no-critique` drops these for a one-element fix). A `--screens` entry starting with `/` must equal the page's path (`/admin` is the home, not every page under it); any other entry matches as part of the URL, or names the run's `--out` folder (`home` matches `<pass>/home`, `<pass>/after-home` and `<pass>/before-home`, the older run being stale). `--since` takes the changed source files and marks any report older than the newest as stale, so a capture made before the last edit fails. Prints one line per requirement and `PASS COMPLETE`, or `PASS INCOMPLETE` naming what is missing (exit 1). Exit 2 on an unreadable folder or a missing `--since` file.

## capture-references.mjs

```
node capture-references.mjs <name=url | url> ... [--product] [--out DIR] [--widths 390,1280] [--scroll 800] [--wait 6000]
```

Screenshots other products' live pages for research, since a text fetch of a browser-built shop or admin returns only its title. Per site and width it writes `<name>-<width>.png` (and `-scroll.png` with `--scroll`), sending a phone or desktop user agent, pressing Escape and clearing cookie, newsletter, postcode and app pop-ups (buttons such as "Accept" or "No thanks", then any fixed layer covering most of the screen). `--product` turns each home URL into one of its product pages: a Shopify shop's `/products.json` first, else the first home-page link shaped like a product (`/products/`, `/product/`, `/p/`, Lazada and Shopee item ids). `index.html` in `--out` shows every shot side by side. A bot wall (Cloudflare "Just a moment", "Access Denied") is captured as such. Report that site as unreadable, since a description from memory would pass as research.
