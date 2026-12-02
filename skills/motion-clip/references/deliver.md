# Delivering the film {#deliver}

## Share copy under 30 MiB {#share-copy}

The file-send tool refuses anything over 30 MiB, so a finished MP4 that large gets a smaller share copy beside it:

`ffmpeg -i in.mp4 -c:v libx264 -crf 26 -preset slow -c:a aac -b:a 160k -movflags +faststart share.mp4`

A 20 s clip rarely needs it; a 90 s 1080p one does. A 105 s 1080p film with sound came to 41 to 44 MB before this step, which is why the check is by size, not by length.

## Cover image {#cover}

YouTube, a LinkedIn post or a client's site shows a cover before play; frame 0 only has to work as a first frame. Copy `../../product-still/templates/examples/film-cover.html` and `../../product-still/scripts/render.cjs` into the clip folder, once per shape, as `film-cover-16x9.html`, `film-cover-9x16.html` and `film-cover-1x1.html` (the file name picks the layout). In each `STILL`: the hook words, the brand colours, the `font` (add an `@font-face` for a brand font in `assets/`, or it falls back silently), `images` pointing at `assets/` for the logo, and the one screen the hook is about. Then:

`PLAYWRIGHT_DIR=<dir> node render.cjs film-cover-16x9.html out/cover_16x9.png 1280 720` (and `1080 1920`, `1080 1080` for the others)

`render.cjs` stops on a missing picture, so a wrong path fails loudly. Open each PNG: the hook must read at thumbnail size (about 320 px wide). Launch covers from strong teams (Linear "Linear Releases", Stripe "Product keynote", Raycast's one glass command bar, checked 02/12/2026) carry two or three words or none, one focal thing, a plain dark or solid ground and at most one small wordmark: cut the hook to its shortest form for the cover. YouTube asks for 16:9 at up to 3840x2160 (at least 640 wide) and crops a vertical video's 16:9 cover to 4:5 on home and subscription pages (support.google.com/youtube/answer/72431), so keep the words and screen inside the middle 4:5 of a 16:9 cover.
