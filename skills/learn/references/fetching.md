# Fetching a creator's feed {#fetching}

Measured on this plugin's author's Mac: Instagram on 08/12/2026 (one designer, 99 posts), TikTok on 09/12/2026 with `yt-dlp` 2026.11.23 and `gallery-dl` 1.32.22. A creator's posts belong in no repo, so everything goes to `/tmp/learn/<handle>/`.

## Tools {#tools}

- Check in one go: `command -v yt-dlp gallery-dl ffmpeg` (`gallery-dl` is for TikTok only; Instagram instead needs the `claude-in-chrome` tools for § Listing). Install commands: `brew install yt-dlp gallery-dl ffmpeg` on a Mac; `pipx install yt-dlp gallery-dl` and the system's `ffmpeg` elsewhere.
- Speech-to-text: any of `mlx_whisper`, `whisper` or `whisper-cli` (whisper.cpp) will do. `video`'s setup puts one off PATH at `~/.local/share/motion-clip/venv/bin/mlx_whisper`, so look there too. With none installed, offer the install that `/setup-tools` offers for voice notes and wait for a yes, since the first run downloads a model of several hundred MB.
- Stale tool: a 403 or "Requested format is not available" from `yt-dlp` means a stale tool rather than a blocked post, so start with `brew upgrade yt-dlp`.

## Listing {#listing}

**Instagram.** `yt-dlp`'s profile extractor is broken ("Unable to extract data") and the logged-out page lists 12 posts. So list from the user's signed-in Chrome (`claude-in-chrome` tools):

- The goal is every post's link, so on `https://www.instagram.com/<handle>/` collect the de-duplicated hrefs matching `a[href*="/p/"], a[href*="/reel/"]`, scrolling the grid until the count stops rising across several scrolls. A run does not always reach every post (one reached 502 of 502 on 10/12/2026, another stopped at 99 of 135 on 08/12/2026), so record the profile's post count beside your list and report any gap.
- A "Log In" button on the page means this Chrome is signed out, and the grid stops at 12. Read `https://www.instagram.com/<handle>/reels/` as well for a few more: it lists the 12 newest reels without the pinned ones, which gave 2 more on 17/12/2026 (14 of 19). Signing in is the user's act on their own account, so never sign in for them (unenforced): report the rest as out of reach and tell them a sign-in would reach them.
- The grid is virtualised: after a long scroll the page holds only a window of rows, so a final read returns older posts and the newest are gone (12/12/2026, a 1,670-post profile). Collect as you go instead, adding each step's hrefs to an array kept on `window`; for the newest N, scroll back to the top first and collect while moving down (6 steps of 700 px, 1.5 s apart, per call: one call looping past about 40 rows timed out at 45 s).
- Loading the profile again wipes `window`, and passes over one profile come back uneven (204, 168, then 247 of 248 posts on 31/12/2026, the last one waiting several seconds at the bottom before giving up). So when a pass falls short of the profile's count, write its codes to `<scratch>/pass-<n>.txt` first (an `<article>` on the page, read with `get_page_text`), run another, and write the union of the passes to `<scratch>/posts.txt` as post links.
- The script tool cuts a returned string at about 1,000 characters, so return the codes as an array of short chunks (60 codes each worked).
- The user's account is at stake here: calling `/api/v1/...` from that page to get the rest routes traffic through it, and an auto-mode safety check refused that once (08/12/2026). Never call it (unenforced).
- A profile page reading "Sorry, this page isn't available" is gone or renamed, and "This account is private" shows no grid: either ends the run with that line, since a private feed is not ours to learn from.

**TikTok.** No login needed:

```
yt-dlp --flat-playlist --print "%(url)s" "https://www.tiktok.com/@<handle>" > posts.txt
```

