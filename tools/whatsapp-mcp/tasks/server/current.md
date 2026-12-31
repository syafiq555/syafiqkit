<!--LLM-CONTEXT
Status: ✅ Linked and syncing on demand; fetch paging and voice-note download verified live 07/12/2026; a tagged file send run live 08/12/2026; edit, delete, quoted replies and seeing another person's delete not run live
Domain: tools / whatsapp-mcp; not here: Google Chat's server → ../../../gchat-mcp/tasks/server/current.md
Gotchas: one connection per linked device (status 440); Baileys 7.x is days old, pinned 7.1.1; unofficial client, ban risk unquantified; no background process by design
Related: ../../README.md, ../../CLAUDE.md, ../../../gchat-mcp/tasks/server/current.md
Last updated: 2026-12-31
-->

# whatsapp-mcp: the server

## Quick Start (read this first in next session) {#quick-start}

**Next action**: Run live after an `/mcp` reconnect: a quoted reply (also quote your own message in a lid-addressed group, since Baileys sets your phone id as participant there); edit then delete a throwaway message (the deleted row must not return after `messages_list fetch`).
**Blocked on**: nothing.
**Current state**: 1.569.0 adds quoted replies and @ tags (55 specs, `tsc` clean, reviewed 08/12/2026); a group image with an @ tag was sent live that day and reads back as `@<lid digits>`. Verified live 07/12/2026: `fetch=30` pages back, and a real voice note was downloaded and transcribed with local Whisper. Nothing is kept past 30 days, reads sync on demand, no daemon. 1.627.0 (31/12/2026) shows deleted messages as deleted; 111 specs, reviewed, and the new column was added to a copy of the real store with no rows lost.
**Not done yet**: live run of quote, edit and delete, and of a message someone else deletes; a `lid-mapping` check on real chats; headless test of the `setup-tools` WhatsApp section.
**Success looks like**: in any repo, "what did the MT Dev group say about the docs pane this week" answers from real messages (fetching older ones when the store is thin), a voice note can be opened on request, and a reply goes out only after his approval prompt.

## Decisions

Why it is built this way: `../../CLAUDE.md`.

## Next Steps {#next-steps}

- [ ] Live-run `send_to_self` (1.583.0, 14/12/2026) after `/mcp reconnect whatsapp`: a PNG with a caption reaches the "Message yourself" chat with no approval prompt in a bypass session

- [ ] Live-run edit, delete and quote (see Quick Start), then headless-test the `setup-tools` WhatsApp section with `--plugin-dir` and a score-loop pass
- [ ] Live-check a real incoming delete after an `/mcp` reconnect, once deleted before a sync and once after: expect `[deleted a message before this device read it]`, then `(since deleted for everyone)`; in a group, one by an admin. The behaviour is in `../../CLAUDE.md`
- [ ] Check `@lid` folding on the 90 unmapped chats once mappings arrive
- [ ] Open from the product review: record downtime gaps, fetch a group's name when none arrives, accented-letter search
- [ ] Tagging someone who has not spoken in the group is not possible; editing a tagged message drops the tag (the preview warns)
- [ ] Voice notes: `setup-tools` offers to install a transcriber (decided 07/12/2026: no shared `transcribe-audio` skill); the server still cannot read audio itself
- [x] Fetch paging, one real voice note, `setup-tools` WhatsApp section, `kind` filter, reply quotes, file sending (07/12/2026)
- [x] First message to a number with no chat (Syafiq chose "allow" 18/12/2026, after a course reminder to B130 could not go out because `resolveChat` finds stored chats only). Build: `resolveChat` falls back to a phone number (digits, 0-prefixed Malaysian numbers become 60...); `message_send_preview` says NEW CHAT with the number and that no history exists; `message_send` checks the number is on WhatsApp first and treats "not on WhatsApp" as NOT SENT; `afterMessage` is `none`; keep the character limit (65,536 since 20/12/2026, 1000 before) and the permission prompt. Tests in `tests/actions.spec.ts`, then bump and CHANGELOG, and a server restart (reconnect) before it works in a running session. Built 18/12/2026 (1.593.7): `numberJid`, `newChat` in `checkSend`, `FIRST_MESSAGE_NOTE`, `verifyNumber` on `sendText`/`sendFile`; tests in `tests/actions.spec.ts`. Tried live 18/12/2026 17:20: a first message to a registered number sent, and the number then showed as a chat in the store. Review fix 1.593.8: the not-on-WhatsApp refusal (an empty `onWhatsApp` answer means unregistered, so the send now needs `exists: true`), `+`/0-form numbers only. That refusal has not been exercised on a live number.
