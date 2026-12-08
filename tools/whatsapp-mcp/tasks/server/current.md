<!--LLM-CONTEXT
Status: ✅ Linked and syncing on demand; fetch paging and voice-note download verified live 07/12/2026; file send, edit, delete, quoted replies and @ tags built, none run live
Domain: tools / whatsapp-mcp; not here: Google Chat's server → ../../../gchat-mcp/tasks/server/current.md
Gotchas: one connection per linked device (status 440); Baileys 7.x is days old, pinned 7.1.1; unofficial client, ban risk unquantified; no background process by design
Related: ../../README.md, ../../CLAUDE.md, ../../../gchat-mcp/tasks/server/current.md
Last updated: 2026-12-08
-->

# whatsapp-mcp: the server

## Quick Start (read this first in next session) {#quick-start}

**Next action**: Run the unrun sends live after `claude plugin update` and an `/mcp` reconnect: a group send with `quote` and `mentions` (also quote your own message in a lid-addressed group, since Baileys sets your phone id as participant there); a file send to your own chat; edit then delete a throwaway message (the deleted row must not return after `messages_list fetch`).
**Blocked on**: nothing.
**Current state**: 1.569.0 adds quoted replies and @ tags (55 specs, `tsc` clean, reviewed 08/12/2026). Verified live 07/12/2026: `fetch=30` pages back, and a real voice note was downloaded and transcribed with local Whisper. Nothing is kept past 30 days, reads sync on demand, no daemon.
**Not done yet**: live run of any send beyond text to your own chat; a `lid-mapping` check on real chats; headless test of the `setup-tools` WhatsApp section.
**Success looks like**: in any repo, "what did the MT Dev group say about the docs pane this week" answers from real messages (fetching older ones when the store is thin), a voice note can be opened on request, and a reply goes out only after his approval prompt.

## Decisions

Why it is built this way: `../../CLAUDE.md`.

## Next Steps {#next-steps}

- [ ] Live-run 1.548.0 file send, edit, delete, quote and tags (see Quick Start), then headless-test the `setup-tools` WhatsApp section with `--plugin-dir` and a score-loop pass
- [ ] Check `@lid` folding on the 90 unmapped chats once mappings arrive
- [ ] Open from the product review: record downtime gaps, fetch a group's name when none arrives, accented-letter search
- [ ] Tagging someone who has not spoken in the group is not possible; editing a tagged message drops the tag (the preview warns)
- [ ] Voice notes: `setup-tools` offers to install a transcriber (decided 07/12/2026: no shared `transcribe-audio` skill); the server still cannot read audio itself
- [x] Fetch paging, one real voice note, `setup-tools` WhatsApp section, `kind` filter, reply quotes, file sending (07/12/2026)