- It listed 250 of 250 requested on a large profile, with no cap seen.
- Some profiles refuse ("This user's account is either private or has embedding disabled" then "Unable to extract secondary user ID").
- The same error comes back for an account that no longer exists, so open the profile in Chrome first: "Couldn't find this account" ends the run there (09/12/2026, a 1.9M-follower designer's old handle).
- A live one can still be listed by its `channel_id`: `yt-dlp -J <link>` on any one of their video links (the user's, or one from the profile page in Chrome) shows it, so list `tiktokuser:<channel_id>` instead. Links then carry that long id where the handle goes (`/@MS4wLjAB.../video/<id>`): swap the handle back before fetching.
- A photo slideshow is listed as an ordinary `/video/` link whose duration is its music's, so the list cannot tell slideshows from videos: fetch every post the same way (below).

**YouTube** (a channel, filed as notes; no login):

- Listing: `yt-dlp --flat-playlist --print "%(url)s" "https://www.youtube.com/@<handle>/videos"` listed videos (measured 09/12/2026, two entries).
- Per video: `--skip-download --write-info-json --write-auto-subs --sub-langs en` wrote the description (`description` in the `.info.json`, 395 characters on the test video) and an English auto-caption `.vtt` that stands in for the transcript (measured 09/12/2026, one video). A video without auto-captions needs Whisper like any other.

**Threads** (text posts, filed as notes; measured 29/12/2026, one marketing creator). The page holds the words, so a feed of text posts needs no download or transcript, only the `claude-in-chrome` tools.

- Logged out, `https://www.threads.com/@<handle>` shows about 5 threads. In the user's signed-in Chrome, scrolling it reached 492 of the profile's stated 693 before the run was stopped, going back 13 months. A sign-in button means this Chrome is signed out, and signing in is the user's act, so offer the partial run.
- The account at stake is the user's, so never call Threads' internal API from the page (unenforced). A profile that is missing, or marked private even if this account can see it, ends the run with that line, since a private feed is not ours to learn from.
- Collect while scrolling, into a `Map` on `window` keyed by the code in each post's `/post/<code>` link: one entry per `div[data-pressable-container="true"]`, its text and its `time` element's `datetime`. Keep only links starting `/@<handle>/post/`, since replies and quoted posts match the same selector. Start the loop without awaiting it and read the count in a later call, since a script call has a time limit.
- A count that stops rising may only be a slow load: it sat at 183 until a jump to the bottom loaded more, which skips rows, so walk the skipped stretch again.
- **Save before leaving the profile, since a page change empties `window`**: put the collected text on the page in an `<article>`, read it with `get_page_text` about 60,000 characters at a time (a longer result came back cut short), and write it to `<scratch>/posts.txt`.
- **The profile showed only the first two parts of a thread** ("View 7 more"), and the first was often just the opener. For step 2 these visible parts are the caption. Step 3 counts the threads chosen to open, and no time per thread was measured, so give none.
- Open each chosen thread's own page (a single post link starts here): the same selector gives the parts in order, the creator's run ending at the first entry by someone else. Write it to `<scratch>/posts/<code>/thread.txt` before opening the next; those are the agents' post files.
- A picture post is read from a screenshot of its own page. A video there has no tested route, so file its text alone and list it at hand over as not watched.

## Captions first {#captions-first}

Captions are the cheap pass and what sorting runs on, so get them all in one go before any media:

- **TikTok:** `yt-dlp --flat-playlist --print "%(url)s	%(duration)s	%(description)s" "https://www.tiktok.com/@<handle>" > captions.tsv` (tab-separated; use `description`, since `title` cuts the caption at about 70 characters). A caption with line breaks spills onto extra lines: a line not starting with `https://` belongs to the post above it.
- **Instagram:** write the post links, one per line, to `<scratch>/posts.txt`, then run `bash <skill base directory>/scripts/captions.sh <scratch>`. It writes `captions.tsv` (code, url, date, duration, caption; duration reads `None` for reels, so measure a downloaded file with `ffprobe`) and `posts/<code>/` holding each post's `.info.json` and thumbnails, a carousel's slides in order; `NA` in a file name is a single post. This pass is cheap (about 120 KB a post) and already holds the slides.
  - It is a long run (502 posts took under an hour on 10/12/2026), so start it in the background.
  - It skips posts already fetched, pauses ten minutes after five failures in a row, and leaves each failure's error in `errors/`, so run it again to retry.

## Size and time {#cost}

About 100 posts took one session on 08/12/2026. Listing and download take minutes; transcription is the slow step (roughly a minute per short video on Apple silicon with model load). The Mac sleeps under a long batch, so start `caffeinate -dims -t <seconds>` in the background first.

## Per post {#per-post}

**The chosen posts in one run:** write their links, one per line, to `<scratch>/chosen.txt`, then `bash <skill base directory>/scripts/media.sh <scratch> <scratch>/chosen.txt` downloads each Instagram video (with the retry and throttle pause of § When a fetch fails) and writes its contact sheet and `.wav`. With `mlx_whisper` installed, `<that python> -I <skill base directory>/scripts/transcribe.py <scratch>` then writes every transcript, loading the model once. Both skip what is done, so run them again after a failure. It is a long run, so start it in the background. The sections below say what they do, and what to do by hand for TikTok downloads or another transcriber.

**Instagram**, logged out, per post link:

```
yt-dlp -i --ignore-no-formats-error -o "posts/<code>/%(playlist_index)s.%(ext)s" <link>
```

This adds only a reel's `.mp4`, beside what § Captions first already wrote: an image carousel's slides are there as thumbnails, and the caption is `description` in the `.info.json`.

**TikTok**, every post link, slideshow or video:

```
gallery-dl -D <scratch>/posts/<post id> --write-metadata <link>
```

A slideshow comes down as `<id>_01.jpg`, `_02.jpg`... plus its `.mp3`; a video as `.mp4`. The caption is `desc` in each `.json`. `yt-dlp` fetches only a slideshow's audio and cover, and its maintainers say slideshow images will never be supported (yt-dlp issue 17865: "Use gallery-dl to download them"), so download TikTok with `gallery-dl`.

File names from `gallery-dl` include the caption, so either quote paths in every command or rename to the post id first.

## Videos: frames and voice {#videos}

- **Contact sheet**: 12 frames, evenly spaced, in one image: `ffmpeg -i v.mp4 -vf "fps=12/<seconds>,scale=360:-1,tile=4x3" -frames:v 1 sheet.jpg` (get `<seconds>` from `ffprobe -v error -show_entries format=duration -of csv=p=0 v.mp4`). This `ffmpeg` may lack `drawtext`, so label frames by grid position. The sheet is scaled to 360px, so measure sizes on single full-resolution frames (`-ss <t> -frames:v 1`).
- **Transcript**: some transcribers reject `.mp4`, so pull the audio first (`ffmpeg -i v.mp4 -vn -ac 1 -ar 16000 v.wav`). Transcribe the whole file, since slices under about 5 seconds come back as invented text. A slideshow's `.mp3` is usually music, so transcribe it when it has speech and skip it otherwise.
- Whisper misheard "row" as "role" on 08/12/2026, so check a transcribed quote against the frames before using it.
- **A carousel slide can be a short video whose text types itself in**, and its thumbnail then shows the box empty (24/12/2026: eight file names missed on one post). Sometimes most slides are: on 27/12/2026 14 carousels were built from video slides, some of them blank pages as thumbnails, and they held most of the feed's app designs. So look at one sheet of thumbnails per picked carousel before cataloguing, and where slides are blank fetch the post again as in § Per post (it exits with an error for the slides that are plain pictures, though the videos arrive). Where a thumbnail shows an empty box or a bare cursor, read the slide's last frame: `ffmpeg -sseof -1.2 -i 03.mp4 -frames:v 1 03_end.png` (nearer the end some had already faded out).
- **A reel set to music has no voiceover**: Whisper returns nothing or a made-up line (a music-only reel came back as "Oct. 20, 2020 you", 09/12/2026). The words on screen are then the designer's voice, so brief the agents to read them from the frames. A feed where most reels are music (a component library's) needs larger frames for small on-screen text than the 360px contact sheet gives.

## When a fetch fails {#failures}

- One failed post does not end the run: retry it once after the batch (09/12/2026: 7 of 25 Instagram reels failed first with "Instagram sent an empty media response", and all 7 downloaded on the retry). One that fails again goes on a "could not fetch" list with the error's last line.
- Several in a row failing the same way ("login required", HTTP 429, "rate-limit") means the site is throttling you: pause ten minutes, then continue one post at a time with `--sleep-requests 3`. If it persists, stop fetching, catalogue what you have and state the count reached.
