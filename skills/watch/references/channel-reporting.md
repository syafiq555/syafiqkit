# Channel reporting

What to raise is in SKILL.md § Reporting; this file is how it travels.

## Sending the alert

`AskUserQuestion` is not used with a channel: it reaches a phone only through Remote Control, and it holds the turn. Send the alert through the channel's `reply` tool as plain text with the options numbered, write the same text in the transcript, and end the turn; the next message from that chat, or from the terminal, is the pick.

The message leaves for a third party's servers, so it carries the row, who wrote and a short gist, with no source text and no personal details.

## Drafts and stop confirmations

Drafts the user asks for go back to the chat for a yes before anything is written to the sheet, and a stop confirmation goes there too: transcript text never reaches the chat.

## Choosing the chat

Send to the chat the user last wrote from. In a session where they have not written yet, use the plugin's allowlist when it holds exactly one person and no group. Telegram's is `allowFrom` in `~/.claude/channels/telegram/access.json`, and a direct chat's id is the user's id. Otherwise say in the transcript that the alert had nowhere to go.

## When the channel drops

Telegram lets one poller hold a bot. Any other session with the plugin enabled takes it over when its plugins load, so the `reply` tool vanishes from this session. Then alert in the transcript (and by `AskUserQuestion` when Remote Control is on), and say once how to take the bot back: `/mcp reconnect plugin:telegram:telegram`, typed in this session. Also say how to stop the takeover: enable the plugin only in the `--channels` session.
