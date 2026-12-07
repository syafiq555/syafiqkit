<!--LLM-CONTEXT
Status: ✅ Linked, registered (user scope), syncing on demand; on-demand history fetch, media download and gated send built 07/12/2026 (41 specs), not yet exercised from a fresh session; nothing committed
Domain: tools / whatsapp-mcp; not here: Google Chat's server → ../../../gchat-mcp/tasks/server/current.md
Gotchas: one connection per linked device (status 440); Baileys 7.x is days old, pinned 7.1.1; unofficial client, ban risk unquantified; no background process by design
Related: ../../README.md, ../../CLAUDE.md, ../../../gchat-mcp/tasks/server/current.md
Last updated: 2026-12-07
-->

# whatsapp-mcp: the server

## Quick Start (read this first in next session) {#quick-start}

**Next action**: read a real group ("what did the MT Dev group say this week"), then `messages_list fetch=30` twice on one group (the second page should reach older messages), `media_download` one voice note and transcribe it, and confirm Claude Code's approval prompt appears for `message_send` (a test to his own chat went through once; whether a prompt showed is not confirmed). New tools load after `/mcp` reconnect, no new session needed.
**Blocked on**: nothing.
**Current state**: linked 07/12/2026; the store grew to 31,362 messages in one session because each connection receives a batch of WhatsApp history unasked; decided and built 07/12/2026 (Syafiq: nothing kept permanently): unasked history keeps only the newest message of each chat as the fetch anchor, messages older than 30 days are deleted at each connection start (the newest of each chat stays as the fetch anchor; a successful fetch pauses the sweep for a day so repeated fetches page back), saved files go after a day. The first sweep left 10,374 messages and 3.9 MB. A quiet chat now reads as empty beyond its newest message until fetched. Reads sync on demand (`syncIfStale`, 6 s measured); no daemon. Built this session and verified against real WhatsApp: `messages_list fetch=N` (Mr Absorber 1 to 31 messages), `media_download` (a real screenshot saved and opened), `message_send_preview`/`message_send` (gate unit-tested; the send path itself proven only to his own chat, id format matches the hashed `messageId`). `bun test` 42 pass, `tsc` clean; code and product review findings applied (in-process connection queue, UNSURE on a started send, forced sync plus a nonce for `message_send`, size check before download, per-chat gaps stated in `messages_list`). Registered with `bin/enable`. Committed as a8a0e45d (1.546.0) and already on origin/master (another session pushed past it); the retention and review-fix changes after it are uncommitted and need a new version and CHANGELOG entry.
**Not done yet**: CHANGELOG/README/registry wording for fetch, media and send (the 1.546.0 entry still says read-only); a `setup-tools` section; a `lid-mapping` check on real chats.
**Success looks like**: in any repo, "what did the MT Dev group say about the docs pane this week" answers from real messages (fetching older ones when the store is thin), a voice note can be opened on request, and a reply goes out only after his approval prompt.

## Decisions

Why it is built this way: `../../CLAUDE.md`.

## Next Steps {#next-steps}

- [ ] From a fresh session exercise the three new tools once each (see Quick Start); send only to a chat that is safe to message
- [ ] Audio cannot be read yet: no transcriber on this Mac (ffmpeg exists, no whisper); decide whether to build one (`media_download` now says so)
- [ ] Update the 1.546.0 CHANGELOG entry and the plugin README row, which still describe a read-only server
- [ ] Leave the Mac off or the phone offline for a day, then sync: how much does WhatsApp's offline queue give back? (the freshness line promises nothing past it; Syafiq prefers on-demand fetch over saving everything, 07/12/2026, so this is low priority)
- [ ] Check `@lid` folding on the 90 unmapped chats once mappings arrive
- [ ] Open from the product review: record downtime gaps, fetch a group's name when none arrives, show what a reply quotes, accented-letter search, `setup-tools` section (the QR plus a browser tab differs from its Google sign-in)
- [ ] Decide whether a fetch should show messages without storing them (today it stores them, like the listener)
- [ ] Send is text only: no files or images, and no reply-quoting
