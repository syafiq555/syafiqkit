<!--LLM-CONTEXT
Status: ✅ Linked, registered (user scope), syncing on demand; on-demand history fetch, media download and gated send built 07/12/2026 (41 specs), not yet exercised from a fresh session; nothing committed
Domain: tools / whatsapp-mcp; not here: Google Chat's server → ../../../gchat-mcp/tasks/server/current.md
Gotchas: one connection per linked device (status 440); Baileys 7.x is days old, pinned 7.1.1; unofficial client, ban risk unquantified; no background process by design
Related: ../../README.md, ../../CLAUDE.md, ../../../gchat-mcp/tasks/server/current.md
Last updated: 2026-12-07
-->

# whatsapp-mcp: the server

## Quick Start (read this first in next session) {#quick-start}

**Next action**: read a real group ("what did the MT Dev group say this week"), then `messages_list fetch=30` twice on one group (the second page should reach older messages), `media_download` one voice note and transcribe it, and confirm Claude Code's approval prompt appears for `message_send` (the approval prompt appeared and he clicked Send on a test to his own chat, 07/12/2026). New tools load after `/mcp` reconnect, no new session needed.
**Blocked on**: nothing.
**Current state**: linked 07/12/2026; the store grew to 31,362 messages in one session because each connection receives a batch of WhatsApp history unasked; decided and built 07/12/2026 (Syafiq: nothing kept permanently): unasked history keeps only the newest message of each chat as the fetch anchor, messages older than 30 days are deleted at each connection start (the newest of each chat stays as the fetch anchor; a successful fetch pauses the sweep for a day so repeated fetches page back), saved files go after a day. The first sweep left 10,374 messages and 3.9 MB. A quiet chat now reads as empty beyond its newest message until fetched. Reads sync on demand (`syncIfStale`, 6 s measured); no daemon. Built this session and verified against real WhatsApp: `messages_list fetch=N` (Mr Absorber 1 to 31 messages), `media_download` (a real screenshot saved and opened), `message_send_preview`/`message_send` (gate unit-tested; the send path itself proven only to his own chat, id format matches the hashed `messageId`). `bun test` 42 pass, `tsc` clean; code and product review findings applied (in-process connection queue, UNSURE on a started send, forced sync plus a nonce for `message_send`, size check before download, per-chat gaps stated in `messages_list`). Registered with `bin/enable`. Committed as a8a0e45d (1.546.0, on origin/master) and 1c77a3b4 (1.547.1, retention and review fixes, not pushed).
**Not done yet**: the `setup-tools` WhatsApp section; a `lid-mapping` check on real chats.
**Success looks like**: in any repo, "what did the MT Dev group say about the docs pane this week" answers from real messages (fetching older ones when the store is thin), a voice note can be opened on request, and a reply goes out only after his approval prompt.

## Decisions

Why it is built this way: `../../CLAUDE.md`.

## Next Steps {#next-steps}

- [ ] Add a WhatsApp section to `skills/setup-tools/SKILL.md` (QR link through `auth`, `bin/enable`, the unofficial-client warning before linking); decided yes 07/12/2026; skill change, so version bump after 1.547.1, a CHANGELOG line and a headless test run in a fresh session
- [ ] Check that `messages_list fetch=50` run twice on one group reaches older messages the second time (two live runs on Mr Absorber added 0 and the oldest message did not move, cause unknown: WhatsApp may not serve more)
- [ ] `media_download` one real voice note, then transcribe it with the local Whisper tool (`CLAUDE.local.md` § Voice notes); none has been downloaded yet
- [ ] Check `@lid` folding on the 90 unmapped chats once mappings arrive
- [ ] Open from the product review: a `kind` filter ("latest voice note"), a WhatsApp note in `casual-message` for drafts headed to `message_send`, record downtime gaps, fetch a group's name when none arrives, show what a reply quotes, accented-letter search
- [ ] Send is text only: no files or images, and no reply-quoting
- [ ] Audio and video cannot be read by the shipped plugin (no transcriber); decide whether to build a shared `transcribe-audio` skill
