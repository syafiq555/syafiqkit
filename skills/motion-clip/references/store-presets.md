# App Store and Google Play videos {#store-presets}

A store listing clip has rules a social clip doesn't. `PRESET=app-store` or `PRESET=google-play` on `render.mjs check` adds them to the check, and `PRESET=app-store` on `video` also encodes to Apple's spec. Every figure here was read on the store's own page: the video figures on 2026-10-21, the screenshot figures on 02/12/2026. The stores change them, so a figure promised to a client comes from a fresh read of the page.

## App Store app preview {#app-store}

From App Store Connect's app preview specifications (developer.apple.com/help/app-store-connect/reference/app-information/app-preview-specifications) and Apple's app preview guidance (developer.apple.com/app-store/app-previews/):

- **Length**: 15 to 30 s ("Minimum length 15 Seconds", "Maximum length 30 Seconds"). Up to three previews per language. `check` errors outside it.
- **Size**: one of the accepted resolutions. Current iPhones take 886x1920 portrait (1920x886 landscape); 5.5-inch iPhones 1080x1920; the iPhone SE (2nd and 3rd generation) and 6 to 8 750x1334; iPad 1200x1600 (or 900x1200 for the 12.9-inch 2nd generation); Mac 1920x1080. Each also comes turned landscape. `video` refuses any other size under the preset and `check` warns on one. The layout at 886x1920 was checked on the Autorentic film (2026-10-21): captions, phone and lockup fit as at 1080x1920.
- **Encoding**: H.264 High Profile up to Level 4.0, at most 30 fps, target bit rate 10 to 12 Mbps, file at most 500 MB. The preset encodes at 11 Mbps with a 12 Mbps ceiling. A film of mostly still frames comes out well under that; this is not a fault.
- **Audio**: 256 kbps AAC, stereo, 44.1 or 48 kHz. SKILL.md's mux line already uses `-c:a aac -b:a 256k -ac 2 -ar 48000`.
- **Cover frame**: "Default poster frame setting 5 Seconds". The frame at 5 s shows before the preview plays, so the product must be on screen then; `check` warns when it isn't.
- **Content**: "Don't include specific prices", "Avoid any seasonal or timely references that will age your video, such as 'new for spring' or dates", "Don't film people interacting with a device, such as an over-the-shoulder angle or fingers tapping the screen". The engine's tap rings are touch hotspots, which the same page allows, along with dissolves and fades. Text must remain "on the screen long enough for people to read". `check` warns on a price or a date in the story's words.
- **Text inside the captured screens**: `check` can't see it, so the captures are clean when OCR of each screen, and a look at the sheet for what OCR missed, turn up no `RM`, currency sign or date. The OCR command: `python3 -I <motion-clip's base directory>/../doc-to-md/scripts/ocr_to_md.py <screen.png> /tmp/<screen>.md` (Apple Vision on a Mac, under a second a screen). The Autorentic screens show "RM 1,649.91" and due dates, which a recapture with demo data that has neither, or a camera crop past them, removes.
- **App Review 2.3.4** (developer.apple.com/app-store/review/guidelines/): "previews may only use video screen captures of the app itself... You can add narration and video or textual overlays to help explain anything that isn't clear from the video alone." So `check` errors on `backdrops` under the preset.
- **Open risks**: two things it can't settle, so tell the user before they upload: the engine animates still screenshots rather than recording the app, and draws a phone or browser frame around them. Neither is named on Apple's pages; a reviewer may still read either as something other than a screen capture. The no-risk route, where the user wants it, is `frame: 'none'` and a real screen recording edited elsewhere.

```
PRESET=app-store node render.mjs check 886 1920
PRESET=app-store node render.mjs video 886 1920 out/clip_appstore.mp4
PRESET=app-store node render.mjs verify 886 1920 out/clip_appstore_music.mp4
```

`verify` under the preset checks the muxed file against the figures above: at most 500 MB, 15 to 30 s, at most 30 fps, H.264, an accepted size, and AAC stereo at 44.1 or 48 kHz. Each miss is an error. Sound under about 200 kbps only warns, since AAC's reported rate drifts below the 256k asked for.

## Google Play preview video {#google-play}

From Play Console help (support.google.com/googleplay/android-developer/answer/9866151):

- **Delivery**: a YouTube URL in the "preview video" field, not a file. The video must be public or unlisted, embeddable, not age-restricted, with ads turned off (monetisation off). Upload the normal 16:9 or 9:16 render; the encode doesn't change. A real track with a monetisation claim can bring ads back ("turning off monetisation for your video may not be enough to prevent ads"), a risk the generated score, or a track that is not "Content ID registered", avoids.
- **Playback**: it "may auto-play inline with muted audio for up to 30 seconds", so captions carry the message and the first 30 s are what most people see. `check` warns past 30 s.
- **Content**: show the app "as early as possible within the first 10 seconds" and aim for "at least 80% of the video to be representative of the user experience". Under this preset `check` uses 10 s instead of 3 s for the product, and warns on "Best" or "Download now". "Do not leave black bars on either side of a portrait video": the engine's layouts fill the frame, so this only bites a hand-made export.

```
PRESET=google-play node render.mjs check 1920 1080
```

## App Store and Google Play screenshots {#store-screenshots}

Read from the vendor pages on 02/12/2026 (both URLs returned 200). Stores change these figures and what follows is the state on that date, so a submission starts from a fresh read of the page. Screenshots made with `product-still` or `device3d` follow the same sizes.

### App Store screenshots {#app-store-screenshots}

Each figure below is tagged [Apple], meaning Apple's screenshot specifications page: [Apple]: https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/

- **Count and format**: at least one and up to 10 screenshots per device size, `.jpeg`, `.jpg` or `.png`. "Images can't include alpha channels or transparencies", so flatten a transparent still onto a background first. [Apple]
- **Required sizes**: "At least one screenshot for iPhone with Dynamic Island (medium display)", and for an app that supports iPadOS "at least one screenshot for iPad 13-inch display". [Apple]
- **Scaling**: if the interface is consistent across device sizes and localizations, only the highest required resolution is needed and App Store Connect scales it down. [Apple]
- **iPhone with Dynamic Island (medium display)**, the required iPhone set: 1179 x 2556 or 1206 x 2622 pixels portrait (2556 x 1179 or 2622 x 1206 landscape). [Apple]
- **iPhone with Dynamic Island (large display)**: 1260 x 2736, 1290 x 2796 or 1320 x 2868 pixels portrait (landscape is the reverse). If not provided, scaled Face ID (large display) screenshots are used. [Apple]
- **iPhone with Face ID (large display)**: 1284 x 2778 or 1242 x 2688 pixels portrait. The page marks it "Required if app runs on iPhone and screenshots for iPhone with Dynamic Island (large display) aren't provided". [Apple]
- **iPhone with Face ID (medium display)**: 1170 x 2532, 1125 x 2436 or 1080 x 2340 pixels portrait. A 1170 x 2532 capture matches this size, not the Dynamic Island size above. [Apple]
- **iPad 13" display**, the required iPad set: 2064 x 2752 or 2048 x 2732 pixels portrait (2752 x 2064 or 2732 x 2048 landscape). [Apple]
- **Older and other sizes** (iPhone with Home Button large, medium, 4" and 3.5" displays, iPhone Duo, iPad 12.9", 11", 10.5" and 9.7", Mac, Apple TV, Apple Vision Pro, Apple Watch): not copied here, read the same page. [Apple]

### Google Play screenshots {#google-play-screenshots}

Each figure below is tagged [Play], meaning Google's "Add preview assets to showcase your app" page: [Play]: https://support.google.com/googleplay/android-developer/answer/9866151

- **Phones**: "Upload between 2 and 8 phone screenshots (PNG or JPEG, up to 8 MB each, with each side between 320 px and 3,840 px)". 9:16 portrait, 16:9 landscape or both. [Play]
- **Format rules for every device type**: "JPEG or 24-bit PNG (no alpha)", minimum dimension 320 px, maximum 3840 px, and for standard phone and tablet screenshots the longer side "can't be more than 2.3 times as long as the minimum dimension". [Play]
- **Publishing minimum**: "a minimum of two screenshots across different device types". [Play]
- **Large screens (Chromebook and tablets)**: at least 4 screenshots, each side between 1,080 and 7,680 px, 9:16 portrait or 16:9 landscape. [Play]
- **Foldables**: 3 to 8 screenshots, each side between 960 px and 3,840 px, including at least one 1:1 unfolded inner-screen shot. [Play]
- **Wear OS and watch faces**: 1:1, at least 384 x 384 px, interface only, no device frames, extra text or backgrounds. [Play]
- **Android XR**: 4 to 8 screenshots, 8:5 aspect ratio, PNG or JPEG up to 8 MB. Android Automotive OS (at least 2 portrait at 800 x 1,280 px and 2 landscape at 1,024 x 768 px when provided), Android TV (at least one) and the rest: read the same page. [Play]
- **Eligibility for recommendation surfaces**: for apps at least four screenshots of 1080 px minimum, 16:9 landscape (minimum 1920 x 1080) or 9:16 portrait (minimum 1080 x 1920). [Play]
- **Content**: captured footage of the app itself; taglines "should not take up more than 20% of the image"; no ranking, awards, testimonials, price or promotion wording ("Best", "#1", "Top", "New", "Discount", "Sale"); no call to action ("Download now"); no stretched, blurry or rotated images; a clean notification bar. Stylized shots that split the UI across several images are allowed, but "prioritize UI in the first three screenshots". [Play]
- **Device frames**: the page forbids them only in the Wear OS and watch face rules and says nothing against them for phones (not stated either way, so not a confirmed permission). Whatever the frame, the screen pixels inside it stay real. [Play]

Not verified: Apple's separate best-practices page for screenshots (linked from the specifications page) and Google's "Capture app screenshots for Google Play" page, which were not opened.
