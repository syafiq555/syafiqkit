---
name: setup-tools
description: >
  Set up syafiqkit's Google Sheets, Chat, Gmail, WhatsApp, web page reader and remote SSH tools until a
  read works. Use whenever a tool is missing or will not connect. Phrases: "set up the
  Google Sheets tool", "link WhatsApp", "the gchat server won't connect", "I want the remote command".
---

# Set Up syafiqkit's Tools

Six tools ship inside syafiqkit, all off until each person sets them up:

| Tool | Gives Claude | Needs |
|---|---|---|
| gsheets | Read and write Google Sheets, find and fetch Drive files, reply in shared tracker cells without wiping others' colours | Any Google account (Workspace or personal Gmail) and their own Google Cloud project |
| gchat | Read, search, send, edit and delete their own Google Chat messages as them, every send, edit and delete behind a permission prompt | A **Google Workspace** (Business or Enterprise) account. Google's Chat API guide lists that as a prerequisite, so a personal Gmail cannot use it |
| gmail | Search and read their mail, download attachments, and send or reply in a thread as them, every send behind a permission prompt | The Gmail API in the same Cloud project. Its read scope is one Google calls restricted: fine for a Workspace (Internal) client; a personal Gmail must get past the unverified-app screen |
| whatsapp | Read and search their WhatsApp chats and groups, download files, send after an approval prompt on every message | A WhatsApp account and the phone to scan a QR code; unofficial client, see the WhatsApp section |
| webread | `read_page`: a web page's own text word for word, with a verdict saying whether it is the real page or a login wall, a block page or a missing page | Nothing to sign in to; `bun`, and `poppler` for PDFs |
| remote | `remote <server> "command"`, uploads and downloads over SSH | SSH access to their servers, `rsync` for uploads |

Each person uses **their own** Google Cloud project and sign-in; nothing is shared through the plugin. Borrowing someone else's shows that project's Chat app name beside every message they send and ties their access to that person's console.

The reader is usually a colleague setting this up for the first time, often not a developer, so the walk goes one console step at a time: say what they should see when it worked, wait for them before the next, and use plain words in place of Google's jargon.

