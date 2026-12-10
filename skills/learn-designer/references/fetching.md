# Fetching a designer's feed {#fetching}

Measured on this plugin's author's Mac: Instagram on 08/12/2026 (one designer, 99 posts), TikTok on 09/12/2026 with `yt-dlp` 2026.11.23 and `gallery-dl` 1.32.22. Everything goes to `/tmp/learn-designer/<handle>/`, never into a repo.

## Tools {#tools}

`yt-dlp`, `gallery-dl` and `ffmpeg` (`brew install yt-dlp gallery-dl ffmpeg` on a Mac; `pipx install yt-dlp gallery-dl` and the system's `ffmpeg` elsewhere), checked in one go with `command -v yt-dlp gallery-dl ffmpeg` (`gallery-dl` is for TikTok only; Instagram instead needs the `claude-in-chrome` tools for § Listing), plus a speech-to-text tool: whichever of `mlx_whisper`, `whisper` or `whisper-cli` (whisper.cpp) is installed. If none is, offer the install that `/setup-tools` offers for voice notes and wait for a yes; the first run downloads a model of several hundred MB. A 403 or "Requested format is not available" from `yt-dlp` means it is stale, not that the post is blocked: `brew upgrade yt-dlp` first.

## Listing {#listing}

**Instagram.** `yt-dlp`'s profile extractor is broken ("Unable to extract data") and the logged-out page lists 12 posts. List from the user's signed-in Chrome instead (`claude-in-chrome` tools): open `https://www.instagram.com/<handle>/`, and collect the hrefs matching `a[href*="/p/"], a[href*="/reel/"]`, de-duplicated, scrolling the grid until the count stops rising across several scrolls: one run reached 502 of 502 (10/12/2026), another stopped at 99 of 135 (08/12/2026), so record the profile's post count beside your list and report any gap. The script tool cuts a returned string at about 1,000 characters, so take the codes out as an array of short chunks (60 codes each worked). Do not call `/api/v1/...` from that page to get the rest: it routes the traffic through the user's account, and an auto-mode safety check refused it once (08/12/2026). A profile page reading "Sorry, this page isn't available" is gone or renamed, and "This account is private" shows no grid: either ends the run with that line, since a private feed is not ours to learn from.

**TikTok.** No login needed:

```
yt-dlp --flat-playlist --print "%(url)s" "https://www.tiktok.com/@<handle>" > posts.txt
```

It listed 250 of 250 requested on a large profile, with no cap seen. Some profiles refuse ("This user's account is either private or has embedding disabled" then "Unable to extract secondary user ID"). The same error comes back for an account that no longer exists, so open the profile in Chrome first: "Couldn't find this account" ends the run there (09/12/2026, a 1.9M-follower designer's old handle). For a live one, take any one of their video links (the user's, or one from the profile page in Chrome), run `yt-dlp -J <link>`, read `channel_id`, and list `tiktokuser:<channel_id>` instead. Its links put that long id where the handle goes (`/@MS4wLjAB.../video/<id>`); swap the handle back in before fetching. A photo slideshow is listed as an ordinary `/video/` link whose duration is its music's, so the list cannot tell slideshows from videos: fetch every post the same way (below).

**YouTube** (a channel for `learn-feed`; no login): `yt-dlp --flat-playlist --print "%(url)s" "https://www.youtube.com/@<handle>/videos"` listed videos (measured 09/12/2026, two entries). Per video, `--skip-download --write-info-json --write-auto-subs --sub-langs en` wrote the description (`description` in the `.info.json`, 395 characters on the test video) and an English auto-caption `.vtt` that stands in for the transcript (measured 09/12/2026, one video); a video without auto-captions needs Whisper like any other.

## Captions first {#captions-first}

Before downloading any media, get every caption in one pass:

- **TikTok:** `yt-dlp --flat-playlist --print "%(url)s	%(duration)s	%(description)s" "https://www.tiktok.com/@<handle>" > captions.tsv` (tab-separated; use `description`, since `title` cuts the caption at about 70 characters). A caption with line breaks spills onto extra lines: a line not starting with `https://` belongs to the post above it.
- **Instagram:** `yt-dlp -i --ignore-no-formats-error --sleep-requests 1 --skip-download --write-thumbnail --write-info-json -o "%(id)s/%(playlist_index)s.%(ext)s" <link>` per post link, then read `description` from any `.info.json` in the post's folder. This pass is cheap (about 120 KB a post, 09/12/2026) and already holds a carousel's slides as its thumbnails, so for Instagram the full fetch below only adds the video of reels. `NA` in a file name is a single post with no slide index. A carousel's slides do not land in the post's folder: each comes down in a folder named after its own slide id, and the post's folder holds only a `0.info.json` (09/12/2026). Regroup them before cataloguing by each slide's `playlist_id` (the post code) and `playlist_index` (its order) in its `.info.json`, or a carousel reads as empty and its slides as unknown posts.

## Per post {#per-post}

**Instagram**, logged out, per post link:

```
yt-dlp -i --ignore-no-formats-error --write-thumbnail --write-info-json -o "%(id)s/%(playlist_index)s.%(ext)s" <link>
```

An image carousel errors "No video formats found" once per slide, but the thumbnails it writes are the slides, each in its own folder (§ Captions first). A reel downloads as `.mp4`. The caption is `description` in the `.info.json`.

**TikTok**, every post link, slideshow or video:

```
gallery-dl -D <post id> --write-metadata <link>
```

A slideshow comes down as `<id>_01.jpg`, `_02.jpg`... plus its `.mp3`; a video as `.mp4`. The caption is `desc` in each `.json`. Do not use `yt-dlp` for TikTok downloads: it fetches only a slideshow's audio and cover, and its maintainers say slideshow images will never be supported (yt-dlp issue 17865: "Use gallery-dl to download them").

## Videos: frames and voice {#videos}

- **Contact sheet**: 12 frames, evenly spaced, in one image: `ffmpeg -i v.mp4 -vf "fps=12/<seconds>,scale=360:-1,tile=4x3" -frames:v 1 sheet.jpg` (get `<seconds>` from `ffprobe -v error -show_entries format=duration -of csv=p=0 v.mp4`). This `ffmpeg` may lack `drawtext`, so label frames by grid position, not on-frame text. For measuring sizes, pull single full-resolution frames instead (`-ss <t> -frames:v 1`).
- **Transcript**: pull the audio first (`ffmpeg -i v.mp4 -vn -ac 1 -ar 16000 v.wav`; some transcribers reject `.mp4`), then transcribe the whole file, never slices under about 5 seconds, which come back as invented text. A slideshow's `.mp3` is usually music: skip it unless it has speech.
- Check a transcribed quote against the frames before using it: Whisper misheard "row" as "role" on 08/12/2026.
- **A reel set to music has no voiceover**: Whisper returns nothing or a made-up line (a music-only reel came back as "Oct. 20, 2020 you", 09/12/2026). The words on screen are then the designer's voice, so the agents read them from the frames, and the brief says so. A feed where most reels are music (a component library's) needs larger frames for small on-screen text than the 360px contact sheet gives.

## When a fetch fails {#failures}

One failed post never stops the run. Retry it once after the batch (09/12/2026: 7 of 25 Instagram reels failed first with "Instagram sent an empty media response", and all 7 downloaded on the retry); if it fails again, put it on a "could not fetch" list with the error's last line, and carry on. Several in a row failing the same way ("login required", HTTP 429, "rate-limit") means the site is throttling you: pause ten minutes, then continue one post at a time with `--sleep-requests 3`. If it persists, stop fetching and catalogue what you have, stating the count reached. File names from `gallery-dl` include the caption, so quote paths in every command, or rename to the post id first.

## Size and time {#cost}

About 100 posts took one session on 08/12/2026: listing and download are minutes, transcription is the slow step (roughly a minute per short video on Apple silicon with model load). Run `caffeinate -dims -t <seconds>` in the background before a long batch, or the Mac sleeps under it.
