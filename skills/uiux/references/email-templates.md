# Email templates {#email-templates}

Read when: designing or redesigning a transactional or lifecycle email (a reminder, a receipt, an order update), or turning one into a picture for a client.

Not here: a marketing newsletter's art direction (`taste`), a still of an app screen (`product-still`).

## Directions without the deal {#directions}

`app-kit/scripts/draw.mjs` deals app-screen looks (sidebar, top bar, chart sheets), and none of its kinds fits an email. Skip the deal and say so in the report. Directions then come from:

- **Case studies:** email galleries (reallygoodemails.com, milled.com, migma.ai/trending) searched for the email's job ("points expire", "order shipped"), plus two renowned-UX products outside the domain (Duolingo's reminders, Stripe's receipts), each with a URL that was opened.
- **The five lines** (`SKILL.md` § A design pass ends in a better screen), confirmed by the user before any option is built.

Render two or three options, score them, and let the user pick, as with any new look.

## Build options in the app's own mail pipeline {#real-pipeline}

Render each option through the renderer the app's real emails use (Laravel: a copy of the mail theme CSS per option plus temporary Markdown views, rendered with `Markdown::theme(<copy>)->render(<view>)`), never as standalone HTML. The real pipeline inlines CSS and wraps the layout exactly as a send does, so what the user picks is what ships. Delete the losing views and theme copies after the pick, and move only the classes the winner uses into the real theme file.

## Email-safe rules {#email-safe}

- Layout in tables; styling as classes in the theme file, which the renderer inlines. No `style=` attributes or `!important` in the views, and no colour outside the theme file.
- Facts, figures, dates and buttons as live text, never in an image: many clients block images by default.
- Give grid cells explicit `width` attributes. Two cells at 50% squeeze a gap cell between them to nothing, so the cards touch (measured: 46% / 8% / 46% holds).
- A full-width row inside a two-column table needs `colspan`, or it fills one column and the rest sits empty.
- Short product names need `word-break: normal`: an inherited `break-all` splits a word such as "multipack" mid-word at 375 px.
- Outlook desktop ignores `border-radius` and the padding on an `inline-block` span. Chips and badges degrade to plain text there; when Outlook matters, put them in a `td` with padding and a background.

## Content the email promises {#content}

**Check every block against the rule that decides whether the reader can act on it.** A "spend your points" email showing sale or flash-deal items invites a purchase the points cannot pay for when checkout excludes promoted lines: read the eligibility rule in the code before choosing what a deals block shows (08/12/2026: both reviewers caught flash deals in a points-expiry email; the fix showed regular-price picks).

Live blocks (deals, picks) are fetched when the email renders and cached across a batch, never per recipient, and a failed fetch drops the block rather than the email. Facts that age, such as "N days left", are computed at delivery from a stored date, so a retried send never shows a stale count.

## Render to a picture {#render-to-picture}

1. Render the HTML (step above) and save it to a temp folder.
2. Replace the app-URL logo (`http://<app>/brand/...`) with a `file://` path, or the capture shows a broken image.
3. Screenshot with Playwright at 375 and 1280 wide, `fullPage: true`, `deviceScaleFactor: 2`, and open both captures.
4. Compare options side by side with `../scripts/contact-sheet.mjs`.
5. A copy for a client carries the sender's branding per the user's own client-files rule (for TSB, a "Prepared by" strip with the logo under the email). It uses the client's agreed figures, never demo-data rates.
6. Shared by link: replace the uploaded file in place when the email changes, so the link the client already has shows the latest version.
