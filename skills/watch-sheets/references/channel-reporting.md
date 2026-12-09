# Channel reporting

Read when the session runs with `--channels` and an alert must reach a phone. The rules stay in SKILL.md § Reporting: alerts go through the channel's `reply` tool, and `AskUserQuestion` is not used there.

## Choosing the chat

Send to the chat the user last wrote from. In a session where they have not written yet, use the plugin's allowlist when it holds exactly one person and no group. Telegram's is `allowFrom` in `~/.claude/channels/telegram/access.json`, and a direct chat's id is the user's id. Otherwise say in the transcript that the alert had nowhere to go.

## When the channel drops

Telegram lets one poller hold a bot. Any other session with the plugin enabled takes it over when its plugins load, so the `reply` tool vanishes from this session. Then alert in the transcript (and by `AskUserQuestion` when Remote Control is on), and say once how to take the bot back: `/mcp reconnect plugin:telegram:telegram`, typed in this session. Also say how to stop the takeover: enable the plugin only in the `--channels` session.
