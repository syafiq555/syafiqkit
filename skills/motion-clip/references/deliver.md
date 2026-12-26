# Delivering the film {#deliver}

## Share copy under 30 MiB {#share-copy}

The file-send tool refuses anything over 30 MiB, so a finished MP4 that large gets a smaller share copy beside it:

`ffmpeg -i in.mp4 -c:v libx264 -crf 26 -preset slow -c:a aac -b:a 160k -movflags +faststart share.mp4`

A 20 s clip rarely needs it; a 90 s 1080p one does. A 105 s 1080p film with sound came to 41 to 44 MB before this step, which is why the check is by size, not by length.

**A Google Chat post carries a Drive link to the full-quality file, not only the attachment.** Chat re-compresses an attached video on top of the share copy, so a film posted to a space plays visibly soft (05/12/2026: an 18 MB 9:16 share copy, "really drop the quality, i think google chat compress it"). So the full-quality MP4 goes up with the Sheets server's Drive upload, you ask who should open it before sharing (the company domain suits a team space), and the link goes in the post or straight under it. Drive shows "still being processed for playback" for several minutes after the upload while Download already works, so post the link once it plays or say it is still processing.

WhatsApp and the file-send tool take the share copy as is.

## Cover image {#cover}

YouTube, a LinkedIn post or a client's site shows a cover before play; frame 0 only has to work as a first frame.

**One command, from the story:** `PLAYWRIGHT_DIR=<dir> node <this skill's folder>/scripts/cover.mjs [story.js]`, from the clip folder. The script stays where it is, since it finds `product-still`'s cover layout from its own location. It writes `out/cover_16x9.png`, `out/cover_9x16.png` and `out/cover_1x1.png` at twice the layout size (2560x1440, 2160x3840 and 2160x2160) from the story's hook, colours, fonts, logo and first screen, keeping the words inside the middle 4:5 of the 16:9 cover. `cover: { words, screen }` in the story overrides the hook (it warns past four words) or picks another screen. The story needs a screen (or `photos`) and words: `cover.words`, else its `hook` lines, else its first title card; with no `logo` the covers simply carry none. A missing font, logo file or screen stops it by name. `launch.story.js` already sets `cover.words` and a placeholder logo, so it makes covers as it stands.

**By hand**, when the cover needs a layout the story can't give: `../../product-still/templates/examples/film-cover.html` and `../../product-still/scripts/render.cjs` go into the clip folder, the page once per shape as `film-cover-16x9.html`, `film-cover-9x16.html` and `film-cover-1x1.html` (the file name picks the layout). Each `STILL` holds the hook words, the brand colours, the `font` (add an `@font-face` for a brand font in `assets/`, or it falls back silently), `images` pointing at `assets/` for the logo, and the one screen the hook is about. Then:

`PLAYWRIGHT_DIR=<dir> node render.cjs film-cover-16x9.html out/cover_16x9.png 1280 720` (and `1080 1920`, `1080 1080` for the others)

`render.cjs` stops on a missing picture, so a wrong path fails loudly. A cover is done when the hook in each PNG reads at thumbnail size (about 320 px wide). Launch covers from strong teams (Linear "Linear Releases", Stripe "Product keynote", Raycast's one glass command bar, checked 02/12/2026) carry two or three words or none, one focal thing, a plain dark or solid ground and at most one small wordmark: cut the hook to its shortest form for the cover. YouTube asks for 16:9 at up to 3840x2160 (at least 640 wide) and crops a vertical video's 16:9 cover to 4:5 on home and subscription pages (support.google.com/youtube/answer/72431), so the words and screen belong inside the middle 4:5 of a 16:9 cover.
