# Publishing to Google Slides and checking the render

## Before you start

- syafiqkit's `gsheets` MCP switched on in this project (its README's `bin/enable`). Without it, every step below is by hand.
- The right Google account: the server signs in as one account per config folder, so ask the user which account should own the deck (a work client's deck in the work account) before the first upload.
- `pdftoppm` (Poppler) and `magick` (ImageMagick) on PATH for the contact sheet.

## Upload and update

With syafiqkit's `gsheets` MCP:

1. First time: `drive_file_upload` with `convertTo: "slides"`. Keep the returned id with the spec (a task doc or the spec's folder).
2. Every rebuild: `drive_file_update` with that id and the new .pptx. The link stays the same and the file stays Google Slides, so a link already shared keeps working. A new upload would make a second file.
3. Sharing: once the user has said who should see it, `drive_file_share` with that id (`type` anyone, domain or user; `role` reader by default). It answers with who can now open the file. Sharing survives every `drive_file_update`.
4. The sign-in writes only through `drive.file` (its `drive.readonly` scope can read others' files, not change them), so it can update only files it created. A deck someone else made, or one people have edited by hand since, goes through the next section.

Without the MCP in this project, the same sign-in's refresh token (the server's config folder, `client.json` and `refresh.json`) can drive Drive REST from one `python3 -I` process, never printing the token: a multipart upload with metadata `mimeType: application/vnd.google-apps.presentation` converts the .pptx; a multipart `PATCH` to `upload/drive/v3/files/<id>` updates the same file; `files/<id>/export?mimeType=application/pdf` fetches Google's render; a `POST` to `files/<id>/permissions` (`{"type":"anyone","role":"reader"}`) shares it. Otherwise upload the .pptx by hand and open it with Google Slides. Check the render the same way.

## Changing a deck people edit by hand, or one the sign-in cannot write {#hand-edited-deck}

A rebuild replaces the whole file, so it wipes every hand edit, and a new upload is a new link the audience does not have. Change the deck in place, in the owner's signed-in Chrome, only where the user asked for that deck to change:

1. **Export it first** (`drive_file_export` as pdf and pptx). The export says what is really on the slides: a colleague's "fixed" can mean their own copy, not the shared file.
2. **Wording:** Find and replace (Cmd+Shift+H) reaches slides, tables and speaker notes. Read the "0 of N" count before Replace all; where N covers slides outside the change, use Next or Previous and Replace one, so only the intended slides change. To delete a whole note, switch on regular expressions and match `first words[\s\S]*last words` with the replacement empty.
3. **New slides:** build only those as their own small .pptx, upload it as a private draft, and finish every check on the draft, since anything imported is live to the audience at once. Then select the slide they go after, File, Import slides, pick the draft, keep the original theme ticked. Cmd+Up moves a selected slide.
4. **Slide numbers:** update the agenda and divider notes that name slide ranges.
5. **Compare** `pdftotext` of the new export with the first one: only the lines you meant to change may differ. Render the changed slides.
6. Tell whoever holds another copy to download the current deck before editing, and to import back into it.

## Checking what Google drew

- `drive_file_export` (format `pdf`) saves the deck as Google lays it out. Turn the pages into images and look at them: `pdftoppm -r 60 -png deck.pdf p`, then `magick montage p-*.png -tile 3x -geometry +6+6 sheet.png` for a contact sheet. Open single pages at a higher `-r` where text is small.
- `slides_thumbnails` saves one PNG per slide straight from Google, and `slides` limits it to the ones you changed. It needs the Google Slides API enabled in the sign-in's Cloud project (a 403 "has not been used in project" names the link), and Google allows about 60 a minute per user. The PDF export covers the same check without either.
- Keynote's AppleScript export can hang (it always times out while the Mac's screen is locked, since Keynote cannot open a window), and LibreOffice renders differently from Google, so neither stands in for Google's own render.

## What breaks on Google's side

| Symptom on screen | Cause | Fix in the spec or script |
|---|---|---|
| Text runs out of its box | Google ignores PowerPoint's shrink-to-fit; pptxgenjs only sets a flag that PowerPoint acts on when it opens the file | The script sizes text with `fit()`; shorten the text, or lower the kind's max font in `kinds.js` |
| Words broken mid-way in a row of boxes | Too many boxes for the width | Flows are capped at 5 steps; split the mechanism into two slides |
| A note squeezed into a vertical strip | A computed width reached near zero | Clamp the width in the kind, and give the note its own row |
| Labels overlap on a timeline | 6 points with long labels | Shorter `when` and `what`, or fewer points |
| Line breaks differ from the local file | Font substitution | Keep `font` to one Google has (Arial is the default) |
| Text sits low and tight to the left in a filled box | pptxgenjs 3.12 reads a text box's `margin` array as left, right, bottom, top; a table's stays top, right, bottom, left | In `addText` write `[left, right, bottom, top]`; leave `addTable` in the CSS order |
| The audience can read the presenter's reminders | Anyone who can open the deck can open its notes | Read every note for steering words ("no promise on", "change request", "X gives the answer") as well as "we" and "you", and ask the user whether to reword or delete them |
| Speaker notes missing | Notes not written by the spec | Notes come from each slide's `notes`; check one slide in Google's presenter view |
