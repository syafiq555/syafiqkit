# A second WhatsApp account beside the user's own

For reading and drafting from another number, such as a client's business line.

**The number's owner agrees first.** The link is an unofficial client, so WhatsApp can restrict or ban that number, which for a business line may not be recoverable, and recent private chats are copied onto this machine. Get the user's explicit word that the owner was told both; a plain "set it up" is not that. The official WhatsApp Web window, in its own browser profile, needs none of this when pasting messages is enough.

1. Link into its own folder: `WHATSAPP_CONFIG_DIR=~/.config/syafiqkit/whatsapp-<name> <tools>/whatsapp-mcp/bin/whatsapp-mcp auth`. The user types it with a leading `!`. Then prove it with `WHATSAPP_CONFIG_DIR=~/.config/syafiqkit/whatsapp-<name> <tools>/whatsapp-mcp/bin/whatsapp-mcp check --read`.
2. Register under its own name, run from inside the one project that needs it: `claude mcp add whatsapp-<name> --scope local --env WHATSAPP_CONFIG_DIR="$HOME/.config/syafiqkit/whatsapp-<name>" -- <tools>/whatsapp-mcp/bin/whatsapp-mcp`. `bin/enable` registers only the default name. A new session, or `/mcp reconnect` where the session already knew the name, loads it.
3. Say in that project's instructions which tool set is whose: both servers carry the same instructions, and only the name tells them apart.

`auth` offers a QR only. An owner who is elsewhere has to scan it from the user's screen (a video call on a second device works).

**"logged-out"**: first ask the owner whether their phone showed a warning or they removed the device. Then, since `auth` cannot reuse that session, remove the folder's `auth/` subfolder and run it again. A second logout soon after linking means stop relinking and use the official window.
