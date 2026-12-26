# Email templates {#email-templates}

Read when: designing or redesigning a transactional or lifecycle email (a reminder, a receipt, an order update), or turning one into a picture for a client.

Not here: a marketing newsletter's art direction (`taste`), a still of an app screen (`product-still`).

## Directions without the deal {#directions}

`app-kit/scripts/draw.mjs` deals app-screen looks (sidebar, top bar, chart sheets), and none of its kinds fits an email. Skip the deal and say so. Directions then come from:

- **Case studies:** email galleries (reallygoodemails.com, milled.com, migma.ai/trending) searched for the email's job ("points expire", "order shipped"), plus two renowned-UX products outside the domain (Duolingo's reminders, Stripe's receipts), each with a URL that was opened.
- **The five lines** (`SKILL.md` § A design pass ends in a better screen): the set the user picked from three, which comes ahead of building any option.

Render two or three options, score them, and let the user pick.

## Build options in the app's own mail pipeline {#real-pipeline}

Render each option through the renderer the app's real emails use, in place of standalone HTML (Laravel: a copy of the mail theme CSS per option plus temporary Markdown views, rendered with `Markdown::theme(<copy>)->render(<view>)`). That pipeline inlines CSS and wraps the layout as a send does, so the pick is what ships. After the pick, the losing views and theme copies are clutter in the app, so delete them and carry the winner's classes into the real theme file.

## Email-safe rules {#email-safe}

Email clients render a small, uneven CSS subset: write for the weakest in use.

- Layout in tables; styling as classes in the theme file, which the renderer inlines. Views stay free of `style=` attributes and `!important`, and every colour lives in the theme file, so one edit changes every email.
- Facts, figures, dates and buttons as live text, since many clients block images.
- Give grid cells explicit `width` attributes. Two cells at 50% squeeze a gap cell between them to nothing, so the cards touch (measured: 46% / 8% / 46% holds).
- A full-width row inside a two-column table needs `colspan`, or it fills one column and the rest sits empty.
- Short product names need `word-break: normal`: an inherited `break-all` splits a word such as "multipack" mid-word at 375 px.
- Outlook desktop ignores `border-radius` and the padding on an `inline-block` span. Chips and badges degrade to plain text there; when Outlook matters, put them in a `td` with padding and a background.

## Content the email promises {#content}

**A block is right when the reader can act on it under the rule that decides that**, so read the eligibility rule in the code before choosing what a deals block shows. A "spend your points" email showing sale or flash-deal items invites a purchase the points cannot pay for when checkout excludes promoted lines (08/12/2026: both reviewers caught flash deals in a points-expiry email; the fix showed regular-price picks).

Fetch live blocks (deals, picks) when the email renders and cache them across a batch (one fetch serves every recipient), letting a failed fetch drop the block and keep the email, so a dead feed doesn't stop the send. Compute facts that age, such as "N days left", at delivery from a stored date, so a retried send shows the current count.

## Render to a picture {#render-to-picture}

The picture is ready when the captures at 375 and 1280 wide have been opened and show the email as a send would look. To get there, render the HTML (above) into a temp folder and swap the app-URL logo (`http://<app>/brand/...`) for a `file://` path, or the capture shows a broken image; then screenshot with Playwright using `fullPage: true` and `deviceScaleFactor: 2`. Options compare side by side with `../scripts/contact-sheet.mjs`.

A copy for a client carries the sender's branding per the user's own client-files rule (for TSB, a "Prepared by" strip with the logo under the email), and uses the client's agreed figures, since demo-data rates would read as theirs. When it was shared by link, replace the file in place as the email changes, so the client's link shows the latest version.
