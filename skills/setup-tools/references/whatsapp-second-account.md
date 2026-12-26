# A second WhatsApp account beside the user's own

For reading and drafting from another number, such as a client's business line.

**Linking puts the owner's number and chats at stake.** The link is an unofficial client, so WhatsApp can restrict or ban that number, which for a business line may not be recoverable, and recent private chats are copied onto this machine. So the number's owner agrees first: get the user's explicit word that the owner was told both, which a plain "set it up" does not give (unenforced). The official WhatsApp Web window, in its own browser profile, needs none of this when pasting messages is enough.

1. Link into its own folder, apart from the user's own login: `WHATSAPP_CONFIG_DIR=~/.config/syafiqkit/whatsapp-<name> <tools>/whatsapp-mcp/bin/whatsapp-mcp auth`, which the user types with a leading `!`. `auth` offers a QR only, so an owner who is elsewhere scans it from the user's screen (a video call on a second device works). Then prove the link reads with `WHATSAPP_CONFIG_DIR=~/.config/syafiqkit/whatsapp-<name> <tools>/whatsapp-mcp/bin/whatsapp-mcp check --read`.
2. Register it by hand under its own name (`bin/enable` registers only the default name), from inside the one project that needs it, since `--scope local` ties it to that directory: `claude mcp add whatsapp-<name> --scope local --env WHATSAPP_CONFIG_DIR="$HOME/.config/syafiqkit/whatsapp-<name>" -- <tools>/whatsapp-mcp/bin/whatsapp-mcp`. A new session, or `/mcp reconnect` where the session already knew the name, loads it.
3. Say in that project's instructions which tool set is whose: both servers carry the same instructions, and only the name tells them apart.

**"logged-out"**: first ask the owner whether their phone showed a warning or they removed the device. Then, since `auth` cannot reuse that session, remove the folder's `auth/` subfolder and run it again. A second logout soon after linking means stop relinking and use the official window, since the number is what is at stake.
