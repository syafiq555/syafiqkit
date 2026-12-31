# whatsapp-mcp

A WhatsApp MCP server for Claude Code: your own chats and groups, searchable, with files you can open and a send that asks you first on every message. It links to your account as a WhatsApp "linked device" (the same feature as WhatsApp Web) through Baileys, an unofficial client.

## Parts

| Part | Does |
|---|---|
| `whatsapp-mcp auth` | Opens a QR code as an image in your browser (and prints it); scan it from WhatsApp > Settings > Linked devices > Link a device. Stores the session in `~/.config/syafiqkit/whatsapp/auth/` and collects the history WhatsApp sends at link time, until it goes quiet for 20 seconds |
| `whatsapp-mcp` (serve) | The MCP server Claude Code starts per session. Before a read tool answers, it connects to WhatsApp if the last sync is over 2 minutes old, takes the messages queued since, saves them to `messages.db` and disconnects (about 6 seconds). Nothing runs in the background |
| `whatsapp-mcp sync` | The same catch-up by hand |
| `whatsapp-mcp send-self <text>` | Sends one line to your own "message yourself" chat, to prove sending works. It cannot target anyone else |
| `whatsapp-mcp check [--read]` | Is it linked, how much is stored, when it last synced |



| Tool | Does |
|---|---|
| `chats_list` | Chats and groups, most recently active first; filter by name or number |
| `messages_list` | One chat's newest messages, oldest to newest in local time; filter by `since`, `until`, `from` and `kind` (e.g. `voice note`); a reply shows the message it answers. `fetch` (1 to 100) first asks WhatsApp for that many messages older than the oldest one stored for the chat, so a group the store barely holds can still be read; a chat with no stored message cannot be fetched |
| `messages_search` | Messages containing every word (quote a phrase) since a date (default 30d), across chats or one |
| `media_download` | Saves the image, video, round video note or file of one message to a private temp folder and returns the path; a voice note or audio message comes back as its transcript (on this computer, with `mlx_whisper`; the audio is then deleted). Use the `{media id ...}` marker a listing shows. Only media received after this was added; WhatsApp drops old media, so an old one can fail. A file that is a program, a RAR or 7z, a zip holding a program or another archive, or a password-locked or broken zip is not kept; other zips and macro files are saved with a warning (not a virus scan) |
| `message_send_preview`, `message_send` | Sends a text message (up to 65,536 characters) or a file or image (`file`, a full path up to 25 MB, the text is its caption) under your name, optionally as a quoted reply (`quote`) and, in a group, with @ tags (`mentions`, only people who have spoken there; where two share a name, the refusal lists an id for each and that id is the mention). Keys, credentials, hidden app folders, `~/Library` and file names that look like secrets (`.env`, `token`, `password`) are refused: copy a harmless file to an ordinary folder first. A 25 MB upload on a slow link can end "UNSURE WHETHER SENT"; re-read the chat before retrying. The preview shows the recipient, text and file name, size and hash; `message_send` then asks you to approve every message in Claude Code, and is refused if the recipient changed or the chat has a newer message than the preview saw |
| `send_to_self` | Sends a file (picture, MP4 video, PDF or any file `message_send` takes, up to 25 MB) or a short note (`file`, `text`) to your own "Message yourself" chat with no preview and no approval prompt, so you can see it on your phone. It cannot reach anyone else. The same file filter as `message_send` applies. `message_send_preview` with chat "me", "self" or "message yourself" is refused with a pointer here (a chat really named that still resolves). In a session that asks permission per tool, choose "always allow" once |
| `message_edit_preview`, `message_edit` | Changes the text of one of your own text messages for everyone (within 14 minutes of sending; WhatsApp allows 15). The preview shows old and new text; `message_edit` asks you to approve in Claude Code |
| `contact_save_preview`, `contact_save` | Saves or renames the contact for one phone number in your WhatsApp, after the same approval prompt. It replaces any name the number had. Whether it also reaches the phone's own address book is not known |
| `message_delete_preview`, `message_delete` | Deletes one of your own messages for everyone (about 2 days, cannot be undone), after the same approval prompt. Your own text messages show `{id ...}` in listings (own media shows `{media id ...}`, which delete also takes); a message sent from another device in the last two minutes appears only after the next sync. A delete made on the phone shows as `(since deleted for everyone)` after the next sync; an edit made there may not, so a listing can show the old text |

Every result ends with a freshness line: when the store last synced with WhatsApp (or why it could not), and the date range the store holds. Media shows as `[image]`, `[voice note]`, `[video note]` and so on with its caption; draft replies with `casual-message`.

## Setup (once)

1. `tools/whatsapp-mcp/bin/whatsapp-mcp auth` (in Claude Code type `! tools/whatsapp-mcp/bin/whatsapp-mcp auth`). A browser tab shows the QR; scan it with the phone.
2. `bin/whatsapp-mcp check --read`, then `bin/enable` and start a new Claude Code session.

**Times** follow this machine's zone; `SYAFIQKIT_TZ` overrides. **Config folder:** `WHATSAPP_CONFIG_DIR` overrides `~/.config/syafiqkit/whatsapp`.

## Limits

- **Only one connection per linked device.** A sync or `auth` while another runs is skipped by a pid lock; a second machine using the same session would be disconnected (status 440).
- **Only what WhatsApp still has queued.** A sync collects messages sent while this Mac was disconnected, but WhatsApp's offline queue is limited, and a long gap can lose messages for good. The freshness line states where the store begins. Older history of one chat comes only through `messages_list fetch`, which stores what it receives.
- **Nothing is kept permanently.** Each connection first deletes stored messages older than 30 days (`WHATSAPP_RETENTION_DAYS` changes it; a value below 1 or not a number means 30), keeping the newest message of each chat; saved files in the temp folder go after a day. Older history comes back only through `messages_list fetch`.
- **A linked device is logged out** if the phone stays offline for about 14 days.
- **Deleted messages.** Words read before the delete stay in the store for the usual 30 days, marked `(since deleted for everyone)`, with the name of whoever deleted it when that was not the author; WhatsApp itself hides them. One deleted before a sync read it shows as `[deleted a message before this device read it]`, or in a group `[a message was deleted by X before this device read it]`, where X may be an admin and not the author. A message marked deleted cannot be quoted. Not seen: messages you deleted only for yourself, and a delete whose message never reached this device.
- **Not captured yet:** edits WhatsApp sends encrypted, reactions, media bytes (files are fetched on request), polls' votes, calls.
- **Unofficial client.** WhatsApp's terms restrict automated access and can restrict a linked account. Reading and human-paced, approved sends are the lowest-risk use; the risk is unquantified.
- **The store is plaintext** (`messages.db`, mode 0600, folder 0700). Anything a tool reads goes into the Claude session and its transcript. Delete the config folder to forget everything; unlink the device from the phone to revoke access.