**A tool that worked and stopped** (revoked or expired sign-in, a server that won't connect) needs no walkthrough: start at step 5's `check --read` for that tool, then the table at the end, since most repairs are one `auth` again.

## 1. Find the tools

The tools live in the plugin's install folder: read `~/.claude/plugins/known_marketplaces.json`, take `syafiqkit.installLocation`, and the tools are `<installLocation>/tools/gsheets-mcp`, `tools/gchat-mcp`, `tools/gmail-mcp`, `tools/whatsapp-mcp`, `tools/webread-mcp` and `tools/remote-cli`. For a GitHub install that is `~/.claude/plugins/marketplaces/syafiqkit`, and it stays put across plugin updates.

Register from the install location above, because a tool registered from `~/.claude/plugins/cache/...` (where this skill's own folder sits) breaks: cache folders are per version and old ones are deleted as soon as a day after an update, so the server stops starting with no message beyond "failed to connect". If `known_marketplaces.json` has no `syafiqkit` entry, ask how they installed the plugin, since a guessed path may not be where the tools are.

Confirm two basics once: `bun` for the launchers (they also look in `~/.bun/bin`, `/opt/homebrew/bin`, `/usr/local/bin`; if absent, the install command is on bun.sh), and the `claude` command on PATH, which the enable scripts call as `claude mcp add`.

## 2. Ask what they want

One `AskUserQuestion` with two questions: which tools (Sheets, Chat, Gmail, WhatsApp, the web page reader, remote: the dialog holds four options, so put Sheets, Chat and Gmail together as "Google tools", and when that is picked ask which of the three in a second dialog), and which Google account they will sign in with (company Workspace, or personal Gmail). Ask the account question only when a Google tool was picked, since nothing else uses it; WhatsApp or the web page reader alone skips steps 3 to 6 and goes to its own section after step 6.

If they picked Chat with a personal Gmail, it cannot work, since Google Chat's API is for Workspace accounts only: say so plainly and carry on with the rest. When Chat was all they wanted, stop here, before any console steps, since nothing else would be of use to them.

**A second Google account** (a personal Gmail beside work) is its own sign-in under its own name: `<tools>/gmail-mcp/bin/enable gmail-personal` uses its own config folder and prints the exact `auth` command (with a client from a project that account can use) when it isn't signed in yet. If that account already has a Sheets sign-in under its own folder (a `GSHEETS_CONFIG_DIR` beside the work one), its published External client serves Gmail too: pass that folder's `client.json` as `--client` and the only console step left is enabling the Gmail API in its project.

## 3. Google Cloud project and OAuth client (gsheets, gchat)

Chat and Gmail reuse the Sheets tool's OAuth client file, so one pass through the Google Cloud steps enables every API they picked, even if they skipped Sheets. Enabling the Sheets API does not mean they asked for the tool, so switch Sheets on only if they did.

📖 `references/google-cloud-console.md` has every click, the direct console links and the Workspace/Gmail branch, so read it now and walk them through it one step at a time. It ends with a downloaded `client_secret_….json`, so ask for its path.

Before you start, offer to drive the console in their Chrome through the `claude-in-chrome` tools if connected. They sign in themselves: a password typed through Claude would stay in the transcript, so you never type one (unenforced).

What decides the branch, inline because it is the step people get wrong:
- **Workspace account**: Audience **Internal**. Sign-ins last until revoked, no verification screens.
- **Personal Gmail**: Audience **External**, then **Publish app** (In production). A client left in Testing issues sign-ins that expire after 7 days, so the tools would break weekly. Google then shows "Google hasn't verified this app" at sign-in; it is their own app, so Advanced → Go to (app) is expected.

## 4. Chat app page (gchat only)

Google refuses every Chat API call, sign-ins included, until the Chat API's **Configuration** page is saved ("Google Chat app not found"). The reference file has the fields. **Google shows this app name as a label beside every message they send through the tool**, so tell them that before they type it: their own name fits, and "Claude" or a test name does not.

## 5. Sign in

Use the paths from step 1. macOS and Linux only; on Windows the tools need WSL.

- Have them run each `auth` themselves by typing it with a `!` in front (`! <tools>/gchat-mcp/bin/gchat-mcp auth …`). It prints a Google link and waits for the browser; inside your own Bash call that link stays hidden until the command ends, and on a machine where the browser doesn't open by itself they need to see it.
- A sign-in missing any permission box is refused ("Google granted … Nothing was stored."), so tell them to tick **every** one.
- If they can't type `!` commands (some Claude apps have no `!`), or it gives up before they finish in the browser, run `auth` yourself in the background, read the Google link from its output file, give it to them, and say they have about 5 minutes to finish.

Run the command for each tool they picked:
- **gsheets**: `<tools>/gsheets-mcp/bin/gsheets-mcp auth --client <their client_secret json>`
- **gchat**: after a Sheets sign-in, `<tools>/gchat-mcp/bin/gchat-mcp auth` reuses that client file. **Chat without Sheets: pass `--client <their client_secret json>`**, or it finds no client. If Google refuses a Workspace account at Chat sign-in, capture Google's exact message so the refusal can be diagnosed.
- **gmail**: `<tools>/gmail-mcp/bin/gmail-mcp auth`, reusing the Sheets client file the same way (or `--client …`).

Once signed in, the downloaded `client_secret_….json` has been copied into the tool's private folder, so suggest deleting it from Downloads.

Then prove each sign-in reads real data, by running these yourself:
- `<tools>/gsheets-mcp/bin/gsheets-mcp check --read` (Drive and the Sheets API answer)
- `<tools>/gchat-mcp/bin/gchat-mcp check --read` (Chat answers and says how many spaces it saw; 0 is fine for a new account)
- `<tools>/gmail-mcp/bin/gmail-mcp check --read` (prints the signed-in address and a count of the last day's mail)

A "has not been used in project" error here means an API from step 2 of the console steps is still off.

**Personal Gmail and Sheets**: the Drive read scope the tool asks for is one Google treats as restricted. An unverified app used by its own owner should still sign in past the warning screen, but this path is not yet tried on a real Gmail account. If Google blocks the sign-in outright, tell them it is a known gap and capture the exact message.

## 6. Switch on

- **gchat**: `<tools>/gchat-mcp/bin/enable` once. It registers for every folder (user scope).
- **gmail**: `<tools>/gmail-mcp/bin/enable` once, also user scope.
- **gsheets**: registers per folder (local scope), so ask which folders they start Claude in and run `<tools>/gsheets-mcp/bin/enable` from inside each one (from a git repo's subfolder it takes the repo root). A colleague who isn't a developer and wants Sheets everywhere: `claude mcp add gsheets --scope user -- <tools>/gsheets-mcp/bin/gsheets-mcp` instead, after `claude mcp get gsheets` shows no existing one (this skips `enable`'s own checks). Tell them which they got, since with `enable`, Sheets only appears in sessions started in those folders.
- **remote**: set it up from `<tools>/remote-cli/README.md` § Setup (bun install, a link in `~/.local/bin`, `~/.config/remote-cli/servers.json`), with the step 1 path wherever it writes `~/.claude/plugins/marketplaces/syafiqkit`. Where they have `~/.ssh/config` hosts, build `servers.json` together from those: ask which hosts, and write `sshAlias` entries.
  - The transcript keeps anything typed in chat, so a password goes in `secrets.json`, which **they** write, and you never ask for one in chat (unenforced). A password-only server also needs `sshpass` for uploads (`brew install sshpass` on a Mac with Homebrew).
  - Run `~/.local/bin/remote --list`, then `~/.local/bin/remote <id> "hostname"`: it is set up when both answer. Use the full path, because your shell won't see a PATH change made now. If `command -v remote` is empty in their own terminal, add `export PATH="$HOME/.local/bin:$PATH"` to their shell profile (`~/.zshrc` on a Mac); plain `remote` then works in a new terminal.

### WhatsApp (separate from the Google steps) {#whatsapp}

No Google Cloud project: it links to their WhatsApp as a "linked device" (the feature behind WhatsApp Web) through Baileys, an unofficial client. These steps apply when they picked WhatsApp, with the path `<tools>/whatsapp-mcp` from step 1. **Already linked and it stopped working** ("logged out", "session ended", no chats): run `<tools>/whatsapp-mcp/bin/whatsapp-mcp check` first; a logged-out link follows `references/whatsapp-second-account.md`'s "logged-out" paragraph (it applies to the first account too) before step 2, and a refused link goes straight to step 2 (they have already accepted the warning) once other Claude sessions are closed, since one linked device allows one connection.

**A second account** (another number beside theirs, such as a client's business line), or a link that shows logged-out: 📖 `references/whatsapp-second-account.md`. Read it before any `auth` for that case, since a second number's owner has to agree first.

1. **Linking can put their account at risk, so warn them first and link once they say yes** (unenforced). WhatsApp's terms restrict automated access and can restrict a linked account; reading and approved, human-paced sends are the lowest-risk use, and the risk is unquantified. It keeps almost nothing: messages older than 30 days are deleted at each connection, and the store is plain text on this Mac. Offer a spare or less important account if they hesitate.
2. **Link**: they type `! <tools>/whatsapp-mcp/bin/whatsapp-mcp auth` (a `!` command, so the QR shows in their browser).
   - On the phone: WhatsApp > Settings > Linked devices > Link a device, scan, and leave it until it stops printing history (about 20 quiet seconds).
   - The QR also prints in the terminal and a page `qr.html` opens in the browser by itself (on a machine with no browser it prints the page's path to open by hand). Where they cannot type `!`, run it in the background and read the page's path from its output.
3. **Prove a read**: `<tools>/whatsapp-mcp/bin/whatsapp-mcp check --read` (prints how much is stored and when it last synced).
4. **Switch on**: `<tools>/whatsapp-mcp/bin/enable` once (user scope, every folder). "Already registered" means an older registration: `claude mcp remove whatsapp -s <scope>` as printed, then `enable` again.
5. **Voice notes** are transcribed by `media_download` itself when `mlx_whisper` and `ffmpeg` are installed (through `scripts/transcribe-voice-notes.sh`); without them it only saves the `.ogg`. Ask whether they want Claude to transcribe voice notes. If they decline, say a voice note will be saved but not read; a colleague who declined can ask again later, since a voice note that was not read says why and points back here.
   - The script finds only `mlx_whisper` (on PATH, or `~/.local/share/motion-clip/venv/bin/mlx_whisper`, which `video`'s setup installs). If it is missing on Apple silicon, offer `pip install mlx-whisper` plus `ffmpeg`, which decodes the `.ogg`, say the first run downloads a model of several hundred MB, and install once they agree. On a machine that cannot run it, you run another installed transcriber (`whisper`, `whisper-cli`) by hand on the saved file.
   - One real voice note read end to end shows it works, so try one before calling it done.
   - For several notes, `scripts/transcribe-voice-notes.sh FILE...`, run from this skill's folder, transcribes one file per call, labels each note's own text and prints `FAILED` for a note with none. Report a missing transcript as "failed" in place of "empty": a single `mlx_whisper` call on two files wrote one transcript, and the other note was reported empty (18/12/2026).
   - A sender who is still recording keeps adding notes, so list the chat again after the last one before reporting.
6. **Sending, editing and deleting their own messages** are gated: `message_send`, `message_edit` and `message_delete` each ask them to approve in Claude Code, so tell them to read the prompt before clicking Send.

Hand over as in step 7: a new session, then ask something real such as "what did <a group> say this week".

### Web page reader (no sign-in) {#webread}

1. **Explain how it works before switching it on.** It fetches a page the way Chrome would, with no cookies and no logins, and hands Claude the page's own words instead of a summary. Each result starts with a verdict; only `real` is the page, so quote from a result only when its verdict is `real`. It keeps to a few requests a minute per site, stops for 10 minutes when a site says "too many", and refuses addresses on their own network.
2. **Switch on** by running `<tools>/webread-mcp/bin/enable` yourself. It installs its parts, reads a Wikipedia page as a test, and registers for every folder. "Already registered" means an older one: `claude mcp remove webread -s user`, then `enable` again. If the test read fails, check `bun` (step 1) and the internet connection, then run it once more.
3. **Sites that refuse it** (Reddit is the common one) come back `blocked`, and TikTok nearly empty, and Claude then offers their own logged-in Chrome. When they ask for more: `enable --link-preview` makes it ask a refusing site again as Facebook's link checker, then as Slack's. The site did not agree to that, may count it as breaking its terms, and would see it coming from their internet connection, so say so first and turn it on only after their yes (unenforced). To change it later, remove the server and run `enable` with or without the flag.
4. PDFs need `pdftotext` (`brew install poppler`). Without it Claude says the PDF could not be read.

Its picture option stays switched off because it has an open safety hole (`<tools>/webread-mcp/CLAUDE.md` § Screenshots); for pictures of a page use `claude-in-chrome`.

Hand over as in step 7: a new session, then something real such as "what does <a news page> say, word for word".

## 7. Hand over

A server registered during this session does not load its tools here. Tell them to start a new Claude session, then ask. `/mcp reconnect <name>` only reaches a server the session already knew at start: for one added now it answers `MCP server "<name>" not found` (19/11/2026, `gmail-personal`), so offer it after re-registering a name the session started with. Then ask something real: "list my Chat spaces", or "read the tabs of <a sheet link>". Their DMs should show the other person's name.

Close with what works, in their words ("Claude can now read your Chat spaces"), what `check --read` already proved, and that one sentence to try next.

## When it fails

| They see | Cause | Fix |
|---|---|---|
| `Error 403: org_internal` | An Internal client and an account outside that Workspace | Sign in with the Workspace account, or make an External client in their own project |
| "has not been used in project … or it is disabled" | That API is not enabled in the client's project | Enable the API named in the message, wait a minute, retry |
| "Google Chat app not found" | The Chat API Configuration page was never saved | Step 4 |
| A sign-in that worked stops after about a week | External client still in Testing | Publish the app, then `auth` again |
| "Google granted … Nothing was stored." | A permission box was left unticked | Run `auth` again and tick every box |
| `enable`: "A server named gsheets is already visible" or "A server named gchat is already registered" | An older registration | `claude mcp remove <name> -s <scope>` as printed, then `enable` again |
| "bun not found" from a launcher | bun outside the three places the launcher looks | Install bun to `~/.bun` with its installer |
| Project creation or consent blocked by the organisation | A Workspace admin restricts Cloud projects or third-party apps | Only their Workspace admin can allow it; tell them what to ask for |
| Times shown in the wrong zone | The tools use this machine's time zone | Re-register with the zone: `claude mcp remove <name> -s <scope>` (gsheets is `local`, run inside that project; gchat is `user`), then `claude mcp add <name> --scope <scope> --env SYAFIQKIT_TZ=<zone, e.g. Europe/London> -- <tools>/<tool>/bin/<launcher>`, adding `--env GSHEETS_CONFIG_DIR=…` / `GCHAT_CONFIG_DIR=…` again if the old one had it (`claude mcp get <name>` shows it) |

Each tool's own `README.md` beside it has the full tool list, scopes and limits.
