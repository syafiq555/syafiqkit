# Fetching a designer's feed {#fetching}

Measured on this plugin's author's Mac: Instagram on 08/12/2026 (one designer, 99 posts), TikTok on 09/12/2026 with `yt-dlp` 2026.11.23 and `gallery-dl` 1.32.22. Everything goes to `/tmp/learn-designer/<handle>/`, so no repo holds a designer's posts.

## Tools {#tools}

- Check in one go: `command -v yt-dlp gallery-dl ffmpeg` (`gallery-dl` is for TikTok only; Instagram instead needs the `claude-in-chrome` tools for § Listing). Install commands: `brew install yt-dlp gallery-dl ffmpeg` on a Mac; `pipx install yt-dlp gallery-dl` and the system's `ffmpeg` elsewhere.
- Speech-to-text: whichever of `mlx_whisper`, `whisper` or `whisper-cli` (whisper.cpp) is installed; also check `~/.local/share/motion-clip/venv/bin/mlx_whisper` (`motion-clip`'s setup puts it there, off PATH). If none is, offer the install that `/setup-tools` offers for voice notes and wait for a yes; the first run downloads a model of several hundred MB.
- Stale tool: a 403 or "Requested format is not available" from `yt-dlp` means it is stale, not that the post is blocked: `brew upgrade yt-dlp` first.

## Listing {#listing}

**Instagram.** `yt-dlp`'s profile extractor is broken ("Unable to extract data") and the logged-out page lists 12 posts. List from the user's signed-in Chrome instead (`claude-in-chrome` tools):

- Open `https://www.instagram.com/<handle>/`.
- Collect the hrefs matching `a[href*="/p/"], a[href*="/reel/"]`, de-duplicated, scrolling the grid until the count stops rising across several scrolls. One run reached 502 of 502 (10/12/2026), another stopped at 99 of 135 (08/12/2026), so record the profile's post count beside your list and report any gap.
- A "Log In" button on the page means this Chrome is signed out, and the grid stops at 12. Read `https://www.instagram.com/<handle>/reels/` as well: it lists the 12 newest reels without the pinned ones, which gave 2 more on 17/12/2026 (14 of 19). Report the rest as out of reach and tell the user a sign-in would reach them; never sign in yourself.
- The grid is virtualised: after a long scroll the page holds only a window of rows, so a final read returns older posts and the newest are gone (12/12/2026, a 1,670-post profile). Add each step's hrefs to an array kept on `window` and, for the newest N, scroll back to the top first and collect while moving down (6 steps of 700 px, 1.5 s apart, per call: one call looping past about 40 rows timed out at 45 s).
- The script tool cuts a returned string at about 1,000 characters, so take the codes out as an array of short chunks (60 codes each worked).
- Do not call `/api/v1/...` from that page to get the rest: it routes the traffic through the user's account, and an auto-mode safety check refused it once (08/12/2026).
- A profile page reading "Sorry, this page isn't available" is gone or renamed, and "This account is private" shows no grid: either ends the run with that line, since a private feed is not ours to learn from.

**TikTok.** No login needed:

```
yt-dlp --flat-playlist --print "%(url)s" "https://www.tiktok.com/@<handle>" > posts.txt
```

- It listed 250 of 250 requested on a large profile, with no cap seen.
- Some profiles refuse ("This user's account is either private or has embedding disabled" then "Unable to extract secondary user ID").
- The same error comes back for an account that no longer exists, so open the profile in Chrome first: "Couldn't find this account" ends the run there (09/12/2026, a 1.9M-follower designer's old handle).
- For a live one, take any one of their video links (the user's, or one from the profile page in Chrome), run `yt-dlp -J <link>`, read `channel_id`, and list `tiktokuser:<channel_id>` instead. Links then carry that long id where the handle goes (`/@MS4wLjAB.../video/<id>`): swap the handle back before fetching.
- A photo slideshow is listed as an ordinary `/video/` link whose duration is its music's, so the list cannot tell slideshows from videos: fetch every post the same way (below).

**YouTube** (a channel for `learn-feed`; no login):

- Listing: `yt-dlp --flat-playlist --print "%(url)s" "https://www.youtube.com/@<handle>/videos"` listed videos (measured 09/12/2026, two entries).
- Per video: `--skip-download --write-info-json --write-auto-subs --sub-langs en` wrote the description (`description` in the `.info.json`, 395 characters on the test video) and an English auto-caption `.vtt` that stands in for the transcript (measured 09/12/2026, one video). A video without auto-captions needs Whisper like any other.

## Captions first {#captions-first}

Before downloading any media, get every caption in one pass:

- **TikTok:** `yt-dlp --flat-playlist --print "%(url)s	%(duration)s	%(description)s" "https://www.tiktok.com/@<handle>" > captions.tsv` (tab-separated; use `description`, since `title` cuts the caption at about 70 characters). A caption with line breaks spills onto extra lines: a line not starting with `https://` belongs to the post above it.
- **Instagram:** write the post links, one per line, to `<scratch>/posts.txt`, then run `bash <learn-designer's folder>/scripts/captions.sh <scratch>`. It writes `captions.tsv` (code, url, date, duration, caption; duration reads `None` for reels, so measure a downloaded file with `ffprobe`) and `posts/<code>/` holding each post's `.info.json` and thumbnails, a carousel's slides in order; `NA` in a file name is a single post. It skips posts already fetched, pauses ten minutes after five failures in a row, and leaves each failure's error in `errors/`, so run it again to retry. Run it in the background: 502 posts took under an hour on 10/12/2026. This pass is cheap (about 120 KB a post) and already holds the slides.

## Per post {#per-post}

**Instagram**, logged out, per post link:

```
yt-dlp -i --ignore-no-formats-error -o "posts/<code>/%(playlist_index)s.%(ext)s" <link>
```

This adds only a reel's `.mp4`, beside what § Captions first already wrote: an image carousel's slides are there as thumbnails, and the caption is `description` in the `.info.json`.

**TikTok**, every post link, slideshow or video:

```
gallery-dl -D <post id> --write-metadata <link>
```

A slideshow comes down as `<id>_01.jpg`, `_02.jpg`... plus its `.mp3`; a video as `.mp4`. The caption is `desc` in each `.json`. Download TikTok with `gallery-dl`: `yt-dlp` fetches only a slideshow's audio and cover, and its maintainers say slideshow images will never be supported (yt-dlp issue 17865: "Use gallery-dl to download them").

## Videos: frames and voice {#videos}

- **Contact sheet**: 12 frames, evenly spaced, in one image: `ffmpeg -i v.mp4 -vf "fps=12/<seconds>,scale=360:-1,tile=4x3" -frames:v 1 sheet.jpg` (get `<seconds>` from `ffprobe -v error -show_entries format=duration -of csv=p=0 v.mp4`). This `ffmpeg` may lack `drawtext`, so label frames by grid position. For measuring sizes, pull single full-resolution frames instead (`-ss <t> -frames:v 1`).
- **Transcript**: pull the audio first (`ffmpeg -i v.mp4 -vn -ac 1 -ar 16000 v.wav`; some transcribers reject `.mp4`), then transcribe the whole file, since slices under about 5 seconds come back as invented text. A slideshow's `.mp3` is usually music: transcribe it only when it has speech.
- **A carousel slide can be a short video whose text types itself in**, and its thumbnail then shows the box empty (24/12/2026: eight file names missed on one post). Where a thumbnail shows an empty box or a bare cursor, read the slide's last frame: `ffmpeg -sseof -0.4 -i 03.mp4 -frames:v 1 03_end.png`.
- Check a transcribed quote against the frames before using it: Whisper misheard "row" as "role" on 08/12/2026.
- **A reel set to music has no voiceover**: Whisper returns nothing or a made-up line (a music-only reel came back as "Oct. 20, 2020 you", 09/12/2026). The words on screen are then the designer's voice, so the agents read them from the frames, and the brief says so. A feed where most reels are music (a component library's) needs larger frames for small on-screen text than the 360px contact sheet gives.

## When a fetch fails {#failures}

The run continues past one failed post.

- Retry it once after the batch (09/12/2026: 7 of 25 Instagram reels failed first with "Instagram sent an empty media response", and all 7 downloaded on the retry).
- If it fails again, put it on a "could not fetch" list with the error's last line, and carry on.
- Several in a row failing the same way ("login required", HTTP 429, "rate-limit") means the site is throttling you: pause ten minutes, then continue one post at a time with `--sleep-requests 3`.
- If it persists, stop fetching and catalogue what you have, stating the count reached.
- File names from `gallery-dl` include the caption, so quote paths in every command, or rename to the post id first.

## Size and time {#cost}

About 100 posts took one session on 08/12/2026. Listing and download take minutes; transcription is the slow step (roughly a minute per short video on Apple silicon with model load). Before a long batch, run `caffeinate -dims -t <seconds>` in the background, or the Mac sleeps under it.
