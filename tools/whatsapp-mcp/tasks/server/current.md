<!--LLM-CONTEXT
Status: ✅ Linked, registered (user scope), syncing on demand; fetch paging and voice-note download verified live 07/12/2026; file send, reply quotes and kind filter built (47 specs), not yet run live; 1.548.0 uncommitted
Domain: tools / whatsapp-mcp; not here: Google Chat's server → ../../../gchat-mcp/tasks/server/current.md
Gotchas: one connection per linked device (status 440); Baileys 7.x is days old, pinned 7.1.1; unofficial client, ban risk unquantified; no background process by design
Related: ../../README.md, ../../CLAUDE.md, ../../../gchat-mcp/tasks/server/current.md
Last updated: 2026-12-07
-->

# whatsapp-mcp: the server

## Quick Start (read this first in next session) {#quick-start}

**Next action**: (1.549.0 added edit and delete: send a throwaway message to your own chat, edit it, then delete it, approving each prompt; check an edit of a reply keeps its quote, an own file shows `{media id}`, and a deleted row does not return after `messages_list fetch`.) After `/mcp` reconnect, exercise the new code from a fresh session: `messages_list kind="voice note"`, a reply line showing its quote (only for messages received after 1.548.0), and a file send to his own chat (`message_send_preview file=<path>` then `message_send`, approving the prompt); then headless-test the `setup-tools` WhatsApp section in a fresh session (score-loop owed for a skill change).
**Blocked on**: nothing.
**Current state**: 1.549.0 (edit and delete of own messages, `checkChange`, 51 specs, unrun live) is uncommitted on top of 1.548.0, pushed 07/12/2026 as cafea678; 1.548.0 built: file and image sending (`src/attach.ts`; path refused under dot-folders, the config folder and key or credential names; 25 MB cap; bytes read once, 16-hex `fileSha` re-checked at send; `~/Library` refused too), `quote` column and reply display, `kind` filter on list and search, `setup-tools` WhatsApp section (transcriber offered, installed only on agreement), `casual-message` note. `bun test` 47 pass, `tsc` clean after a code-review and simplifier pass; none of it run against real WhatsApp yet. Also `auth` opens the QR page with `xdg-open` off macOS and survives a missing opener. Verified live 07/12/2026: `fetch=30` pages back (Elcca group: 29 then 28 new messages; GB Mart x TSB returned 0 new, WhatsApp had no older ones), and a real voice note was downloaded and transcribed with the local Whisper tool (Malay, readable), then deleted. 1.547.1 was not pushed. Retention, sync and send-gate behaviour as before: nothing kept past 30 days, reads sync on demand, no daemon.
**Not done yet**: live run of the new code; a `lid-mapping` check on real chats.
**Success looks like**: in any repo, "what did the MT Dev group say about the docs pane this week" answers from real messages (fetching older ones when the store is thin), a voice note can be opened on request, and a reply goes out only after his approval prompt.

## Decisions

Why it is built this way: `../../CLAUDE.md`.

## Next Steps {#next-steps}

- [ ] Live-run 1.548.0 (see Quick Start), then headless-test the `setup-tools` WhatsApp section in a fresh session with `--plugin-dir` and a score-loop pass
- [ ] Check `@lid` folding on the 90 unmapped chats once mappings arrive
- [ ] Open from the product review: record downtime gaps, fetch a group's name when none arrives, accented-letter search
- [ ] Edit and delete: run live; send has no reply-quoting (a send is a plain message)
- [ ] Voice notes: `setup-tools` offers to install a transcriber (decided 07/12/2026: no shared `transcribe-audio` skill); the server still cannot read audio itself
- [x] Fetch paging, one real voice note, `setup-tools` WhatsApp section, `kind` filter, reply quotes, file sending (07/12/2026)
