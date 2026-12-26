# CLAUDE.local.md Checklist

The items below carry env-specific context (server passwords, account names, API tokens) that a team-visible `CLAUDE.md` would expose to the team, so their home is `CLAUDE.local.md`. They are also the ones a session forgets to save, because each feels too small on its own.

"The task doc already covers it" is a tempting reason to leave one out, but a session can start cold, with no task doc loaded and no way to know one exists, so a CLAUDE.md has to stand on its own.

- **Credentials/tokens** read from config files (`secrets.json`, `.env`, DB): what's worth saving is the extraction pattern (e.g., `jq -r '.["key"]' path`)
- **API headers** that required trial-and-error (auth headers, required headers that caused 401/403)
- **CLI one-liners** used 3+ times (curl templates, scp with password, remote + mysql combos)
- **External service URLs** discovered during the session (settings pages, portal URLs, API endpoints)
- **Account mappings** (which token → which account → which subdomain)
- **Names and handles for reaching infrastructure** — container names, server aliases, hostnames, the behaviour of a tool only you have installed. Most often misrouted, since their subject is the shared system: the architecture is the team's, while the strings you type to reach it are yours.
